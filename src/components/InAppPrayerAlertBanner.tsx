import { useEffect, useState } from 'react';
import { BellRing, Sparkles, VolumeX, X } from 'lucide-react';
import {
  getPrayerAtmosphere,
  stopAdzanAudioPreview,
  type InAppPrayerBannerDetail,
} from '../services/prayerNotificationService';
import type { PrayerKey } from '../services/prayerTimesService';

interface InAppPrayerAlertBannerProps {
  onOpenSchedule: () => void;
  onOpenWirid?: (mode?: 'pagi' | 'petang') => void;
}

export function InAppPrayerAlertBanner({ onOpenSchedule, onOpenWirid }: InAppPrayerAlertBannerProps) {
  const [banner, setBanner] = useState<InAppPrayerBannerDetail | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleBanner = (event: Event) => {
      const custom = event as CustomEvent<InAppPrayerBannerDetail>;
      if (custom.detail) {
        setBanner(custom.detail);
      }
    };
    window.addEventListener('nashira-prayer-alert-banner', handleBanner);
    return () => window.removeEventListener('nashira-prayer-alert-banner', handleBanner);
  }, []);

  useEffect(() => {
    if (!banner || typeof window === 'undefined') return;
    const closeAndStop = () => {
      if (banner.adzanPlaying) {
        stopAdzanAudioPreview();
      }
      setBanner(null);
    };
    const onBack = (ev: Event) => {
      ev.preventDefault();
      closeAndStop();
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        closeAndStop();
      }
    };
    window.addEventListener('nashira-handle-back', onBack);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('nashira-handle-back', onBack);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [banner]);

  if (!banner) return null;

  const isWirid =
    banner.prayerKey === 'wirid-pagi' ||
    banner.prayerKey === 'wirid-sore' ||
    banner.routeTarget === 'wirid-pagi' ||
    banner.routeTarget === 'wirid-petang';

  const prayerKey: PrayerKey =
    banner.prayerKey === 'wirid-pagi'
      ? 'subuh'
      : banner.prayerKey === 'wirid-sore'
        ? 'ashar'
        : banner.prayerKey === 'dhuha'
          ? 'dzuhur'
          : banner.prayerKey === 'tahajud'
            ? 'isya'
            : banner.prayerKey === 'subuh' ||
                banner.prayerKey === 'dzuhur' ||
                banner.prayerKey === 'ashar' ||
                banner.prayerKey === 'maghrib' ||
                banner.prayerKey === 'isya'
              ? banner.prayerKey
              : 'isya';

  const atmosphere = getPrayerAtmosphere(prayerKey);

  const dismissBanner = () => {
    if (banner.adzanPlaying) {
      stopAdzanAudioPreview();
    }
    setBanner(null);
  };

  return (
    <div
      role="alertdialog"
      aria-modal="false"
      aria-label={banner.title}
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] w-[calc(100vw-24px)] max-w-md rounded-3xl border overflow-hidden"
      style={{
        backgroundColor: 'var(--nashira-surface)',
        borderColor: 'var(--nashira-primary)',
        boxShadow: 'var(--nashira-elevation-3)',
      }}
    >
      {/* Rich Atmospheric Scene matching Android BigPictureStyle & Notification Center */}
      <div className="relative h-28 w-full overflow-hidden">
        <img
          src={atmosphere.sceneUrl}
          alt={atmosphere.skyBadge}
          className="w-full h-full object-cover block"
        />
        <div
          className="absolute inset-0 flex flex-col justify-between p-3 text-white"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,14,11,0.55) 0%, rgba(6,14,11,0.18) 55%, rgba(6,14,11,0.72) 100%)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-sm">
              <Sparkles
                className="w-3 h-3"
                style={{ color: 'var(--nashira-primary-container)' }}
              />
              <span>{isWirid ? 'Wirid & Doa Harian' : atmosphere.skyBadge}</span>
            </span>

            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Tutup pemberitahuan adzan"
              className="w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold">
            <img
              src="/pwa-192x192.png"
              alt="NASHIRA"
              className="w-4 h-4 rounded-sm object-contain shrink-0"
            />
            <span className="truncate">{isWirid ? banner.title : atmosphere.headline}</span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="space-y-1">
          <div className="text-sm font-bold leading-snug">{banner.title}</div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
            {banner.body}
          </p>
          {banner.toneLabel && (
            <div className="text-[11px] font-semibold" style={{ color: 'var(--nashira-primary)' }}>
              Suara Adzan: {banner.toneLabel}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const wiridMode: 'pagi' | 'petang' =
                banner.prayerKey === 'wirid-sore' || banner.routeTarget === 'wirid-petang'
                  ? 'petang'
                  : 'pagi';
              setBanner(null);
              if (isWirid && onOpenWirid) {
                onOpenWirid(wiridMode);
              } else {
                onOpenSchedule();
              }
            }}
            className="nashira-tap flex-1 min-h-[40px] px-3.5 py-1.5 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <BellRing className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
            <span>{isWirid ? 'Buka Wirid & Doa' : 'Jadwal & Adzan'}</span>
          </button>

          <button
            type="button"
            onClick={dismissBanner}
            className="nashira-tap flex-1 min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            {banner.adzanPlaying && <VolumeX className="w-3.5 h-3.5" />}
            <span>{banner.adzanPlaying ? 'Hentikan Adzan' : 'Tutup'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
