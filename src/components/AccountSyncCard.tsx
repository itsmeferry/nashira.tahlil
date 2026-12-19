import { useState } from 'react';
import { CloudOff, Lock, ShieldCheck, UserRound } from 'lucide-react';

interface AccountSyncCardProps {
  language: string;
  onOpenBackup: () => void;
}

/**
 * Optional Account & Google Sign-In UI (Offline-First).
 * Intentionally never mocks authentication or creates fake tokens; transparently
 * informs users that cloud sync is not yet connected while keeping local AES-GCM
 * backups and offline Majelis schedule bundles ready right away.
 */
export function AccountSyncCard({ language, onOpenBackup }: AccountSyncCardProps) {
  const isEn = language === 'EN';
  const [showGoogleInfo, setShowGoogleInfo] = useState(false);

  return (
    <section
      aria-label={isEn ? 'Account and Majelis Sync' : 'Akun dan Sinkronisasi Majelis'}
      className="rounded-3xl border p-4 sm:p-5 space-y-3.5"
      style={{
        backgroundColor: 'var(--nashira-surface)',
        borderColor: 'var(--nashira-outline)',
        boxShadow: 'var(--nashira-elevation-1)',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--nashira-surface-container-high)',
              color: 'var(--nashira-primary)',
            }}
          >
            <UserRound className="w-5 h-5" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-bold text-sm">
                {isEn ? 'Account & Majelis Sync' : 'Akun & Sinkronisasi Majelis'}
              </h2>
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                style={{
                  backgroundColor: 'var(--nashira-secondary-container)',
                  color: 'var(--nashira-on-secondary-container)',
                }}
              >
                <CloudOff className="w-3 h-3 shrink-0" />
                <span>{isEn ? 'Local Mode' : 'Mode Lokal'}</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              {isEn
                ? 'Optional sign-in for future Majelis schedule sync. Daily worship remains 100% open offline without an account.'
                : 'Login bersifat opsional untuk persiapan sinkronisasi jadwal majelis. Semua ibadah & bacaan tetap 100% terbuka tanpa akun.'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={() => setShowGoogleInfo((prev) => !prev)}
          aria-expanded={showGoogleInfo}
          className="nashira-tap flex-1 min-h-[44px] px-4 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-2.5 cursor-pointer"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text)',
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="w-4 h-4 shrink-0"
          >
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.18 3.54-8.87Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.57.38-2.29V6.62H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.99-3.09Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.99 3.09c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>{isEn ? 'Continue with Google' : 'Masuk dengan Google'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenBackup}
          className="nashira-tap min-h-[44px] px-4 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>{isEn ? 'Encrypted Backup' : 'Backup Terenkripsi'}</span>
        </button>
      </div>

      {showGoogleInfo && (
        <div
          role="status"
          className="nashira-sheet-enter rounded-2xl border p-3.5 text-xs leading-relaxed space-y-2"
          style={{
            backgroundColor: 'var(--nashira-surface-container-low)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-text)',
          }}
        >
          <div className="flex items-center gap-1.5 font-bold" style={{ color: 'var(--nashira-primary)' }}>
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              {isEn
                ? 'Offline-First Release Candidate'
                : 'Tahap Offline-First (Cloud Belum Aktif)'}
            </span>
          </div>
          <p style={{ color: 'var(--nashira-text-muted)' }}>
            {isEn
              ? 'Google Sign-In cloud sync is not connected in v1.0.1-rc yet. Your data stays 100% private on this device. To share Majelis schedules with other members now, open Community → Offline Sync to send an encrypted schedule bundle via WhatsApp or file.'
              : 'Koneksi cloud untuk Masuk dengan Google belum diaktifkan pada rilis v1.0.1-rc ini sehingga seluruh data Anda tetap 100% privat di perangkat. Untuk berbagi jadwal majelis antar-anggota sekarang, buka tab Komunitas → Sinkronisasi Offline lalu kirim paket jadwal terenkripsi lewat WhatsApp atau berkas.'}
          </p>
        </div>
      )}
    </section>
  );
}
