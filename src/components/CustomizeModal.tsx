import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { CalendarSettings, ThemeType, WrapperType } from '../types/calendar';
import { ModalDialog } from './ModalDialog';
import { ThemeThumbnail } from './ThemeThumbnail';
import { WrapperIllustration } from './WrapperIllustration';

interface CustomizeModalProps {
  isOpen: boolean;
  settings: CalendarSettings;
  onUpdateSettings: (next: CalendarSettings) => void;
  onClose: () => void;
}

const WRAPPER_OPTIONS: Array<{ id: WrapperType; title: string; subtitle: string }> = [
  { id: 'envelope', title: 'Sobre', subtitle: 'Con lacre' },
  { id: 'giftbox', title: 'Caja de regalo', subtitle: 'Con lazo' },
  { id: 'door', title: 'Puerta', subtitle: 'Con luz' },
];

const THEME_OPTIONS: ThemeType[] = ['classic-cream', 'forest-night', 'festive-burgundy'];

export function CustomizeModal({
  isOpen,
  settings,
  onUpdateSettings,
  onClose,
}: CustomizeModalProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleClose = () => {
    setPreviewOpen(false);
    onClose();
  };

  const handleTriggerOpenAnimation = () => {
    setPreviewOpen(false);
    requestAnimationFrame(() => {
      setPreviewOpen(true);
    });
  };

  return (
    <ModalDialog isOpen={isOpen} onClose={handleClose} labelledBy="customize-modal-title" maxWidthClass="max-w-[660px]">
      <div className="relative max-h-[90svh] overflow-y-auto rounded-3xl border border-[#E6DDD5] bg-[#FAF5EE] p-6 shadow-2xl custom-scrollbar sm:p-8">
        {/* Close button with gold border */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Cerrar personalización"
          className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#C6973F] bg-white text-[#590D1C] shadow-xs transition hover:bg-[#FFFBF2]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="pr-12">
          <h1 id="customize-modal-title" className="font-serif text-2xl font-semibold text-[#590D1C] sm:text-3xl">
            Cambiar nombre, envoltorio y diseño
          </h1>
          <p className="mt-1 text-sm text-[#7D666A]">Tus puertas no se tocán.</p>
        </div>

        {/* 1. Names */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#590D1C]">
              Su nombre
            </span>
            <input
              type="text"
              value={settings.recipientName}
              onChange={(e) => onUpdateSettings({ ...settings, recipientName: e.target.value })}
              placeholder="Sofia"
              maxLength={40}
              className="w-full rounded-2xl border border-[#E6DDD5] bg-white px-4 py-3 text-sm font-medium text-[#2E151A] shadow-2xs outline-none transition focus:border-[#B91C2E] focus:ring-2 focus:ring-[#B91C2E]/15"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#590D1C]">
              Tu nombre
            </span>
            <input
              type="text"
              value={settings.senderName}
              onChange={(e) => onUpdateSettings({ ...settings, senderName: e.target.value })}
              placeholder="Alejo"
              maxLength={40}
              className="w-full rounded-2xl border border-[#E6DDD5] bg-white px-4 py-3 text-sm font-medium text-[#2E151A] shadow-2xs outline-none transition focus:border-[#B91C2E] focus:ring-2 focus:ring-[#B91C2E]/15"
            />
          </label>
        </div>

        {/* 2. Wrapper Selector */}
        <div className="mt-7">
          <h2 className="font-serif text-lg font-semibold text-[#2E151A]">¿Cómo se lo envuelves?</h2>

          {/* Preview Stage */}
          <div
            className="relative mt-3 flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#520D1A] px-6 py-7 text-center shadow-inner"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(198, 151, 63, 0.28) 0%, rgba(82, 13, 26, 0.95) 65%)',
            }}
          >
            <WrapperIllustration wrapper={settings.wrapper} isOpen={previewOpen} size="md" />

            <button
              type="button"
              onClick={previewOpen ? () => setPreviewOpen(false) : handleTriggerOpenAnimation}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#E7C873] underline underline-offset-4 transition hover:text-[#FFF4C2]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {previewOpen ? 'Cerrar envoltorio' : 'Ver cómo se abre'}
            </button>
          </div>

          {/* 3 Wrapper Options */}
          <div className="mt-3 grid grid-cols-3 gap-3">
            {WRAPPER_OPTIONS.map((option) => {
              const active = settings.wrapper === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setPreviewOpen(false);
                    onUpdateSettings({ ...settings, wrapper: option.id });
                  }}
                  className={`flex flex-col items-center rounded-2xl border-2 bg-white px-3 py-3 text-center transition ${
                    active
                      ? 'border-[#B91C2E] shadow-sm ring-2 ring-[#B91C2E]/15'
                      : 'border-[#E6DDD5] hover:border-[#C6973F]/60'
                  }`}
                >
                  <span className="text-sm font-semibold text-[#2E151A]">{option.title}</span>
                  <span className="mt-0.5 text-xs text-[#7D666A]">{option.subtitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Theme Selector */}
        <div className="mt-7">
          <h2 className="font-serif text-lg font-semibold text-[#2E151A]">Elige el diseño</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {THEME_OPTIONS.map((theme) => (
              <ThemeThumbnail
                key={theme}
                theme={theme}
                selected={settings.theme === theme}
                onSelect={() => onUpdateSettings({ ...settings, theme })}
              />
            ))}
          </div>
        </div>

        {/* Done Button */}
        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full bg-[#590D1C] px-7 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4A0916]"
          >
            Listo
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}

