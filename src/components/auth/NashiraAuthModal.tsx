import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  markOfflineGuestMode,
  requestPasswordReset,
  resendSignupOtp,
  signInWithEmailAccount,
  signInWithGoogleAccount,
  signUpWithEmailAccount,
  verifySignupOtp,
  type NashiraAuthUser,
} from '../../services/authService';
import { NashiraAuthFlow, type AuthStep } from './NashiraAuthFlow';

export interface NashiraAuthModalProps {
  open: boolean;
  initialStep?: AuthStep;
  onClose: () => void;
  onAuthenticated: (user: NashiraAuthUser, message: string) => void;
  onContinueOffline?: () => void;
  onOpenTerms?: () => void;
}

/**
 * Full-screen Material You wrapper hosting the 3-screen NashiraAuthFlow
 * (Masuk, Buat Akun, Verifikasi Kode OTP) without adding a manual theme toggle
 * or status pill in the header.
 */
export function NashiraAuthModal({
  open,
  initialStep = 'sign-in',
  onClose,
  onAuthenticated,
  onContinueOffline,
  onOpenTerms,
}: NashiraAuthModalProps) {
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    if (!open) {
      setFeedback(null);
      setLoading(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        markOfflineGuestMode(true);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setFeedback(null);
    const res = await signInWithGoogleAccount();
    setLoading(false);
    if (res.ok && res.user) {
      onAuthenticated(res.user, res.message);
      onClose();
    } else {
      setFeedback({ text: res.message, isError: true });
    }
  };

  const handleEmailSignIn = async (payload: { email: string; password: string }) => {
    setLoading(true);
    setFeedback(null);
    const res = await signInWithEmailAccount(payload);
    setLoading(false);
    if (res.ok && res.user) {
      onAuthenticated(res.user, res.message);
      onClose();
    } else {
      setFeedback({ text: res.message, isError: true });
    }
  };

  const handleEmailSignUp = async (payload: { name: string; email: string; password: string }) => {
    setLoading(true);
    setFeedback(null);
    const res = await signUpWithEmailAccount(payload);
    setLoading(false);
    if (!res.ok) {
      setFeedback({ text: res.message, isError: true });
      // Reject so NashiraAuthFlow stays on the sign-up step instead of advancing to OTP
      throw new Error(res.message);
    }
    setFeedback({ text: res.message, isError: false });
  };

  const handleVerifyOtp = async (payload: { email: string; code: string }) => {
    setLoading(true);
    setFeedback(null);
    const res = await verifySignupOtp(payload);
    setLoading(false);
    if (res.ok && res.user) {
      onAuthenticated(res.user, res.message);
      onClose();
    } else {
      setFeedback({ text: res.message, isError: true });
    }
  };

  const handleResendOtp = async (email: string) => {
    const res = await resendSignupOtp(email);
    setFeedback({ text: res.message, isError: !res.ok });
  };

  const handleForgotPassword = async (email: string) => {
    setLoading(true);
    const res = await requestPasswordReset(email);
    setLoading(false);
    setFeedback({ text: res.message, isError: !res.ok });
  };

  const handleOffline = () => {
    markOfflineGuestMode(true);
    onContinueOffline?.();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Autentikasi Akun NASHIRA"
      className="fixed inset-0 z-50 overflow-y-auto"
      style={{ backgroundColor: 'var(--nashira-bg)' }}
    >
      <button
        type="button"
        onClick={handleOffline}
        aria-label="Tutup dan lanjut mode offline"
        className="nashira-glass-circle nashira-tap fixed top-[max(16px,env(safe-area-inset-top))] right-4 z-[60] w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer"
        style={{ color: 'var(--nashira-text)' }}
      >
        <X className="w-5 h-5" />
      </button>

      <NashiraAuthFlow
        initialStep={initialStep}
        loading={loading}
        onGoogleSignIn={handleGoogleSignIn}
        onEmailSignIn={handleEmailSignIn}
        onEmailSignUp={handleEmailSignUp}
        onVerifyOtp={handleVerifyOtp}
        onResendOtp={handleResendOtp}
        onForgotPassword={(email) => {
          void handleForgotPassword(email);
        }}
        onContinueOffline={handleOffline}
        onOpenTerms={onOpenTerms}
      />

      {feedback && (
        <div
          role={feedback.isError ? 'alert' : 'status'}
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] max-w-[calc(100vw-32px)] px-4 py-2.5 rounded-2xl border text-xs font-semibold text-center leading-snug nashira-auth-enter"
          style={{
            backgroundColor: feedback.isError
              ? 'var(--nashira-danger-container)'
              : 'color-mix(in srgb, var(--nashira-surface-high) 96%, transparent)',
            borderColor: feedback.isError
              ? 'var(--nashira-danger)'
              : 'color-mix(in srgb, var(--nashira-primary) 55%, var(--nashira-outline))',
            color: feedback.isError ? 'var(--nashira-danger)' : 'var(--nashira-text)',
            boxShadow: 'var(--nashira-elevation-3)',
          }}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
}
