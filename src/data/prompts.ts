import type { CalendarState, DoorContent } from '../types/calendar';

export const DAY_IDEAS: string[] = [
  'El primer día que pensé «con esta persona me quedo» fue cuando...',
  'Mi recuerdo favorito de nosotros dos este año es...',
  'Algo pequeño que haces sin darte cuenta y que me encanta es...',
  'La canción que siempre me hace pensar en ti apenas empieza a sonar...',
  'Si pudiéramos teletransportarnos hoy a cualquier lugar del mundo, te llevaría a...',
  'Lo que más admiro de tu forma de ser es...',
  'Todavía me río cada vez que me acuerdo de aquella vez que...',
  'El momento en que más orgulloso me sentí de ti fue cuando...',
  'Un plan de domingo perfecto contigo siempre incluye...',
  'La primera impresión que tuve de ti vs. lo que descubrí después...',
  'Gracias por haber estado ahí para mí el día que...',
  'Una cosa que quiero que cumplamos juntos el próximo año es...',
  'Tu mejor gesto o mirada cuando estás feliz es...',
  'El viaje o paseo que más disfruté a tu lado fue...',
  'Si tuviera que describir nuestra historia en tres palabras serían...',
  'Lo que más me gusta de nuestras conversaciones hasta tarde es...',
  'Una comida o café que siempre me recuerda a una cita nuestra...',
  'El consejo o frase tuya que todavía guardo conmigo es...',
  'Cuando tengo un día difícil, lo que siempre me calma de ti es...',
  'Un detalle tuyo que guardé porque significó muchísimo para mí...',
  'La foto nuestra que pondría en un cuadro gigante sería...',
  'Lo que más ilusión me hace de pasar estas fiestas contigo es...',
  'Ya casi es Nochebuena y quiero recordarte que...',
  'Feliz Navidad: todo lo que deseo para nosotros de aquí en adelante es...',
];

export const VOUCHER_SUGGESTIONS: string[] = [
  'Vale por una cena donde tú elijas',
  'Vale por un desayuno en la cama',
  'Vale por una noche de películas',
  'Vale por un masaje sin límite de tiempo',
  'Vale por una escapada sorpresa de fin de semana',
  'Vale por un café y merienda juntos',
  'Vale por elegir la playlist todo el viaje',
  'Vale por un día libre de tareas en casa',
];

function createSampleSvgPhoto(title: string, subtitle: string, bg1: string, bg2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="600" fill="url(#g)"/>
    <circle cx="300" cy="240" r="110" fill="rgba(255,255,255,0.12)"/>
    <path d="M300 285 C300 285 235 240 235 198 C235 174 254 158 275 158 C289 158 297 166 300 174 C303 166 311 158 325 158 C346 158 365 174 365 198 C365 240 300 285 300 285 Z" fill="#E7C873"/>
    <text x="300" y="405" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="#FAF5EE" font-weight="600">${title}</text>
    <text x="300" y="448" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#E7C873">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createEmptyDoor(day: number): DoorContent {
  return {
    day,
    letter: '',
    photos: [],
    audio: null,
    video: null,
    songUrl: '',
    voucher: '',
  };
}

export function createInitialCalendarState(): CalendarState {
  const doors: Record<number, DoorContent> = {};
  for (let d = 1; d <= 24; d++) {
    doors[d] = createEmptyDoor(d);
  }

  doors[1] = {
    day: 1,
    letter:
      'El primer día que pensé «con esta persona me quedo» fue cuando nos quedamos hablando bajo la lluvia olvidándonos por completo del reloj. Quise empezar este calendario recordándote lo especial que eres para mí.',
    photos: [
      {
        id: 'sample-1-a',
        name: 'Nuestro primer café.svg',
        dataUrl: createSampleSvgPhoto('1 de Diciembre', 'Nuestro primer recuerdo juntos', '#590D1C', '#8C1B2E'),
      },
    ],
    audio: null,
    video: null,
    songUrl: 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC',
    voucher: '',
  };

  doors[2] = {
    day: 2,
    letter:
      'Hoy te dejo un pequeño vale para que lo uses cuando tú quieras, sin excusas y sin mirar la hora. Prometo cocinar o llevarte a tu lugar favorito.',
    photos: [],
    audio: null,
    video: null,
    songUrl: '',
    voucher: 'Vale por una cena donde tú elijas',
  };

  doors[3] = {
    day: 3,
    letter:
      'Algo pequeño que haces sin darte cuenta y que me encanta es cómo sonríes antes de contar una historia que te emociona. Ojalá nunca dejes de hacerlo.',
    photos: [
      {
        id: 'sample-3-a',
        name: 'Atardecer juntos.svg',
        dataUrl: createSampleSvgPhoto('Tarde de Invierno', 'Luces y chocolate caliente', '#1B4332', '#2D6A4F'),
      },
      {
        id: 'sample-3-b',
        name: 'Brindis dorado.svg',
        dataUrl: createSampleSvgPhoto('Brindis', 'Por mil diciembre más', '#4A0916', '#B91C2E'),
      },
    ],
    audio: null,
    video: null,
    songUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    voucher: 'Vale por un desayuno en la cama',
  };

  return {
    settings: {
      recipientName: 'Sofia',
      senderName: 'Alejo',
      wrapper: 'giftbox',
      theme: 'classic-cream',
    },
    doors,
    openedDoors: [],
    updatedAt: Date.now(),
  };
}

