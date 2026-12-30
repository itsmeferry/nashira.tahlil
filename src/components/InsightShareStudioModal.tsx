import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Copy, Download, Send, Share2, Smartphone, X } from 'lucide-react';
import type { ThemePaletteId } from '../../shared/domain/models';
import {
  DAILY_INSIGHT_BRAND_PILL,
  buildDailyInsightShareText,
  resolveDailyInsightThemeLabel,
  type ResolvedDailyInsight,
} from '../data/dailyInsights';
import type { AppLanguageCode } from '../data/languages';
import type { IndonesiaTimezone } from '../data/indonesiaRegions';
import {
  getJavaneseMonthName,
  resolveHijriDate,
} from '../services/hijriCalendarService';
import { getZoneCalendarParts } from '../services/prayerTimesService';
import { calculateWetonNeptu } from '../features/islamic/KalenderHijriahView';
import { showGlobalToast } from './GlobalToast';

export type ShareAspectRatio = 'story' | 'portrait' | 'square';
export type ShareCardStyle = 'twin' | 'masjid' | 'editorial';
type SharePaletteKey =
  | 'nashira-green'
  | 'samudra-blue'
  | 'mint-lavender'
  | 'lavender-violet'
  | 'burgundy';

interface PaletteTokens {
  bg1: string;
  bg2: string;
  accent: string;
  soft: string;
  border: string;
  text: string;
  sub: string;
  ink: string;
}

const SHARE_PALETTES: Record<SharePaletteKey, { dark: PaletteTokens; light: PaletteTokens }> = {
  'nashira-green': {
    dark: {
      bg1: '#071a13',
      bg2: '#0f2d21',
      accent: '#6ee7b7',
      soft: 'rgba(110,231,183,0.14)',
      border: 'rgba(110,231,183,0.28)',
      text: '#f2fcf7',
      sub: '#9bcbb5',
      ink: '#062618',
    },
    light: {
      bg1: '#eefaf4',
      bg2: '#daf3e7',
      accent: '#047857',
      soft: 'rgba(4,120,87,0.10)',
      border: 'rgba(4,120,87,0.22)',
      text: '#062618',
      sub: '#3d6956',
      ink: '#ffffff',
    },
  },
  'samudra-blue': {
    dark: {
      bg1: '#071322',
      bg2: '#102640',
      accent: '#93c5fd',
      soft: 'rgba(147,197,253,0.15)',
      border: 'rgba(147,197,253,0.28)',
      text: '#f0f7ff',
      sub: '#9bb5d3',
      ink: '#071d36',
    },
    light: {
      bg1: '#eff6ff',
      bg2: '#dbeafe',
      accent: '#1d4ed8',
      soft: 'rgba(29,78,216,0.10)',
      border: 'rgba(29,78,216,0.22)',
      text: '#0b2242',
      sub: '#3b577a',
      ink: '#ffffff',
    },
  },
  'mint-lavender': {
    dark: {
      bg1: '#0b141c',
      bg2: '#1a2738',
      accent: '#a7f3d0',
      soft: 'rgba(196,181,253,0.18)',
      border: 'rgba(167,243,208,0.28)',
      text: '#f4fbf9',
      sub: '#a4c0c7',
      ink: '#072a1e',
    },
    light: {
      bg1: '#f0fdf9',
      bg2: '#ede9fe',
      accent: '#0f766e',
      soft: 'rgba(15,118,110,0.10)',
      border: 'rgba(15,118,110,0.22)',
      text: '#0d2926',
      sub: '#42615e',
      ink: '#ffffff',
    },
  },
  'lavender-violet': {
    dark: {
      bg1: '#120c20',
      bg2: '#251a40',
      accent: '#d8b4fe',
      soft: 'rgba(216,180,254,0.16)',
      border: 'rgba(216,180,254,0.28)',
      text: '#faf5ff',
      sub: '#bfa9d8',
      ink: '#290c49',
    },
    light: {
      bg1: '#faf5ff',
      bg2: '#ede9fe',
      accent: '#6d28d9',
      soft: 'rgba(109,40,217,0.10)',
      border: 'rgba(109,40,217,0.22)',
      text: '#240b42',
      sub: '#5b3f7d',
      ink: '#ffffff',
    },
  },
  burgundy: {
    dark: {
      bg1: '#120a0d',
      bg2: '#321520',
      accent: '#e8829c',
      soft: 'rgba(232,130,156,0.16)',
      border: 'rgba(232,130,156,0.28)',
      text: '#f9eef1',
      sub: '#c2a6b0',
      ink: '#2e0510',
    },
    light: {
      bg1: '#fcf4f6',
      bg2: '#f5dbe3',
      accent: '#801531',
      soft: 'rgba(128,21,49,0.11)',
      border: 'rgba(128,21,49,0.22)',
      text: '#281018',
      sub: '#714b56',
      ink: '#ffffff',
    },
  },
};

export const SHARE_RATIOS: Record<ShareAspectRatio, { w: number; h: number; label: string; short: string }> = {
  story: { w: 1080, h: 1920, label: '1080 × 1920 px', short: '9:16' },
  portrait: { w: 1080, h: 1350, label: '1080 × 1350 px', short: '4:5' },
  square: { w: 1080, h: 1080, label: '1080 × 1080 px', short: '1:1' },
};

const ASSET_TWIN_SILHOUETTE = '/assets/nashira-mosque-twin-final.png';
const ASSET_GRAND_SILHOUETTE = '/assets/nashira-mosque-grand-silhouette.png';
const ASSET_OFFICIAL_LOGO = '/assets/nashira-logo-128.png';
const ASSET_FALLBACK_LOGO = '/nashira-icon-transparent.png';

function resolveSharePaletteKey(palette: ThemePaletteId | undefined): SharePaletteKey {
  if (
    palette === 'samudra-blue' ||
    palette === 'mint-lavender' ||
    palette === 'lavender-violet' ||
    palette === 'nashira-green' ||
    palette === 'burgundy'
  ) {
    return palette;
  }
  return 'nashira-green';
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function formatInsightHeaderDates(
  date: Date,
  timezone: IndonesiaTimezone = 'WIB',
  language: AppLanguageCode = 'ID'
): { hijriLine: string; javaneseLine: string } {
  const zoneParts = getZoneCalendarParts(date, timezone);
  const hijri = resolveHijriDate(
    new Date(zoneParts.year, zoneParts.month - 1, zoneParts.day, 12, 0, 0),
    { method: 'nu-kemenag', adjustmentDays: 0, language }
  );
  const hijriLine = `${hijri.day} ${hijri.monthName} ${hijri.year} H`;
  const weton = calculateWetonNeptu(
    new Date(zoneParts.year, zoneParts.month - 1, zoneParts.day, 12, 0, 0)
  );
  const javaMonth = getJavaneseMonthName(hijri.month);
  const javaYear = hijri.year + 512;
  const javaneseLine = `${weton.hari} ${weton.pasaran} · ${hijri.day} ${javaMonth} ${javaYear}`;
  return { hijriLine, javaneseLine };
}

export function drawInsightShareCanvas(params: {
  canvas: HTMLCanvasElement;
  ratio: ShareAspectRatio;
  style: ShareCardStyle;
  palette: SharePaletteKey;
  mode: 'dark' | 'light';
  badge: string;
  footerSubtitle?: string;
  hijriDate: string;
  javaneseDate: string;
  quote: string;
  source: string;
  twinImg: HTMLImageElement | null;
  grandImg: HTMLImageElement | null;
  logoImg: HTMLImageElement | null;
}) {
  const {
    canvas,
    ratio,
    style,
    palette,
    mode,
    badge,
    footerSubtitle,
    hijriDate,
    javaneseDate,
    quote,
    source,
    twinImg,
    grandImg,
    logoImg,
  } = params;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dim = SHARE_RATIOS[ratio];
  canvas.width = dim.w;
  canvas.height = dim.h;
  const W = dim.w;
  const H = dim.h;
  const p = SHARE_PALETTES[palette][mode];

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, p.bg1);
  bg.addColorStop(1, p.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Ambient glow orb top-right
  const glow1 = ctx.createRadialGradient(W * 0.85, H * 0.14, 20, W * 0.85, H * 0.14, W * 0.55);
  glow1.addColorStop(0, p.soft);
  glow1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  // Tinted mosque silhouette via offscreen canvas source-in
  const targetImg = style === 'twin' ? twinImg : style === 'masjid' ? grandImg : null;
  if (targetImg && targetImg.complete && targetImg.naturalWidth > 0) {
    const drawW = W;
    let sh = targetImg.naturalHeight;
    let drawH = Math.round(drawW * (sh / targetImg.naturalWidth));

    // Exact 1:1 crop rule for twin-minaret so both minaret tops stay intact
    if (ratio === 'square' && style === 'twin') {
      sh = Math.round(targetImg.naturalHeight * 0.90);
      drawH = H - 36;
    }

    const off = document.createElement('canvas');
    off.width = drawW;
    off.height = drawH;
    const octx = off.getContext('2d');
    if (octx) {
      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = 'high';
      octx.drawImage(targetImg, 0, 0, targetImg.naturalWidth, sh, 0, 0, drawW, drawH);
      octx.globalCompositeOperation = 'source-in';
      octx.fillStyle = p.accent;
      octx.fillRect(0, 0, drawW, drawH);

      ctx.save();
      ctx.globalAlpha = mode === 'dark' ? 0.14 : 0.11;
      ctx.drawImage(off, 0, H - drawH);
      ctx.restore();
    }
  }

  // Editorial clean border when "Polos" is selected
  if (style === 'editorial') {
    ctx.save();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 48);
    ctx.stroke();
    ctx.restore();
  }

  const padX = ratio === 'story' ? 84 : 78;
  const topY = ratio === 'story' ? 190 : 108;

  // Header left: brand badge pill ("Nashira Daily")
  ctx.font = '700 32px Inter, system-ui, sans-serif';
  const badgeText = badge.trim() || DAILY_INSIGHT_BRAND_PILL;
  const badgeW = Math.min(ctx.measureText(badgeText).width + 64, W * 0.5);
  ctx.fillStyle = p.soft;
  drawRoundedRect(ctx, padX, topY, badgeW, 66, 33);
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = p.accent;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(badgeText, padX + 32, topY + 34);

  // Header right: Hijri date (line 1) + Javanese date & pasaran (line 2)
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.font = '600 28px Inter, system-ui, sans-serif';
  ctx.fillStyle = p.text;
  ctx.fillText(hijriDate, W - padX, topY + 18);
  ctx.font = '500 22px Inter, system-ui, sans-serif';
  ctx.fillStyle = p.sub;
  ctx.fillText(javaneseDate, W - padX, topY + 50);
  ctx.textAlign = 'left';

  // Center quote block
  const quoteFontSize = ratio === 'story' ? 54 : ratio === 'portrait' ? 48 : 42;
  const lineH = quoteFontSize * 1.48;
  ctx.font = `600 ${quoteFontSize}px Inter, system-ui, sans-serif`;
  const lines = wrapCanvasText(ctx, `“${quote.trim()}”`, W - padX * 2);
  const blockH = lines.length * lineH;
  const centerY = H * (ratio === 'story' ? 0.46 : 0.48);
  const startY = centerY - blockH / 2;

  // Soft decorative quote glyph
  ctx.save();
  ctx.fillStyle = p.accent;
  ctx.globalAlpha = 0.25;
  ctx.font = `800 ${Math.round(quoteFontSize * 2.5)}px Georgia, serif`;
  ctx.textBaseline = 'top';
  ctx.fillText('“', padX - 8, startY - 36);
  ctx.restore();

  ctx.fillStyle = p.text;
  ctx.font = `600 ${quoteFontSize}px Inter, system-ui, sans-serif`;
  ctx.textBaseline = 'top';
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, padX, startY + idx * lineH);
  });

  // Clean source line directly below quote (NO horizontal bar above it)
  const srcY = startY + blockH + 34;
  ctx.font = '700 34px Inter, system-ui, sans-serif';
  ctx.fillStyle = p.accent;
  ctx.textBaseline = 'top';
  ctx.fillText(`— ${source.trim()}`, padX, srcY);

  // Official NASHIRA logo footer branding (84x84 rounded box, vertically centered with text)
  const footCenterY = H - (ratio === 'story' ? 128 : 96);
  const boxSize = 84;
  const boxY = footCenterY - boxSize / 2;
  ctx.save();
  ctx.fillStyle = p.soft;
  drawRoundedRect(ctx, padX, boxY, boxSize, boxSize, 22);
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    const logoPad = 8;
    ctx.drawImage(
      logoImg,
      padX + logoPad,
      boxY + logoPad,
      boxSize - logoPad * 2,
      boxSize - logoPad * 2
    );
  }

  const textX = padX + boxSize + 22;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.text;
  ctx.font = '800 34px Inter, system-ui, sans-serif';
  ctx.fillText('NASHIRA', textX, footCenterY - 15);
  ctx.fillStyle = p.sub;
  ctx.font = '500 23px Inter, system-ui, sans-serif';
  ctx.fillText(
    (footerSubtitle?.trim() || `${DAILY_INSIGHT_BRAND_PILL} • Your Islamic Companion`),
    textX,
    footCenterY + 19
  );
}

interface InsightShareStudioModalProps {
  open: boolean;
  onClose: () => void;
  insight: ResolvedDailyInsight;
  date: Date;
  timezone: IndonesiaTimezone;
  language: AppLanguageCode;
  palette: ThemePaletteId;
  resolvedDark: boolean;
}

export function InsightShareStudioModal({
  open,
  onClose,
  insight,
  date,
  timezone,
  language,
  palette,
  resolvedDark,
}: InsightShareStudioModalProps) {
  const isEn = language === 'EN';
  const [ratio, setRatio] = useState<ShareAspectRatio>('story');
  const [style, setStyle] = useState<ShareCardStyle>('twin');
  const [exporting, setExporting] = useState(false);
  const [assetTick, setAssetTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const twinImgRef = useRef<HTMLImageElement | null>(null);
  const grandImgRef = useRef<HTMLImageElement | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);

  const sharePaletteKey = resolveSharePaletteKey(palette);
  const shareMode: 'dark' | 'light' = resolvedDark ? 'dark' : 'light';
  const paletteTokens = SHARE_PALETTES[sharePaletteKey][shareMode];

  const headerDates = useMemo(
    () => formatInsightHeaderDates(date, timezone, language),
    [date, timezone, language]
  );

  const themeLabel = resolveDailyInsightThemeLabel(insight, language);
  const badgeLabel = DAILY_INSIGHT_BRAND_PILL;
  const footerSubtitle = `${themeLabel} • Your Islamic Companion`;
  const quoteText = isEn ? insight.entry.textEn : insight.entry.textId;
  const sourceText = insight.entry.source;

  // Preload local offline-first assets once
  useEffect(() => {
    if (!open || typeof Image === 'undefined') return;
    let mounted = true;
    const loadAsset = (src: string, ref: React.MutableRefObject<HTMLImageElement | null>, fallback?: string) => {
      if (ref.current?.complete && ref.current.naturalWidth > 0) return;
      const img = new Image();
      img.onload = () => {
        if (mounted) {
          ref.current = img;
          setAssetTick((t) => t + 1);
        }
      };
      img.onerror = () => {
        if (fallback && mounted) {
          const fb = new Image();
          fb.onload = () => {
            if (mounted) {
              ref.current = fb;
              setAssetTick((t) => t + 1);
            }
          };
          fb.src = fallback;
        }
      };
      img.src = src;
      ref.current = img;
    };
    loadAsset(ASSET_TWIN_SILHOUETTE, twinImgRef);
    loadAsset(ASSET_GRAND_SILHOUETTE, grandImgRef);
    loadAsset(ASSET_OFFICIAL_LOGO, logoImgRef, ASSET_FALLBACK_LOGO);
    return () => {
      mounted = false;
    };
  }, [open]);

  // Close on Escape / Android back gesture
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    const onBack = (ev: Event) => {
      if (ev.defaultPrevented) return;
      ev.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('nashira-handle-back', onBack);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('nashira-handle-back', onBack);
    };
  }, [open, onClose]);

  const redrawCanvas = useCallback(
    (targetRatio: ShareAspectRatio = ratio) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      drawInsightShareCanvas({
        canvas,
        ratio: targetRatio,
        style,
        palette: sharePaletteKey,
        mode: shareMode,
        badge: badgeLabel,
        footerSubtitle,
        hijriDate: headerDates.hijriLine,
        javaneseDate: headerDates.javaneseLine,
        quote: quoteText,
        source: sourceText,
        twinImg: twinImgRef.current,
        grandImg: grandImgRef.current,
        logoImg: logoImgRef.current,
      });
    },
    [
      ratio,
      style,
      sharePaletteKey,
      shareMode,
      badgeLabel,
      footerSubtitle,
      headerDates.hijriLine,
      headerDates.javaneseLine,
      quoteText,
      sourceText,
    ]
  );

  useEffect(() => {
    if (!open) return;
    void assetTick;
    redrawCanvas(ratio);
  }, [open, assetTick, ratio, redrawCanvas]);

  const handlePlatformShare = async (
    platform: 'wa' | 'ig-story' | 'ig-feed' | 'fb-x',
    targetRatio: ShareAspectRatio
  ) => {
    setRatio(targetRatio);
    redrawCanvas(targetRatio);
    const canvas = canvasRef.current;
    if (!canvas) return;

    setExporting(true);
    try {
      const ratioSlug = targetRatio === 'story' ? '9x16' : targetRatio === 'portrait' ? '4x5' : '1x1';
      const filename = `nashira-insight-${platform}-${ratioSlug}.png`;
      const shareText = buildDailyInsightShareText(insight, language);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );

      const mediaBridge = (
        typeof window !== 'undefined'
          ? (
              window as unknown as {
                NashiraAndroidMedia?: {
                  saveImageToGallery?: (base64Data: string, filename: string, mimeType: string) => string;
                };
              }
            ).NashiraAndroidMedia
          : undefined
      );

      // Inside Android APK: save directly into Pictures/NASHIRA via MediaStore so it appears immediately in Gallery
      if (mediaBridge?.saveImageToGallery && (platform === 'ig-feed' || platform === 'fb-x')) {
        const rawDataUrl = canvas.toDataURL('image/png');
        const base64Payload = rawDataUrl.includes(',') ? rawDataUrl.split(',')[1] : rawDataUrl;
        const resultRaw = mediaBridge.saveImageToGallery(base64Payload, filename, 'image/png');
        try {
          const parsed = JSON.parse(resultRaw || '{}') as { ok?: boolean; pendingPermission?: boolean };
          if (parsed.ok) {
            showGlobalToast(isEn ? 'Saved to Gallery' : 'Tersimpan ke Galeri', { tone: 'success' });
            return;
          }
          if (parsed.pendingPermission) {
            showGlobalToast(isEn ? 'Allow Gallery access' : 'Izinkan akses Galeri', { tone: 'warning' });
            return;
          }
        } catch {
          if (resultRaw === 'ok') {
            showGlobalToast(isEn ? 'Saved to Gallery' : 'Tersimpan ke Galeri', { tone: 'success' });
            return;
          }
        }
      }

      if (blob && typeof File !== 'undefined' && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        const pngFile = new File([blob], filename, { type: 'image/png' });
        const canShareFiles =
          typeof navigator.canShare === 'function' ? navigator.canShare({ files: [pngFile] }) : false;
        if (canShareFiles) {
          try {
            await navigator.share({
              files: [pngFile],
              title: `${themeLabel} · ${DAILY_INSIGHT_BRAND_PILL}`,
              text: shareText,
            });
            return;
          } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') return;
          }
        }
      }

      // Secondary Android APK fallback: save to Gallery for all buttons when navigator.share isn't available
      if (mediaBridge?.saveImageToGallery) {
        const rawDataUrl = canvas.toDataURL('image/png');
        const base64Payload = rawDataUrl.includes(',') ? rawDataUrl.split(',')[1] : rawDataUrl;
        const resultRaw = mediaBridge.saveImageToGallery(base64Payload, filename, 'image/png');
        try {
          const parsed = JSON.parse(resultRaw || '{}') as { ok?: boolean; pendingPermission?: boolean };
          if (parsed.ok) {
            showGlobalToast(isEn ? 'Saved to Gallery' : 'Tersimpan ke Galeri', { tone: 'success' });
            return;
          }
          if (parsed.pendingPermission) {
            showGlobalToast(isEn ? 'Allow Gallery access' : 'Izinkan akses Galeri', { tone: 'warning' });
            return;
          }
        } catch {
          // Fall through to browser download
        }
      }

      // Fallback: download PNG locally (Web PWA / Desktop)
      const dataUrl = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = filename;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (blob) {
        window.setTimeout(() => URL.revokeObjectURL(dataUrl), 2500);
      }
      showGlobalToast(
        isEn
          ? `PNG (${SHARE_RATIOS[targetRatio].short}) saved`
          : 'PNG tersimpan',
        { tone: 'success' }
      );
    } catch {
      showGlobalToast(
        isEn ? 'Save failed' : 'Gagal simpan PNG',
        { tone: 'error' }
      );
    } finally {
      setExporting(false);
    }
  };

  const handleCopyTextOnly = async () => {
    const shareText = buildDailyInsightShareText(insight, language);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      } else {
        const ta = document.createElement('textarea');
        ta.value = shareText;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showGlobalToast(isEn ? 'Text copied' : 'Teks disalin', { tone: 'success' });
    } catch {
      showGlobalToast(isEn ? 'Copy failed' : 'Gagal menyalin', { tone: 'error' });
    }
  };

  if (!open || typeof document === 'undefined') return null;

  const previewAspectClass =
    ratio === 'story' ? 'aspect-[9/16] max-h-[300px]' : ratio === 'portrait' ? 'aspect-[4/5] max-h-[290px]' : 'aspect-square max-h-[260px]';

  return createPortal(
    <div
      data-insight-share-studio="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[3px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEn ? 'Share Insight Studio' : 'Studio Bagikan Insight'}
        onClick={(e) => e.stopPropagation()}
        className="nashira-sheet-enter relative z-[60] w-full max-w-lg rounded-t-[28px] sm:rounded-[28px] border-t border-x sm:border p-4 sm:p-5 space-y-4 max-h-[92dvh] overflow-y-auto shadow-2xl"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.26)',
          paddingBottom: 'max(22px, calc(env(safe-area-inset-bottom) + 16px))',
        }}
      >
        {/* Drag handle on mobile */}
        <div className="w-10 h-1 rounded-full mx-auto opacity-30 bg-current sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-base font-bold tracking-tight truncate">
              {isEn ? 'Insight Share Studio' : 'Studio Bagikan Insight'}
            </h3>
            <p className="text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
              {headerDates.hijriLine} · {headerDates.javaneseLine}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Tutup'}
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--nashira-surface-container)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Canvas Preview */}
        <div
          className="rounded-3xl p-3 flex flex-col items-center justify-center gap-2 border"
          style={{
            backgroundColor: paletteTokens.bg1,
            borderColor: 'rgba(0, 0, 0, 0)',
          }}
        >
          <canvas
            ref={canvasRef}
            width={SHARE_RATIOS[ratio].w}
            height={SHARE_RATIOS[ratio].h}
            className={`w-auto max-w-full rounded-2xl shadow-lg ${previewAspectClass}`}
          />
          <span className="text-[10.5px] font-semibold tabular-nums" style={{ color: paletteTokens.sub }}>
            {SHARE_RATIOS[ratio].label} (PNG · {style === 'twin' ? 'Menara Kembar' : style === 'masjid' ? 'Kubah' : 'Polos'})
          </span>
        </div>

        {/* Card Style Switcher */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-text-muted)' }}>
              {isEn ? 'Card Style' : 'Gaya Kartu'}
            </span>
            <span className="text-[10.5px] font-semibold" style={{ color: 'var(--nashira-primary)' }}>
              {SHARE_RATIOS[ratio].short}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {([
              { id: 'twin', label: isEn ? 'Twin Tower' : 'Kembar' },
              { id: 'masjid', label: isEn ? 'Dome' : 'Kubah' },
              { id: 'editorial', label: isEn ? 'Minimal' : 'Polos' },
            ] as const).map((opt) => {
              const active = style === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStyle(opt.id)}
                  className="nashira-tap min-h-[36px] rounded-full border text-xs font-semibold cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'var(--nashira-primary)'
                      : 'var(--nashira-surface-container-low)',
                    borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Platform Auto-Ratio Share Buttons */}
        <div className="space-y-2">
          <span className="block text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-text-muted)' }}>
            {isEn ? 'Share by Platform (Auto Ratio)' : 'Bagikan Otomatis Sesuai Platform'}
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handlePlatformShare('wa', 'story')}
              data-share-platform="wa"
              className="nashira-tap min-h-[42px] px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>Status WA (9:16)</span>
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handlePlatformShare('ig-story', 'story')}
              data-share-platform="ig-story"
              className="nashira-tap min-h-[42px] px-3 rounded-full border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                borderColor: 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.26)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>IG Story (9:16)</span>
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handlePlatformShare('ig-feed', 'portrait')}
              data-share-platform="ig-feed"
              className="nashira-tap min-h-[42px] px-3 rounded-full border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--nashira-surface-container-low)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              <Download className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
              <span>IG Feed (4:5)</span>
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handlePlatformShare('fb-x', 'square')}
              data-share-platform="fb-x"
              className="nashira-tap min-h-[42px] px-3 rounded-full border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--nashira-surface-container-low)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
              <span>FB / X (1:1)</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyTextOnly()}
            data-share-copy-text="true"
            className="nashira-tap w-full min-h-[40px] px-4 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{isEn ? 'Copy Text Only' : 'Salin Teks Saja'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
