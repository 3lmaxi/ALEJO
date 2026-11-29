-- ============================================================================
-- Recuerdos Contigo — Datos iniciales de ejemplo (Seed)
-- Ejecutar después de supabase/schema.sql en el SQL Editor de Supabase
-- ============================================================================

with upserted_calendar as (
  insert into public.calendars (
    id,
    edit_token,
    share_slug,
    recipient_name,
    sender_name,
    wrapper,
    theme,
    opened_doors
  )
  values (
    '11111111-1111-4111-8111-111111111111',
    'alejo-edit-demo',
    'sofia-demo',
    'Sofia',
    'Alejo',
    'giftbox',
    'classic-cream',
    '{}'
  )
  on conflict (share_slug) do update
  set recipient_name = excluded.recipient_name,
      sender_name = excluded.sender_name,
      wrapper = excluded.wrapper,
      theme = excluded.theme
  returning id
),
doors_data as (
  select
    (select id from upserted_calendar) as calendar_id,
    d.day,
    case d.day
      when 1 then 'El primer día que pensé «con esta persona me quedo» fue cuando nos quedamos hablando bajo la lluvia olvidándonos por completo del reloj. Quise empezar este calendario recordándote lo especial que eres para mí.'
      when 2 then 'Hoy te dejo un pequeño vale para que lo uses cuando tú quieras, sin excusas y sin mirar la hora. Prometo cocinar o llevarte a tu lugar favorito.'
      when 3 then 'Algo pequeño que haces sin darte cuenta y que me encanta es cómo sonríes antes de contar una historia que te emociona. Ojalá nunca dejes de hacerlo.'
      else ''
    end as letter,
    case d.day
      when 1 then 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC'
      when 3 then 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
      else ''
    end as song_url,
    case d.day
      when 2 then 'Vale por una cena donde tú elijas'
      when 3 then 'Vale por un desayuno en la cama'
      else ''
    end as voucher
  from generate_series(1, 24) as d(day)
)
insert into public.calendar_doors (calendar_id, day, letter, song_url, voucher)
select calendar_id, day, letter, song_url, voucher
from doors_data
on conflict (calendar_id, day) do update
set letter = excluded.letter,
    song_url = excluded.song_url,
    voucher = excluded.voucher;

