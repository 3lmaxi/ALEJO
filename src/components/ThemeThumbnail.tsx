import type { ThemeType } from '../types/calendar';

interface ThemeThumbnailProps {
  theme: ThemeType;
  selected: boolean;
  onSelect: () => void;
}

const THEME_META: Record<
  ThemeType,
  {
    name: string;
    subtitle: string;
    bgClass: string;
    tiles: Array<{ num: number; className: string; textClass: string; ribbon?: boolean }>;
  }
> = {
  'classic-cream': {
    name: 'Clásico Crema',
    subtitle: 'Cajas festivas sobre crema',
    bgClass: 'bg-[#FAF5EE]',
    tiles: [
      { num: 1, className: 'bg-[#B91C2E]', textClass: 'text-white', ribbon: true },
      { num: 2, className: 'bg-[#1B4332]', textClass: 'text-[#FAF5EE]', ribbon: true },
      { num: 3, className: 'bg-gold-gradient', textClass: 'text-[#4A0916]' },
      { num: 4, className: 'bg-[#590D1C]', textClass: 'text-[#FAF5EE]', ribbon: true },
      { num: 24, className: 'bg-gold-gradient ring-1 ring-[#C6973F]', textClass: 'text-[#4A0916]' },
      { num: 6, className: 'bg-[#B91C2E]', textClass: 'text-white' },
    ],
  },
  'forest-night': {
    name: 'Noche Bosque',
    subtitle: 'Verde profundo y destellos dorados',
    bgClass: 'bg-[#0F291E]',
    tiles: [
      { num: 1, className: 'bg-[#1B4332] border border-[#E7C873]/30', textClass: 'text-[#E7C873]', ribbon: true },
      { num: 2, className: 'bg-[#163829] border border-[#E7C873]/25', textClass: 'text-[#FAF5EE]' },
      { num: 3, className: 'bg-[#590D1C] border border-[#E7C873]/30', textClass: 'text-[#E7C873]', ribbon: true },
      { num: 4, className: 'bg-[#1B4332] border border-[#E7C873]/30', textClass: 'text-[#FAF5EE]' },
      { num: 24, className: 'bg-gold-gradient', textClass: 'text-[#0F291E]' },
      { num: 6, className: 'bg-[#163829] border border-[#E7C873]/25', textClass: 'text-[#E7C873]', ribbon: true },
    ],
  },
  'festive-burgundy': {
    name: 'Festivo Burdeo',
    subtitle: 'Rayas, lunares y burdeo intenso',
    bgClass: 'bg-[#4A0916]',
    tiles: [
      { num: 1, className: 'pattern-stripes-red', textClass: 'text-white' },
      { num: 2, className: 'pattern-dots-gold border border-[#E7C873]/40', textClass: 'text-[#FAF5EE]' },
      { num: 3, className: 'pattern-dots-cream', textClass: 'text-[#590D1C]' },
      { num: 4, className: 'pattern-stripes-green', textClass: 'text-[#FAF5EE]' },
      { num: 24, className: 'bg-gold-gradient', textClass: 'text-[#4A0916]' },
      { num: 6, className: 'pattern-stripes-red', textClass: 'text-white' },
    ],
  },
};

export function ThemeThumbnail({ theme, selected, onSelect }: ThemeThumbnailProps) {
  const meta = THEME_META[theme];

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex flex-col overflow-hidden rounded-2xl border-2 bg-white text-left transition-all ${
        selected
          ? 'border-[#B91C2E] shadow-md ring-2 ring-[#B91C2E]/15'
          : 'border-[#E6DDD5] hover:border-[#C6973F]/70'
      }`}
    >
      <div className={`${meta.bgClass} p-2.5 w-full`}>
        <div className="grid grid-cols-3 gap-1.5">
          {meta.tiles.map((tile) => (
            <div
              key={tile.num}
              className={`relative flex aspect-square items-center justify-center rounded-lg font-serif text-xs font-bold shadow-xs ${tile.className} ${tile.textClass}`}
            >
              {tile.ribbon && (
                <span className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#E7C873]/45" />
              )}
              <span className="relative z-10">{tile.num}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="px-3 py-2.5">
        <div className="flex items-center justify-between gap-1">
          <span className="text-xs font-semibold text-[#2E151A]">{meta.name}</span>
          {selected && <span className="h-2 w-2 rounded-full bg-[#B91C2E]" />}
        </div>
        <p className="mt-0.5 text-[11px] leading-tight text-[#7D666A]">{meta.subtitle}</p>
      </div>
    </button>
  );
}

