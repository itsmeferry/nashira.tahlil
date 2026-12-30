import { useEffect, useState } from 'react';
import {
  checkEmailVerification,
  consumeAuthRedirectResult,
  requestPasswordReset,
  resendEmailVerification,
  saveAuthGateDismissed,
  signInWithEmail,
  signInWithFacebook,
  signInWithGoogle,
  signUpWithEmail,
  type NashiraAuthUser,
} from '../../services/authService';
import { markBiometricGracePeriod } from '../../services/biometricService';
import { showGlobalToast } from '../GlobalToast';
import { NashiraAuthFlow, type AuthStep } from './NashiraAuthFlow';

export interface NashiraAuthModalProps {
  open: boolean;
  initialStep?: AuthStep;
  /**
   * When rendered as the front Full-Screen Auth Gate before entering the app,
   * set `isGate={true}` and `showCloseButton={false}` so there is no `X` button
   * and users choose either Login or "Lanjut Tanpa Akun (Mode Offline)".
   */
  isGate?: boolean;
  showCloseButton?: boolean;
  onClose: () => void;
  onAuthenticated: (user: NashiraAuthUser, message: string) => void;
  onContinueOffline?: () => void;
  onOpenTerms?: () => void;
}

/**
 * Full-screen Material You host for the 3-screen NashiraAuthFlow
 * (Masuk, Buat Akun, Verifikasi Email) without a manual theme toggle
 * or status pill in the header.
 */
export function NashiraAuthModal({
  open,
  initialStep = 'sign-in',
  isGate = false,
  showCloseButton = true,
  onClose,
  onAuthenticated,
  onContinueOffline,
  onOpenTerms,
}: NashiraAuthModalProps) {
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);
  const [flowStep, setFlowStep] = useState<AuthStep>(initialStep);
  const [verifyEmail, setVerifyEmail] = useState('');

  useEffect(() => {
    if (!open) {
      setFeedback(null);
      setLoading(false);
      return;
    }
    let active = true;
    void consumeAuthRedirectResult().then((res) => {
      if (!active || !res) return;
      if (res.ok && res.user) {
        onAuthenticated(res.user, res.message);
        onClose();
      } else if (!res.ok) {
        setFeedback({ text: res.message, isError: !res.cancelled });
      }
    });
    return () => {
      active = false;
    };
  }, [open, onAuthenticated, onClose]);

  useEffect(() => {
    if (!open || isGate || !showCloseButton) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const onBack = (e: Event) => {
      if (e.defaultPrevented) return;
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('nashira-handle-back', onBack);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('nashira-handle-back', onBack);
    };
  }, [open, isGate, showCloseButton, onClose]);

  useEffect(() => {
    if (!feedback) return;
    showGlobalToast(feedback.text, {
      tone: feedback.isError ? 'error' : 'default',
      durationMs: feedback.isError ? 4200 : 2400,
      bottomOffset: 'safe',
    });
    setFeedback(null);
  }, [feedback]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    markBiometricGracePeriod(20_000);
    setLoading(true);
    setFeedback(null);
    const res = await signInWithGoogle();
    if (res.redirecting) {
      setFeedback({ text: res.message, isError: false });
      return;
    }
    setLoading(false);
    if (res.ok && res.user) {
      onAuthenticated(res.user, res.message);
      onClose();
    } else {
      setFeedback({ text: res.message, isError: !res.cancelled });
    }
  };

  const handleFacebookSignIn = async () => {
    markBiometricGracePeriod(20_000);
    setLoading(true);
    setFeedback(null);
    const res = await signInWithFacebook();
    if (res.redirecting) {
      setFeedback({ text: res.message, isError: false });
      return;
    }
    setLoading(false);
    if (res.ok && res.user) {
      onAuthenticated(res.user, res.message);
      onClose();
    } else {
      setFeedback({ text: res.message, isError: !res.cancelled });
    }
  };

  const handleEmailSignIn = async (payload: { email: string; password: string }) => {
    setLoading(true);
    setFeedback(null);
    const res = await signInWithEmail(payload.email, payload.password);
    setLoading(false);
    if (res.ok && res.user) {
      onAuthenticated(res.user, res.message);
      onClose();
    } else if (res.needsEmailVerification) {
      setVerifyEmail(payload.email);
      setFlowStep('verify');
      setFeedback({ text: res.message, isError: true });
    } else {
      setFeedback({ text: res.message, isError: true });
    }
  };

  const handleEmailSignUp = async (payload: { name: string; username?: string; email: string; password: string }) => {
    setLoading(true);
    setFeedback(null);
    const res = await signUpWithEmail(payload.name, payload.email, payload.password);
    setLoading(false);
    if (!res.ok) {
      setFeedback({ text: res.message, isError: true });
      // Reject so NashiraAuthFlow stays on the sign-up step instead of advancing to verification
      throw new Error(res.message);
    }
    if (payload.username) {
      try {
        const raw = window.localStorage.getItem('nashira_user_profile_v1');
        const parsed = raw ? JSON.parse(raw) : {};
        window.localStorage.setItem(
          'nashira_user_profile_v1',
          JSON.stringify({ ...parsed, fullName: payload.name, username: payload.username, email: payload.email })
        );
      } catch {
        // Ignore storage errors
      }
    }
    setVerifyEmail(payload.email);
    setFeedback({ text: res.message, isError: false });
  };

  const handleCheckEmailVerification = async () => {
    setLoading(true);
    setFeedback(null);
    const res = await checkEmailVerification();
    setLoading(false);
    if (res.ok && res.user) {
      onAuthenticated(res.user, res.message);
      onClose();
    } else {
      setFeedback({ text: res.message, isError: true });
    }
  };

  const handleResendEmailVerification = async () => {
    const res = await resendEmailVerification();
    setFeedback({ text: res.message, isError: !res.ok });
  };

  const handleForgotPassword = async (email: string) => {
    setLoading(true);
    const res = await requestPasswordReset(email);
    setLoading(false);
    setFeedback({ text: res.message, isError: !res.ok });
  };

  const handleOffline = () => {
    saveAuthGateDismissed('offline');
    onContinueOffline?.();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Autentikasi Akun NASHIRA"
      data-auth-gate={isGate ? 'front' : 'profile'}
      className="fixed inset-0 z-50 overflow-y-auto"
      style={{ backgroundColor: 'var(--nashira-bg)' }}
    >
      {showCloseButton && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Kembali ke Profile"
          className="nashira-glass-circle nashira-tap fixed top-[max(16px,env(safe-area-inset-top))] left-4 z-[60] w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer"
          style={{ color: 'var(--nashira-text)' }}
        >
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
      )}

      <NashiraAuthFlow
        key={flowStep}
        initialStep={flowStep}
        verifyEmail={verifyEmail}
        loading={loading}
        onGoogleSignIn={handleGoogleSignIn}
        onFacebookSignIn={handleFacebookSignIn}
        onEmailSignIn={handleEmailSignIn}
        onEmailSignUp={handleEmailSignUp}
        onCheckEmailVerification={handleCheckEmailVerification}
        onResendEmailVerification={handleResendEmailVerification}
        onForgotPassword={(email) => {
          void handleForgotPassword(email);
        }}
        onContinueOffline={handleOffline}
        onOpenTerms={onOpenTerms}
      />
    </div>
  );
}
