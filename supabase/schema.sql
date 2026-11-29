-- ============================================================================
-- Recuerdos Contigo — Esquema completo para Supabase (PostgreSQL + Storage + RLS)
-- Ejecutar este archivo primero en: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Tablas principales
-- ----------------------------------------------------------------------------

create table if not exists public.calendars (
  id uuid primary key default gen_random_uuid(),
  edit_token text not null unique,
  share_slug text not null unique,
  recipient_name text not null default 'Sofia',
  sender_name text not null default 'Alejo',
  wrapper text not null default 'giftbox'
    check (wrapper in ('envelope', 'giftbox', 'door')),
  theme text not null default 'classic-cream'
    check (theme in ('classic-cream', 'forest-night', 'festive-burgundy')),
  opened_doors integer[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.calendar_doors (
  id uuid primary key default gen_random_uuid(),
  calendar_id uuid not null references public.calendars(id) on delete cascade,
  day smallint not null check (day between 1 and 24),
  letter text not null default '',
  song_url text not null default '',
  voucher text not null default '',
  audio_url text,
  audio_name text,
  audio_duration_sec integer not null default 0,
  audio_mime_type text,
  video_url text,
  video_name text,
  updated_at timestamptz not null default now(),
  unique (calendar_id, day)
);

create table if not exists public.door_photos (
  id uuid primary key default gen_random_uuid(),
  door_id uuid not null references public.calendar_doors(id) on delete cascade,
  calendar_id uuid not null references public.calendars(id) on delete cascade,
  position smallint not null default 0 check (position between 0 and 5),
  photo_url text not null,
  file_name text not null default 'foto.jpg',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. Índices
-- ----------------------------------------------------------------------------

create index if not exists idx_calendars_share_slug on public.calendars (share_slug);
create index if not exists idx_calendars_edit_token on public.calendars (edit_token);
create index if not exists idx_calendar_doors_calendar_day on public.calendar_doors (calendar_id, day);
create index if not exists idx_door_photos_door_id on public.door_photos (door_id, position);

-- ----------------------------------------------------------------------------
-- 3. Trigger automático para updated_at
-- ----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_calendars_updated_at on public.calendars;
create trigger trg_calendars_updated_at
  before update on public.calendars
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_calendar_doors_updated_at on public.calendar_doors;
create trigger trg_calendar_doors_updated_at
  before update on public.calendar_doors
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- ----------------------------------------------------------------------------

alter table public.calendars enable row level security;
alter table public.calendar_doors enable row level security;
alter table public.door_photos enable row level security;

-- Lectura pública por slug o token (para destinatarios y editores con enlace)
drop policy if exists "calendars_select_public" on public.calendars;
create policy "calendars_select_public"
  on public.calendars for select
  to anon, authenticated
  using (true);

drop policy if exists "calendars_insert_public" on public.calendars;
create policy "calendars_insert_public"
  on public.calendars for insert
  to anon, authenticated
  with check (true);

drop policy if exists "calendars_update_public" on public.calendars;
create policy "calendars_update_public"
  on public.calendars for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "calendar_doors_all_public" on public.calendar_doors;
create policy "calendar_doors_all_public"
  on public.calendar_doors for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "door_photos_all_public" on public.door_photos;
create policy "door_photos_all_public"
  on public.door_photos for all
  to anon, authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 5. Bucket de Storage para fotos, notas de voz y vídeos
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'calendar-media',
  'calendar-media',
  true,
  52428800,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/svg+xml',
    'audio/webm',
    'audio/mpeg',
    'audio/mp4',
    'audio/wav',
    'audio/ogg',
    'video/mp4',
    'video/webm',
    'video/quicktime'
  ]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "calendar_media_public_read" on storage.objects;
create policy "calendar_media_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'calendar-media');

drop policy if exists "calendar_media_public_insert" on storage.objects;
create policy "calendar_media_public_insert"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'calendar-media');

drop policy if exists "calendar_media_public_update" on storage.objects;
create policy "calendar_media_public_update"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'calendar-media')
  with check (bucket_id = 'calendar-media');

drop policy if exists "calendar_media_public_delete" on storage.objects;
create policy "calendar_media_public_delete"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'calendar-media');

