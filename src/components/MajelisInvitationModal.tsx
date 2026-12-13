import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Copy,
  Download,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import {
  OFFICER_ROLE_METADATA,
  type OfficerRoleKey,
  type TahlilSchedule,
} from '../../shared/domain/models';
import {
  formatKhususonNama,
  loadAhliKuburList,
  type AhliKuburEntry,
} from '../features/islamic/AhliKuburView';

interface MajelisInvitationModalProps {
  open: boolean;
  schedule: TahlilSchedule | null;
  onClose: () => void;
}

export function formatIndonesianDateFull(dateISO: string): string {
  const parsed = new Date(`${dateISO}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateISO;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

export function buildMajelisInvitationText(
  schedule: TahlilSchedule,
  ahliKuburEntries: AhliKuburEntry[]
): string {
  const selectedAhliKubur = ahliKuburEntries.filter((e) => e.checked);
  const ahliList = selectedAhliKubur.length > 0 ? selectedAhliKubur : ahliKuburEntries;
  const ahliLines = ahliList.map((e, i) => `${i + 1}. Alm./Almh. ${formatKhususonNama(e)}`);

  const roleOrder: OfficerRoleKey[] = ['mc', 'yasin', 'tahlil', 'doa'];
  const officerLines = roleOrder.map((roleKey) => {
    const meta = OFFICER_ROLE_METADATA[roleKey];
    const assigned = schedule.assignments[roleKey]?.officerNameSnapshot;
    return `• ${meta.label}: ${assigned || 'Menyesuaikan di tempat'}`;
  });

  const sections = [
    `*UNDANGAN MAJELIS YASIN & TAHLIL*`,
    `_${schedule.title}_`,
    ``,
    `Assalamu’alaikum Warahmatullahi Wabarakatuh.`,
    `Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri majelis dzikir, Yasin, dan tahlil bersama yang insyaAllah dilaksanakan pada:`,
    ``,
    `Hari / Tanggal : ${formatIndonesianDateFull(schedule.dateISO)}`,
    `Waktu          : Pukul ${schedule.timeLocal.replace(':', '.')} WIB`,
    `Tempat         : ${schedule.location}`,
  ];

  if (schedule.tahlilVersionLabel) {
    sections.push(`Susunan Bacaan : ${schedule.tahlilVersionLabel}`);
  }

  sections.push(``, `*Susunan Petugas Majelis:*`, ...officerLines);

  if (ahliLines.length > 0) {
    sections.push(``, `*Kirim Doa Khususon Ahli Kubur:*`, ...ahliLines);
  }

  if (schedule.notes.trim()) {
    sections.push(``, `Catatan: ${schedule.notes.trim()}`);
  }

  sections.push(
    ``,
    `Atas kehadiran dan doa Bapak/Ibu/Saudara/i, kami ucapkan Jazakumullahu Khairan Katsiran.`,
    `Wassalamu’alaikum Warahmatullahi Wabarakatuh.`
  );

  return sections.join('\n');
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function MajelisInvitationModal({
  open,
  schedule,
  onClose,
}: MajelisInvitationModalProps) {
  const [ahliKuburEntries, setAhliKuburEntries] = useState<AhliKuburEntry[]>(loadAhliKuburList);
  const [copied, setCopied] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [sharingPoster, setSharingPoster] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setAhliKuburEntries(loadAhliKuburList());
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onBack = (ev: Event) => {
      ev.preventDefault();
      onClose();
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('nashira-handle-back', onBack);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('nashira-handle-back', onBack);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const invitationText = useMemo(() => {
    if (!schedule) return '';
    return buildMajelisInvitationText(schedule, ahliKuburEntries);
  }, [ahliKuburEntries, schedule]);

  // Draw 1080x1350 Canvas PNG Invitation Poster matching active theme tokens
  useEffect(() => {
    if (!open || !schedule || typeof document === 'undefined') return;
    const canvas = canvasRef.current ?? document.createElement('canvas');
    canvasRef.current = canvas;
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const primary = styles.getPropertyValue('--nashira-primary').trim() || '#047857';
    const primaryContainer =
      styles.getPropertyValue('--nashira-primary-container').trim() || '#D1FAE5';
    const surface = styles.getPropertyValue('--nashira-surface').trim() || '#FFFFFF';
    const bg = styles.getPropertyValue('--nashira-bg').trim() || '#F5F7F4';
    const textCol = styles.getPropertyValue('--nashira-text').trim() || '#0F172A';
    const mutedCol = styles.getPropertyValue('--nashira-text-muted').trim() || '#475569';
    const outlineCol = styles.getPropertyValue('--nashira-outline').trim() || '#CBD5E1';

    // Outer background canvas
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1350);

    // Subtle top accent arch banner
    ctx.fillStyle = primary;
    ctx.fillRect(0, 0, 1080, 300);
    ctx.beginPath();
    ctx.arc(540, 300, 560, 0, Math.PI, false);
    ctx.fillStyle = primary;
    ctx.fill();

    // Inner framed card
    ctx.fillStyle = surface;
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 3;
    const cardX = 72;
    const cardY = 175;
    const cardW = 936;
    const cardH = 1095;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 36);
    ctx.fill();
    ctx.stroke();

    // Top geometric border rule
    ctx.fillStyle = primaryContainer;
    ctx.beginPath();
    ctx.roundRect(108, 212, 864, 104, 24);
    ctx.fill();

    ctx.fillStyle = primary;
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ', 540, 258);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('UNDANGAN MAJELIS YASIN & TAHLIL', 540, 296);

    // Event title (wrapped cleanly)
    ctx.fillStyle = textCol;
    ctx.font = 'bold 42px sans-serif';
    const titleLines = wrapCanvasText(ctx, schedule.title, 820).slice(0, 2);
    let y = 392;
    for (const line of titleLines) {
      ctx.fillText(line, 540, y);
      y += 52;
    }

    // Subtitle Salam
    ctx.fillStyle = mutedCol;
    ctx.font = '500 24px sans-serif';
    ctx.fillText('Assalamu’alaikum Warahmatullahi Wabarakatuh', 540, y + 18);
    y += 64;

    // Schedule details box
    ctx.fillStyle = bg;
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(118, y, 844, 212, 24);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = primary;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('WAKTU & TEMPAT PELAKSANAAN', 152, y + 46);

    ctx.fillStyle = textCol;
    ctx.font = 'bold 27px sans-serif';
    ctx.fillText(formatIndonesianDateFull(schedule.dateISO), 152, y + 92);
    ctx.font = '600 26px sans-serif';
    ctx.fillText(`Pukul ${schedule.timeLocal.replace(':', '.')} WIB`, 152, y + 132);

    ctx.fillStyle = mutedCol;
    ctx.font = '500 24px sans-serif';
    const locLines = wrapCanvasText(ctx, schedule.location, 760).slice(0, 1);
    ctx.fillText(`Tempat: ${locLines[0] ?? schedule.location}`, 152, y + 174);

    y += 248;

    // 4 Officer roles
    ctx.fillStyle = primary;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('PETUGAS MAJELIS', 118, y);
    y += 22;

    const roles: OfficerRoleKey[] = ['mc', 'yasin', 'tahlil', 'doa'];
    roles.forEach((rk, i) => {
      const colX = i % 2 === 0 ? 118 : 550;
      const rowY = y + Math.floor(i / 2) * 84;
      ctx.fillStyle = bg;
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(colX, rowY, 412, 70, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = mutedCol;
      ctx.font = '600 18px sans-serif';
      ctx.fillText(OFFICER_ROLE_METADATA[rk].label, colX + 18, rowY + 26);

      ctx.fillStyle = textCol;
      ctx.font = 'bold 22px sans-serif';
      const person = schedule.assignments[rk]?.officerNameSnapshot || 'Menyesuaikan';
      ctx.fillText(person.slice(0, 26), colX + 18, rowY + 54);
    });

    y += 196;

    // Ahli Kubur section if present
    const selectedAhli = ahliKuburEntries.filter((e) => e.checked);
    const ahliTargets = (selectedAhli.length > 0 ? selectedAhli : ahliKuburEntries).slice(0, 5);
    if (ahliTargets.length > 0) {
      ctx.fillStyle = primary;
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('KIRIM DOA KHUSUSON AHLI KUBUR', 118, y);
      y += 34;

      ctx.fillStyle = textCol;
      ctx.font = '600 22px sans-serif';
      ahliTargets.forEach((entry, idx) => {
        ctx.fillText(`${idx + 1}. Alm./Almh. ${formatKhususonNama(entry)}`.slice(0, 58), 118, y);
        y += 32;
      });
      if (ahliKuburEntries.length > ahliTargets.length) {
        ctx.fillStyle = mutedCol;
        ctx.font = 'italic 20px sans-serif';
        ctx.fillText(`+ ${ahliKuburEntries.length - ahliTargets.length} nama ahli kubur lainnya`, 118, y);
      }
    } else if (schedule.notes.trim()) {
      ctx.fillStyle = mutedCol;
      ctx.font = '500 22px sans-serif';
      const noteLines = wrapCanvasText(ctx, `Catatan: ${schedule.notes}`, 820).slice(0, 3);
      noteLines.forEach((nl) => {
        ctx.fillText(nl, 118, y);
        y += 30;
      });
    }

    // Footer closing
    ctx.textAlign = 'center';
    ctx.fillStyle = mutedCol;
    ctx.font = '500 21px sans-serif';
    ctx.fillText('Atas kehadiran dan doa Bapak/Ibu, kami haturkan terima kasih.', 540, 1212);
    ctx.fillStyle = primary;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('NASHIRA · Panduan Majelis & Ibadah Harian', 540, 1244);

    try {
      setPosterUrl(canvas.toDataURL('image/png'));
    } catch {
      setPosterUrl(null);
    }
  }, [ahliKuburEntries, open, schedule]);

  if (!open || !schedule) return null;

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(invitationText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard unavailability
    }
  };

  const handleShareWhatsapp = () => {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(invitationText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadPoster = () => {
    if (!posterUrl) return;
    const a = document.createElement('a');
    a.href = posterUrl;
    a.download = `undangan-majelis-${schedule.dateISO}.png`;
    a.click();
  };

  const handleSharePoster = async () => {
    if (!canvasRef.current) {
      handleDownloadPoster();
      return;
    }
    setSharingPoster(true);
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current?.toBlob((b) => resolve(b), 'image/png')
      );
      if (blob && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        const file = new File([blob], `undangan-majelis-${schedule.dateISO}.png`, {
          type: 'image/png',
        });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: schedule.title,
            text: invitationText,
            files: [file],
          });
          setSharingPoster(false);
          return;
        }
      }
      handleDownloadPoster();
    } catch {
      handleDownloadPoster();
    } finally {
      setSharingPoster(false);
    }
  };

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bagikan Undangan Majelis"
      className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center sm:p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(0,0,0,0.56)' }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[90vh] rounded-t-[28px] sm:rounded-[28px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--nashira-bg)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold tracking-tight truncate">
              Undangan Majelis Siap Sebar
            </h2>
            <p className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
              Teks WhatsApp rapi &amp; poster PNG otomatis dengan daftar petugas dan ahli kubur.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="min-h-[40px] min-w-[40px] rounded-full border flex items-center justify-center cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-5 space-y-5 flex-1">
          {/* WhatsApp Text Preview */}
          <section className="space-y-2.5">
            <div className="text-xs font-bold" style={{ color: 'var(--nashira-primary)' }}>
              Teks Undangan WhatsApp
            </div>
            <pre
              className="rounded-2xl border p-3.5 text-xs leading-relaxed whitespace-pre-wrap font-sans max-h-52 overflow-y-auto"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              {invitationText}
            </pre>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  void handleCopyText();
                }}
                className="nashira-tap min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Teks Tersalin' : 'Salin Teks'}</span>
              </button>
              <button
                type="button"
                onClick={handleShareWhatsapp}
                className="nashira-tap min-h-[42px] px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                  color: 'var(--nashira-text)',
                }}
              >
                <MessageCircle className="w-4 h-4" style={{ color: 'var(--nashira-primary)' }} />
                <span>Kirim ke WhatsApp</span>
              </button>
            </div>
          </section>

          {/* Canvas Poster Preview */}
          <section className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--nashira-outline)' }}>
            <div className="text-xs font-bold" style={{ color: 'var(--nashira-primary)' }}>
              Pratinjau Poster Undangan (1080×1350 PNG)
            </div>
            {posterUrl && (
              <div
                className="rounded-2xl border overflow-hidden max-w-xs mx-auto"
                style={{
                  borderColor: 'var(--nashira-outline)',
                  backgroundColor: 'var(--nashira-surface)',
                }}
              >
                <img
                  src={posterUrl}
                  alt={`Poster undangan ${schedule.title}`}
                  className="w-full h-auto block"
                />
              </div>
            )}
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleDownloadPoster}
                disabled={!posterUrl}
                className="nashira-tap min-h-[42px] px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <Download className="w-4 h-4" style={{ color: 'var(--nashira-primary)' }} />
                <span>Unduh Poster PNG</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  void handleSharePoster();
                }}
                disabled={!posterUrl || sharingPoster}
                className="nashira-tap min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                <Share2 className="w-4 h-4" />
                <span>{sharingPoster ? 'Menyiapkan...' : 'Bagikan Gambar'}</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}
