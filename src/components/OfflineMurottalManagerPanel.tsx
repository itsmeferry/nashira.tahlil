import { useEffect, useRef, useState } from 'react';
import { Check, CloudDownload, HardDrive, Trash2, X } from 'lucide-react';
import {
  OFFLINE_MUROTTAL_PACKS,
  deleteOfflineMurottalPack,
  downloadOfflineMurottalPack,
  formatAudioMb,
  loadOfflineMurottalManifest,
  makeOfflinePackKey,
  type OfflineDownloadProgress,
  type OfflineMurottalManifest,
  type OfflineMurottalPackId,
} from '../services/offlineMurottalService';
import { QARI_OPTIONS, resolveValidQariId, type QariId } from '../services/recitationPlayer';
import { Android17ProgressBar } from './Android17Controls';

interface OfflineMurottalManagerPanelProps {
  qariId: QariId | string | undefined;
}

export function OfflineMurottalManagerPanel({ qariId }: OfflineMurottalManagerPanelProps) {
  const safeQari = resolveValidQariId(qariId);
  const activeQari = QARI_OPTIONS.find((q) => q.id === safeQari);

  const [manifest, setManifest] = useState<OfflineMurottalManifest>(loadOfflineMurottalManifest);
  const [downloadingPack, setDownloadingPack] = useState<OfflineMurottalPackId | null>(null);
  const [progress, setProgress] = useState<OfflineDownloadProgress | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const onUpdated = () => setManifest(loadOfflineMurottalManifest());
    window.addEventListener('nashira-offline-murottal-updated', onUpdated);
    return () => window.removeEventListener('nashira-offline-murottal-updated', onUpdated);
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const totalSavedBytes = Object.values(manifest.entries).reduce(
    (sum, e) => sum + (e.totalBytes || 0),
    0
  );

  const handleDownload = async (packId: OfflineMurottalPackId) => {
    if (downloadingPack) return;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setDownloadingPack(packId);
    setStatusMessage(null);
    setProgress({
      packId,
      qariId: safeQari,
      completedAyahs: 0,
      totalAyahs:
        OFFLINE_MUROTTAL_PACKS.find((p) => p.id === packId)?.totalAyahs ?? 1,
      downloadedBytes: 0,
      percent: 0,
    });

    const result = await downloadOfflineMurottalPack(packId, safeQari, {
      signal: ctrl.signal,
      onProgress: (next) => setProgress(next),
    });

    abortRef.current = null;
    setDownloadingPack(null);
    setProgress(null);

    if (result.aborted) {
      setStatusMessage('Unduhan murottal dibatalkan.');
    } else if (!result.ok) {
      setStatusMessage(result.error || 'Gagal mengunduh paket murottal.');
    } else {
      setManifest(loadOfflineMurottalManifest());
      setStatusMessage(
        `Paket selesai diunduh (${formatAudioMb(result.entry?.totalBytes ?? 0)}) untuk pemutaran tanpa internet.`
      );
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  const handleDelete = async (packId: OfflineMurottalPackId) => {
    await deleteOfflineMurottalPack(packId, safeQari);
    setManifest(loadOfflineMurottalManifest());
    setStatusMessage('Cache murottal luring dihapus.');
  };

  return (
    <div
      className="rounded-2xl border p-4 space-y-3"
      style={{
        backgroundColor: 'var(--nashira-surface-container-low)',
        borderColor: 'var(--nashira-outline)',
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-bold flex items-center gap-1.5">
            <HardDrive className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span>Unduh Audio Murottal Luring</span>
          </div>
          <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
            Simpan surah pilihan untuk Qari{' '}
            <strong style={{ color: 'var(--nashira-text)' }}>{activeQari?.name ?? safeQari}</strong>{' '}
            agar tetap berputar tanpa kuota.
          </p>
        </div>
        {totalSavedBytes > 0 && (
          <span
            className="text-[11px] font-bold tabular-nums shrink-0"
            style={{ color: 'var(--nashira-primary)' }}
          >
            {formatAudioMb(totalSavedBytes)}
          </span>
        )}
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border px-3 py-2 text-[11px] font-medium"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          {statusMessage}
        </div>
      )}

      <div className="space-y-2">
        {OFFLINE_MUROTTAL_PACKS.map((pack) => {
          const entry = manifest.entries[makeOfflinePackKey(pack.id, safeQari)];
          const isDownloadingThis = downloadingPack === pack.id;

          return (
            <div
              key={pack.id}
              className="rounded-2xl border p-3 space-y-2"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: entry ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold truncate">{pack.title}</span>
                    {entry && (
                      <Check
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: 'var(--nashira-primary)' }}
                      />
                    )}
                  </div>
                  <div
                    className="text-[11px] truncate"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    {entry
                      ? `Tersimpan luring · ${formatAudioMb(entry.totalBytes)} (${entry.ayahCount} ayat)`
                      : `${pack.subtitle} · ~${pack.estimatedMb} MB`}
                  </div>
                </div>

                {isDownloadingThis ? (
                  <button
                    type="button"
                    onClick={handleCancel}
                    aria-label={`Batalkan unduhan ${pack.title}`}
                    className="nashira-tap min-h-[38px] px-3 rounded-xl border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container)',
                      borderColor: 'var(--nashira-outline)',
                      color: 'var(--nashira-text)',
                    }}
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Batal</span>
                  </button>
                ) : entry ? (
                  <button
                    type="button"
                    onClick={() => {
                      void handleDelete(pack.id);
                    }}
                    aria-label={`Hapus cache ${pack.title}`}
                    className="nashira-tap min-h-[38px] px-3 rounded-xl border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container)',
                      borderColor: 'var(--nashira-outline)',
                      color: 'var(--nashira-text-muted)',
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={Boolean(downloadingPack)}
                    onClick={() => {
                      void handleDownload(pack.id);
                    }}
                    className="nashira-tap min-h-[38px] px-3 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 shrink-0"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    <CloudDownload className="w-3.5 h-3.5" />
                    <span>Unduh</span>
                  </button>
                )}
              </div>

              {isDownloadingThis && progress && (
                <div className="space-y-1">
                  <Android17ProgressBar
                    percent={progress.percent}
                    height="sm"
                  />
                  <div
                    className="flex justify-between text-[10px] tabular-nums"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    <span>
                      Ayat {progress.completedAyahs}/{progress.totalAyahs}
                    </span>
                    <span>
                      {progress.percent}% · {formatAudioMb(progress.downloadedBytes)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
