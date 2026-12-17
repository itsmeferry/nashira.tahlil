import { useCallback, useEffect, useState } from 'react';
import {
  formatQuietModeRemaining,
  loadQuietModeState,
  setQuietModePreset,
  type QuietModePreset,
  type QuietModeState,
} from '../services/prayerNotificationService';

export function useQuietMode() {
  const [state, setState] = useState<QuietModeState>(() => loadQuietModeState());
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncState = () => {
      const now = Date.now();
      setNowMs(now);
      setState(loadQuietModeState(now));
    };

    const onCustomSync = (ev: Event) => {
      const detail = (ev as CustomEvent<QuietModeState>).detail;
      if (detail) {
        setNowMs(Date.now());
        setState(detail);
      } else {
        syncState();
      }
    };

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === null || ev.key === 'nashira_quiet_mode_v1') {
        syncState();
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncState();
      }
    };

    window.addEventListener('nashira-quiet-mode-sync', onCustomSync);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisibility);
    const timer = window.setInterval(syncState, 15_000);

    return () => {
      window.removeEventListener('nashira-quiet-mode-sync', onCustomSync);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(timer);
    };
  }, []);

  const activatePreset = useCallback((preset: QuietModePreset) => {
    const next = setQuietModePreset(true, preset);
    setNowMs(Date.now());
    setState(next);
  }, []);

  const disableQuietMode = useCallback(() => {
    const next = setQuietModePreset(false);
    setNowMs(Date.now());
    setState(next);
  }, []);

  const toggleQuietMode = useCallback((defaultPreset: QuietModePreset = '2h') => {
    const current = loadQuietModeState();
    const next = setQuietModePreset(!current.enabled, defaultPreset);
    setNowMs(Date.now());
    setState(next);
  }, []);

  return {
    quietMode: state,
    remainingLabel: formatQuietModeRemaining(state, nowMs),
    activatePreset,
    disableQuietMode,
    toggleQuietMode,
  };
}
