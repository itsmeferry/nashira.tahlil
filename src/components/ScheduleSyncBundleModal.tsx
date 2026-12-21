import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Copy, Download, FileUp, Lock, Share2, ShieldCheck, X } from 'lucide-react';
import type {
  ActivityHistoryRecord,
  Officer,
  OfficerRoleKey,
  RoleRotationQueue,
  TahlilSchedule,
} from '../../shared/domain/models';
import {
  buildScheduleShareBundle,
  decryptJsonPayload,
  detectEncryptedEnvelope,
  formatScheduleBundleShareSummary,
  mergeScheduleShareBundle,
  parseScheduleShareBundle,
  serializeScheduleBundleWithOptionalEncryption,
  type EncryptedBackupEnvelope,
  type ScheduleShareBundle,
} from '../services/cryptoBackupService';

interface ScheduleSyncBundleModalProps {
  open: boolean;
  onClose: () => void;
  workspaceName: string;
  workspaceDescription?: string;
  officers: Officer[];
  schedules: TahlilSchedule[];
  history: ActivityHistoryRecord[];
  queues: Record<OfficerRoleKey, RoleRotationQueue>;
  onApplyMergedBundle: (merged: {
    officers: Officer[];
    schedules: TahlilSchedule[];
    addedOfficersCount: number;
    addedSchedulesCount: number;
    updatedSchedulesCount: number;
  }) => void;
}

export function ScheduleSyncBundleModal({
  open,
  onClose,
  workspaceName,
  workspaceDescription,
  officers,
  schedules,
  history,
  queues,
  onApplyMergedBundle,
}: ScheduleSyncBundleModalProps) {
  const [exportPass, setExportPass] = useState('');
  const [exporting, setExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [pendingEnvelope, setPendingEnvelope] = useState<EncryptedBackupEnvelope | null>(null);
  const [importPass, setImportPass] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [pendingBundle, setPendingBundle] = useState<ScheduleShareBundle | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const onBack = (ev: Event) => {
      if (ev.defaultPrevented) return;
      ev.preventDefault();
      setStatusMsg(null);
      setPendingEnvelope(null);
      setPendingBundle(null);
      setImportPass('');
      onClose();
    };
    window.addEventListener('nashira-handle-back', onBack);
    return () => window.removeEventListener('nashira-handle-back', onBack);
  }, [open, onClose]);

  if (!open) return null;

  const handleClose = () => {
    setStatusMsg(null);
    setPendingEnvelope(null);
    setPendingBundle(null);
    setImportPass('');
    onClose();
  };

  const handleExport = async (mode: 'download' | 'share' | 'copy-summary') => {
    setStatusMsg(null);
    if (exportPass.trim().length > 0 && exportPass.trim().length < 4) {
      setStatusMsg({ kind: 'err', text: 'Kata sandi enkripsi minimal 4 karakter (atau kosongkan).' });
      return;
    }
    setExporting(true);
    try {
      const bundle = buildScheduleShareBundle({
        workspaceName,
        workspaceDescription,
        officers,
        schedules,
        history,
        queues,
      });

      if (mode === 'copy-summary') {
        const text = formatScheduleBundleShareSummary(bundle, exportPass.trim().length > 0);
        await navigator.clipboard?.writeText(text);
        setStatusMsg({ kind: 'ok', text: 'Ringkasan jadwal siap tempel ke WhatsApp berhasil disalin.' });
        return;
      }

      const serialized = await serializeScheduleBundleWithOptionalEncryption(bundle, exportPass);
      const blob = new Blob([serialized.content], { type: 'application/json' });
      const file =
        typeof File === 'function'
          ? new File([blob], serialized.filename, { type: 'application/json' })
          : null;

      if (mode === 'share' && file && navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        try {
          await navigator.share({
            title: `Paket Jadwal ${bundle.workspaceName}`,
            text: formatScheduleBundleShareSummary(bundle, serialized.encrypted),
            files: [file],
          });
          setStatusMsg({
            kind: 'ok',
            text: serialized.encrypted
              ? 'Paket jadwal terenkripsi AES-GCM berhasil dibagikan.'
              : 'Paket jadwal berhasil dibagikan.',
          });
          return;
        } catch {
          // Fall through cleanly to download if share sheet canceled or unsupported
        }
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = serialized.filename;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatusMsg({
        kind: 'ok',
        text: serialized.encrypted
          ? `Berkas terenkripsi (${serialized.filename}) berhasil diunduh.`
          : `Berkas jadwal (${serialized.filename}) berhasil diunduh.`,
      });
    } catch (err) {
      setStatusMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Gagal membuat paket jadwal.',
      });
    } finally {
      setExporting(false);
    }
  };

  const handleFileSelected = (raw: string) => {
    setStatusMsg(null);
    setPendingBundle(null);
    setImportPass('');

    const envelope = detectEncryptedEnvelope(raw);
    if (envelope) {
      if (envelope.nashiraFormat !== 'encrypted-schedule-bundle') {
        setStatusMsg({
          kind: 'err',
          text: 'Berkas ini adalah Backup Penuh terenkripsi. Impor melalui tab Akun → Cadangan Data.',
        });
        setPendingEnvelope(null);
        return;
      }
      setPendingEnvelope(envelope);
      return;
    }

    setPendingEnvelope(null);
    const parsed = parseScheduleShareBundle(raw);
    if (!parsed.ok) {
      setStatusMsg({ kind: 'err', text: parsed.error });
      return;
    }
    setPendingBundle(parsed.bundle);
  };

  const handleUnlockEnvelope = async () => {
    if (!pendingEnvelope) return;
    setUnlocking(true);
    setStatusMsg(null);
    const dec = await decryptJsonPayload(pendingEnvelope, importPass);
    setUnlocking(false);
    if (!dec.ok) {
      setStatusMsg({ kind: 'err', text: dec.error });
      return;
    }
    const parsed = parseScheduleShareBundle(dec.plainJson);
    if (!parsed.ok) {
      setStatusMsg({ kind: 'err', text: parsed.error });
      return;
    }
    setPendingEnvelope(null);
    setImportPass('');
    setPendingBundle(parsed.bundle);
  };

  const handleConfirmMerge = () => {
    if (!pendingBundle) return;
    const merged = mergeScheduleShareBundle({ officers, schedules }, pendingBundle);
    onApplyMergedBundle(merged);
    setPendingBundle(null);
    setStatusMsg({
      kind: 'ok',
      text: `Sinkronisasi selesai: +${merged.addedSchedulesCount} jadwal baru, ${merged.updatedSchedulesCount} diperbarui, +${merged.addedOfficersCount} petugas baru.`,
    });
  };

  const modalNode = (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label="Sinkronisasi Paket Jadwal Offline"
      onClick={handleClose}
    >
      <div
        className="nashira-sheet-enter w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] border p-5 space-y-4"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-3)',
          color: 'var(--nashira-text)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Share2 className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
              <span>Sinkronisasi Jadwal Offline</span>
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              Kirim atau gabung paket jadwal <strong>{workspaceName}</strong> antar-anggota lewat
              WhatsApp atau berkas tanpa server cloud.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup dialog"
            className="nashira-tap w-9 h-9 rounded-full flex items-center justify-center cursor-pointer shrink-0"
            style={{ backgroundColor: 'var(--nashira-surface-container)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Export section */}
        <div
          className="rounded-2xl border p-4 space-y-3"
          style={{
            backgroundColor: 'var(--nashira-surface-container-low)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold">1. Kirim Paket ke Anggota</span>
            <span className="text-[11px] tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
              {schedules.length} jadwal · {officers.length} petugas
            </span>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="flex items-center gap-1 font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Kata sandi enkripsi AES-GCM (opsional)</span>
            </span>
            <input
              type="password"
              value={exportPass}
              onChange={(e) => setExportPass(e.target.value)}
              placeholder="Kosongkan untuk JSON biasa, atau isi sandi grup"
              autoComplete="new-password"
              className="w-full min-h-[42px] px-3.5 rounded-xl border text-xs"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleExport('share')}
              className="nashira-tap min-h-[40px] px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" />
              <span>Bagikan</span>
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleExport('download')}
              className="nashira-tap min-h-[40px] px-3 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Unduh</span>
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleExport('copy-summary')}
              className="nashira-tap min-h-[40px] px-3 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <Copy className="w-3.5 h-3.5 shrink-0" />
              <span>Salin Teks</span>
            </button>
          </div>
        </div>

        {/* Import section */}
        <div
          className="rounded-2xl border p-4 space-y-3"
          style={{
            backgroundColor: 'var(--nashira-surface-container-low)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="text-xs font-bold">2. Impor Paket dari Pengurus</div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => handleFileSelected(String(reader.result ?? ''));
              reader.readAsText(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="nashira-tap w-full min-h-[44px] px-4 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <FileUp className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span>Pilih Berkas Paket Jadwal (.json / .enc.json)</span>
          </button>

          {pendingEnvelope && (
            <div
              className="rounded-xl border p-3 space-y-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-primary)',
              }}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--nashira-primary)' }}>
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Berkas Terenkripsi AES-GCM Terdeteksi</span>
              </div>
              <input
                type="password"
                value={importPass}
                onChange={(e) => setImportPass(e.target.value)}
                placeholder="Masukkan kata sandi paket jadwal"
                className="w-full min-h-[40px] px-3 rounded-xl border text-xs"
                style={{
                  backgroundColor: 'var(--nashira-surface-container-low)',
                  borderColor: 'var(--nashira-outline)',
                }}
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPendingEnvelope(null);
                    setImportPass('');
                  }}
                  className="min-h-[36px] px-3 rounded-full border text-xs font-medium cursor-pointer"
                  style={{ borderColor: 'var(--nashira-outline)' }}
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={unlocking}
                  onClick={() => void handleUnlockEnvelope()}
                  className="min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  {unlocking ? 'Membuka...' : 'Buka Paket'}
                </button>
              </div>
            </div>
          )}

          {pendingBundle && (
            <div
              className="rounded-xl border p-3 space-y-2.5"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                borderColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <div className="text-xs font-bold">
                Siap digabung dari: {pendingBundle.workspaceName}
              </div>
              <p className="text-[11px] opacity-90">
                Berisi <strong>{pendingBundle.schedules.length}</strong> jadwal &amp;{' '}
                <strong>{pendingBundle.officers.length}</strong> petugas. Penggabungan bersifat
                aman (tidak menghapus data lokal &amp; anti-duplikat).
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingBundle(null)}
                  className="min-h-[36px] px-3 rounded-full border text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-surface)',
                    borderColor: 'var(--nashira-outline)',
                    color: 'var(--nashira-text)',
                  }}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmMerge}
                  className="min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  Gabung Sekarang
                </button>
              </div>
            </div>
          )}
        </div>

        {statusMsg && (
          <div
            role="status"
            className="rounded-xl border px-3 py-2 text-xs font-medium flex items-start gap-2"
            style={{
              backgroundColor:
                statusMsg.kind === 'ok'
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface-container)',
              borderColor:
                statusMsg.kind === 'ok' ? 'var(--nashira-primary)' : '#DC2626',
              color:
                statusMsg.kind === 'ok'
                  ? 'var(--nashira-on-primary-container)'
                  : '#B91C1C',
            }}
          >
            {statusMsg.kind === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
            <span>{statusMsg.text}</span>
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}
