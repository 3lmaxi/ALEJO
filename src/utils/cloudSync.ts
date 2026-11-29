import { createEmptyDoor } from '../data/prompts';
import { supabase } from '../lib/supabase';
import type { CalendarState, CloudMeta, DoorContent, PhotoItem } from '../types/calendar';

function randomToken(length = 8): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function slugifyName(name: string): string {
  const base = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'regalo';
}

export function ensureCloudMeta(state: CalendarState): CloudMeta {
  if (state.cloud?.editToken && state.cloud?.shareSlug) {
    return state.cloud;
  }
  const slugBase = slugifyName(state.settings.recipientName || 'sofia');
  return {
    id: state.cloud?.id,
    editToken: state.cloud?.editToken || `edit-${randomToken(10)}`,
    shareSlug: state.cloud?.shareSlug || `${slugBase}-${randomToken(6)}`,
  };
}

function sqlEscape(val: string | null | undefined): string {
  if (val === null || val === undefined) return 'NULL';
  return `'${val.replace(/'/g, "''")}'`;
}

export function generateSqlExport(state: CalendarState): string {
  const cloud = ensureCloudMeta(state);
  const calendarUuid = cloud.id || crypto.randomUUID();
  const openedLiteral =
    state.openedDoors.length > 0
      ? `ARRAY[${state.openedDoors.join(', ')}]::integer[]`
      : `'{}'::integer[]`;

  const lines: string[] = [
    '-- ============================================================================',
    `-- Exportación SQL de calendario para ${state.settings.recipientName || 'Sofia'}`,
    `-- Generado el ${new Date().toISOString()}`,
    '-- Ejecuta primero supabase/schema.sql y luego pega este script en Supabase SQL Editor',
    '-- ============================================================================',
    '',
    'begin;',
    '',
    'insert into public.calendars (',
    '  id, edit_token, share_slug, recipient_name, sender_name, wrapper, theme, opened_doors',
    ')',
    'values (',
    `  ${sqlEscape(calendarUuid)},`,
    `  ${sqlEscape(cloud.editToken)},`,
    `  ${sqlEscape(cloud.shareSlug)},`,
    `  ${sqlEscape(state.settings.recipientName || 'Sofia')},`,
    `  ${sqlEscape(state.settings.senderName || 'Alejo')},`,
    `  ${sqlEscape(state.settings.wrapper)},`,
    `  ${sqlEscape(state.settings.theme)},`,
    `  ${openedLiteral}`,
    ')',
    'on conflict (share_slug) do update set',
    '  recipient_name = excluded.recipient_name,',
    '  sender_name = excluded.sender_name,',
    '  wrapper = excluded.wrapper,',
    '  theme = excluded.theme,',
    '  opened_doors = excluded.opened_doors;',
    '',
  ];

  for (let day = 1; day <= 24; day++) {
    const door = state.doors[day];
    if (!door) continue;

    lines.push(
      `with cal as (select id from public.calendars where share_slug = ${sqlEscape(cloud.shareSlug)} limit 1),`,
      'upserted_door as (',
      '  insert into public.calendar_doors (',
      '    calendar_id, day, letter, song_url, voucher, audio_url, audio_name, audio_duration_sec, audio_mime_type, video_url, video_name',
      '  )',
      '  select',
      '    cal.id,',
      `    ${day},`,
      `    ${sqlEscape(door.letter)},`,
      `    ${sqlEscape(door.songUrl)},`,
      `    ${sqlEscape(door.voucher)},`,
      `    ${sqlEscape(door.audio?.dataUrl ?? null)},`,
      `    ${sqlEscape(door.audio?.name ?? null)},`,
      `    ${door.audio?.durationSec ?? 0},`,
      `    ${sqlEscape(door.audio?.mimeType ?? null)},`,
      `    ${sqlEscape(door.video?.dataUrl ?? null)},`,
      `    ${sqlEscape(door.video?.name ?? null)}`,
      '  from cal',
      '  on conflict (calendar_id, day) do update set',
      '    letter = excluded.letter,',
      '    song_url = excluded.song_url,',
      '    voucher = excluded.voucher,',
      '    audio_url = excluded.audio_url,',
      '    audio_name = excluded.audio_name,',
      '    audio_duration_sec = excluded.audio_duration_sec,',
      '    audio_mime_type = excluded.audio_mime_type,',
      '    video_url = excluded.video_url,',
      '    video_name = excluded.video_name',
      '  returning id, calendar_id',
      ')'
    );

    if (door.photos.length > 0) {
      lines.push(
        ', cleared_photos as (',
        '  delete from public.door_photos where door_id in (select id from upserted_door)',
        ')',
        'insert into public.door_photos (door_id, calendar_id, position, photo_url, file_name)',
        'select u.id, u.calendar_id, v.pos, v.url, v.fname',
        'from upserted_door u',
        'cross join (values'
      );
      door.photos.forEach((p, idx) => {
        const comma = idx < door.photos.length - 1 ? ',' : '';
        lines.push(`  (${idx}, ${sqlEscape(p.dataUrl)}, ${sqlEscape(p.name)})${comma}`);
      });
      lines.push(') as v(pos, url, fname);', '');
    } else {
      lines.push(
        'delete from public.door_photos where door_id in (select id from upserted_door);',
        ''
      );
    }
  }

  lines.push('commit;');
  return lines.join('\n');
}

async function uploadDataUrlIfNeeded(
  calendarId: string,
  day: number,
  folder: 'photos' | 'audio' | 'video',
  dataUrl: string,
  fileName: string
): Promise<string> {
  if (!supabase || !dataUrl.startsWith('data:')) {
    return dataUrl;
  }

  // Keep lightweight inline SVG samples fast without needing storage upload unless desired
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  const safeFile = fileName.replace(/[^a-zA-Z0-9._-]+/g, '_') || 'archivo';
  const path = `${calendarId}/day-${day}/${folder}/${Date.now()}-${safeFile}`;

  const { error } = await supabase.storage
    .from('calendar-media')
    .upload(path, blob, { upsert: true, contentType: blob.type || undefined });

  if (error) {
    return dataUrl;
  }

  const { data } = supabase.storage.from('calendar-media').getPublicUrl(path);
  return data.publicUrl || dataUrl;
}

export async function syncCalendarToCloud(state: CalendarState): Promise<CloudMeta | null> {
  if (!supabase) return null;

  const meta = ensureCloudMeta(state);

  const { data: calRow, error: calError } = await supabase
    .from('calendars')
    .upsert(
      {
        edit_token: meta.editToken,
        share_slug: meta.shareSlug,
        recipient_name: state.settings.recipientName || 'Sofia',
        sender_name: state.settings.senderName || 'Alejo',
        wrapper: state.settings.wrapper,
        theme: state.settings.theme,
        opened_doors: state.openedDoors,
      },
      { onConflict: 'edit_token' }
    )
    .select('id, edit_token, share_slug')
    .single();

  if (calError || !calRow) {
    throw new Error(calError?.message || 'No se pudo guardar el calendario en Supabase.');
  }

  const calendarId = calRow.id as string;

  const doorPayloads = [];
  for (let day = 1; day <= 24; day++) {
    const door = state.doors[day] ?? createEmptyDoor(day);
    const audioUrl = door.audio
      ? await uploadDataUrlIfNeeded(
          calendarId,
          day,
          'audio',
          door.audio.dataUrl,
          door.audio.name || `nota-voz-${day}.webm`
        )
      : null;
    const videoUrl = door.video
      ? await uploadDataUrlIfNeeded(calendarId, day, 'video', door.video.dataUrl, door.video.name)
      : null;

    doorPayloads.push({
      calendar_id: calendarId,
      day,
      letter: door.letter,
      song_url: door.songUrl,
      voucher: door.voucher,
      audio_url: audioUrl,
      audio_name: door.audio?.name ?? null,
      audio_duration_sec: door.audio?.durationSec ?? 0,
      audio_mime_type: door.audio?.mimeType ?? null,
      video_url: videoUrl,
      video_name: door.video?.name ?? null,
    });
  }

  const { data: savedDoors, error: doorsError } = await supabase
    .from('calendar_doors')
    .upsert(doorPayloads, { onConflict: 'calendar_id,day' })
    .select('id, day');

  if (doorsError || !savedDoors) {
    throw new Error(doorsError?.message || 'Error al sincronizar las puertas.');
  }

  const doorIdByDay = new Map<number, string>();
  for (const row of savedDoors) {
    doorIdByDay.set(row.day as number, row.id as string);
  }

  // Replace door_photos cleanly for this calendar
  await supabase.from('door_photos').delete().eq('calendar_id', calendarId);

  const photoRows: Array<{
    door_id: string;
    calendar_id: string;
    position: number;
    photo_url: string;
    file_name: string;
  }> = [];

  for (let day = 1; day <= 24; day++) {
    const door = state.doors[day];
    const doorId = doorIdByDay.get(day);
    if (!door || !doorId || door.photos.length === 0) continue;

    for (let pos = 0; pos < door.photos.length; pos++) {
      const photo = door.photos[pos];
      const uploadedUrl = await uploadDataUrlIfNeeded(
        calendarId,
        day,
        'photos',
        photo.dataUrl,
        photo.name
      );
      photoRows.push({
        door_id: doorId,
        calendar_id: calendarId,
        position: pos,
        photo_url: uploadedUrl,
        file_name: photo.name,
      });
    }
  }

  if (photoRows.length > 0) {
    const { error: photoErr } = await supabase.from('door_photos').insert(photoRows);
    if (photoErr) {
      throw new Error(photoErr.message);
    }
  }

  return {
    id: calendarId,
    editToken: calRow.edit_token as string,
    shareSlug: calRow.share_slug as string,
  };
}

export async function loadCalendarFromCloud(params: {
  shareSlug?: string;
  editToken?: string;
}): Promise<CalendarState | null> {
  if (!supabase) return null;

  let query = supabase
    .from('calendars')
    .select('id, edit_token, share_slug, recipient_name, sender_name, wrapper, theme, opened_doors');

  if (params.editToken) {
    query = query.eq('edit_token', params.editToken);
  } else if (params.shareSlug) {
    query = query.eq('share_slug', params.shareSlug);
  } else {
    return null;
  }

  const { data: cal, error } = await query.maybeSingle();
  if (error || !cal) return null;

  const { data: doorRows } = await supabase
    .from('calendar_doors')
    .select('*')
    .eq('calendar_id', cal.id);

  const { data: photoRows } = await supabase
    .from('door_photos')
    .select('*')
    .eq('calendar_id', cal.id)
    .order('position', { ascending: true });

  const photosByDoorId = new Map<string, PhotoItem[]>();
  for (const p of photoRows ?? []) {
    const list = photosByDoorId.get(p.door_id as string) ?? [];
    list.push({
      id: p.id as string,
      dataUrl: p.photo_url as string,
      name: (p.file_name as string) || 'foto.jpg',
    });
    photosByDoorId.set(p.door_id as string, list);
  }

  const doors: Record<number, DoorContent> = {};
  for (let d = 1; d <= 24; d++) {
    doors[d] = createEmptyDoor(d);
  }

  for (const row of doorRows ?? []) {
    const day = row.day as number;
    doors[day] = {
      day,
      letter: (row.letter as string) || '',
      photos: photosByDoorId.get(row.id as string) ?? [],
      audio: row.audio_url
        ? {
            dataUrl: row.audio_url as string,
            durationSec: (row.audio_duration_sec as number) || 0,
            mimeType: (row.audio_mime_type as string) || 'audio/webm',
            name: (row.audio_name as string) || `Nota de voz - Puerta ${day}`,
          }
        : null,
      video: row.video_url
        ? {
            dataUrl: row.video_url as string,
            name: (row.video_name as string) || `video-${day}.mp4`,
          }
        : null,
      songUrl: (row.song_url as string) || '',
      voucher: (row.voucher as string) || '',
    };
  }

  return {
    settings: {
      recipientName: (cal.recipient_name as string) || 'Sofia',
      senderName: (cal.sender_name as string) || 'Alejo',
      wrapper: (cal.wrapper as CalendarState['settings']['wrapper']) || 'giftbox',
      theme: (cal.theme as CalendarState['settings']['theme']) || 'classic-cream',
    },
    doors,
    openedDoors: Array.isArray(cal.opened_doors) ? (cal.opened_doors as number[]) : [],
    updatedAt: Date.now(),
    cloud: {
      id: cal.id as string,
      editToken: cal.edit_token as string,
      shareSlug: cal.share_slug as string,
    },
  };
}

export async function markCloudDoorOpened(shareSlug: string, openedDoors: number[]): Promise<void> {
  if (!supabase) return;
  await supabase.from('calendars').update({ opened_doors: openedDoors }).eq('share_slug', shareSlug);
}

