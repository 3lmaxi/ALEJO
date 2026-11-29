import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Mail,
  Mic,
  Music,
  Square,
  Ticket,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { createEmptyDoor, DAY_IDEAS, VOUCHER_SUGGESTIONS } from '../data/prompts';
import type { DoorContent } from '../types/calendar';
import { blobToDataUrl, compressImageFile, isDoorFilled } from '../utils/storage';
import { ModalDialog } from './ModalDialog';
import { MusicPlayer } from './MusicPlayer';

interface DoorEditorModalProps {
  day: number | null;
  door: DoorContent | null;
  onUpdateDoor: (day: number, updated: DoorContent) => void;
  onNavigateDay: (nextDay: number) => void;
  onClose: () => void;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function DoorEditorModal({
  day,
  door,
  onUpdateDoor,
  onNavigateDay,
  onClose,
}: DoorEditorModalProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recordSecondsRef = useRef(0);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const stopRecordingCleanup = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      stopRecordingCleanup();
    };
  }, [day]);

  if (day === null || !door) {
    return null;
  }

  const ideaText = DAY_IDEAS[day - 1] ?? DAY_IDEAS[0];
  const filled = isDoorFilled(door);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remaining = 6 - door.photos.length;
    const selected = files.slice(0, remaining);
    const compressed = await Promise.all(
      selected.map(async (file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        dataUrl: await compressImageFile(file),
      }))
    );

    onUpdateDoor(day, {
      ...door,
      photos: [...door.photos, ...compressed].slice(0, 6),
    });
    e.target.value = '';
  };

  const handleRemovePhoto = (id: string) => {
    onUpdateDoor(day, {
      ...door,
      photos: door.photos.filter((p) => p.id !== id),
    });
  };

  const handleStartRecording = async () => {
    setMicError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError('Tu navegador no permite grabar audio directamente. Puedes subir un archivo de audio.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      recordSecondsRef.current = 0;
      setRecordSeconds(0);

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const dataUrl = await blobToDataUrl(blob);
        onUpdateDoor(day, {
          ...door,
          audio: {
            dataUrl,
            durationSec: recordSecondsRef.current,
            mimeType,
            name: `Nota de voz - Puerta ${day}`,
          },
        });
        setIsRecording(false);
        stopRecordingCleanup();
      };

      recorder.start();
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        recordSecondsRef.current += 1;
        setRecordSeconds(recordSecondsRef.current);
      }, 1000);
    } catch {
      setMicError('No se pudo acceder al micrófono. Revisa los permisos del navegador.');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleAudioFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await blobToDataUrl(file);
    onUpdateDoor(day, {
      ...door,
      audio: {
        dataUrl,
        durationSec: 0,
        mimeType: file.type || 'audio/mpeg',
        name: file.name,
      },
    });
    e.target.value = '';
  };

  const handleVideoFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await blobToDataUrl(file);
    onUpdateDoor(day, {
      ...door,
      video: {
        dataUrl,
        name: file.name,
      },
    });
    e.target.value = '';
  };

  return (
    <ModalDialog isOpen={day !== null} onClose={onClose} labelledBy="door-editor-title" maxWidthClass="max-w-[640px]">
      <div className="flex max-h-[90svh] flex-col overflow-hidden rounded-3xl border border-[#E6DDD5] bg-[#FAF5EE] shadow-2xl">
        {/* Header */}
        <header className="flex items-start justify-between border-b border-[#E6DDD5] bg-white px-6 py-5">
          <div>
            <div className="flex items-center gap-3">
              <h1 id="door-editor-title" className="font-serif text-2xl font-semibold text-[#590D1C] sm:text-3xl">
                Puerta {day}
              </h1>
              {filled && (
                <button
                  type="button"
                  onClick={() => onUpdateDoor(day, createEmptyDoor(day))}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E6DDD5] px-2.5 py-1 text-[11px] font-medium text-[#7D666A] transition hover:border-[#B91C2E]/40 hover:text-[#B91C2E]"
                >
                  <Trash2 className="h-3 w-3" />
                  Vaciar
                </button>
              )}
            </div>
            <p className="mt-0.5 text-sm text-[#7D666A]">Se abre el {day} de diciembre</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar editor de puerta"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DDD5] bg-[#FAF5EE] text-[#590D1C] transition hover:border-[#C6973F]"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Scrollable Content Cards */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 custom-scrollbar sm:p-6">
          {/* 1. Carta */}
          <section className="rounded-2xl border border-[#E6DDD5] bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#590D1C]">
              <Mail className="h-4 w-4 text-[#B91C2E]" />
              <span>Carta</span>
            </div>
            <textarea
              rows={4}
              value={door.letter}
              onChange={(e) => onUpdateDoor(day, { ...door, letter: e.target.value })}
              placeholder="Escribe algo bonito para este día..."
              className="mt-3 w-full resize-y rounded-2xl border border-[#E6DDD5] bg-[#FAF5EE] p-4 text-sm leading-relaxed text-[#2E151A] outline-none transition focus:border-[#B91C2E] focus:ring-2 focus:ring-[#B91C2E]/15"
            />
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7D666A]">
              <p className="italic">Idea: {ideaText}</p>
              <button
                type="button"
                onClick={() =>
                  onUpdateDoor(day, {
                    ...door,
                    letter: door.letter.trim() ? `${door.letter.trim()}\n\n${ideaText}` : ideaText,
                  })
                }
                className="shrink-0 font-semibold text-[#590D1C] underline underline-offset-4 hover:text-[#B91C2E]"
              >
                Usar esta idea
              </button>
            </div>
          </section>

          {/* 2. Fotos */}
          <section className="rounded-2xl border border-[#E6DDD5] bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#590D1C]">
                <Camera className="h-4 w-4 text-[#B91C2E]" />
                <span>Fotos</span>
              </div>
              <span className="text-xs font-semibold text-[#7D666A]">{door.photos.length}/6</span>
            </div>

            {door.photos.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {door.photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-[#E6DDD5] bg-[#FAF5EE]"
                  >
                    <img
                      src={photo.dataUrl}
                      alt={photo.name}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(photo.id)}
                      aria-label={`Eliminar ${photo.name}`}
                      className="absolute right-1 top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handlePhotoUpload}
            />
            <button
              type="button"
              disabled={door.photos.length >= 6}
              onClick={() => photoInputRef.current?.click()}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#E6DDD5] bg-[#FAF5EE] px-4 py-2.5 text-sm font-semibold text-[#590D1C] transition hover:border-[#C6973F] hover:bg-[#FFFBF2] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {door.photos.length >= 6 ? 'Máximo de 6 fotos alcanzado' : 'Añadir fotos'}
            </button>
          </section>

          {/* 3. Tu voz */}
          <section className="rounded-2xl border border-[#E6DDD5] bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#590D1C]">
              <Mic className="h-4 w-4 text-[#B91C2E]" />
              <span>Tu voz</span>
            </div>

            {door.audio ? (
              <div className="mt-3 flex flex-col gap-2.5 rounded-2xl border border-[#E6DDD5] bg-[#FAF5EE] p-3.5">
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#590D1C]">
                  <span className="truncate">{door.audio.name || 'Nota de voz'}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateDoor(day, { ...door, audio: null })}
                    className="inline-flex items-center gap-1 text-[#B91C2E] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Eliminar
                  </button>
                </div>
                <audio controls src={door.audio.dataUrl} className="h-9 w-full" />
              </div>
            ) : (
              <div className="mt-3 flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                {isRecording ? (
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="inline-flex items-center gap-2 rounded-full bg-[#B91C2E] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#991525]"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    Detener ({formatSeconds(recordSeconds)})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E6DDD5] bg-[#FAF5EE] px-5 py-2.5 text-sm font-semibold text-[#590D1C] transition hover:border-[#B91C2E]/40"
                  >
                    <Mic className="h-4 w-4 text-[#B91C2E]" />
                    Grabar nota de voz
                  </button>
                )}

                <div>
                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/*,.mp3,.wav,.m4a"
                    className="hidden"
                    onChange={handleAudioFileUpload}
                  />
                  <button
                    type="button"
                    onClick={() => audioInputRef.current?.click()}
                    className="text-xs font-semibold text-[#590D1C] underline underline-offset-4 hover:text-[#B91C2E]"
                  >
                    Subir un audio
                  </button>
                </div>
              </div>
            )}

            {micError && <p className="mt-2 text-xs text-[#B91C2E]">{micError}</p>}
          </section>

          {/* 4. Vídeo */}
          <section className="rounded-2xl border border-[#E6DDD5] bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#590D1C]">
              <Video className="h-4 w-4 text-[#B91C2E]" />
              <span>Vídeo</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#7D666A]">
              Los vídeos se añaden después de enviárselo. Puedes hacerlo hasta el día antes de cada puerta.
            </p>

            {door.video ? (
              <div className="mt-3 space-y-2 rounded-2xl border border-[#E6DDD5] bg-[#FAF5EE] p-3">
                <div className="flex items-center justify-between text-xs font-medium text-[#590D1C]">
                  <span className="truncate">{door.video.name}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateDoor(day, { ...door, video: null })}
                    className="text-[#B91C2E] hover:underline"
                  >
                    Quitar
                  </button>
                </div>
                <video controls src={door.video.dataUrl} className="max-h-44 w-full rounded-xl bg-black" />
              </div>
            ) : (
              <div className="mt-2.5">
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={handleVideoFileUpload}
                />
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="text-xs font-semibold text-[#590D1C] underline underline-offset-4 hover:text-[#B91C2E]"
                >
                  Adjuntar vídeo de prueba ahora
                </button>
              </div>
            )}
          </section>

          {/* 5. Vuestra canción o un enlace */}
          <section className="rounded-2xl border border-[#E6DDD5] bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#590D1C]">
              <Music className="h-4 w-4 text-[#B91C2E]" />
              <span>Vuestra canción o un enlace</span>
            </div>
            <input
              type="url"
              value={door.songUrl}
              onChange={(e) => onUpdateDoor(day, { ...door, songUrl: e.target.value })}
              placeholder="Pega un enlace de Spotify, YouTube o TikTok"
              className="mt-3 w-full rounded-2xl border border-[#E6DDD5] bg-[#FAF5EE] px-4 py-3 text-sm text-[#2E151A] outline-none transition focus:border-[#B91C2E] focus:ring-2 focus:ring-[#B91C2E]/15"
            />
            <p className="mt-2 text-xs text-[#7D666A]">
              En la app de Spotify o YouTube, toca «Compartir» → «Copiar enlace» y pégalo aquí.
            </p>

            {door.songUrl.trim() && (
              <div className="mt-3">
                <MusicPlayer url={door.songUrl} compact />
              </div>
            )}
          </section>

          {/* 6. Vale */}
          <section className="rounded-2xl border border-[#E6DDD5] bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#590D1C]">
              <Ticket className="h-4 w-4 text-[#B91C2E]" />
              <span>Vale</span>
            </div>
            <input
              type="text"
              value={door.voucher}
              onChange={(e) => onUpdateDoor(day, { ...door, voucher: e.target.value })}
              placeholder="Vale por una cena donde tú elijas"
              className="mt-3 w-full rounded-2xl border border-[#E6DDD5] bg-[#FAF5EE] px-4 py-3 text-sm text-[#2E151A] outline-none transition focus:border-[#B91C2E] focus:ring-2 focus:ring-[#B91C2E]/15"
            />

            <div className="mt-3 flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
              {VOUCHER_SUGGESTIONS.map((suggestion) => {
                const selected = door.voucher === suggestion;
                return (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => onUpdateDoor(day, { ...door, voucher: suggestion })}
                    className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      selected
                        ? 'border-[#B91C2E] bg-[#FFF2F4] text-[#590D1C]'
                        : 'border-[#E6DDD5] bg-[#FAF5EE] text-[#5D494D] hover:border-[#C6973F]'
                    }`}
                  >
                    {suggestion}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sticky Footer */}
        <footer className="flex items-center justify-between gap-3 border-t border-[#E6DDD5] bg-white px-6 py-4">
          <button
            type="button"
            disabled={day <= 1}
            onClick={() => onNavigateDay(day - 1)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD5] bg-white px-4 py-2.5 text-sm font-semibold text-[#590D1C] transition hover:bg-[#FAF5EE] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </button>

          <button
            type="button"
            onClick={() => {
              if (day < 24) {
                onNavigateDay(day + 1);
              } else {
                onClose();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#590D1C] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#4A0916]"
          >
            {day < 24 ? (
              <>
                Siguiente puerta
                <ChevronRight className="h-4 w-4" />
              </>
            ) : (
              'Finalizar'
            )}
          </button>
        </footer>
      </div>
    </ModalDialog>
  );
}

