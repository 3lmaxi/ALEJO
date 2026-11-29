import { motion } from 'framer-motion';
import {
  Camera,
  Check,
  Cloud,
  Eye,
  Gift,
  Mail,
  Mic,
  Music,
  Palette,
  Send,
  Sparkles,
  Ticket,
  Video,
} from 'lucide-react';
import type { CalendarState, DoorContent } from '../types/calendar';
import { countFilledDoors, isDoorFilled } from '../utils/storage';

export type CloudSyncStatus = 'local' | 'syncing' | 'synced' | 'error';

interface EditorViewProps {
  state: CalendarState;
  isSaving: boolean;
  cloudStatus: CloudSyncStatus;
  onOpenCustomize: () => void;
  onOpenPreview: () => void;
  onOpenSend: () => void;
  onSelectDoor: (day: number) => void;
  onContinueFilling: () => void;
  onSaveEditLink: () => void;
  onScrollTop: () => void;
}

function DoorIcons({ door }: { door: DoorContent }) {
  const icons: Array<{ key: string; label: string; Icon: typeof Mail }> = [];
  if (door.letter.trim()) icons.push({ key: 'letter', label: 'Carta', Icon: Mail });
  if (door.photos.length > 0) icons.push({ key: 'photos', label: 'Fotos', Icon: Camera });
  if (door.audio) icons.push({ key: 'audio', label: 'Audio', Icon: Mic });
  if (door.songUrl.trim()) icons.push({ key: 'song', label: 'Canción', Icon: Music });
  if (door.voucher.trim()) icons.push({ key: 'voucher', label: 'Vale', Icon: Ticket });
  if (door.video) icons.push({ key: 'video', label: 'Vídeo', Icon: Video });

  if (icons.length === 0) return null;

  return (
    <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
      {icons.map(({ key, label, Icon }) => (
        <span
          key={key}
          title={label}
          className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FAF5EE] text-[#590D1C]"
        >
          <Icon className="h-3 w-3" strokeWidth={2.1} />
        </span>
      ))}
    </div>
  );
}

export function EditorView({
  state,
  isSaving,
  cloudStatus,
  onOpenCustomize,
  onOpenPreview,
  onOpenSend,
  onSelectDoor,
  onContinueFilling,
  onSaveEditLink,
  onScrollTop,
}: EditorViewProps) {
  const filledCount = countFilledDoors(state.doors);
  const progressPct = Math.round((filledCount / 24) * 100);
  const days = Array.from({ length: 24 }, (_, idx) => idx + 1);

  return (
    <div className="min-h-screen bg-[#FAF5EE] px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <div className="mx-auto max-w-[780px]">
        {/* 1. Centered Header */}
        <header className="text-center">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#590D1C] sm:text-5xl">
            Calendario para {state.settings.recipientName || 'Sofia'}
          </h1>

          {/* 3 Pill Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenCustomize}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#C6973F] bg-white px-5 py-2.5 text-sm font-semibold text-[#4A0916] shadow-xs ring-2 ring-[#E7C873]/35 ring-offset-2 ring-offset-[#FAF5EE] transition hover:bg-[#FFFBF2] active:scale-[0.98]"
            >
              <Palette className="h-4 w-4 text-[#C6973F]" />
              Cambiar
            </button>

            <button
              type="button"
              onClick={onOpenPreview}
              className="inline-flex items-center gap-2 rounded-full border border-[#E6DDD5] bg-white px-5 py-2.5 text-sm font-semibold text-[#2E151A] shadow-xs transition hover:border-[#C6973F]/60 hover:bg-[#FFFDF9] active:scale-[0.98]"
            >
              <Eye className="h-4 w-4 text-[#590D1C]" />
              Vista previa
            </button>

            <button
              type="button"
              onClick={onOpenSend}
              className="inline-flex items-center gap-2 rounded-full bg-[#590D1C] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4A0916] active:scale-[0.98]"
            >
              <Send className="h-4 w-4" />
              Enviar
            </button>
          </div>
        </header>

        {/* 2. Progress Bar */}
        <section className="mt-9">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-bold text-[#2E151A]">{filledCount} de 24 puertas</span>
            <div className="flex items-center gap-3">
              {cloudStatus !== 'local' && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#590D1C]">
                  <Cloud className="h-3.5 w-3.5 text-[#C6973F]" />
                  {cloudStatus === 'syncing'
                    ? 'Sincronizando nube...'
                    : cloudStatus === 'error'
                      ? 'Error al sincronizar nube'
                      : 'Nube conectada'}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2E6B47]">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check className="h-3 w-3" strokeWidth={2.75} />
                </span>
                {isSaving ? 'Guardando...' : 'Guardado automáticamente'}
              </span>
            </div>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E6DDD5]">
            <motion.div
              className="h-full rounded-full bg-[#B91C2E]"
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
        </section>

        {/* 3. 24 Doors Grid (4x6 on desktop, 2x12 / 3x8 responsive on mobile) */}
        <section className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-4" aria-label="Cuadrícula de 24 puertas">
          {days.map((day) => {
            const door = state.doors[day];
            const filled = isDoorFilled(door);
            const isDay24 = day === 24;

            return (
              <motion.button
                key={day}
                type="button"
                whileHover={{ y: -3, scale: 1.015 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onSelectDoor(day)}
                className={`group relative flex aspect-square flex-col items-center justify-center rounded-2xl p-3 transition-shadow ${
                  isDay24
                    ? 'border-2 border-[#C6973F] bg-gold-gradient text-[#4A0916] shadow-md hover:shadow-lg'
                    : filled
                      ? 'border border-[#E6DDD5] bg-white text-[#590D1C] shadow-xs hover:border-[#C6973F]/60 hover:shadow-md'
                      : 'border-2 border-dashed border-[#D3C9BD] bg-[#EAE4DC] text-[#8E837A] hover:border-[#B91C2E]/45 hover:bg-[#E4DDD3]'
                }`}
              >
                {isDay24 && (
                  <Sparkles className="absolute right-2.5 top-2.5 h-4 w-4 text-[#590D1C]/80" />
                )}

                <span
                  className={`font-serif text-4xl font-semibold leading-none sm:text-[42px] ${
                    isDay24
                      ? 'text-[#4A0916]'
                      : filled
                        ? 'text-[#590D1C]'
                        : 'text-[#968B82]'
                  }`}
                >
                  {day}
                </span>

                {filled ? (
                  <DoorIcons door={door} />
                ) : (
                  <span
                    className={`mt-2 text-[11px] font-medium ${
                      isDay24 ? 'text-[#4A0916]/80' : 'text-[#9A8F86]'
                    }`}
                  >
                    {isDay24 ? 'Gran final' : 'Vacía'}
                  </span>
                )}
              </motion.button>
            );
          })}
        </section>

        {/* 4. Bottom Section */}
        <section className="mt-8 space-y-5">
          <button
            type="button"
            onClick={onContinueFilling}
            className="w-full rounded-full border border-[#E6DDD5] bg-white px-6 py-3.5 text-sm font-semibold text-[#590D1C] shadow-xs transition hover:border-[#C6973F] hover:bg-[#FFFDF9] active:scale-[0.99]"
          >
            {filledCount < 24 ? 'Seguir rellenando' : 'Revisar desde la puerta 1'}
          </button>

          <div className="rounded-2xl border border-[#E6DDD5] bg-white p-6 text-center shadow-xs sm:p-7">
            <p className="font-serif text-lg font-medium text-[#2E151A]">
              No hace falta terminarlo para enviárselo.
            </p>
            <p className="mt-1 text-xs text-[#7D666A]">
              Puedes seguir completando las puertas que faltan incluso después de compartirlo.
            </p>
            <button
              type="button"
              onClick={onOpenSend}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#590D1C] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4A0916] active:scale-[0.99]"
            >
              <Gift className="h-4 w-4 text-[#E7C873]" />
              Regalárselo ya
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-sm">
            <button
              type="button"
              onClick={onSaveEditLink}
              className="font-medium text-[#590D1C] underline underline-offset-4 transition hover:text-[#B91C2E]"
            >
              Guardar mi enlace de edición
            </button>
            <button
              type="button"
              onClick={onScrollTop}
              className="font-medium text-[#590D1C] underline underline-offset-4 transition hover:text-[#B91C2E]"
            >
              Ir al inicio
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

