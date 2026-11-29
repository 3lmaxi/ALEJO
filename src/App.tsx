import { useEffect, useRef, useState } from 'react';
import { CustomizeModal } from './components/CustomizeModal';
import { DoorEditorModal } from './components/DoorEditorModal';
import { EditorView, type CloudSyncStatus } from './components/EditorView';
import { RecipientView } from './components/RecipientView';
import { SendModal } from './components/SendModal';
import { createInitialCalendarState } from './data/prompts';
import { isSupabaseConfigured } from './lib/supabase';
import type { AppMode, CalendarSettings, CalendarState, DoorContent } from './types/calendar';
import {
  ensureCloudMeta,
  loadCalendarFromCloud,
  markCloudDoorOpened,
  syncCalendarToCloud,
} from './utils/cloudSync';
import { isDoorFilled, loadCalendarState, saveCalendarState } from './utils/storage';

export function App() {
  const [state, setState] = useState<CalendarState>(() => createInitialCalendarState());
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>(
    isSupabaseConfigured ? 'syncing' : 'local'
  );
  const [mode, setMode] = useState<AppMode>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('regalo')) return 'recipient';
    }
    return 'editor';
  });

  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isSendOpen, setIsSendOpen] = useState(false);
  const [editingDay, setEditingDay] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const cloudSyncLockRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      if (isSupabaseConfigured && typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const regaloSlug = params.get('regalo');
        const editToken = params.get('edit');

        if (editToken) {
          const cloudState = await loadCalendarFromCloud({ editToken });
          if (mounted && cloudState) {
            setState(cloudState);
            setCloudStatus('synced');
            setIsLoaded(true);
            return;
          }
        } else if (regaloSlug && regaloSlug !== '1') {
          const cloudState = await loadCalendarFromCloud({ shareSlug: regaloSlug });
          if (mounted && cloudState) {
            setState(cloudState);
            setCloudStatus('synced');
            setIsLoaded(true);
            return;
          }
        }
      }

      const loaded = await loadCalendarState();
      if (mounted) {
        const meta = ensureCloudMeta(loaded);
        setState({ ...loaded, cloud: meta });
        setCloudStatus(isSupabaseConfigured ? 'syncing' : 'local');
        setIsLoaded(true);
      }
    };

    void init();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    const timeout = window.setTimeout(async () => {
      setIsSaving(true);
      try {
        await saveCalendarState(state);
        if (isSupabaseConfigured && mode === 'editor' && !cloudSyncLockRef.current) {
          cloudSyncLockRef.current = true;
          setCloudStatus('syncing');
          try {
            const meta = await syncCalendarToCloud(state);
            if (meta && !state.cloud?.id) {
              setState((prev) => ({ ...prev, cloud: meta }));
            }
            setCloudStatus('synced');
          } catch {
            setCloudStatus('error');
          } finally {
            cloudSyncLockRef.current = false;
          }
        }
      } finally {
        setIsSaving(false);
      }
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [state, isLoaded, mode]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const handleUpdateSettings = (settings: CalendarSettings) => {
    setState((prev) => ({ ...prev, settings }));
  };

  const handleUpdateDoor = (day: number, updated: DoorContent) => {
    setState((prev) => ({
      ...prev,
      doors: {
        ...prev.doors,
        [day]: updated,
      },
    }));
  };

  const handleContinueFilling = () => {
    for (let d = 1; d <= 24; d++) {
      if (!isDoorFilled(state.doors[d])) {
        setEditingDay(d);
        return;
      }
    }
    setEditingDay(1);
  };

  const handleSaveEditLink = async () => {
    const meta = ensureCloudMeta(state);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('regalo');
      if (isSupabaseConfigured) {
        url.searchParams.set('edit', meta.editToken);
      }
      await navigator.clipboard.writeText(url.toString());
      showToast('Enlace de edición copiado al portapapeles');
    } catch {
      showToast('Tu progreso está guardado automáticamente en este navegador');
    }
  };

  const handleMarkDoorOpened = (day: number) => {
    setState((prev) => {
      if (prev.openedDoors.includes(day)) return prev;
      const nextOpened = [...prev.openedDoors, day];
      if (isSupabaseConfigured && prev.cloud?.shareSlug) {
        void markCloudDoorOpened(prev.cloud.shareSlug, nextOpened);
      }
      return { ...prev, openedDoors: nextOpened };
    });
  };

  return (
    <>
      {mode === 'editor' ? (
        <EditorView
          state={state}
          isSaving={isSaving}
          cloudStatus={cloudStatus}
          onOpenCustomize={() => setIsCustomizeOpen(true)}
          onOpenPreview={() => setMode('preview')}
          onOpenSend={() => setIsSendOpen(true)}
          onSelectDoor={(day) => setEditingDay(day)}
          onContinueFilling={handleContinueFilling}
          onSaveEditLink={handleSaveEditLink}
          onScrollTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        />
      ) : (
        <RecipientView
          state={state}
          isPreviewBannerVisible={mode === 'preview'}
          onBackToEditor={() => setMode('editor')}
          onMarkDoorOpened={handleMarkDoorOpened}
        />
      )}

      <CustomizeModal
        isOpen={isCustomizeOpen}
        settings={state.settings}
        onUpdateSettings={handleUpdateSettings}
        onClose={() => setIsCustomizeOpen(false)}
      />

      <DoorEditorModal
        day={editingDay}
        door={editingDay !== null ? state.doors[editingDay] : null}
        onUpdateDoor={handleUpdateDoor}
        onNavigateDay={(nextDay) => setEditingDay(nextDay)}
        onClose={() => setEditingDay(null)}
      />

      <SendModal
        isOpen={isSendOpen}
        state={state}
        onClose={() => setIsSendOpen(false)}
        onEnterCleanRecipientMode={() => setMode('recipient')}
        onImportState={(imported) => {
          setState(imported);
          showToast('Calendario importado y guardado');
        }}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#4A0916] px-5 py-2.5 text-xs font-semibold text-[#FAF5EE] shadow-lg"
        >
          {toast}
        </div>
      )}
    </>
  );
}

export default App;
