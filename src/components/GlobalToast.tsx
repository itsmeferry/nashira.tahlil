import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface GlobalToastOptions {
  durationMs?: number;
  tone?: 'default' | 'error';
  /** Offset from bottom on mobile; default sits cleanly above floating pill navbar. */
  bottomOffset?: 'navbar' | 'safe';
}

interface GlobalToastDetail {
  id: number;
  message: string;
  durationMs: number;
  tone: 'default' | 'error';
  bottomOffset: 'navbar' | 'safe';
}

const TOAST_EVENT_NAME = 'nashira-global-toast';
let toastSeq = 0;

/**
 * Triggers a single unified bottom toast rendered via React Portal into `document.body`.
 * Replaces any active toast immediately so messages never stack or cover menu cards.
 */
export function showGlobalToast(message: string, options?: GlobalToastOptions): void {
  if (typeof window === 'undefined' || !message.trim()) return;
  toastSeq += 1;
  const detail: GlobalToastDetail = {
    id: toastSeq,
    message: message.trim(),
    durationMs: options?.durationMs ?? 2200,
    tone: options?.tone ?? 'default',
    bottomOffset: options?.bottomOffset ?? 'navbar',
  };
  window.dispatchEvent(new CustomEvent<GlobalToastDetail>(TOAST_EVENT_NAME, { detail }));
}

export function GlobalToastHost() {
  const [activeToast, setActiveToast] = useState<GlobalToastDetail | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleToast = (ev: Event) => {
      const detail = (ev as CustomEvent<GlobalToastDetail>).detail;
      if (!detail || !detail.message) return;
      setActiveToast(detail);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setActiveToast((current) => (current?.id === detail.id ? null : current));
        timerRef.current = null;
      }, detail.durationMs);
    };

    window.addEventListener(TOAST_EVENT_NAME, handleToast as EventListener);
    return () => {
      window.removeEventListener(TOAST_EVENT_NAME, handleToast as EventListener);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!activeToast || typeof document === 'undefined') {
    return null;
  }

  const isError = activeToast.tone === 'error';
  const bottomStyle =
    activeToast.bottomOffset === 'safe'
      ? 'calc(20px + env(safe-area-inset-bottom))'
      : 'calc(92px + env(safe-area-inset-bottom))';

  return createPortal(
    <div
      key={activeToast.id}
      role={isError ? 'alert' : 'status'}
      aria-live="polite"
      data-global-toast="portal"
      className="nashira-auth-enter pointer-events-none fixed left-1/2 -translate-x-1/2 z-[9999] px-4 py-2 rounded-full border text-xs font-semibold leading-snug text-center"
      style={{
        bottom: bottomStyle,
        maxWidth: 'min(92vw, 360px)',
        backgroundColor: isError
          ? 'var(--nashira-danger-container)'
          : 'color-mix(in srgb, var(--nashira-surface-high) 96%, transparent)',
        borderColor: isError
          ? 'var(--nashira-danger)'
          : 'color-mix(in srgb, var(--nashira-primary) 52%, var(--nashira-outline))',
        color: isError ? 'var(--nashira-danger)' : 'var(--nashira-text)',
        boxShadow: 'var(--nashira-elevation-2)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      {activeToast.message}
    </div>,
    document.body
  );
}
