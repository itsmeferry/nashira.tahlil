export interface BiometricAvailabilityResult {
  available: boolean;
  reason?: 'not-native' | 'no-hardware' | 'not-enrolled' | 'unavailable';
  message: string;
}

export interface BiometricVerifyResult {
  ok: boolean;
  cancelled?: boolean;
  unavailable?: boolean;
  message: string;
}

interface NashiraAndroidBiometricBridge {
  isAvailable?: () => boolean;
  getAvailabilityStatus?: () => string;
  verifyIdentity?: (title: string, subtitle: string, cancelLabel: string) => void;
}

interface NativeBiometricEventDetail {
  ok?: boolean;
  cancelled?: boolean;
  errorCode?: number;
  message?: string;
}

interface CapacitorBiometricPlugin {
  isAvailable?: () => Promise<{ isAvailable?: boolean; errorCode?: number }>;
  verifyIdentity?: (options?: {
    reason?: string;
    title?: string;
    subtitle?: string;
    negativeButtonText?: string;
  }) => Promise<void>;
}

const BIOMETRIC_EVENT_NAME = 'nashira-native-biometric';
let graceUntilMs = 0;

/**
 * Marks a short grace window so returning from external system dialogs
 * (OAuth, camera, file picker) does not immediately re-lock the app.
 */
export function markBiometricGracePeriod(durationMs = 8000): void {
  graceUntilMs = Math.max(graceUntilMs, Date.now() + durationMs);
}

export function isWithinBiometricGracePeriod(): boolean {
  return Date.now() < graceUntilMs;
}

function getAndroidBiometricBridge(): NashiraAndroidBiometricBridge | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    NashiraAndroidBiometric?: NashiraAndroidBiometricBridge;
  };
  const bridge = win.NashiraAndroidBiometric;
  if (!bridge || typeof bridge.verifyIdentity !== 'function') return null;
  return bridge;
}

function getCapacitorBiometricPlugin(): CapacitorBiometricPlugin | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    Capacitor?: {
      isNativePlatform?: () => boolean;
      Plugins?: {
        NativeBiometric?: CapacitorBiometricPlugin;
      };
    };
  };
  if (!win.Capacitor?.isNativePlatform?.()) return null;
  const plugin = win.Capacitor.Plugins?.NativeBiometric;
  if (!plugin || typeof plugin.verifyIdentity !== 'function') return null;
  return plugin;
}

export async function checkBiometricAvailability(): Promise<BiometricAvailabilityResult> {
  const androidBridge = getAndroidBiometricBridge();
  if (androidBridge) {
    try {
      const status =
        typeof androidBridge.getAvailabilityStatus === 'function'
          ? androidBridge.getAvailabilityStatus()
          : androidBridge.isAvailable?.()
            ? 'available'
            : 'unavailable';

      if (status === 'available') {
        return {
          available: true,
          message: 'Biometrik perangkat siap digunakan.',
        };
      }
      if (status === 'not-enrolled') {
        return {
          available: false,
          reason: 'not-enrolled',
          message: 'Belum ada sidik jari atau wajah terdaftar di pengaturan HP Anda.',
        };
      }
      if (status === 'no-hardware') {
        return {
          available: false,
          reason: 'no-hardware',
          message: 'Perangkat ini belum mendukung sensor sidik jari atau wajah.',
        };
      }
      return {
        available: false,
        reason: 'unavailable',
        message: 'Biometrik sedang tidak tersedia. Gunakan App Passcode (PIN).',
      };
    } catch {
      return {
        available: false,
        reason: 'unavailable',
        message: 'Tidak dapat memeriksa sensor biometrik perangkat.',
      };
    }
  }

  const capPlugin = getCapacitorBiometricPlugin();
  if (capPlugin?.isAvailable) {
    try {
      const res = await capPlugin.isAvailable();
      if (res?.isAvailable) {
        return { available: true, message: 'Biometrik perangkat siap digunakan.' };
      }
      return {
        available: false,
        reason: 'not-enrolled',
        message: 'Sensor biometrik belum aktif atau belum terdaftar di perangkat ini.',
      };
    } catch {
      return {
        available: false,
        reason: 'unavailable',
        message: 'Biometrik tidak tersedia di perangkat ini.',
      };
    }
  }

  return {
    available: false,
    reason: 'not-native',
    message: 'Fitur biometrik khusus aplikasi Android. Gunakan App Passcode (PIN) di browser.',
  };
}

export async function verifyBiometricIdentity(options?: {
  title?: string;
  subtitle?: string;
  cancelLabel?: string;
}): Promise<BiometricVerifyResult> {
  const title = options?.title ?? 'Verifikasi Identitas';
  const subtitle = options?.subtitle ?? 'Pindai sidik jari atau wajah untuk melanjutkan';
  const cancelLabel = options?.cancelLabel ?? 'Gunakan PIN';

  const androidBridge = getAndroidBiometricBridge();
  if (androidBridge) {
    const avail = await checkBiometricAvailability();
    if (!avail.available) {
      return {
        ok: false,
        unavailable: true,
        message: avail.message,
      };
    }

    return new Promise((resolve) => {
      let settled = false;
      const finish = (result: BiometricVerifyResult) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        window.removeEventListener(BIOMETRIC_EVENT_NAME, handleEvent as EventListener);
        resolve(result);
      };

      const handleEvent = (ev: Event) => {
        const detail = (ev as CustomEvent<NativeBiometricEventDetail>).detail ?? {};
        if (detail.ok) {
          finish({ ok: true, message: 'Verifikasi biometrik berhasil.' });
        } else if (detail.cancelled) {
          finish({
            ok: false,
            cancelled: true,
            message: detail.message || 'Verifikasi biometrik dibatalkan.',
          });
        } else {
          finish({
            ok: false,
            message: detail.message || 'Verifikasi biometrik gagal. Silakan coba lagi.',
          });
        }
      };

      const timer = window.setTimeout(() => {
        finish({
          ok: false,
          cancelled: true,
          message: 'Waktu verifikasi biometrik habis.',
        });
      }, 60_000);

      window.addEventListener(BIOMETRIC_EVENT_NAME, handleEvent as EventListener);
      try {
        markBiometricGracePeriod(10_000);
        androidBridge.verifyIdentity?.(title, subtitle, cancelLabel);
      } catch {
        finish({
          ok: false,
          unavailable: true,
          message: 'Gagal membuka dialog biometrik perangkat.',
        });
      }
    });
  }

  const capPlugin = getCapacitorBiometricPlugin();
  if (capPlugin?.verifyIdentity) {
    try {
      markBiometricGracePeriod(10_000);
      await capPlugin.verifyIdentity({
        title,
        subtitle,
        reason: subtitle,
        negativeButtonText: cancelLabel,
      });
      return { ok: true, message: 'Verifikasi biometrik berhasil.' };
    } catch {
      return {
        ok: false,
        cancelled: true,
        message: 'Verifikasi biometrik dibatalkan atau tidak dikenali.',
      };
    }
  }

  return {
    ok: false,
    unavailable: true,
    message: 'Fitur biometrik khusus aplikasi Android. Gunakan App Passcode (PIN) di browser.',
  };
}
