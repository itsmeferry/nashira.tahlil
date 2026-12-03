import { useEffect, useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallCard() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onHandleBack = (ev: Event) => {
      ev.preventDefault();
      setShowIOSGuide(false);
    };
    window.addEventListener('nashira-handle-back', onHandleBack);
    return () => window.removeEventListener('nashira-handle-back', onHandleBack);
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  return (
    <div
      className="rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      style={{
        backgroundColor: 'var(--nashira-surface)',
        borderColor: 'var(--nashira-outline)',
        boxShadow: 'var(--nashira-elevation-1)',
      }}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          <Smartphone className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="font-semibold text-sm">Pasang Aplikasi NASHIRA (PWA)</div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
            {isInstallable
              ? 'Pasang ke layar utama HP agar akses Yasin, Tahlil, dan pengingat sholat berjalan luring seperti aplikasi native.'
              : isIOS
                ? 'Tambahkan NASHIRA ke Layar Utama Safari untuk akses cepat secara luring.'
                : 'Service Worker luring aktif. Gunakan menu browser "Tambahkan ke layar utama / Install app" bila belum terpasang.'}
          </p>
        </div>
      </div>

      {isInstallable ? (
        <button
          type="button"
          onClick={() => {
            void install();
          }}
          className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
          style={{
            backgroundColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary)',
          }}
        >
          <Download className="w-4 h-4" />
          <span>Install App</span>
        </button>
      ) : isIOS ? (
        <>
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            Panduan iOS
          </button>

          {showIOSGuide && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Pasang NASHIRA di iPhone / iPad"
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              style={{ backgroundColor: 'rgba(0,0,0,0.52)' }}
              onClick={() => setShowIOSGuide(false)}
            >
              <div
                className="w-full max-w-sm rounded-3xl border p-6 space-y-4"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                  boxShadow: 'var(--nashira-elevation-3)',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold">Pasang di iPhone / iPad</h3>
                  <button
                    type="button"
                    onClick={() => setShowIOSGuide(false)}
                    aria-label="Tutup"
                    className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <ol className="text-sm space-y-2 list-decimal list-inside" style={{ color: 'var(--nashira-text-muted)' }}>
                  <li>
                    Ketuk tombol <strong>Bagikan (Share)</strong> di bilah bawah Safari.
                  </li>
                  <li>
                    Gulir ke bawah lalu pilih <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
                  </li>
                </ol>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-full min-h-[42px] rounded-xl text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  Mengerti
                </button>
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-4 z-40 flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-md"
      style={{
        backgroundColor: 'var(--nashira-surface-high)',
        borderColor: 'var(--nashira-primary)',
        color: 'var(--nashira-text)',
      }}
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
      <span>Mode Luring · Jadwal &amp; Bacaan tetap aktif</span>
    </div>
  );
}
