import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Lock,
  Mic,
  Music,
  Sparkles,
  Ticket,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { CalendarState, DoorContent, ThemeType } from '../types/calendar';
import { playDoorOpenSound, playGiftOpenSound } from '../utils/sound';
import { isDoorFilled } from '../utils/storage';
import { ModalDialog } from './ModalDialog';
import { MusicPlayer } from './MusicPlayer';
import { WrapperIllustration } from './WrapperIllustration';

interface RecipientViewProps {
  state: CalendarState;
  isPreviewBannerVisible: boolean;
  onBackToEditor: () => void;
  onMarkDoorOpened: (day: number) => void;
}

function getDoorCardStyle(day: number, theme: ThemeType): {
  cardClass: string;
  numClass: string;
  ribbonClass?: string;
} {
  if (day === 24) {
    return {
      cardClass: 'bg-gold-gradient border-2 border-[#F5DE93] shadow-lg',
      numClass: 'text-[#4A0916]',
    };
  }

  if (theme === 'forest-night') {
    const variants = [
      { cardClass: 'bg-[#163829] border border-[#E7C873]/30', numClass: 'text-[#E7C873]', ribbonClass: 'bg-[#E7C873]/30' },
      { cardClass: 'bg-[#1B4332] border border-[#E7C873]/25', numClass: 'text-[#FAF5EE]' },
      { cardClass: 'bg-[#590D1C] border border-[#E7C873]/35', numClass: 'text-[#E7C873]', ribbonClass: 'bg-[#E7C873]/35' },
      { cardClass: 'bg-[#132E22] border border-[#E7C873]/25', numClass: 'text-[#FAF5EE]', ribbonClass: 'bg-[#B91C2E]/40' },
    ];
    return variants[(day - 1) % variants.length];
  }

  if (theme === 'festive-burgundy') {
    const variants = [
      { cardClass: 'pattern-stripes-red border border-white/15', numClass: 'text-white drop-shadow-xs' },
      { cardClass: 'pattern-dots-gold border border-[#E7C873]/40', numClass: 'text-[#FAF5EE]' },
      { cardClass: 'pattern-dots-cream border border-[#E6DDD5]', numClass: 'text-[#590D1C]' },
      { cardClass: 'pattern-stripes-green border border-[#E7C873]/30', numClass: 'text-[#FAF5EE]' },
    ];
    return variants[(day - 1) % variants.length];
  }

  // classic-cream
  const variants = [
    { cardClass: 'bg-[#B91C2E] shadow-sm', numClass: 'text-white', ribbonClass: 'bg-[#E7C873]/45' },
    { cardClass: 'bg-[#1B4332] shadow-sm', numClass: 'text-[#FAF5EE]', ribbonClass: 'bg-[#E7C873]/40' },
    { cardClass: 'bg-gold-gradient shadow-sm', numClass: 'text-[#4A0916]' },
    { cardClass: 'bg-[#590D1C] shadow-sm', numClass: 'text-[#FAF5EE]', ribbonClass: 'bg-[#E7C873]/40' },
  ];
  return variants[(day - 1) % variants.length];
}

function getThemeShellClasses(theme: ThemeType): {
  bg: string;
  heading: string;
  subtext: string;
} {
  if (theme === 'forest-night') {
    return {
      bg: 'bg-[#0F291E]',
      heading: 'text-[#FAF5EE]',
      subtext: 'text-[#E7C873]',
    };
  }
  if (theme === 'festive-burgundy') {
    return {
      bg: 'bg-[#4A0916]',
      heading: 'text-[#FAF5EE]',
      subtext: 'text-[#E7C873]',
    };
  }
  return {
    bg: 'bg-[#FAF5EE]',
    heading: 'text-[#590D1C]',
    subtext: 'text-[#7D666A]',
  };
}

function RecipientDoorContentModal({
  door,
  onClose,
}: {
  door: DoorContent | null;
  onClose: () => void;
}) {
  const [photoIndex, setPhotoIndex] = useState(0);

  if (!door) return null;

  const filled = isDoorFilled(door);
  const safePhotoIdx = Math.min(photoIndex, Math.max(0, door.photos.length - 1));

  return (
    <ModalDialog isOpen={door !== null} onClose={onClose} labelledBy="recipient-door-title" maxWidthClass="max-w-[560px]">
      <div className="relative max-h-[88svh] overflow-y-auto rounded-3xl border border-[#E7C873]/50 bg-[#FAF5EE] p-6 shadow-2xl custom-scrollbar sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar sorpresa"
          className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DDD5] bg-white text-[#590D1C] transition hover:border-[#C6973F]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#590D1C]/10 px-3 py-1 text-xs font-semibold text-[#590D1C]">
            <Sparkles className="h-3.5 w-3.5 text-[#C6973F]" />
            {door.day} de diciembre
          </span>
          <h1 id="recipient-door-title" className="mt-2 font-serif text-3xl font-semibold text-[#590D1C]">
            Puerta {door.day}
          </h1>
        </div>

        {!filled ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#D3C9BD] bg-white/70 p-8 text-center">
            <Heart className="mx-auto h-7 w-7 text-[#C6973F]" />
            <p className="mt-3 font-serif text-lg text-[#590D1C]">
              Esta puerta guarda una sorpresa que aún se está preparando.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {/* Letter */}
            {door.letter.trim() && (
              <div className="rounded-2xl border border-[#E6DDD5] bg-white p-5 shadow-2xs sm:p-6">
                <p className="whitespace-pre-line font-serif text-base leading-relaxed text-[#2E151A] sm:text-lg">
                  {door.letter}
                </p>
              </div>
            )}

            {/* Photo Carousel */}
            {door.photos.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-[#E6DDD5] bg-white p-3 shadow-2xs">
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#FAF5EE] sm:aspect-4/3">
                  <img
                    src={door.photos[safePhotoIdx].dataUrl}
                    alt={door.photos[safePhotoIdx].name}
                    className="h-full w-full object-cover"
                  />
                  {door.photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setPhotoIndex((prev) => (prev - 1 + door.photos.length) % door.photos.length)
                        }
                        aria-label="Foto anterior"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-2 text-white backdrop-blur-xs transition hover:bg-black/75"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhotoIndex((prev) => (prev + 1) % door.photos.length)}
                        aria-label="Foto siguiente"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-2 text-white backdrop-blur-xs transition hover:bg-black/75"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
                {door.photos.length > 1 && (
                  <div className="mt-2.5 flex justify-center gap-1.5">
                    {door.photos.map((p, idx) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPhotoIndex(idx)}
                        aria-label={`Ver foto ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === safePhotoIdx ? 'w-5 bg-[#B91C2E]' : 'w-2 bg-[#D8C7B8]'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Voice Note */}
            {door.audio && (
              <div className="rounded-2xl border border-[#E6DDD5] bg-white p-4 shadow-2xs">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#590D1C]">
                  <Mic className="h-3.5 w-3.5 text-[#B91C2E]" />
                  <span>Nota de voz</span>
                </div>
                <audio controls src={door.audio.dataUrl} className="h-10 w-full" />
              </div>
            )}

            {/* Video */}
            {door.video && (
              <div className="rounded-2xl border border-[#E6DDD5] bg-white p-4 shadow-2xs">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#590D1C]">
                  <Video className="h-3.5 w-3.5 text-[#B91C2E]" />
                  <span>Vídeo especial</span>
                </div>
                <video controls src={door.video.dataUrl} className="max-h-60 w-full rounded-xl bg-black" />
              </div>
            )}

            {/* Song */}
            {door.songUrl.trim() && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#590D1C]">
                  <Music className="h-3.5 w-3.5 text-[#B91C2E]" />
                  <span>Vuestra canción</span>
                </div>
                <MusicPlayer url={door.songUrl} />
              </div>
            )}

            {/* Voucher Ticket Card */}
            {door.voucher.trim() && (
              <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-[#C6973F] bg-gradient-to-br from-[#FFFDF7] to-[#F9EED2] p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#9E7324]">
                    <Ticket className="h-4 w-4" />
                    Vale especial
                  </span>
                  <span className="rounded-full bg-[#590D1C] px-2.5 py-0.5 text-[10px] font-semibold text-[#E7C873]">
                    Canjeable
                  </span>
                </div>
                <p className="mt-2.5 font-serif text-xl font-semibold text-[#4A0916]">
                  {door.voucher}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </ModalDialog>
  );
}

export function RecipientView({
  state,
  isPreviewBannerVisible,
  onBackToEditor,
  onMarkDoorOpened,
}: RecipientViewProps) {
  const [hasEnteredCalendar, setHasEnteredCalendar] = useState(false);
  const [isOpeningGift, setIsOpeningGift] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeDoorDay, setActiveDoorDay] = useState<number | null>(null);
  const [lockedDoorDay, setLockedDoorDay] = useState<number | null>(null);

  const shell = getThemeShellClasses(state.settings.theme);
  const days = Array.from({ length: 24 }, (_, idx) => idx + 1);

  // Una puerta 'day' está desbloqueada si:
  // 1. Estamos en modo "Vista Previa" (para que el creador pueda probar cualquier puerta).
  // 2. O si estamos en diciembre (o un mes posterior) y el día actual es >= day.
  const isDoorUnlocked = (day: number): boolean => {
    if (isPreviewBannerVisible) return true; // en vista previa el creador puede probar todo
    const now = new Date();
    const currentMonth = now.getMonth(); // 11 = diciembre
    const currentDay = now.getDate();

    if (currentMonth === 11) {
      return currentDay >= day;
    }
    return currentMonth > 11;
  };

  const handleOpenGift = () => {
    if (isOpeningGift) return;
    setIsOpeningGift(true);
    playGiftOpenSound(soundEnabled);
    window.setTimeout(() => {
      setHasEnteredCalendar(true);
      setIsOpeningGift(false);
    }, 780);
  };

  const handleOpenDoor = (day: number) => {
    if (!isDoorUnlocked(day)) {
      setLockedDoorDay(day);
      return;
    }
    playDoorOpenSound(soundEnabled, day === 24);
    onMarkDoorOpened(day);
    setActiveDoorDay(day);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Preview Top Bar */}
      {isPreviewBannerVisible && (
        <div className="sticky top-0 z-40 flex items-center justify-between bg-[#F5D88B] px-4 py-2.5 text-xs font-medium text-[#4A0916] shadow-xs sm:px-6 sm:text-sm">
          <span>Vista previa: así lo verá hoy</span>
          <button
            type="button"
            onClick={onBackToEditor}
            className="font-semibold underline underline-offset-4 transition hover:text-[#B91C2E]"
          >
            Volver al editor
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        {!hasEnteredCalendar ? (
          /* Welcome Cover Screen */
          <motion.main
            key="cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.45 }}
            className={`flex flex-1 flex-col items-center justify-center px-6 py-12 text-center ${
              state.settings.theme === 'forest-night' ? 'bg-[#0F291E]' : 'bg-[#4A0916]'
            }`}
            style={{
              backgroundImage:
                state.settings.theme === 'forest-night'
                  ? 'radial-gradient(circle at 50% 45%, rgba(231, 200, 115, 0.16) 0%, rgba(15, 41, 30, 0.98) 70%)'
                  : 'radial-gradient(circle at 50% 45%, rgba(198, 151, 63, 0.22) 0%, rgba(74, 9, 22, 0.98) 70%)',
            }}
          >
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#E7C873]/90 sm:text-sm">
              Alguien ha preparado algo para ti
            </p>

            <h1 className="mt-3 font-serif text-4xl font-semibold text-white sm:text-6xl">
              Para {state.settings.recipientName || 'Sofia'}
            </h1>

            <p className="mt-2 font-serif text-lg italic text-[#FAF5EE]/90 sm:text-xl">
              De parte de {state.settings.senderName || 'Alejo'}
            </p>

            <div className="my-8">
              <WrapperIllustration
                wrapper={state.settings.wrapper}
                isOpen={isOpeningGift}
                size="lg"
              />
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleOpenGift}
              className="rounded-full bg-gold-gradient px-9 py-3.5 text-base font-bold text-[#4A0916] shadow-xl transition hover:brightness-105"
            >
              {isOpeningGift ? 'Abriendo...' : 'Abrir mi regalo'}
            </motion.button>

            {/* Sound Toggle Checkbox */}
            <label className="mt-5 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#FAF5EE]/85 select-none">
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
                className="h-4 w-4 rounded accent-[#E7C873]"
              />
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#E7C873]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#FAF5EE]/60" />
              )}
              <span>Sonido</span>
            </label>
          </motion.main>
        ) : (
          /* Recipient 24 Doors Calendar */
          <motion.main
            key="calendar"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className={`flex-1 px-4 pb-16 pt-10 sm:px-6 sm:pt-12 ${shell.bg}`}
          >
            <div className="mx-auto max-w-[780px]">
              <header className="text-center">
                <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${shell.subtext}`}>
                  De parte de {state.settings.senderName || 'Alejo'}
                </p>
                <h1 className={`mt-2 font-serif text-3xl font-semibold sm:text-5xl ${shell.heading}`}>
                  Para {state.settings.recipientName || 'Sofia'}
                </h1>
                <p className={`mt-2 text-sm opacity-80 ${shell.subtext}`}>
                  Toca una puerta cada día para descubrir tu recuerdo
                </p>
              </header>

              <section className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-4">
                {days.map((day) => {
                  const style = getDoorCardStyle(day, state.settings.theme);
                  const isOpened = state.openedDoors.includes(day);
                  const isDay24 = day === 24;
                  const unlocked = isDoorUnlocked(day);

                  return (
                    <motion.button
                      key={day}
                      type="button"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: day * 0.015, duration: 0.25 }}
                      whileHover={unlocked ? { y: -3, scale: 1.02 } : { scale: 0.99 }}
                      whileTap={unlocked ? { scale: 0.96 } : {}}
                      onClick={() => handleOpenDoor(day)}
                      className={`relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-2xl p-3 transition-shadow ${style.cardClass} ${
                        !unlocked ? 'opacity-85 filter saturate-[0.85]' : ''
                      }`}
                    >
                      {style.ribbonClass && (
                        <>
                          <span
                            className={`pointer-events-none absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 ${style.ribbonClass}`}
                          />
                          <span
                            className={`pointer-events-none absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 ${style.ribbonClass}`}
                          />
                        </>
                      )}

                      {isDay24 && (
                        <Sparkles className="absolute right-2.5 top-2.5 h-4 w-4 text-[#4A0916]" />
                      )}

                      {!unlocked ? (
                        <span
                          title={`Se abre el ${day} de diciembre`}
                          className="absolute left-2.5 top-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs shadow-xs"
                        >
                          <Lock className="h-3 w-3" />
                        </span>
                      ) : isOpened ? (
                        <span
                          title="Abierta"
                          className="absolute left-2.5 top-2.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-[#590D1C] shadow-2xs"
                        >
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      ) : null}

                      <span className={`relative z-10 font-serif text-4xl font-bold sm:text-[42px] ${style.numClass}`}>
                        {day}
                      </span>
                    </motion.button>
                  );
                })}
              </section>

              {!isPreviewBannerVisible && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={onBackToEditor}
                    className={`text-xs font-medium underline underline-offset-4 opacity-70 transition hover:opacity-100 ${shell.subtext}`}
                  >
                    Volver al modo editor
                  </button>
                </div>
              )}
            </div>
          </motion.main>
        )}
      </AnimatePresence>

      <RecipientDoorContentModal
        key={activeDoorDay ?? 'closed'}
        door={activeDoorDay !== null ? state.doors[activeDoorDay] : null}
        onClose={() => setActiveDoorDay(null)}
      />

      {/* Modal de Puerta Bloqueada (fecha futura) */}
      <ModalDialog
        isOpen={lockedDoorDay !== null}
        onClose={() => setLockedDoorDay(null)}
        labelledBy="locked-door-title"
        maxWidthClass="max-w-[420px]"
      >
        <div className="relative rounded-3xl border border-[#E6DDD5] bg-[#FAF5EE] p-6 text-center shadow-2xl sm:p-7">
          <button
            type="button"
            onClick={() => setLockedDoorDay(null)}
            aria-label="Cerrar"
            className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E6DDD5] bg-white text-[#590D1C] transition hover:border-[#C6973F]"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#590D1C]/10 text-[#590D1C]">
            <Lock className="h-7 w-7 text-[#B91C2E]" />
          </div>

          <h2 id="locked-door-title" className="mt-4 font-serif text-2xl font-semibold text-[#590D1C]">
            Puerta {lockedDoorDay} bloqueada
          </h2>

          <p className="mt-2 text-sm text-[#7D666A]">
            ¡Paciencia! Esta sorpresa solo se abrirá el{' '}
            <span className="font-semibold text-[#590D1C]">
              {lockedDoorDay} de diciembre
            </span>
            . Vuelve ese día para descubrir lo que hay dentro. ✨
          </p>

          <button
            type="button"
            onClick={() => setLockedDoorDay(null)}
            className="mt-5 w-full rounded-full bg-[#590D1C] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#4A0916]"
          >
            Entendido
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}

