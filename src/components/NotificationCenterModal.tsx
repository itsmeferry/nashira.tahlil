import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  Archive,
  BellOff,
  BookOpen,
  Bookmark,
  CalendarClock,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  MailOpen,
  SunMedium,
  SunMoon,
  Trash2,
  X,
} from 'lucide-react';
import { OFFICER_ROLE_METADATA, type ReadingPosition, type TahlilSchedule } from '../../shared/domain/models';
import { NashiraBrandMark } from './NashiraBrandMark';
import { APP_I18N, useAppStrings, type AppStrings } from '../data/i18n';
import type { AppLanguageCode } from '../data/languages';
import { useQuietMode } from '../hooks/useQuietMode';
import type { ApkCheckResult } from '../services/apkUpdateService';
import type {
  BrowserNotificationPermission,
  QuietModePreset,
} from '../services/prayerNotificationService';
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

export type NotificationFilterTab = 'unread' | 'read' | 'archived';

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

export function filterArchivedNotifications(
  items: NotificationFeedItem[],
  archivedIds: string[],
  mode: 'exclude-archived' | 'only-archived'
): NotificationFeedItem[] {
  const archivedSet = new Set(archivedIds);
  return mode === 'only-archived'
    ? items.filter((item) => archivedSet.has(item.id))
    : items.filter((item) => !archivedSet.has(item.id));
}

export function mergeArchivedNotificationIds(
  existingArchived: string[],
  itemsToArchive: Pick<NotificationFeedItem, 'id'>[]
): string[] {
  return Array.from(new Set([...existingArchived, ...itemsToArchive.map((n) => n.id)]));
}

export function removeArchivedNotificationId(
  existingArchived: string[],
  targetId: string
): string[] {
  return existingArchived.filter((id) => id !== targetId);
}

interface NotificationCenterModalProps {
  open: boolean;
  onClose: () => void;
  language: AppLanguageCode;
  timezone?: IndonesiaTimezone;
  items: NotificationFeedItem[];
  readIds: string[];
  archivedIds?: string[];
  notificationPermission?: BrowserNotificationPermission;
  onRequestNotificationPermission?: () => Promise<BrowserNotificationPermission>;
  onDismissNotification: (item: NotificationFeedItem) => void;
  onArchiveNotification?: (item: NotificationFeedItem) => void;
  onUnarchiveNotification?: (item: NotificationFeedItem) => void;
  onMarkOneRead?: (item: NotificationFeedItem) => void;
  onMarkOneUnread?: (item: NotificationFeedItem) => void;
  onMarkAllRead?: (itemsToMark: NotificationFeedItem[]) => void;
  onClearAll?: (itemsToClear?: NotificationFeedItem[]) => void;
  onOpenNotificationSettings?: () => void;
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
  now?: Date;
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
    now = new Date(),
  } = params;

  const list: NotificationFeedItem[] = [];
  const tz = regionSelection.region.timezone;
  const nowMs = now.getTime();
  const nowParts = getZoneCalendarParts(now, tz);
  const nowMinutes = nowParts.hour * 60 + nowParts.minute;
  const dateStamp = `${nowParts.year}-${String(nowParts.month).padStart(2, '0')}-${String(nowParts.day).padStart(2, '0')}`;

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
  const msRemaining = prayerSchedule.nextPrayerTimestampMs - nowMs;
  const nextPrayerName = prayerNames[prayerSchedule.nextPrayerKey];
  if (prePrayer10mEnabled && msRemaining > 0 && msRemaining <= 15 * 60 * 1000) {
    list.push({
      id: `notif-pre10m-${dateStamp}-${prayerSchedule.nextPrayerKey}`,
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

  // 3. Atmospheric Rich Prayer Notification — hanya tampil setelah waktunya tiba.
  // Periode suasana bergeser lebih awal (mis. pagi sudah disebut Dzuhur), jadi
  // kartu "waktunya tiba" tidak boleh muncul/count unread sebelum jam shalatnya.
  const currentPeriod = resolveCurrentAtmospherePrayer(prayerSchedule, nowMs);
  const atmosphere = getPrayerAtmosphere(currentPeriod);
  const currentSlot = prayerSchedule.slots.find((s) => s.key === currentPeriod);
  const subuhSlot = prayerSchedule.slots.find((s) => s.key === 'subuh');
  // Sebelum Subuh, periode Isya adalah Isya semalam yang sudah tiba.
  const isYesterdayIsya =
    currentPeriod === 'isya' && subuhSlot !== undefined && nowMs < subuhSlot.timestampMs;
  const prayerDue =
    isYesterdayIsya || (currentSlot !== undefined && currentSlot.timestampMs <= nowMs);

  if (prayerDue && currentSlot) {
    list.push({
      id: `notif-prayer-${dateStamp}-${currentPeriod}`,
      category: 'prayer',
      title: atmosphere.headline,
      subtitle: atmosphere.reflection,
      meta: notificationsStrings.metaPrayer,
      timestampLabel: `${currentSlot.timeFormatted} ${tz}`,
      actionType: 'prayer-modal',
      atmospherePrayerKey: currentPeriod,
      sceneUrl: atmosphere.sceneUrl,
      skyBadge: atmosphere.skyBadge,
      nextPrayerChip: `${nextPrayerName} · ${prayerSchedule.nextPrayerTimeFormatted} ${tz} · ${regionSelection.region.name}`,
    });
  }

  // 4. Daily Wirid & Doa Pagi / Petang — hanya tampil setelah jam wiridnya tiba,
  // label periode mengikuti jendela yang sudah due (pagi sampai wirid petang due).
  if (wiridReminderEnabled) {
    const wiridTimes = resolveOptimalWiridTimes(prayerSchedule);
    const pagiMin = wiridTimes.pagiHour * 60 + wiridTimes.pagiMinute;
    const soreMin = wiridTimes.soreHour * 60 + wiridTimes.soreMinute;
    const wiridPeriod: 'pagi' | 'petang' | null =
      nowMinutes >= soreMin ? 'petang' : nowMinutes >= pagiMin ? 'pagi' : null;
    if (wiridPeriod) {
      const isPetang = wiridPeriod === 'petang';
      list.push({
        id: `notif-wirid-${isPetang ? 'sore' : 'pagi'}-${dateStamp}`,
        category: 'wirid',
        title: isPetang
          ? notificationsStrings.wiridPetangTitle
          : notificationsStrings.wiridPagiTitle,
        subtitle: isPetang
          ? notificationsStrings.wiridPetangSubtitle
          : notificationsStrings.wiridPagiSubtitle,
        meta: notificationsStrings.metaWirid,
        timestampLabel: `${isPetang ? wiridTimes.soreFormatted : wiridTimes.pagiFormatted} ${tz}`,
        actionType: 'wirid-pagi-petang',
        targetId: wiridPeriod,
      });
    }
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
  isArchived,
  isRichPrayer,
  isExpanded,
  markReadLabel,
  markUnreadLabel,
  archiveLabel,
  deleteLabel,
  Icon,
  onToggleExpand,
  onSelect,
  onToggleRead,
  onLeftSwipeAction,
}: {
  item: NotificationFeedItem;
  unread: boolean;
  isArchived: boolean;
  isRichPrayer: boolean;
  isExpanded: boolean;
  markReadLabel: string;
  markUnreadLabel: string;
  archiveLabel: string;
  deleteLabel: string;
  Icon: typeof Clock;
  onToggleExpand: () => void;
  onSelect: () => void;
  onToggleRead: () => void;
  onLeftSwipeAction: () => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const leftCueRef = useRef<HTMLSpanElement | null>(null);
  const rightCueRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const dragXRef = useRef(0);
  const isAnimatingOutRef = useRef(false);
  const startRef = useRef<{ x: number; y: number; pointerId: number; locked: 'h' | 'v' | null } | null>(null);
  const wasSwipedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const applyTransform = (x: number, withTransition: boolean, removingOpacity?: number) => {
    const card = cardRef.current;
    const backdrop = backdropRef.current;
    const leftCue = leftCueRef.current;
    const rightCue = rightCueRef.current;
    if (card) {
      card.style.transition = withTransition
        ? 'transform 190ms cubic-bezier(0.2, 0, 0, 1), opacity 180ms ease'
        : 'none';
      card.style.transform = `translate3d(${x}px, 0, 0)`;
      card.style.opacity =
        removingOpacity !== undefined
          ? String(removingOpacity)
          : String(Math.max(0.45, 1 - Math.abs(x) / 320));
    }
    if (backdrop) {
      const right = x >= 0;
      backdrop.style.backgroundColor = right
        ? 'rgb(calc(var(--primary-r)*0.18 + var(--surface-2-r)*0.82), calc(var(--primary-g)*0.18 + var(--surface-2-g)*0.82), calc(var(--primary-b)*0.18 + var(--surface-2-b)*0.82))'
        : isArchived
          ? 'rgb(calc(44 + var(--surface-2-r)*0.8), calc(7.6 + var(--surface-2-g)*0.8), calc(7.6 + var(--surface-2-b)*0.8))'
          : 'rgb(calc(39.06 + var(--surface-2-r)*0.82), calc(21.42 + var(--surface-2-g)*0.82), calc(1.08 + var(--surface-2-b)*0.82))';
      backdrop.style.color = right
        ? 'var(--primary)'
        : isArchived
          ? '#EF4444'
          : 'var(--text-primary)';
    }
    if (leftCue) {
      leftCue.style.opacity = x > 14 ? '1' : '0.28';
    }
    if (rightCue) {
      rightCue.style.opacity = x < -14 ? '1' : '0.28';
    }
  };

  const resetPosition = () => {
    dragXRef.current = 0;
    applyTransform(0, true, 1);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (isAnimatingOutRef.current) return;
    startRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
      locked: null,
    };
    wasSwipedRef.current = false;
    dragXRef.current = 0;
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = startRef.current;
    if (!start || isAnimatingOutRef.current) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (start.locked === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        start.locked = 'h';
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture restrictions
        }
      } else {
        start.locked = 'v';
        return;
      }
    }

    if (start.locked === 'h') {
      if (Math.abs(dx) > 10) wasSwipedRef.current = true;
      dragXRef.current = dx;
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          applyTransform(dragXRef.current, false);
        });
      }
    }
  };

  const finishSwipe = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = startRef.current;
    startRef.current = null;
    if (!start || isAnimatingOutRef.current) return;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const dx = dragXRef.current;
    if (start.locked === 'h') {
      try {
        if (e.currentTarget.hasPointerCapture(start.pointerId)) {
          e.currentTarget.releasePointerCapture(start.pointerId);
        }
      } catch {
        // Ignore capture release errors
      }
      // Swipe Right (dx >= 78) -> Mark Read / Unread
      if (dx >= 78) {
        isAnimatingOutRef.current = true;
        applyTransform(320, true, 0);
        window.setTimeout(() => {
          onToggleRead();
          isAnimatingOutRef.current = false;
          resetPosition();
        }, 170);
        return;
      }
      // Swipe Left (dx <= -78) -> Archive (or Delete when already archived)
      if (dx <= -78) {
        isAnimatingOutRef.current = true;
        applyTransform(-340, true, 0);
        window.setTimeout(() => {
          onLeftSwipeAction();
          isAnimatingOutRef.current = false;
        }, 170);
        return;
      }
    }
    resetPosition();
  };

  const handleCardTap = () => {
    if (wasSwipedRef.current) {
      wasSwipedRef.current = false;
      return;
    }
    onSelect();
  };

  return (
    <div className="relative rounded-3xl overflow-hidden">
      {/* GPU-accelerated Bidirectional Swipe Backdrop: Right = Mark Read (Unread tab) / Delete (Read tab) | Left = Archive/Delete */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="absolute inset-0 rounded-3xl px-5 flex items-center justify-between text-xs font-bold transition-colors duration-100"
        style={{
          backgroundColor: !unread && !isArchived ? 'rgb(calc(var(--nashira-danger-r)*0.14 + var(--surface-2-r)*0.86), calc(var(--nashira-danger-g)*0.14 + var(--surface-2-g)*0.86), calc(var(--nashira-danger-b)*0.14 + var(--surface-2-b)*0.86))' : 'var(--surface-2)',
          color: !unread && !isArchived ? 'var(--nashira-danger, #ba1a1a)' : 'var(--primary)',
        }}
      >
        <span
          ref={leftCueRef}
          className="inline-flex items-center gap-1.5"
          style={{
            opacity: 0.28,
            color: !unread && !isArchived ? 'var(--nashira-danger, #ba1a1a)' : 'var(--primary)',
          }}
        >
          {unread ? (
            <>
              <CheckCheck className="w-4 h-4" />
              <span>{markReadLabel}</span>
            </>
          ) : isArchived ? (
            <>
              <MailOpen className="w-4 h-4" />
              <span>{markUnreadLabel}</span>
            </>
          ) : (
            <>
              <Trash2 className="w-4 h-4" />
              <span>{deleteLabel}</span>
            </>
          )}
        </span>

        <span
          ref={rightCueRef}
          className="inline-flex items-center gap-1.5"
          style={{
            opacity: 0.28,
            color: isArchived ? 'var(--nashira-danger, #ba1a1a)' : 'var(--primary)',
          }}
        >
          <span>{isArchived ? deleteLabel : archiveLabel}</span>
          {isArchived ? <Trash2 className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
        </span>
      </div>

      {/* Sliding Foreground Notification Card (GPU translate3d, zero border, Good Shadow) */}
      <div
        ref={cardRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishSwipe}
        onPointerCancel={finishSwipe}
        onClick={handleCardTap}
        role="button"
        tabIndex={0}
        onKeyDown={(ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            onSelect();
          }
        }}
        style={{
          touchAction: 'pan-y',
          willChange: 'transform',
          transform: 'translate3d(0px, 0, 0)',
          backgroundColor: unread ? 'var(--surface-2)' : 'var(--surface-1)',
          opacity: unread ? 1 : 0.78,
          boxShadow: unread ? 'var(--good-shadow-sm)' : 'none',
          border: 'none',
        }}
        className="relative z-10 rounded-3xl overflow-hidden select-none cursor-pointer"
      >
        <div className="p-4 space-y-2.5">
          {/* Clean Header: Icon + Title + Timestamp + 6x6 Unread Dot + Expand Toggle */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1 text-left">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: unread
                    ? 'var(--primary-soft)'
                    : 'var(--surface-2)',
                  color: unread
                    ? 'var(--primary)'
                    : 'var(--text-secondary)',
                }}
              >
                {isRichPrayer ? <NashiraBrandMark size={24} variant="circle" decorative /> : <Icon className="w-4 h-4" />}
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div
                  className="text-sm leading-snug"
                  style={{
                    color: unread ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: unread ? 700 : 500,
                  }}
                >
                  {item.title}
                </div>
                <div
                  className="text-[11px] font-medium flex flex-wrap items-center gap-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span style={{ color: unread ? 'var(--primary)' : 'var(--text-secondary)' }}>
                    {item.meta}
                  </span>
                  <span>•</span>
                  <span className="tabular-nums">{item.timestampLabel}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 pt-1">
              {unread && (
                <span
                  aria-label="Belum dibaca"
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--primary)' }}
                />
              )}
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleExpand();
                }}
                aria-label={isExpanded ? 'Ciutkan notifikasi' : 'Bentangkan notifikasi'}
                className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer nashira-tap"
                style={{
                  backgroundColor: unread ? 'var(--surface-1)' : 'var(--surface-2)',
                  color: 'var(--text-secondary)',
                }}
              >
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Inner Message Body + Rich Scene (No action buttons inside card) */}
          {isExpanded && (
            <div className="space-y-2.5 pl-[52px]">
              <div
                className="rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed"
                style={{
                  backgroundColor: unread ? 'var(--surface-1)' : 'var(--surface-2)',
                  color: 'var(--text-secondary)',
                }}
              >
                {item.subtitle}
              </div>

              {isRichPrayer && item.sceneUrl && (
                <div className="relative rounded-2xl overflow-hidden">
                  <img
                    src={item.sceneUrl}
                    alt={item.skyBadge ?? 'Suasana Sholat'}
                    className="w-full aspect-[12/5] object-cover object-center block"
                  />
                  <div
                    className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                    style={{
                      backgroundColor: 'var(--surface-2)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <SunMedium className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                      <span>{item.skyBadge}</span>
                    </span>
                    {item.nextPrayerChip && (
                      <span
                        className="tabular-nums font-medium truncate"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {item.nextPrayerChip}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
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
  archivedIds = [],
  notificationPermission = 'granted',
  onRequestNotificationPermission,
  onDismissNotification,
  onArchiveNotification,
  onUnarchiveNotification: _onUnarchiveNotification,
  onMarkOneRead,
  onMarkOneUnread,
  onMarkAllRead,
  onClearAll: _onClearAll,
  onOpenNotificationSettings: _onOpenNotificationSettings,
  onSelectNotification,
}: NotificationCenterModalProps) {
  const t = useAppStrings(language);
  const [activeTab, setActiveTab] = useState<NotificationFilterTab>('unread');
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    today: true,
    activity: true,
  });
  const [now, setNow] = useState(() => new Date());
  const { quietMode, remainingLabel, activatePreset, disableQuietMode, toggleQuietMode } =
    useQuietMode();

  const isEn = language === 'EN';
  const copy = {
    unreadTab: isEn ? 'Unread' : 'Belum Dibaca',
    readTab: isEn ? 'Read' : 'Sudah Dibaca',
    archivedTab: isEn ? 'Archived' : 'Diarsipkan',
    groupToday: isEn ? 'Today' : 'Hari Ini',
    groupActivity: isEn ? 'Schedule & Activity' : 'Jadwal & Aktivitas',
    viewAll: isEn ? 'View All' : 'Lihat Semua',
    collapseGroup: isEn ? 'Collapse' : 'Ringkas',
    markAllRead: isEn ? 'Mark all as read' : 'Tandai semua dibaca',
    markOneRead: isEn ? 'Mark read' : 'Tandai Dibaca',
    markOneUnread: isEn ? 'Mark unread' : 'Belum Dibaca',
    archiveAction: isEn ? 'Archive' : 'Arsipkan',
    deleteAction: t.notifications.clearActionBtn || (isEn ? 'Delete' : 'Hapus'),
    swipeGuide: isEn
      ? 'Swipe right to mark read/unread · Swipe left to archive'
      : 'Geser kanan tandai dibaca/belum · Geser kiri arsipkan',
    swipeGuideArchived: isEn
      ? 'Swipe right to mark read/unread · Swipe left to delete'
      : 'Geser kanan tandai dibaca/belum · Geser kiri hapus',
    emptyUnreadTitle: isEn ? 'All caught up!' : 'Semua notifikasi sudah dibaca',
    emptyUnreadDesc: isEn
      ? 'New prayer reminders, wirid alerts, and majelis schedules will appear here.'
      : 'Pengingat adzan, wirid harian, dan jadwal majelis baru akan tampil di sini.',
    emptyReadTitle: isEn ? 'No read notifications yet' : 'Belum ada notifikasi yang dibaca',
    emptyReadDesc: isEn
      ? 'Notifications you open or mark as read will be grouped neatly here.'
      : 'Notifikasi yang sudah Anda buka atau tandai dibaca akan tersusun rapi di sini.',
    emptyArchivedTitle: isEn ? 'Archive is empty' : 'Arsip notifikasi kosong',
    emptyArchivedDesc: isEn
      ? 'Swipe any notification card to the left to save it to Archive.'
      : 'Geser kartu notifikasi ke kiri kapan saja untuk menyimpannya di Arsip.',
  };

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

  const readSet = useMemo(() => new Set(readIds), [readIds]);
  const archivedSet = useMemo(() => new Set(archivedIds), [archivedIds]);

  const activeItems = useMemo(
    () => items.filter((item) => !archivedSet.has(item.id)),
    [archivedSet, items]
  );
  const unreadItems = useMemo(
    () => activeItems.filter((item) => !readSet.has(item.id)),
    [activeItems, readSet]
  );
  const readItems = useMemo(
    () => activeItems.filter((item) => readSet.has(item.id)),
    [activeItems, readSet]
  );
  const archivedItems = useMemo(
    () => items.filter((item) => archivedSet.has(item.id)),
    [archivedSet, items]
  );

  // Allow users to freely click & view the Unread tab even when unread count is 0 (clean empty state)

  if (!open) return null;

  const visibleItems =
    activeTab === 'unread'
      ? unreadItems
      : activeTab === 'read'
        ? readItems
        : archivedItems;

  const todayGroup = visibleItems.filter(
    (item) => item.category === 'prayer' || item.category === 'wirid' || item.category === 'update'
  );
  const activityGroup = visibleItems.filter(
    (item) => item.category === 'event' || item.category === 'reading'
  );

  const intlLocale = language === 'EN' ? 'en-US' : language === 'MS' ? 'ms-MY' : 'id-ID';
  const headerClock = formatTimeInIndonesianZone(now, timezone);
  const headerDate = new Intl.DateTimeFormat(intlLocale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(now);

  const iconForCategory = (cat: NotificationFeedItem['category']) => {
    if (cat === 'prayer') return Clock;
    if (cat === 'event') return CalendarClock;
    if (cat === 'update') return Download;
    if (cat === 'wirid') return SunMoon;
    return BookOpen;
  };

  const toggleExpand = (id: string, defaultExpanded: boolean) => {
    setCollapsedMap((prev) => {
      const currentExpanded = prev[id] !== undefined ? !prev[id] : defaultExpanded;
      return { ...prev, [id]: currentExpanded };
    });
  };

  const renderGroupSection = (
    groupKey: 'today' | 'activity',
    title: string,
    groupItems: NotificationFeedItem[]
  ) => {
    if (groupItems.length === 0) return null;
    const isGroupExpanded = expandedGroups[groupKey] ?? true;
    const displayedItems = isGroupExpanded ? groupItems : groupItems.slice(0, 1);

    return (
      <section className="space-y-2.5">
        {/* Reference Group Header: Title + Rounded Count Pill + View All Toggle */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-tight" style={{ color: 'var(--nashira-text-muted)' }}>
              {title}
            </span>
            <span
              className="min-w-[22px] h-5 px-1.5 rounded-lg text-[11px] font-bold inline-flex items-center justify-center tabular-nums"
              style={{
                backgroundColor: 'var(--surface-2)',
                color: 'var(--text-primary)',
              }}
            >
              {groupItems.length}
            </span>
          </div>

          {groupItems.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setExpandedGroups((prev) => ({
                  ...prev,
                  [groupKey]: !(prev[groupKey] ?? true),
                }))
              }
              className="nashira-tap text-xs font-bold cursor-pointer px-2 py-1 rounded-full"
              style={{ color: 'var(--primary)' }}
            >
              {isGroupExpanded ? copy.collapseGroup : `${copy.viewAll} (${groupItems.length})`}
            </button>
          )}
        </div>

        {/* Cards Stack */}
        <div className="relative space-y-2.5">
          {displayedItems.map((item) => {
            const Icon = item.actionType === 'bookmarks' ? Bookmark : iconForCategory(item.category);
            const unread = !readSet.has(item.id);
            const isArchived = archivedSet.has(item.id);
            const isRichPrayer = item.category === 'prayer' && Boolean(item.sceneUrl);
            const defaultExpanded =
              isRichPrayer || item.category === 'update' || item.category === 'wirid' || groupItems.length <= 2;
            const isExpanded =
              collapsedMap[item.id] !== undefined ? !collapsedMap[item.id] : defaultExpanded;

            return (
              <SwipeableNotificationCard
                key={item.id}
                item={item}
                unread={unread}
                isArchived={isArchived}
                isRichPrayer={isRichPrayer}
                isExpanded={isExpanded}
                markReadLabel={copy.markOneRead}
                markUnreadLabel={copy.markOneUnread}
                archiveLabel={copy.archiveAction}
                deleteLabel={copy.deleteAction}
                Icon={Icon}
                onToggleExpand={() => toggleExpand(item.id, defaultExpanded)}
                onSelect={() => {
                  if (unread) onMarkOneRead?.(item);
                  onSelectNotification(item);
                }}
                onToggleRead={() => {
                  if (unread) {
                    onMarkOneRead?.(item);
                  } else if (isArchived) {
                    onMarkOneUnread?.(item);
                  } else {
                    // Swipe Right on Read tab deletes the notification
                    onDismissNotification(item);
                  }
                }}
                onLeftSwipeAction={() => {
                  if (isArchived) {
                    onDismissNotification(item);
                  } else if (onArchiveNotification) {
                    onArchiveNotification(item);
                  } else {
                    onDismissNotification(item);
                  }
                }}
              />
            );
          })}

          {!isGroupExpanded && groupItems.length > 1 && (
            <button
              type="button"
              onClick={() => setExpandedGroups((prev) => ({ ...prev, [groupKey]: true }))}
              className="nashira-tap w-full py-2 rounded-2xl text-[11px] font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--surface-2)',
                color: 'var(--text-secondary)',
              }}
            >
              +{groupItems.length - 1} {title.toLowerCase()} lainnya · {copy.viewAll}
            </button>
          )}
        </div>
      </section>
    );
  };

  const tabItems: Array<{ id: NotificationFilterTab; label: string; count: number }> = [
    { id: 'unread', label: copy.unreadTab, count: unreadItems.length },
    { id: 'read', label: copy.readTab, count: readItems.length },
    { id: 'archived', label: copy.archivedTab, count: archivedItems.length },
  ];

  const emptyState =
    activeTab === 'unread'
      ? { title: copy.emptyUnreadTitle, desc: copy.emptyUnreadDesc }
      : activeTab === 'read'
        ? { title: copy.emptyReadTitle, desc: copy.emptyReadDesc }
        : { title: copy.emptyArchivedTitle, desc: copy.emptyArchivedDesc };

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
        className="w-full sm:max-w-lg max-h-[89vh] rounded-t-[32px] sm:rounded-[32px] flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          boxShadow: 'var(--good-shadow-fab)',
          border: 'none',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header + Borderless 3-Tab Segmented Switcher */}
        <div
          className="px-5 pt-4 pb-3.5 space-y-3 shrink-0"
          style={{
            backgroundColor: 'var(--surface-1)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl font-extrabold tracking-tight leading-tight">
                {t.notifications.title}
              </h2>
              <div
                className="text-[11px] font-medium mt-0.5 tabular-nums truncate"
                style={{ color: 'var(--text-secondary)' }}
              >
                {headerClock} · {headerDate}
                {unreadItems.length > 0 ? ` · ${unreadItems.length} ${copy.unreadTab.toLowerCase()}` : ''}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.beranda.close}
              className="min-h-[38px] min-w-[38px] rounded-full flex items-center justify-center cursor-pointer nashira-tap shrink-0"
              style={{
                backgroundColor: 'var(--surface-2)',
                color: 'var(--text-primary)',
              }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Segmented Tabs: Belum Dibaca / Sudah Dibaca / Diarsipkan */}
          <div
            role="tablist"
            aria-label="Filter status notifikasi"
            className="grid grid-cols-3 gap-1 p-1 rounded-2xl"
            style={{
              backgroundColor: 'var(--surface-2)',
            }}
          >
            {tabItems.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className="nashira-tap min-h-[36px] px-2 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                  style={{
                    backgroundColor: selected ? 'var(--surface-1)' : 'transparent',
                    color: selected ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: selected ? 700 : 500,
                    boxShadow: selected ? 'var(--good-shadow-sm)' : 'none',
                  }}
                >
                  <span className="truncate">{tab.label}</span>
                  {tab.count > 0 && (
                    <span
                      className="min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold inline-flex items-center justify-center tabular-nums"
                      style={{
                        backgroundColor: selected ? 'var(--primary-soft)' : 'var(--surface-3)',
                        color: selected ? 'var(--primary)' : 'var(--text-secondary)',
                      }}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Notification Feed Body */}
        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          {/* Mode Tenang / Saat Majelis Quick Control */}
          <div
            className="rounded-2xl p-3.5 space-y-2.5"
            style={{
              backgroundColor: quietMode.enabled ? 'var(--primary-soft)' : 'var(--surface-1)',
              color: quietMode.enabled ? 'var(--nashira-on-primary-container)' : 'var(--text-primary)',
              boxShadow: 'var(--good-shadow-sm)',
            }}
          >
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: quietMode.enabled ? 'var(--primary)' : 'var(--surface-2)',
                    color: quietMode.enabled ? 'var(--on-primary)' : 'var(--primary)',
                  }}
                >
                  <BellOff className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold leading-tight truncate">
                    {isEn ? 'Quiet Mode / Majelis Focus' : 'Mode Tenang / Saat Majelis'}
                  </div>
                  <div className="text-[11px] opacity-85 truncate">
                    {quietMode.enabled
                      ? remainingLabel
                      : isEn
                        ? 'Mute non-critical alerts & popups during majelis'
                        : 'Redam suara & popup non-kritis saat majelis berlangsung'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleQuietMode('2h')}
                aria-pressed={quietMode.enabled}
                className="nashira-tap min-h-[32px] px-3 rounded-full text-[11px] font-bold shrink-0 cursor-pointer"
                style={{
                  backgroundColor: quietMode.enabled ? 'var(--surface-1)' : 'var(--primary)',
                  color: quietMode.enabled ? 'var(--text-primary)' : 'var(--on-primary)',
                }}
              >
                {quietMode.enabled ? (isEn ? 'Turn Off' : 'Matikan') : isEn ? 'Enable' : 'Aktifkan'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'manual', label: isEn ? 'Until Off' : 'Sampai Dimatikan' },
                  { id: '1h', label: isEn ? '1 Hour' : '1 Jam' },
                  { id: '2h', label: isEn ? '2 Hours' : '2 Jam' },
                ] as Array<{ id: QuietModePreset; label: string }>
              ).map((presetOpt) => {
                const selected = quietMode.enabled && quietMode.preset === presetOpt.id;
                return (
                  <button
                    key={presetOpt.id}
                    type="button"
                    onClick={() =>
                      selected ? disableQuietMode() : activatePreset(presetOpt.id)
                    }
                    className="nashira-tap min-h-[28px] px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: selected ? 'var(--primary)' : 'var(--surface-2)',
                      color: selected ? 'var(--on-primary)' : 'var(--text-primary)',
                    }}
                  >
                    {presetOpt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[10.5px] leading-snug opacity-80">
              {isEn
                ? 'Obligatory prayer adhan stays active; notification history remains saved.'
                : 'Adzan sholat wajib tetap aktif & seluruh daftar notifikasi tetap tersimpan.'}
            </p>
          </div>

          {notificationPermission !== 'granted' && onRequestNotificationPermission && (
            <div
              className="rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5"
              style={{
                backgroundColor: 'var(--primary-soft)',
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
                    backgroundColor: 'var(--primary)',
                    color: 'var(--on-primary)',
                  }}
                >
                  Izinkan
                </button>
              )}
            </div>
          )}

          {visibleItems.length > 0 && (
            <p className="text-[11px] text-center opacity-75" style={{ color: 'var(--text-secondary)' }}>
              {activeTab === 'archived' ? copy.swipeGuideArchived : copy.swipeGuide}
            </p>
          )}

          {visibleItems.length === 0 ? (
            <div
              className="rounded-3xl px-6 py-10 text-center space-y-3"
              style={{
                backgroundColor: 'var(--surface-1)',
                boxShadow: 'var(--good-shadow-sm)',
              }}
            >
              <div
                className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--surface-2)',
                  color: 'var(--text-secondary)',
                }}
              >
                <BellOff className="w-6 h-6" />
              </div>
              <div className="font-bold text-sm">{emptyState.title}</div>
              <p className="text-xs leading-relaxed max-w-xs mx-auto" style={{ color: 'var(--text-secondary)' }}>
                {emptyState.desc}
              </p>
            </div>
          ) : (
            <>
              {renderGroupSection('today', copy.groupToday, todayGroup)}
              {renderGroupSection('activity', copy.groupActivity, activityGroup)}
            </>
          )}
        </div>

        {/* Clean Bottom Footer Bar — ONLY "Tandai semua dibaca" */}
        <div
          className="px-4 py-3 flex items-center justify-center shrink-0"
          style={{
            backgroundColor: 'var(--surface-1)',
          }}
        >
          <button
            type="button"
            disabled={unreadItems.length === 0 || !onMarkAllRead}
            onClick={() => onMarkAllRead?.(unreadItems)}
            className="nashira-tap min-h-[40px] px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--primary-soft)',
              color: 'var(--primary)',
            }}
          >
            <CheckCheck className="w-4 h-4" />
            <span>{copy.markAllRead}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
