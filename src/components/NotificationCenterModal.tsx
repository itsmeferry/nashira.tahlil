import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  BellOff,
  Bookmark,
  BookOpen,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { OFFICER_ROLE_METADATA, type ReadingPosition, type TahlilSchedule } from '../../shared/domain/models';
import { NashiraBrandMark } from './NashiraBrandMark';
import { APP_I18N, useAppStrings, type AppStrings } from '../data/i18n';
import type { AppLanguageCode } from '../data/languages';
import type { ApkCheckResult } from '../services/apkUpdateService';
import type { BrowserNotificationPermission } from '../services/prayerNotificationService';
import {
  getPrayerAtmosphere,
  resolveCurrentAtmospherePrayer,
  resolveOptimalWiridTimes,
} from '../services/prayerNotificationService';
import { getActiveSelametanH1Alerts } from '../services/selametanReminderService';
import type { IndonesiaTimezone } from '../data/indonesiaRegions';
import {
  formatTimeInIndonesianZone,
  getZoneCalendarParts,
  type ComputedPrayerSchedule,
  type PrayerKey,
  type RegionSelection,
} from '../services/prayerTimesService';

export interface NotificationFeedItem {
  id: string;
  category: 'prayer' | 'event' | 'reading' | 'update' | 'wirid';
  title: string;
  subtitle: string;
  meta: string;
  timestampLabel: string;
  actionType:
    | 'prayer-modal'
    | 'event-detail'
    | 'jadwal-tab'
    | 'resume-reading'
    | 'bookmarks'
    | 'apk-update'
    | 'wirid-pagi-petang';
  targetId?: string;
  atmospherePrayerKey?: PrayerKey;
  sceneUrl?: string;
  skyBadge?: string;
  nextPrayerChip?: string;
}

export function filterClearedNotifications(
  items: NotificationFeedItem[],
  clearedIds: string[]
): NotificationFeedItem[] {
  if (clearedIds.length === 0) return items;
  const clearedSet = new Set(clearedIds);
  return items.filter((item) => !clearedSet.has(item.id));
}

export function mergeClearedNotificationIds(
  existingCleared: string[],
  itemsToClear: Pick<NotificationFeedItem, 'id'>[]
): string[] {
  return Array.from(new Set([...existingCleared, ...itemsToClear.map((n) => n.id)]));
}

interface NotificationCenterModalProps {
  open: boolean;
  onClose: () => void;
  language: AppLanguageCode;
  timezone?: IndonesiaTimezone;
  items: NotificationFeedItem[];
  readIds: string[];
  notificationPermission?: BrowserNotificationPermission;
  onRequestNotificationPermission?: () => Promise<BrowserNotificationPermission>;
  onDismissNotification: (item: NotificationFeedItem) => void;
  onClearAll: () => void;
  onOpenNotificationSettings: () => void;
  onSelectNotification: (item: NotificationFeedItem) => void;
}

export function buildNotificationFeed(params: {
  prayerSchedule: ComputedPrayerSchedule;
  regionSelection: RegionSelection;
  nextSchedule: TahlilSchedule | null;
  lastReading: ReadingPosition;
  bookmarkCount: number;
  apkCheck: ApkCheckResult;
  prayerNames: Record<PrayerKey, string>;
  notificationsStrings?: AppStrings['notifications'];
  prePrayer10mEnabled?: boolean;
  wiridReminderEnabled?: boolean;
}): NotificationFeedItem[] {
  const {
    prayerSchedule,
    regionSelection,
    nextSchedule,
    lastReading,
    bookmarkCount,
    apkCheck,
    prayerNames,
    notificationsStrings = APP_I18N.ID.notifications,
    prePrayer10mEnabled = true,
    wiridReminderEnabled = true,
  } = params;

  const list: NotificationFeedItem[] = [];
  const tz = regionSelection.region.timezone;
  const nowParts = getZoneCalendarParts(new Date(), tz);
  const nowMinutes = nowParts.hour * 60 + nowParts.minute;

  // 1. Priority APK Update notification if newer release detected
  if (apkCheck.status === 'update-available' && apkCheck.release) {
    list.push({
      id: `notif-apk-${apkCheck.release.tagName}`,
      category: 'update',
      title: `Pembaruan APK v${apkCheck.release.version} Tersedia`,
      subtitle: 'Ketuk untuk mengunduh dan memasang rilis terbaru NASHIRA langsung dari GitHub Releases.',
      meta: notificationsStrings.metaUpdate,
      timestampLabel: 'Baru saja',
      actionType: 'apk-update',
    });
  }

  // 2. 10-minute Pre-Prayer Reminder when approaching next prayer window
  const msRemaining = prayerSchedule.nextPrayerTimestampMs - Date.now();
  const nextPrayerName = prayerNames[prayerSchedule.nextPrayerKey];
  if (prePrayer10mEnabled && msRemaining > 0 && msRemaining <= 15 * 60 * 1000) {
    list.push({
      id: `notif-pre10m-${prayerSchedule.nextPrayerKey}-${prayerSchedule.nextPrayerTimeFormatted}`,
      category: 'prayer',
      title: notificationsStrings.prePrayerTitle(
        nextPrayerName,
        `${prayerSchedule.nextPrayerTimeFormatted} ${tz}`
      ),
      subtitle: notificationsStrings.prePrayerSubtitle(regionSelection.region.name),
      meta: notificationsStrings.metaPrayer,
      timestampLabel: `${prayerSchedule.nextPrayerTimeFormatted} ${tz}`,
      actionType: 'prayer-modal',
    });
  }

  // 3. Atmospheric Rich Prayer Notification matching real-time period
  const currentPeriod = resolveCurrentAtmospherePrayer(prayerSchedule);
  const atmosphere = getPrayerAtmosphere(currentPeriod);
  const currentSlot = prayerSchedule.slots.find((s) => s.key === currentPeriod);

  list.push({
    id: `notif-prayer-${currentPeriod}-${prayerSchedule.nextPrayerKey}-${prayerSchedule.nextPrayerTimeFormatted}`,
    category: 'prayer',
    title: atmosphere.headline,
    subtitle: atmosphere.reflection,
    meta: notificationsStrings.metaPrayer,
    timestampLabel: `${currentSlot?.timeFormatted ?? prayerSchedule.nextPrayerTimeFormatted} ${tz}`,
    actionType: 'prayer-modal',
    atmospherePrayerKey: currentPeriod,
    sceneUrl: atmosphere.sceneUrl,
    skyBadge: atmosphere.skyBadge,
    nextPrayerChip: `${nextPrayerName} · ${prayerSchedule.nextPrayerTimeFormatted} ${tz} · ${regionSelection.region.name}`,
  });

  // 4. Daily Wirid & Doa Pagi / Sore scheduled cleanly between prayer windows
  if (wiridReminderEnabled) {
    const wiridTimes = resolveOptimalWiridTimes(prayerSchedule);
    const dzuhurSlot = prayerSchedule.slots.find((s) => s.key === 'dzuhur');
    const [dzH, dzM] = (dzuhurSlot?.timeFormatted ?? '12:00').split(':').map(Number);
    const dzuhurMin = Number.isFinite(dzH) && Number.isFinite(dzM) ? dzH * 60 + dzM : 12 * 60;
    const isAfternoonWindow = nowMinutes >= dzuhurMin + 45 && nowMinutes < 20 * 60;
    list.push({
      id: `notif-wirid-${isAfternoonWindow ? 'sore' : 'pagi'}-${nowParts.year}-${nowParts.month}-${nowParts.day}`,
      category: 'wirid',
      title: isAfternoonWindow
        ? notificationsStrings.wiridPetangTitle
        : notificationsStrings.wiridPagiTitle,
      subtitle: isAfternoonWindow
        ? notificationsStrings.wiridPetangSubtitle
        : notificationsStrings.wiridPagiSubtitle,
      meta: notificationsStrings.metaWirid,
      timestampLabel: `${isAfternoonWindow ? wiridTimes.soreFormatted : wiridTimes.pagiFormatted} ${tz}`,
      actionType: 'wirid-pagi-petang',
      targetId: isAfternoonWindow ? 'petang' : 'pagi',
    });
  }

  // 5. Gathering & Officers Notification
  const todayISO = `${nowParts.year}-${String(nowParts.month).padStart(2, '0')}-${String(nowParts.day).padStart(2, '0')}`;
  const selametanAlerts = getActiveSelametanH1Alerts(todayISO);
  for (const alert of selametanAlerts) {
    list.push({
      id: `notif-selametan-${alert.id}-${todayISO}`,
      category: 'event',
      title: alert.isToday
        ? `Hari Ini · ${alert.title}`
        : `Pengingat H-1 Selametan · ${alert.title}`,
      subtitle: alert.isToday
        ? `Jadwal kirim doa hari ini pukul ${alert.timeLocal.replace(':', '.')} ${tz} untuk ${alert.subjectName}.`
        : `Besok (${alert.eventDateISO}) pukul ${alert.timeLocal.replace(':', '.')} ${tz} · Siapkan majelis & nama ahli kubur.`,
      meta: 'Selametan · Pengingat H-1',
      timestampLabel: alert.isToday ? 'Hari Ini' : 'Besok (H-1)',
      actionType: 'jadwal-tab',
    });
  }

  if (nextSchedule) {
    const assigned = Object.values(nextSchedule.assignments).filter(Boolean).length;
    list.push({
      id: `notif-event-${nextSchedule.id}`,
      category: 'event',
      title: `${nextSchedule.title} (${nextSchedule.dateISO})`,
      subtitle: `Pukul ${nextSchedule.timeLocal.replace(':', '.')} ${tz} di ${nextSchedule.location} · ${assigned}/4 petugas siap.`,
      meta: notificationsStrings.metaSchedule,
      timestampLabel: `${nextSchedule.timeLocal.replace(':', '.')} ${tz}`,
      actionType: 'event-detail',
      targetId: nextSchedule.id,
    });
  } else if (selametanAlerts.length === 0) {
    list.push({
      id: 'notif-event-empty',
      category: 'event',
      title: notificationsStrings.noScheduleTitle,
      subtitle: notificationsStrings.noScheduleDesc,
      meta: notificationsStrings.metaSchedule,
      timestampLabel: notificationsStrings.todayLabel,
      actionType: 'jadwal-tab',
    });
  }

  // 6. Reading Activity & Bookmarks Notification
  const roleLabel =
    lastReading.category === 'yasin'
      ? 'Surat Yasin'
      : OFFICER_ROLE_METADATA[lastReading.category].label;
  list.push({
    id: `notif-reading-${lastReading.category}-${lastReading.contentId}`,
    category: 'reading',
    title: notificationsStrings.resumeTitle(roleLabel, lastReading.sequence),
    subtitle: `${bookmarkCount} markah tersimpan.`,
    meta: notificationsStrings.metaReading,
    timestampLabel: notificationsStrings.lastReadLabel,
    actionType: 'resume-reading',
  });

  if (bookmarkCount > 0) {
    list.push({
      id: `notif-bookmarks-${bookmarkCount}`,
      category: 'reading',
      title: notificationsStrings.bookmarksTitle(bookmarkCount),
      subtitle: notificationsStrings.bookmarksDesc,
      meta: notificationsStrings.metaBookmarks,
      timestampLabel: notificationsStrings.savedLabel,
      actionType: 'bookmarks',
    });
  }

  return list;
}

function SwipeableNotificationCard({
  item,
  unread,
  isRichPrayer,
  isExpanded,
  clearLabel,
  Icon,
  onToggleExpand,
  onSelect,
  onDismiss,
}: {
  item: NotificationFeedItem;
  unread: boolean;
  isRichPrayer: boolean;
  isExpanded: boolean;
  clearLabel: string;
  Icon: typeof Clock;
  onToggleExpand: () => void;
  onSelect: () => void;
  onDismiss: () => void;
}) {
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [removingDir, setRemovingDir] = useState<-1 | 1 | null>(null);

  const startRef = useRef<{ x: number; y: number; pointerId: number; locked: 'h' | 'v' | null } | null>(null);
  const wasSwipedRef = useRef(false);

  const triggerDismiss = (dir: -1 | 1) => {
    setRemovingDir(dir);
    setDragging(false);
    window.setTimeout(() => {
      onDismiss();
    }, 180);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    startRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
      locked: null,
    };
    wasSwipedRef.current = false;
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = startRef.current;
    if (!start || removingDir !== null) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (start.locked === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        start.locked = 'h';
        setDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture restriction
        }
      } else {
        start.locked = 'v';
        return;
      }
    }

    if (start.locked === 'h') {
      if (Math.abs(dx) > 12) wasSwipedRef.current = true;
      setDragX(dx);
    }
  };

  const finishSwipe = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = startRef.current;
    startRef.current = null;
    if (!start || removingDir !== null) return;
    if (start.locked === 'h') {
      try {
        if (e.currentTarget.hasPointerCapture(start.pointerId)) {
          e.currentTarget.releasePointerCapture(start.pointerId);
        }
      } catch {
        // Ignore capture release errors
      }
      if (Math.abs(dragX) >= 84) {
        triggerDismiss(dragX >= 0 ? 1 : -1);
        return;
      }
    }
    setDragging(false);
    setDragX(0);
  };

  const translateOffset = removingDir !== null ? removingDir * 360 : dragX;
  const opacity = removingDir !== null ? 0 : Math.max(0.25, 1 - Math.abs(dragX) / 220);

  return (
    <div className="relative rounded-3xl overflow-hidden">
      {/* Revealed Swipe-to-Delete Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-3xl px-5 flex items-center justify-between text-xs font-bold"
        style={{
          backgroundColor: 'color-mix(in srgb, #DC2626 22%, var(--nashira-surface-container))',
          color: '#EF4444',
        }}
      >
        <span className="inline-flex items-center gap-1.5">
          <Trash2 className="w-4 h-4" />
          <span>{clearLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span>{clearLabel}</span>
          <Trash2 className="w-4 h-4" />
        </span>
      </div>

      {/* Sliding Foreground Notification Card */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishSwipe}
        onPointerCancel={finishSwipe}
        style={{
          touchAction: 'pan-y',
          transform: `translateX(${translateOffset}px)`,
          opacity,
          transition: dragging
            ? 'none'
            : 'transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 180ms ease',
          backgroundColor: unread
            ? 'var(--nashira-surface)'
            : 'var(--nashira-surface-container-low)',
          borderColor: unread ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
          boxShadow: unread ? 'var(--nashira-elevation-1)' : 'none',
        }}
        className="relative z-10 rounded-3xl border overflow-hidden select-none"
      >
        {/* Top Notification App Chrome Row */}
        <div className="px-4 pt-3.5 pb-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <NashiraBrandMark size={20} decorative />
            <span className="text-[11px] font-bold tracking-tight">NASHIRA</span>
            <span className="text-[11px] opacity-60">•</span>
            <span
              className="text-[11px] font-medium truncate"
              style={{ color: 'var(--nashira-primary)' }}
            >
              {item.meta}
            </span>
            <span className="text-[11px] opacity-50 shrink-0 tabular-nums">
              · {item.timestampLabel}
            </span>
            {unread && (
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--nashira-primary)' }}
              />
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onToggleExpand}
              aria-label={isExpanded ? 'Ciutkan notifikasi' : 'Bentangkan notifikasi'}
              className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer nashira-tap shrink-0"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                color: 'var(--nashira-text-muted)',
              }}
            >
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => triggerDismiss(1)}
              aria-label={`Hapus notifikasi ${item.title}`}
              title="Hapus notifikasi ini"
              className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer nashira-tap shrink-0"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                color: 'var(--nashira-text-muted)',
              }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Clickable Notification Body */}
        <button
          type="button"
          onClick={() => {
            if (wasSwipedRef.current) {
              wasSwipedRef.current = false;
              return;
            }
            onSelect();
          }}
          className="w-full px-4 pb-4 pt-1 text-left cursor-pointer space-y-2.5 nashira-tap"
        >
          <div className="flex items-start gap-3">
            {!isRichPrayer && (
              <div
                className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 mt-0.5"
                style={{
                  backgroundColor:
                    item.category === 'update' || unread
                      ? 'var(--nashira-primary-container)'
                      : 'var(--nashira-surface-container)',
                  color:
                    item.category === 'update' || unread
                      ? 'var(--nashira-on-primary-container)'
                      : 'var(--nashira-text-muted)',
                }}
              >
                <Icon className="w-4 h-4" />
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-1">
              <div className="font-bold text-sm leading-snug">{item.title}</div>
              {isExpanded && (
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  {item.subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Rich Big-Picture Atmospheric Mosque Scene for Real-Time Prayer */}
          {isRichPrayer && isExpanded && item.sceneUrl && (
            <div
              className="relative rounded-2xl overflow-hidden border"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <img
                src={item.sceneUrl}
                alt={item.skyBadge ?? 'Suasana Sholat'}
                className="w-full aspect-[12/5] object-cover object-center block"
              />
              <div
                className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  color: 'var(--nashira-text)',
                }}
              >
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
                  <span>{item.skyBadge}</span>
                </span>
                {item.nextPrayerChip && (
                  <span
                    className="tabular-nums font-medium truncate"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    {item.nextPrayerChip}
                  </span>
                )}
              </div>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}

export function NotificationCenterModal({
  open,
  onClose,
  language,
  timezone = 'WIB',
  items,
  readIds,
  notificationPermission = 'granted',
  onRequestNotificationPermission,
  onDismissNotification,
  onClearAll,
  onOpenNotificationSettings,
  onSelectNotification,
}: NotificationCenterModalProps) {
  const t = useAppStrings(language);
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!open) return;
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 15000);
    const onBack = (ev: Event) => {
      ev.preventDefault();
      onClose();
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('nashira-handle-back', onBack);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('nashira-handle-back', onBack);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const intlLocale = language === 'EN' ? 'en-US' : language === 'MS' ? 'ms-MY' : 'id-ID';
  const headerClock = formatTimeInIndonesianZone(now, timezone);
  const headerDate = new Intl.DateTimeFormat(intlLocale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(now);

  const unreadCount = items.filter((item) => !readIds.includes(item.id)).length;

  const iconForCategory = (cat: NotificationFeedItem['category']) => {
    if (cat === 'prayer') return Clock;
    if (cat === 'event') return CalendarClock;
    if (cat === 'update') return Download;
    if (cat === 'wirid') return Sparkles;
    return BookOpen;
  };

  const toggleExpand = (id: string, defaultExpanded: boolean) => {
    setCollapsedMap((prev) => {
      const currentExpanded = prev[id] !== undefined ? !prev[id] : defaultExpanded;
      return { ...prev, [id]: currentExpanded };
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.notifications.title}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(0,0,0,0.52)' }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[88vh] rounded-t-[32px] sm:rounded-[32px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--nashira-bg)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Android 17 Notification Shade Header */}
        <div
          className="px-5 pt-4 pb-3.5 border-b flex items-center justify-between gap-3 shrink-0"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display-clock text-2xl font-extrabold tracking-tight tabular-nums leading-none">
                {headerClock}
              </span>
              <span className="text-xs font-medium capitalize" style={{ color: 'var(--nashira-text-muted)' }}>
                {headerDate}
              </span>
            </div>
            <div className="text-xs mt-1 truncate" style={{ color: 'var(--nashira-primary)' }}>
              {items.length === 0
                ? t.notifications.emptyClearedTitle
                : unreadCount > 0
                  ? t.notifications.unreadCount(unreadCount)
                  : t.notifications.allRead}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.beranda.close}
            className="min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center cursor-pointer nashira-tap shrink-0"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notification Stack */}
        <div className="p-4 space-y-3 overflow-y-auto flex-1">
          {notificationPermission !== 'granted' && onRequestNotificationPermission && (
            <div
              className="rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2.5"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                borderColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <span className="text-xs font-semibold leading-snug">
                {notificationPermission === 'denied'
                  ? 'Izin notifikasi HP diblokir. Aktifkan di Pengaturan Aplikasi HP agar push muncul.'
                  : 'Aktifkan izin notifikasi agar adzan & jadwal muncul di bilah notifikasi HP.'}
              </span>
              {notificationPermission !== 'denied' && (
                <button
                  type="button"
                  onClick={() => {
                    void onRequestNotificationPermission();
                  }}
                  className="px-3 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer nashira-tap"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  Izinkan
                </button>
              )}
            </div>
          )}

          {items.length > 0 && (
            <p className="text-[11px] text-center opacity-70" style={{ color: 'var(--nashira-text-muted)' }}>
              {t.notifications.swipeHint}
            </p>
          )}
          {items.length === 0 ? (
            <div
              className="rounded-3xl border px-6 py-10 text-center space-y-3"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div
                className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  color: 'var(--nashira-text-muted)',
                }}
              >
                <BellOff className="w-6 h-6" />
              </div>
              <div className="font-bold text-sm">{t.notifications.emptyClearedTitle}</div>
              <p className="text-xs leading-relaxed max-w-xs mx-auto" style={{ color: 'var(--nashira-text-muted)' }}>
                {t.notifications.emptyClearedDesc}
              </p>
            </div>
          ) : (
            items.map((item) => {
              const Icon = item.actionType === 'bookmarks' ? Bookmark : iconForCategory(item.category);
              const unread = !readIds.includes(item.id);
              const isRichPrayer = item.category === 'prayer' && Boolean(item.sceneUrl);
              const defaultExpanded =
                isRichPrayer || item.category === 'update' || item.category === 'wirid';
              const isExpanded =
                collapsedMap[item.id] !== undefined ? !collapsedMap[item.id] : defaultExpanded;

              return (
                <SwipeableNotificationCard
                  key={item.id}
                  item={item}
                  unread={unread}
                  isRichPrayer={isRichPrayer}
                  isExpanded={isExpanded}
                  clearLabel={t.notifications.clearActionBtn}
                  Icon={Icon}
                  onToggleExpand={() => toggleExpand(item.id, defaultExpanded)}
                  onSelect={() => onSelectNotification(item)}
                  onDismiss={() => onDismissNotification(item)}
                />
              );
            })
          )}
        </div>

        {/* Android 17 Bottom Action Capsule Bar */}
        <div
          className="px-4 py-3.5 border-t flex items-center justify-between gap-2.5 shrink-0"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <button
            type="button"
            onClick={onOpenNotificationSettings}
            className="min-h-[42px] px-4 py-2 rounded-full border text-xs font-semibold flex items-center gap-1.5 cursor-pointer nashira-tap"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
            <span>{t.notifications.settingsActionBtn}</span>
          </button>

          <button
            type="button"
            disabled={items.length === 0}
            onClick={onClearAll}
            className="min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer nashira-tap disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.notifications.clearActionBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
