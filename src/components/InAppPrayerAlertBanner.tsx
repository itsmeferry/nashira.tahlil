import { useEffect, useState } from 'react';
import {
  BellRing,
  SunMoon,
  X,
} from 'lucide-react';
import {
  getPrayerAtmosphere,
  isNonCriticalNotification,
  isQuietModeActive,
  type InAppPrayerBannerDetail,
} from '../services/prayerNotificationService';
import type { PrayerKey } from '../services/prayerTimesService';

interface InAppPrayerAlertBannerProps {
  onOpenSchedule: () => void;
  onOpenWirid?: (mode?: 'pagi' | 'petang') => void;
  onOpenApkUpdate?: () => void;
}

const BRIEF_TOAST_DURATION_MS = 4200;

export function InAppPrayerAlertBanner({
  onOpenSchedule,
  onOpenWirid,
  onOpenApkUpdate,
}: InAppPrayerAlertBannerProps) {
  const [banner, setBanner] = useState<(InAppPrayerBannerDetail & { receivedAt: number }) | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleBanner = (event: Event) => {
      const custom = event as CustomEvent<InAppPrayerBannerDetail>;
      if (custom.detail) {
        if (
          isQuietModeActive() &&
          isNonCriticalNotification(custom.detail.prayerKey, custom.detail.routeTarget)
        ) {
          return;
        }
        setBanner({ ...custom.detail, receivedAt: Date.now() });
      }
    };
    window.addEventListener('nashira-prayer-alert-banner', handleBanner);
    return () => window.removeEventListener('nashira-prayer-alert-banner', handleBanner);
  }, []);

  // Auto-dismiss brief in-app notification so the Adzan continues in the background & persists in HP notification bar
  useEffect(() => {
    if (!banner || typeof window === 'undefined') return;
    const autoHideTimer = window.setTimeout(() => {
      setBanner(null);
    }, BRIEF_TOAST_DURATION_MS);

    const onBack = (ev: Event) => {
      ev.preventDefault();
      setBanner(null);
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setBanner(null);
      }
    };
    window.addEventListener('nashira-handle-back', onBack);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(autoHideTimer);
      window.removeEventListener('nashira-handle-back', onBack);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [banner]);

  if (!banner) return null;

  const isApkUpdate =
    banner.prayerKey === 'apk-update' || banner.routeTarget === 'apk-update';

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

  const handleOpenDestination = () => {
    const wiridMode: 'pagi' | 'petang' =
      banner.prayerKey === 'wirid-sore' || banner.routeTarget === 'wirid-petang'
        ? 'petang'
        : 'pagi';
    setBanner(null);
    if (isApkUpdate && onOpenApkUpdate) {
      onOpenApkUpdate();
    } else if (isWirid && onOpenWirid) {
      onOpenWirid(wiridMode);
    } else {
      onOpenSchedule();
    }
  };

  return (
    <div
      key={banner.receivedAt}
      role="status"
      aria-live="polite"
      aria-label={banner.title}
      data-prayer-toast="brief"
      className="nashira-view-enter fixed top-3 left-1/2 -translate-x-1/2 z-[60] w-[calc(100vw-24px)] max-w-md rounded-2xl border overflow-hidden"
      style={{
        backgroundColor: 'rgba(var(--nashira-surface-r), var(--nashira-surface-g), var(--nashira-surface-b), 0.94)',
        backdropFilter: 'blur(14px)',
        borderColor: 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.55)',
        boxShadow: 'var(--nashira-elevation-3)',
      }}
    >
      <div className="px-3.5 py-2.5 flex items-center gap-3">
        <button
          type="button"
          onClick={handleOpenDestination}
          className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            {isWirid ? <SunMoon className="w-4 h-4" /> : <BellRing className="w-4 h-4" />}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xs sm:text-sm font-bold leading-tight truncate">
                {banner.title}
              </span>
            </div>
            <div
              className="text-[11px] leading-snug truncate mt-0.5"
              style={{ color: 'var(--nashira-text-muted)' }}
            >
              {banner.adzanPlaying
                ? `Notifikasi aktif di bilah HP · ${banner.toneLabel ?? atmosphere.skyBadge}`
                : `Tersedia di bilah notifikasi HP · ${banner.body}`}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setBanner(null)}
          aria-label="Tutup notifikasi sekilas"
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors hover:bg-[var(--nashira-surface-container)]"
          style={{ color: 'var(--nashira-text-muted)' }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
