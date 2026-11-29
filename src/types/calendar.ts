export type WrapperType = 'envelope' | 'giftbox' | 'door';

export type ThemeType = 'classic-cream' | 'forest-night' | 'festive-burgundy';

export type AppMode = 'editor' | 'preview' | 'recipient';

export interface PhotoItem {
  id: string;
  dataUrl: string;
  name: string;
}

export interface AudioItem {
  dataUrl: string;
  durationSec: number;
  mimeType: string;
  name?: string;
}

export interface VideoItem {
  dataUrl: string;
  name: string;
}

export interface DoorContent {
  day: number;
  letter: string;
  photos: PhotoItem[];
  audio: AudioItem | null;
  video: VideoItem | null;
  songUrl: string;
  voucher: string;
}

export interface CalendarSettings {
  recipientName: string;
  senderName: string;
  wrapper: WrapperType;
  theme: ThemeType;
}

export interface CloudMeta {
  id?: string;
  editToken: string;
  shareSlug: string;
}

export interface CalendarState {
  settings: CalendarSettings;
  doors: Record<number, DoorContent>;
  openedDoors: number[];
  updatedAt: number;
  cloud?: CloudMeta;
}
