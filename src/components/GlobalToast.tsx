import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, WifiOff } from 'lucide-react';

export type GlobalToastTone = 'default' | 'success' | 'error' | 'warning';
export type GlobalToastIcon = 'auto' | 'none' | 'check' | 'error' | 'offline';

export interface GlobalToastAction {
  label: string;
  onClick: () => void;
}

export interface GlobalToastOptions {
  durationMs?: number;
  tone?: GlobalToastTone;
  /** Optional icon — shown only when it improves recognition. Defaults to 'none' for neutral toasts. */
  icon?: GlobalToastIcon;
  /** When set, renders as an interactive Material 3 snackbar with a follow-up action button. */
  action?: GlobalToastAction;
  /** Offset from bottom on mobile; default sits cleanly above floating pill navbar. */
  bottomOffset?: 'navbar' | 'safe';
}

interface GlobalToastDetail {
  id: number;
  message: string;
  durationMs: number;
  tone: GlobalToastTone;
  icon: GlobalToastIcon;
  action?: GlobalToastAction;
  bottomOffset: 'navbar' | 'safe';
}

const TOAST_EVENT_NAME = 'nashira-global-toast';
let toastSeq = 0;

/**
 * Triggers a compact unified bottom toast/snackbar rendered via React Portal into `document.body`.
 * Replaces any active notification immediately so messages never stack or cover navigation/content.
 */
export function showGlobalToast(message: string, options?: GlobalToastOptions): void {
  if (typeof window === 'undefined' || !message.trim()) return;
  toastSeq += 1;
  const hasAction = Boolean(options?.action);
  const detail: GlobalToastDetail = {
    id: toastSeq,
    message: message.trim(),
    durationMs: options?.durationMs ?? (hasAction ? 4200 : 2100),
    tone: options?.tone ?? 'default',
    icon: options?.icon ?? 'auto',
    action: options?.action,
    bottomOffset: options?.bottomOffset ?? 'navbar',
  };
  window.dispatchEvent(new CustomEvent<GlobalToastDetail>(TOAST_EVENT_NAME, { detail }));
}

function resolveToastIcon(tone: GlobalToastTone, icon: GlobalToastIcon) {
  if (icon === 'none') return null;
  if (icon === 'check') return CheckCircle2;
  if (icon === 'error') return AlertCircle;
  if (icon === 'offline') return WifiOff;
  // auto: only show icon when it genuinely speeds recognition
  if (tone === 'error') return AlertCircle;
  if (tone === 'success') return CheckCircle2;
  return null;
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
  const isWarning = activeToast.tone === 'warning';
  const hasAction = Boolean(activeToast.action);
  const IconComp = resolveToastIcon(activeToast.tone, activeToast.icon);

  const bottomStyle =
    activeToast.bottomOffset === 'safe'
      ? 'calc(18px + env(safe-area-inset-bottom))'
      : 'calc(74px + env(safe-area-inset-bottom))';

  const bgColor = isError
    ? 'var(--nashira-danger-container)'
    : isWarning
      ? 'color-mix(in srgb, #f59e0b 16%, var(--nashira-surface))'
      : 'var(--nashira-primary-container)';
  const borderColor = isError
    ? 'color-mix(in srgb, var(--nashira-danger) 65%, transparent)'
    : isWarning
      ? 'color-mix(in srgb, #d97706 48%, transparent)'
      : 'color-mix(in srgb, var(--nashira-primary) 50%, transparent)';
  const textColor = isError
    ? 'var(--nashira-danger)'
    : isWarning
      ? 'var(--nashira-text)'
      : 'var(--nashira-on-primary-container)';

  return createPortal(
    <div
      key={activeToast.id}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      data-global-toast="portal"
      data-toast-kind={hasAction ? 'snackbar' : 'toast'}
      className={`nashira-modal-enter fixed left-1/2 -translate-x-1/2 z-[9999] inline-flex items-center justify-center gap-1.5 border text-[11.5px] font-semibold leading-snug tracking-tight ${
        hasAction
          ? 'pointer-events-auto rounded-full pl-3 pr-1.5 py-1'
          : 'pointer-events-none rounded-full px-3 py-1 text-center'
      }`}
      style={{
        bottom: bottomStyle,
        maxWidth: 'min(78vw, 240px)',
        backgroundColor: bgColor,
        borderColor,
        color: textColor,
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.14), var(--nashira-elevation-1)',
      }}
    >
      {IconComp && (
        <IconComp
          className="w-3 h-3 shrink-0"
          strokeWidth={2.25}
          aria-hidden="true"
        />
      )}
      <span className={hasAction ? 'text-left' : 'text-center'}>
        {activeToast.message}
      </span>
      {activeToast.action && (
        <button
          type="button"
          data-toast-action-btn="true"
          onClick={() => {
            const fn = activeToast.action?.onClick;
            if (timerRef.current !== null) {
              window.clearTimeout(timerRef.current);
              timerRef.current = null;
            }
            setActiveToast(null);
            fn?.();
          }}
          className="nashira-tap shrink-0 ml-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold cursor-pointer"
          style={{
            backgroundColor: isError ? 'var(--nashira-danger)' : 'var(--nashira-primary)',
            color: isError ? '#ffffff' : 'var(--nashira-on-primary)',
          }}
        >
          {activeToast.action.label}
        </button>
      )}
    </div>,
    document.body
  );
}
