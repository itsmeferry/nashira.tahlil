import { useCallback, useEffect, useRef, useState } from 'react';
import { Fingerprint, KeyRound, Lock } from 'lucide-react';
import { NashiraBrandMark } from './NashiraBrandMark';
import {
  isWithinBiometricGracePeriod,
  verifyBiometricIdentity,
} from '../services/biometricService';
import {
  SECURITY_PREFS_UPDATED_EVENT,
  loadSecurityPreferences,
} from '../services/profileService';

export interface BiometricLockGateProps {
  /** Skip locking while onboarding or auth modal is visible. */
  suppressed?: boolean;
}

function verifyStoredPasscode(input: string, storedHash: string): boolean {
  const digits = input.replace(/\D/g, '');
  if (!digits || !storedHash) return false;
  return `${digits.length}:${digits}` === storedHash;
}

/**
 * Full-screen App Lock Gate triggered on launch and resume from background
 * when Biometric Lock or App Passcode (PIN) is active.
 */
export function BiometricLockGate({ suppressed = false }: BiometricLockGateProps) {
  const [locked, setLocked] = useState(false);
  const [hasBiometric, setHasBiometric] = useState(false);
  const [hasPin, setHasPin] = useState(false);
  const [pinHash, setPinHash] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [usePinMode, setUsePinMode] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const wasBackgroundedRef = useRef(false);
  const initialCheckedRef = useRef(false);

  const attemptBiometric = useCallback(async () => {
    setVerifying(true);
    setStatusMessage('');
    const result = await verifyBiometricIdentity({
      title: 'Buka NASHIRA',
      subtitle: 'Verifikasi sidik jari atau wajah untuk mengakses aplikasi',
      cancelLabel: 'Gunakan PIN',
    });
    setVerifying(false);
    if (result.ok) {
      setLocked(false);
      setPinInput('');
      setStatusMessage('');
      setUsePinMode(false);
      return;
    }
    setStatusMessage(result.message);
    const prefs = loadSecurityPreferences();
    if (prefs.appPasscodeEnabled && prefs.appPasscodeHash) {
      setUsePinMode(true);
    }
  }, []);

  const evaluateLockState = useCallback(
    (autoPrompt: boolean) => {
      if (suppressed) return;
      const prefs = loadSecurityPreferences();
      const bioActive = Boolean(prefs.biometricLock);
      const pinActive = Boolean(prefs.appPasscodeEnabled && prefs.appPasscodeHash);
      setHasBiometric(bioActive);
      setHasPin(pinActive);
      setPinHash(prefs.appPasscodeHash || '');

      if (!bioActive && !pinActive) {
        setLocked(false);
        return;
      }

      setLocked(true);
      setPinInput('');
      setStatusMessage('');
      setUsePinMode(!bioActive && pinActive);

      if (bioActive && autoPrompt) {
        void attemptBiometric();
      }
    },
    [attemptBiometric, suppressed]
  );

  // Check once on initial app launch
  useEffect(() => {
    if (initialCheckedRef.current || suppressed) return;
    initialCheckedRef.current = true;
    evaluateLockState(true);
  }, [evaluateLockState, suppressed]);

  // Immediately clear or sync lock flags when security prefs change in-app
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleSecuritySync = () => {
      const prefs = loadSecurityPreferences();
      const bioActive = Boolean(prefs.biometricLock);
      const pinActive = Boolean(prefs.appPasscodeEnabled && prefs.appPasscodeHash);
      setHasBiometric(bioActive);
      setHasPin(pinActive);
      setPinHash(prefs.appPasscodeHash || '');
      if (!bioActive && !pinActive) {
        setLocked(false);
        setPinInput('');
        setStatusMessage('');
        setUsePinMode(false);
      }
    };
    window.addEventListener(SECURITY_PREFS_UPDATED_EVENT, handleSecuritySync);
    return () => window.removeEventListener(SECURITY_PREFS_UPDATED_EVENT, handleSecuritySync);
  }, []);

  // Re-lock on background -> foreground transitions (with grace window for OAuth/camera)
  useEffect(() => {
    if (typeof window === 'undefined' || suppressed) return;

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        wasBackgroundedRef.current = true;
      } else if (document.visibilityState === 'visible' && wasBackgroundedRef.current) {
        wasBackgroundedRef.current = false;
        if (!isWithinBiometricGracePeriod()) {
          evaluateLockState(true);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    let removeCapListener: (() => void) | null = null;
    const capApp = (
      window as unknown as {
        Capacitor?: {
          Plugins?: {
            App?: {
              addListener?: (
                eventName: string,
                cb: (state: { isActive?: boolean }) => void
              ) => Promise<{ remove: () => void }> | { remove: () => void };
            };
          };
        };
      }
    ).Capacitor?.Plugins?.App;

    if (capApp?.addListener) {
      try {
        const res = capApp.addListener('appStateChange', (state) => {
          if (!state?.isActive) {
            wasBackgroundedRef.current = true;
          } else if (wasBackgroundedRef.current) {
            wasBackgroundedRef.current = false;
            if (!isWithinBiometricGracePeriod()) {
              evaluateLockState(true);
            }
          }
        });
        if (res && typeof (res as Promise<{ remove: () => void }>).then === 'function') {
          void (res as Promise<{ remove: () => void }>).then((handle) => {
            removeCapListener = () => handle.remove();
          });
        } else if (res && typeof (res as { remove: () => void }).remove === 'function') {
          removeCapListener = () => (res as { remove: () => void }).remove();
        }
      } catch {
        // Ignore Capacitor listener errors in non-native environments
      }
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (removeCapListener) removeCapListener();
    };
  }, [evaluateLockState, suppressed]);

  if (!locked || suppressed) return null;

  const handlePinSubmit = () => {
    if (!verifyStoredPasscode(pinInput, pinHash)) {
      setStatusMessage('PIN tidak sesuai. Silakan coba lagi.');
      setPinInput('');
      return;
    }
    setLocked(false);
    setPinInput('');
    setStatusMessage('');
    setUsePinMode(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kunci Aplikasi NASHIRA"
      data-lock-gate="active"
      className="fixed inset-0 z-[9990] flex flex-col items-center justify-center px-6 py-10"
      style={{
        backgroundColor: 'var(--nashira-bg)',
        color: 'var(--nashira-text)',
      }}
    >
      <div className="w-full max-w-[340px] flex flex-col items-center text-center space-y-5">
        <NashiraBrandMark size={64} />

        <div className="space-y-1">
          <div className="inline-flex items-center justify-center gap-1.5">
            <Lock className="w-4 h-4" style={{ color: 'var(--nashira-primary)' }} />
            <h1 className="text-xl font-bold tracking-tight">NASHIRA Terkunci</h1>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
            {usePinMode && hasPin
              ? 'Masukkan App Passcode (PIN) Anda untuk membuka aplikasi.'
              : 'Verifikasi identitas Anda untuk melanjutkan ibadah.'}
          </p>
        </div>

        {statusMessage && (
          <p
            role="alert"
            className="text-xs font-medium px-3.5 py-2 rounded-2xl border w-full"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'color-mix(in srgb, var(--nashira-outline) 65%, transparent)',
              color: 'var(--nashira-text)',
            }}
          >
            {statusMessage}
          </p>
        )}

        {usePinMode && hasPin ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handlePinSubmit();
            }}
            className="w-full space-y-3"
          >
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="PIN 4–6 digit"
              aria-label="Masukkan App Passcode PIN"
              className="nashira-profile-input w-full h-[50px] px-4 text-center text-lg font-bold tracking-[0.35em]"
            />
            <button
              type="submit"
              className="nashira-tap w-full h-[48px] rounded-full text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              Buka dengan PIN
            </button>
            {hasBiometric && (
              <button
                type="button"
                disabled={verifying}
                onClick={() => {
                  setUsePinMode(false);
                  void attemptBiometric();
                }}
                className="nashira-tap w-full h-[44px] rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2 border cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'color-mix(in srgb, var(--nashira-outline) 60%, transparent)',
                  color: 'var(--nashira-text)',
                }}
              >
                <Fingerprint className="w-4 h-4" style={{ color: 'var(--nashira-primary)' }} />
                <span>Coba Lagi Biometrik</span>
              </button>
            )}
          </form>
        ) : (
          <div className="w-full space-y-3">
            {hasBiometric && (
              <button
                type="button"
                disabled={verifying}
                onClick={() => void attemptBiometric()}
                className="nashira-tap w-full h-[50px] rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                <Fingerprint className="w-5 h-5" />
                <span>{verifying ? 'Memverifikasi…' : 'Coba Lagi Biometrik'}</span>
              </button>
            )}
            {hasPin && (
              <button
                type="button"
                onClick={() => setUsePinMode(true)}
                className="nashira-tap w-full h-[44px] rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2 border cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'color-mix(in srgb, var(--nashira-outline) 60%, transparent)',
                  color: 'var(--nashira-text)',
                }}
              >
                <KeyRound className="w-4 h-4" style={{ color: 'var(--nashira-primary)' }} />
                <span>Gunakan App Passcode (PIN)</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
