import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Bell, CheckCircle2, Heart, WifiOff, X } from 'lucide-react';

export type GlobalToastTone = 'default' | 'success' | 'error' | 'warning';
export type GlobalToastIcon = 'auto' | 'none' | 'check' | 'error' | 'offline' | 'heart' | 'bell';

export interface GlobalToastAction {
  label: string;
  onClick: () => void;
}

export interface GlobalToastOptions {
  /** Optional bold first line. Defaults to the first sentence of a long message. */
  title?: string;
  /** Optional muted second line under the title. */
  subtitle?: string;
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
  title?: string;
  subtitle?: string;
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
    title: options?.title?.trim() || undefined,
    subtitle: options?.subtitle?.trim() || undefined,
    durationMs: options?.durationMs ?? (hasAction || message.trim().length > 80 ? 4200 : 2600),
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
  if (icon === 'heart') return Heart;
  if (icon === 'bell') return Bell;
  if (tone === 'error' || tone === 'warning') return AlertCircle;
  if (tone === 'success') return CheckCircle2;
  return Bell;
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
  const hasAction = Boolean(activeToast.action);
  const IconComp = resolveToastIcon(activeToast.tone, activeToast.icon);

  const bottomStyle =
    activeToast.bottomOffset === 'safe'
      ? 'calc(18px + env(safe-area-inset-bottom))'
      : 'calc(86px + env(safe-area-inset-bottom))';

  // Long single-string messages split into title + subtitle at the first
  // sentence so the card never becomes a centered oval of wrapped text.
  const sentenceSplit = activeToast.message.match(/^(.{8,64}?[.!?])\s+(.+)$/s);
  const title =
    activeToast.title ??
    (sentenceSplit && activeToast.message.length > 48 ? sentenceSplit[1] : activeToast.message);
  const subtitle =
    activeToast.subtitle ??
    (sentenceSplit && activeToast.message.length > 48 && !activeToast.title
      ? sentenceSplit[2]
      : undefined);

  const dismiss = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setActiveToast(null);
  };

  return createPortal(
    <div
      key={activeToast.id}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      aria-label={activeToast.message}
      data-global-toast="portal"
      data-toast-kind={hasAction ? 'snackbar' : 'toast'}
      className="nashira-modal-enter nashira-global-toast pointer-events-auto fixed left-4 right-4 z-[9999] mx-auto flex max-w-[430px] items-start gap-3 p-3.5 text-left"
      style={{
        bottom: bottomStyle,
        backgroundColor: 'var(--nashira-surface)',
        color: 'var(--nashira-text)',
      }}
    >
      {IconComp && (
        <span
          className="nashira-icon-badge"
          style={
            isError
              ? {
                  backgroundColor: 'var(--nashira-danger-container)',
                  color: 'var(--nashira-danger)',
                }
              : undefined
          }
          aria-hidden="true"
        >
          <IconComp className="h-[18px] w-[18px]" strokeWidth={2.1} />
        </span>
      )}
      <span className="min-w-0 flex-1 pt-0.5">
        <span className="block text-[14px] font-bold leading-snug">{title}</span>
        {subtitle && (
          <span
            className="mt-0.5 block text-[12px] leading-relaxed"
            style={{ color: 'var(--nashira-text-muted)' }}
          >
            {subtitle}
          </span>
        )}
        {activeToast.action && (
          <button
            type="button"
            data-toast-action-btn="true"
            onClick={() => {
              const fn = activeToast.action?.onClick;
              dismiss();
              fn?.();
            }}
            className="nashira-tap mt-2 cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-bold"
            style={{
              backgroundColor: isError ? 'var(--nashira-danger)' : 'var(--nashira-primary)',
              color: isError ? '#ffffff' : 'var(--nashira-on-primary)',
            }}
          >
            {activeToast.action.label}
          </button>
        )}
      </span>
      <button
        type="button"
        data-toast-close-btn="true"
        aria-label="Tutup"
        onClick={dismiss}
        className="nashira-tap -mr-1 -mt-1 shrink-0 cursor-pointer rounded-full p-1.5"
        style={{ color: 'var(--nashira-text-muted)' }}
      >
        <X className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
      </button>
    </div>,
    document.body
  );
}
