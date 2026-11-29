import { useRef, useState, type ChangeEvent } from 'react';
import { Check, Cloud, Copy, Database, Download, Gift, Sparkles, Upload, X } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import type { CalendarState } from '../types/calendar';
import { ensureCloudMeta, generateSqlExport } from '../utils/cloudSync';
import { countFilledDoors, parseImportedCalendarJson } from '../utils/storage';
import { ModalDialog } from './ModalDialog';

interface SendModalProps {
  isOpen: boolean;
  state: CalendarState;
  onClose: () => void;
  onEnterCleanRecipientMode: () => void;
  onImportState: (next: CalendarState) => void;
}

export function SendModal({
  isOpen,
  state,
  onClose,
  onEnterCleanRecipientMode,
  onImportState,
}: SendModalProps) {
  const [copied, setCopied] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filledCount = countFilledDoors(state.doors);
  const cloudMeta = ensureCloudMeta(state);

  const shareUrl = (() => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.href);
    url.searchParams.delete('edit');
    url.searchParams.set('regalo', isSupabaseConfigured ? cloudMeta.shareSlug : '1');
    if (!isSupabaseConfigured) {
      url.searchParams.set('para', state.settings.recipientName || 'Sofia');
      url.searchParams.set('de', state.settings.senderName || 'Alejo');
    } else {
      url.searchParams.delete('para');
      url.searchParams.delete('de');
    }
    return url.toString();
  })();

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const safeName = (state.settings.recipientName || 'calendario')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    downloadFile(JSON.stringify(state, null, 2), `calendario-para-${safeName}.json`, 'application/json');
  };

  const handleExportSql = () => {
    const safeName = (state.settings.recipientName || 'calendario')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const sql = generateSqlExport(state);
    downloadFile(sql, `supabase-calendario-${safeName}.sql`, 'text/sql;charset=utf-8');
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportSuccess(false);

    try {
      const text = await file.text();
      const parsed = parseImportedCalendarJson(text);
      onImportState(parsed);
      setImportSuccess(true);
      setTimeout(() => setImportSuccess(false), 3000);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'No se pudo importar el archivo.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <ModalDialog isOpen={isOpen} onClose={onClose} labelledBy="send-modal-title" maxWidthClass="max-w-[560px]">
      <div className="relative rounded-3xl border border-[#E6DDD5] bg-[#FAF5EE] p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana de envío"
          className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DDD5] bg-white text-[#590D1C] transition hover:border-[#C6973F]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="pr-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#590D1C]/10 px-3 py-1 text-xs font-semibold text-[#590D1C]">
              <Sparkles className="h-3.5 w-3.5 text-[#C6973F]" />
              {filledCount} de 24 puertas listas
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                isSupabaseConfigured
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100/80 text-amber-900'
              }`}
            >
              <Cloud className="h-3.5 w-3.5" />
              {isSupabaseConfigured ? 'Nube Supabase activa' : 'Modo local (configura .env para nube)'}
            </span>
          </div>

          <h1 id="send-modal-title" className="mt-3 font-serif text-2xl font-semibold text-[#590D1C] sm:text-3xl">
            Regalar a {state.settings.recipientName || 'Sofia'}
          </h1>
          <p className="mt-1.5 text-sm text-[#7D666A]">
            Comparte el enlace, ábrelo en modo regalo limpio o exporta tu calendario en JSON o SQL para Supabase.
          </p>
        </div>

        {/* Shareable link */}
        <div className="mt-6 rounded-2xl border border-[#E6DDD5] bg-white p-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#590D1C]">
            Enlace para compartir
          </span>
          <div className="mt-2 flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="w-full rounded-xl border border-[#E6DDD5] bg-[#FAF5EE] px-3 py-2 text-xs text-[#5D494D] outline-none"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#590D1C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4A0916]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#E7C873]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>

        {/* Clean Recipient Mode */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onEnterCleanRecipientMode();
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gold-gradient px-6 py-3.5 text-sm font-bold text-[#4A0916] shadow-sm transition hover:brightness-105"
        >
          <Gift className="h-4 w-4" />
          Abrir en modo destinatario limpio
        </button>

        {/* Export SQL + Export / Import JSON */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={handleExportSql}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C6973F] bg-white px-4 py-2.5 text-xs font-semibold text-[#590D1C] transition hover:bg-[#FFFBF2]"
          >
            <Database className="h-3.5 w-3.5 text-[#C6973F]" />
            Exportar SQL
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E6DDD5] bg-white px-4 py-2.5 text-xs font-semibold text-[#590D1C] transition hover:border-[#C6973F]"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar JSON
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImportFile}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E6DDD5] bg-white px-4 py-2.5 text-xs font-semibold text-[#590D1C] transition hover:border-[#C6973F]"
          >
            <Upload className="h-3.5 w-3.5" />
            Importar JSON
          </button>
        </div>

        {importError && <p className="mt-2 text-center text-xs text-[#B91C2E]">{importError}</p>}
        {importSuccess && (
          <p className="mt-2 text-center text-xs font-medium text-emerald-700">
            Calendario importado correctamente.
          </p>
        )}
      </div>
    </ModalDialog>
  );
}
