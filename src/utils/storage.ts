import { createEmptyDoor, createInitialCalendarState } from '../data/prompts';
import type { CalendarState, DoorContent } from '../types/calendar';

const DB_NAME = 'recuerdos-contigo-db';
const STORE_NAME = 'calendar';
const DB_KEY = 'active-calendar-v1';
const LS_KEY = 'recuerdos-contigo-state-v1';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function normalizeState(raw: Partial<CalendarState> | null | undefined): CalendarState {
  const fallback = createInitialCalendarState();
  if (!raw || typeof raw !== 'object') return fallback;

  const doors: Record<number, DoorContent> = {};
  for (let d = 1; d <= 24; d++) {
    const existing = raw.doors?.[d];
    doors[d] = existing
      ? {
          day: d,
          letter: typeof existing.letter === 'string' ? existing.letter : '',
          photos: Array.isArray(existing.photos) ? existing.photos.slice(0, 6) : [],
          audio: existing.audio ?? null,
          video: existing.video ?? null,
          songUrl: typeof existing.songUrl === 'string' ? existing.songUrl : '',
          voucher: typeof existing.voucher === 'string' ? existing.voucher : '',
        }
      : createEmptyDoor(d);
  }

  return {
    settings: {
      recipientName: raw.settings?.recipientName || 'Sofia',
      senderName: raw.settings?.senderName || 'Alejo',
      wrapper: raw.settings?.wrapper || 'giftbox',
      theme: raw.settings?.theme || 'classic-cream',
    },
    doors,
    openedDoors: Array.isArray(raw.openedDoors) ? raw.openedDoors : [],
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
    cloud: raw.cloud?.editToken && raw.cloud?.shareSlug ? raw.cloud : undefined,
  };
}

export async function loadCalendarState(): Promise<CalendarState> {
  try {
    const db = await openDb();
    const result = await new Promise<CalendarState | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(DB_KEY);
      req.onsuccess = () => resolve(req.result as CalendarState | undefined);
      req.onerror = () => reject(req.error);
    });
    if (result) {
      return normalizeState(result);
    }
  } catch {
    // Fallback to localStorage below
  }

  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      return normalizeState(JSON.parse(raw) as Partial<CalendarState>);
    }
  } catch {
    // Ignore parse errors
  }

  const initial = createInitialCalendarState();
  await saveCalendarState(initial);
  return initial;
}

export async function saveCalendarState(state: CalendarState): Promise<void> {
  const payload: CalendarState = {
    ...state,
    updatedAt: Date.now(),
  };

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(payload, DB_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // IndexedDB may be unavailable in restricted contexts
  }

  try {
    localStorage.setItem(LS_KEY, JSON.stringify(payload));
  } catch {
    // QuotaExceededError if media is large; IndexedDB holds full state
  }
}

export function isDoorFilled(door: DoorContent | undefined): boolean {
  if (!door) return false;
  return Boolean(
    door.letter.trim() ||
      door.photos.length > 0 ||
      door.audio ||
      door.video ||
      door.songUrl.trim() ||
      door.voucher.trim()
  );
}

export function countFilledDoors(doors: Record<number, DoorContent>): number {
  let count = 0;
  for (let d = 1; d <= 24; d++) {
    if (isDoorFilled(doors[d])) count++;
  }
  return count;
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function compressImageFile(file: File, maxDimension = 1200): Promise<string> {
  const rawDataUrl = await blobToDataUrl(file);
  if (file.type === 'image/svg+xml') return rawDataUrl;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export function parseImportedCalendarJson(jsonText: string): CalendarState {
  const parsed = JSON.parse(jsonText) as Partial<CalendarState>;
  if (!parsed || typeof parsed !== 'object' || !parsed.doors) {
    throw new Error('El archivo no tiene un formato válido de calendario.');
  }
  return normalizeState(parsed);
}

