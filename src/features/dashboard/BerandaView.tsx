import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BookMarked,
  BookOpen,
  Calculator,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Feather,
  GripVertical,
  HeartHandshake,
  History,
  LayoutGrid,
  ListOrdered,
  LocateFixed,
  MapPin,
  Moon,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { Android17ProgressBar } from '../../components/Android17Controls';
import { EmptyAndErrorState } from '../../components/EmptyAndErrorState';
import { PrayerCountdownTicker } from '../../components/PrayerCountdownTicker';
import { PrayerReminderModal } from '../../components/PrayerReminderPanel';
import { RegionPickerModal } from '../../components/RegionPickerModal';
import { ALL_APPROVED_MENUS, SemuaMenuModal } from '../../components/SemuaMenuModal';
import type { PrimaryNavId } from '../../components/shell/navigationConfig';
import type { IndonesiaRegion } from '../../data/indonesiaRegions';
import { useAppStrings } from '../../data/i18n';
import { OFFICIAL_TAGLINE, type AppLanguageCode } from '../../data/languages';
import { usePrayerTracker } from '../../hooks/usePrayerTracker';
import {
  DEFAULT_MENU_UTAMA_CONFIG,
  DEFAULT_MENU_UTAMA_ITEM_IDS,
  loadMenuUtamaConfig,
  saveMenuUtamaConfig,
  type MenuUtamaConfig,
} from '../../services/appStorageService';
import { gregorianToHijri } from '../islamic/KalenderHijriahView';
import {
  createDefaultRegionSelection,
  getZoneCalendarParts,
  type PrayerKey,
  type RegionSelection,
} from '../../services/prayerTimesService';
import {
  formatShortTimestamp,
  readActualDashboardSnapshot,
} from './homeDashboardService';

const UNSELECTED_REGION_PICKER_FALLBACK: RegionSelection = {
  ...createDefaultRegionSelection(),
  region: {
    ...createDefaultRegionSelection().region,
    id: '',
    name: '',
  },
};

type SkyPeriod = 'pagi' | 'siang' | 'sore' | 'malam';

function resolveSkyPeriod(hour: number, minute: number): SkyPeriod {
  const totalMinutes = hour * 60 + minute;
  if (totalMinutes >= 270 && totalMinutes < 660) return 'pagi'; // 04:30 - 10:59
  if (totalMinutes >= 660 && totalMinutes < 900) return 'siang'; // 11:00 - 14:59
  if (totalMinutes >= 900 && totalMinutes < 1095) return 'sore'; // 15:00 - 18:14
  return 'malam'; // 18:15 - 04:29
}

function getSkyPeriodBackdrop(
  period: SkyPeriod,
  resolvedDark: boolean
): string {
  if (resolvedDark) {
    switch (period) {
      case 'pagi':
        return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary-container) 56%, #1D3550) 0%, color-mix(in srgb, var(--nashira-secondary-container) 50%, #3E4D63) 56%, color-mix(in srgb, var(--nashira-primary-container) 42%, #7C5230) 100%)';
      case 'siang':
        return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary-container) 62%, #0F3558) 0%, color-mix(in srgb, var(--nashira-secondary-container) 54%, #1A4E74) 55%, color-mix(in srgb, var(--nashira-primary-container) 48%, #225C82) 100%)';
      case 'sore':
        return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary-container) 54%, #24385B) 0%, color-mix(in srgb, var(--nashira-secondary-container) 48%, #523254) 56%, color-mix(in srgb, var(--nashira-primary-container) 42%, #8A4B32) 100%)';
      case 'malam':
        return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary-container) 64%, #0B152B) 0%, color-mix(in srgb, var(--nashira-secondary-container) 52%, #132242) 58%, color-mix(in srgb, var(--nashira-primary-container) 44%, #1A2B4C) 100%)';
    }
  }

  switch (period) {
    case 'pagi':
      return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary) 72%, #246894) 0%, color-mix(in srgb, var(--nashira-primary) 58%, #47879C) 52%, color-mix(in srgb, var(--nashira-secondary) 54%, #D78B45) 100%)';
    case 'siang':
      return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary) 76%, #1368A8) 0%, color-mix(in srgb, var(--nashira-primary) 64%, #1C84C6) 54%, color-mix(in srgb, var(--nashira-secondary) 66%, #2885BA) 100%)';
    case 'sore':
      return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary) 68%, #24456E) 0%, color-mix(in srgb, var(--nashira-primary) 58%, #6B3E62) 54%, color-mix(in srgb, var(--nashira-secondary) 56%, #C76A3F) 100%)';
    case 'malam':
      return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary) 70%, #0E1B36) 0%, color-mix(in srgb, var(--nashira-primary) 60%, #172B52) 58%, color-mix(in srgb, var(--nashira-secondary) 54%, #1E2E54) 100%)';
  }
}

function renderDynamicCelestialCorner(period: SkyPeriod) {
  switch (period) {
    case 'pagi':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 72 72"
          className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-sm"
        >
          <defs>
            <radialGradient id="nashiraSkySunPagi" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#FFF7CC" />
              <stop offset="55%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#F59E0B" />
            </radialGradient>
          </defs>
          <circle cx="38" cy="34" r="22" fill="#FDE68A" fillOpacity="0.2" />
          <circle cx="38" cy="34" r="14" fill="url(#nashiraSkySunPagi)" />
          <path
            d="M16 47 C19 41 27 40 31 44 C36 41 44 43 45 48 L15 48 Z"
            fill="#E2E8F0"
            fillOpacity="0.92"
          />
          <path
            d="M34 52 C37 47 45 46 49 49 C53 47 59 49 60 53 L33 53 Z"
            fill="#F8FAFC"
            fillOpacity="0.88"
          />
        </svg>
      );
    case 'siang':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 72 72"
          className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-sm"
        >
          <defs>
            <radialGradient id="nashiraSkySunSiang" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="60%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </radialGradient>
          </defs>
          <circle cx="36" cy="36" r="24" fill="#FDE047" fillOpacity="0.22" />
          <g stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.85">
            <line x1="36" y1="8" x2="36" y2="14" />
            <line x1="36" y1="58" x2="36" y2="64" />
            <line x1="8" y1="36" x2="14" y2="36" />
            <line x1="58" y1="36" x2="64" y2="36" />
            <line x1="16" y1="16" x2="20" y2="20" />
            <line x1="52" y1="52" x2="56" y2="56" />
            <line x1="16" y1="56" x2="20" y2="52" />
            <line x1="52" y1="20" x2="56" y2="16" />
          </g>
          <circle cx="36" cy="36" r="14.5" fill="url(#nashiraSkySunSiang)" />
        </svg>
      );
    case 'sore':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 72 72"
          className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-sm"
        >
          <defs>
            <radialGradient id="nashiraSkySunSore" cx="40%" cy="38%" r="62%">
              <stop offset="0%" stopColor="#FFEDD5" />
              <stop offset="55%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#EA580C" />
            </radialGradient>
          </defs>
          <circle cx="35" cy="36" r="23" fill="#FB923C" fillOpacity="0.22" />
          <circle cx="35" cy="36" r="14.5" fill="url(#nashiraSkySunSore)" />
          <path
            d="M47 16 L48.5 19.5 L52 21 L48.5 22.5 L47 26 L45.5 22.5 L42 21 L45.5 19.5 Z"
            fill="#FDE68A"
          />
          <path
            d="M17 48 C21 42 30 42 35 46 C40 43 49 45 51 50 L16 50 Z"
            fill="#FED7AA"
            fillOpacity="0.72"
          />
        </svg>
      );
    case 'malam':
    default:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 72 72"
          className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-sm"
        >
          <defs>
            <linearGradient id="nashiraSkyMoonMalam" x1="18" y1="14" x2="54" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="55%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <circle cx="36" cy="36" r="24" fill="#93C5FD" fillOpacity="0.16" />
          <path
            d="M43 16 C31 16 21 25.5 21 37.5 C21 49.5 31 59 43 59 C47.5 59 51.5 57.5 55 55 C45 54 38 46.5 38 37 C38 27.5 45 20.5 54 19 C50.8 17 47 16 43 16 Z"
            fill="url(#nashiraSkyMoonMalam)"
          />
          <path
            d="M48 25 L50 30 L55 31.5 L51 35 L52.5 40 L48 37.2 L43.5 40 L45 35 L41 31.5 L46 30 Z"
            fill="#E2E8F0"
          />
          <circle cx="22" cy="19" r="1.4" fill="#E2E8F0" fillOpacity="0.8" />
          <circle cx="56" cy="46" r="1.2" fill="#FDE68A" fillOpacity="0.75" />
        </svg>
      );
  }
}

function formatHijriDateReliable(date: Date): string {
  const h = gregorianToHijri(date);
  return `${h.day} ${h.monthName} ${h.year} H`;
}

function getCompactCalendarBoxes(
  language: AppLanguageCode,
  date = new Date()
): {
  masehiShort: string;
  hijriShort: string;
  gregorianFull: string;
} {
  const intlLocale = language === 'EN' ? 'en-US' : language === 'MS' ? 'ms-MY' : 'id-ID';
  let masehiShort = '';
  let gregorianFull = '';
  try {
    masehiShort = new Intl.DateTimeFormat(intlLocale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
    gregorianFull = new Intl.DateTimeFormat(intlLocale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    masehiShort = date.toLocaleDateString();
    gregorianFull = masehiShort;
  }

  const hijriShort = formatHijriDateReliable(date);

  return { masehiShort, hijriShort, gregorianFull };
}

function formatDateByLang(dateISO: string, language: AppLanguageCode): string {
  const parsed = new Date(`${dateISO}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateISO;
  const intlLocale = language === 'EN' ? 'en-US' : language === 'MS' ? 'ms-MY' : 'id-ID';
  return new Intl.DateTimeFormat(intlLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

export interface BerandaViewProps {
  resolvedDark: boolean;
  language?: AppLanguageCode;
  onNavigateRoute: (route: PrimaryNavId, contextLabel?: string) => void;
}

/**
 * HOME-01 Production Beranda Dashboard:
 * - Top Theme-Responsive Hero Banner ("Assalamu'alaikum," + golden mosque silhouette)
 * - Section 1: Theme-Responsive Prayer Schedule & Clock Hero Card
 * - Section 2: "Menu Utama" 3x4 shortcut grid + "Semua Menu" catalog modal
 * - Section 3: Continue Reading (Quran & Yasin/Tahlil/MC/Doa)
 * - Sections 4–5: My Community (optional) & Recent Activity
 */
export function BerandaView({
  resolvedDark,
  language = 'ID',
  onNavigateRoute,
}: BerandaViewProps) {
  const t = useAppStrings(language);
  const prayerTracker = usePrayerTracker();
  const {
    hasConfiguredLocation,
    regionStorageError,
    locationPermission,
    isOnline,
    regionSelection,
    schedule,
    reminderSettings,
    gpsStatus,
  } = prayerTracker;

  const [storageState, setStorageState] = useState(() => readActualDashboardSnapshot());
  const [regionModalOpen, setRegionModalOpen] = useState(false);
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [allMenusOpen, setAllMenusOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [menuConfig, setMenuConfig] = useState<MenuUtamaConfig>(loadMenuUtamaConfig);
  const [isCustomizingMenus, setIsCustomizingMenus] = useState(false);
  const [showAddMenuTray, setShowAddMenuTray] = useState(false);
  const [draggingMenuId, setDraggingMenuId] = useState<string | null>(null);
  const [dragOverlay, setDragOverlay] = useState<{
    itemId: string;
    pointerX: number;
    pointerY: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
  } | null>(null);
  const [nowClock, setNowClock] = useState(() => new Date());
  const menuTileRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const activeMenuItemsRef = useRef<{ id: string }[]>([]);
  const menuDragSessionRef = useRef<{
    itemId: string;
    currentIdx: number;
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
    activated: boolean;
    lastSwapAt: number;
  } | null>(null);

  const prevGpsStateRef = useRef(gpsStatus.state);

  const updateMenuConfig = useCallback(
    (updater: MenuUtamaConfig | ((prev: MenuUtamaConfig) => MenuUtamaConfig)) => {
      setMenuConfig((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        saveMenuUtamaConfig(next);
        return next;
      });
    },
    []
  );

  const reloadDashboardData = useCallback(() => {
    setStorageState(readActualDashboardSnapshot());
    prayerTracker.reloadRegionFromStorage();
  }, [prayerTracker]);

  useEffect(() => {
    const id = window.setInterval(() => setNowClock(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!isCustomizingMenus) {
      setShowAddMenuTray(false);
      menuDragSessionRef.current = null;
      setDraggingMenuId(null);
      setDragOverlay(null);
    }
  }, [isCustomizingMenus]);

  useEffect(() => {
    if (!showAddMenuTray || typeof window === 'undefined') return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setShowAddMenuTray(false);
      }
    };
    const onHandleBack = (ev: Event) => {
      ev.preventDefault();
      setShowAddMenuTray(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('nashira-handle-back', onHandleBack);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('nashira-handle-back', onHandleBack);
    };
  }, [showAddMenuTray]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onStorage = () => {
      setStorageState(readActualDashboardSnapshot());
      prayerTracker.reloadRegionFromStorage();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [prayerTracker]);

  useEffect(() => {
    if (prevGpsStateRef.current === 'locating' && gpsStatus.state === 'success') {
      setSuccessMessage(gpsStatus.message);
    }
    prevGpsStateRef.current = gpsStatus.state;
  }, [gpsStatus]);

  const activeSnapshot = storageState.snapshot;

  const calendarBoxes = getCompactCalendarBoxes(language, nowClock);
  const zoneParts = getZoneCalendarParts(nowClock, regionSelection.region.timezone);
  const skyPeriod = resolveSkyPeriod(zoneParts.hour, zoneParts.minute);
  const skyBackdrop = getSkyPeriodBackdrop(skyPeriod, resolvedDark);
  const hasStorageError = storageState.storageError || regionStorageError;
  const isLocationDenied =
    locationPermission === 'denied' ||
    (gpsStatus.state === 'error' && gpsStatus.reason === 'denied');

  const localizedPrayerNames: Record<PrayerKey, string> = {
    subuh: t.beranda.prayerSubuh,
    dzuhur: t.beranda.prayerDzuhur,
    ashar: t.beranda.prayerAshar,
    maghrib: t.beranda.prayerMaghrib,
    isya: t.beranda.prayerIsya,
  };

  const handleSelectRegion = (region: IndonesiaRegion) => {
    prayerTracker.selectManualRegion(region);
    setSuccessMessage(`Wilayah jadwal salat diatur ke ${region.name} (${region.timezone}).`);
  };

  const handleResetLocation = () => {
    prayerTracker.resetConfiguredLocation();
    setSuccessMessage('Pengaturan lokasi jadwal salat telah direset.');
  };

  const menuUtamaTiles = [
    {
      key: 'quran',
      label: t.beranda.menuTiles.quran,
      icon: BookOpen,
      onClick: () => onNavigateRoute('bacaan', 'Quran'),
    },
    {
      key: 'yasin',
      label: t.beranda.menuTiles.yasin,
      icon: BookMarked,
      onClick: () => onNavigateRoute('bacaan', 'Pintasan Beranda: Surat Yasin (Yasin)'),
    },
    {
      key: 'tahlil',
      label: t.beranda.menuTiles.tahlil,
      icon: ListOrdered,
      onClick: () => onNavigateRoute('bacaan', 'Tahlil'),
    },
    {
      key: 'dzikir-doa',
      label: t.beranda.menuTiles.dzikirDoa,
      icon: HeartHandshake,
      onClick: () => onNavigateRoute('bacaan', 'Dzikir & Doa'),
    },
    {
      key: 'wirid',
      label: t.beranda.menuTiles.wirid,
      icon: Feather,
      onClick: () => onNavigateRoute('bacaan', 'Wirid'),
    },
    {
      key: 'shalawat',
      label: t.beranda.menuTiles.shalawat,
      icon: Sparkles,
      onClick: () => onNavigateRoute('bacaan', 'Pintasan Beranda: Shalawat'),
    },
    {
      key: 'maulid',
      label: t.beranda.menuTiles.maulid,
      icon: Sparkles,
      onClick: () => onNavigateRoute('bacaan', 'Maulid & Qasidah'),
    },
    {
      key: 'zakat',
      label: t.beranda.menuTiles.zakat,
      icon: Calculator,
      onClick: () => onNavigateRoute('ibadah', 'Kalkulator Zakat'),
    },
    {
      key: 'kalender',
      label: t.beranda.menuTiles.kalender,
      icon: CalendarDays,
      onClick: () => onNavigateRoute('ibadah', 'Kalender Hijriah'),
    },
  ] as const;

  const shortBerandaTileLabelById = useMemo(() => {
    const labels: Record<string, string> = {};
    for (const tile of menuUtamaTiles) {
      const normalizedId = tile.key === 'zakat' ? 'zakat-calc' : tile.key;
      labels[normalizedId] = tile.label;
    }
    return labels;
  }, [t.beranda.menuTiles]);

  const catalogById = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        label: string;
        subtitle: string;
        icon: typeof BookOpen;
        route: PrimaryNavId;
        contextLabel?: string;
      }
    >();
    for (const item of ALL_APPROVED_MENUS) {
      const tr = t.menus.items[item.id];
      map.set(item.id, {
        id: item.id,
        label: shortBerandaTileLabelById[item.id] ?? tr?.label ?? item.label,
        subtitle: tr?.subtitle ?? item.subtitle,
        icon: item.icon,
        route: item.route,
        contextLabel: item.contextLabel,
      });
    }
    return map;
  }, [shortBerandaTileLabelById, t.menus.items]);

  const activeMenuItems = useMemo(() => {
    const resolved = menuConfig.itemIds
      .map((id) => catalogById.get(id === 'zakat' ? 'zakat-calc' : id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
    if (resolved.length > 0) return resolved;
    return DEFAULT_MENU_UTAMA_ITEM_IDS.map((id) => catalogById.get(id)).filter(
      (item): item is NonNullable<typeof item> => Boolean(item)
    );
  }, [catalogById, menuConfig.itemIds]);

  const activeMenuIdSet = useMemo(() => new Set(activeMenuItems.map((m) => m.id)), [activeMenuItems]);

  useEffect(() => {
    activeMenuItemsRef.current = activeMenuItems;
  }, [activeMenuItems]);

  const availableToAddMenus = useMemo(() => {
    return ALL_APPROVED_MENUS.map((item) => catalogById.get(item.id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .filter((item) => !activeMenuIdSet.has(item.id));
  }, [activeMenuIdSet, catalogById]);

  useEffect(() => {
    if (showAddMenuTray && availableToAddMenus.length === 0) {
      setShowAddMenuTray(false);
    }
  }, [availableToAddMenus.length, showAddMenuTray]);

  const moveMenuTile = useCallback(
    (fromIdx: number, toIdx: number) => {
      updateMenuConfig((prev) => {
        const current = activeMenuItemsRef.current.map((m) => m.id);
        if (toIdx < 0 || toIdx >= current.length || fromIdx === toIdx) return prev;
        const [moved] = current.splice(fromIdx, 1);
        current.splice(toIdx, 0, moved);
        return { ...prev, itemIds: current };
      });
    },
    [updateMenuConfig]
  );

  const toggleMenuShortcut = (menuId: string) => {
    updateMenuConfig((prev) => {
      const exists = prev.itemIds.includes(menuId);
      if (exists) {
        if (prev.itemIds.length <= 1) return prev;
        return { ...prev, itemIds: prev.itemIds.filter((id) => id !== menuId) };
      }
      return { ...prev, itemIds: [...prev.itemIds, menuId] };
    });
  };

  useEffect(() => {
    if (!isCustomizingMenus || typeof window === 'undefined') return;

    const handleWindowPointerMove = (e: PointerEvent) => {
      const session = menuDragSessionRef.current;
      if (!session) return;
      const distMoved = Math.hypot(e.clientX - session.startX, e.clientY - session.startY);
      if (!session.activated) {
        if (distMoved < 8) return;
        session.activated = true;
        setDraggingMenuId(session.itemId);
      }

      setDragOverlay({
        itemId: session.itemId,
        pointerX: e.clientX,
        pointerY: e.clientY,
        offsetX: session.offsetX,
        offsetY: session.offsetY,
        width: session.width,
        height: session.height,
      });

      const now = Date.now();
      if (now - session.lastSwapAt < 140) return;

      const items = activeMenuItemsRef.current;
      let targetIdx = session.currentIdx;
      for (let i = 0; i < items.length; i += 1) {
        if (i === session.currentIdx) continue;
        const el = menuTileRefs.current[items[i].id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const padX = rect.width * 0.14;
        const padY = rect.height * 0.14;
        const insideHitbox =
          e.clientX >= rect.left + padX &&
          e.clientX <= rect.right - padX &&
          e.clientY >= rect.top + padY &&
          e.clientY <= rect.bottom - padY;
        if (insideHitbox) {
          targetIdx = i;
          break;
        }
      }

      if (targetIdx !== session.currentIdx) {
        moveMenuTile(session.currentIdx, targetIdx);
        session.currentIdx = targetIdx;
        session.lastSwapAt = now;
      }
    };

    const handleWindowPointerEnd = () => {
      if (!menuDragSessionRef.current) return;
      menuDragSessionRef.current = null;
      setDraggingMenuId(null);
      setDragOverlay(null);
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', handleWindowPointerEnd);
    window.addEventListener('pointercancel', handleWindowPointerEnd);
    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerEnd);
      window.removeEventListener('pointercancel', handleWindowPointerEnd);
    };
  }, [isCustomizingMenus, moveMenuTile]);

  const handleMenuTilePointerDown = (
    e: React.PointerEvent<HTMLElement>,
    itemId: string,
    idx: number
  ) => {
    if (!isCustomizingMenus || activeMenuItems.length < 2) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    menuDragSessionRef.current = {
      itemId,
      currentIdx: idx,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      activated: false,
      lastSwapAt: 0,
    };
  };

  const { continueReading, community, recentActivities } = activeSnapshot;

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Global State Banners: Offline / Storage Error / Success */}
      {!isOnline && (
        <div
          role="status"
          className="rounded-2xl border px-4 py-3 flex items-start gap-3 text-xs sm:text-sm"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text)',
          }}
        >
          <WifiOff className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
          <div className="min-w-0 leading-snug">
            <span className="font-semibold">Mode Luring Aktif</span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span style={{ color: 'var(--nashira-text-muted)' }}>
              Jadwal sholat &amp; bacaan tersimpan tetap aktif offline; unduhan surah perdana &amp; GPS memerlukan koneksi internet.
            </span>
          </div>
        </div>
      )}

      {hasStorageError && (
        <div
          role="alert"
          className="rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-text)',
          }}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--nashira-primary)' }}
            />
            <div className="leading-snug">
              <span className="font-semibold">Sebagian data lokal tidak dapat dibaca.</span>{' '}
              <span style={{ color: 'var(--nashira-text-muted)' }}>
                Muat ulang atau atur ulang preferensi terkait.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={reloadDashboardData}
            className="nashira-tap min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Muat Ulang</span>
          </button>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm"
          style={{
            backgroundColor: resolvedDark
              ? 'color-mix(in srgb, var(--nashira-primary-container) 45%, var(--nashira-surface))'
              : 'var(--nashira-primary-container)',
            borderColor: 'var(--nashira-primary)',
            color: resolvedDark ? 'var(--nashira-text)' : 'var(--nashira-on-primary-container)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span className="font-medium leading-snug">{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            aria-label="Tutup pesan keberhasilan"
            className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TOP HERO: Clean Open Greeting ("Assalamu'alaikum," + Dynamic Sky Icon) */}
      {/* ===================================================================== */}
      <section
        aria-label="Sambutan Beranda"
        data-home-supporting="welcome-header"
        data-sky-period={skyPeriod}
        className="flex items-start justify-between gap-4 px-1 pt-1 pb-0.5"
      >
        <div className="min-w-0 space-y-2">
          <h1
            className="text-[1.7rem] sm:text-[2.1rem] font-extrabold tracking-tight leading-none"
            style={{ color: 'var(--nashira-text)' }}
          >
            {t.beranda.greeting}
          </h1>

          <div
            className="inline-flex items-center px-3 py-1 rounded-full border text-xs font-semibold tracking-wide"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--nashira-primary-container) 55%, var(--nashira-surface))',
              borderColor: 'color-mix(in srgb, var(--nashira-primary) 34%, var(--nashira-outline))',
              color: 'var(--nashira-primary)',
            }}
          >
            {OFFICIAL_TAGLINE}
          </div>

          <p
            className="text-xs sm:text-sm max-w-md leading-relaxed"
            style={{ color: 'var(--nashira-text-muted)' }}
          >
            {t.beranda.heroSubtitle}
          </p>
        </div>

        <div className="pt-0.5 shrink-0" title={`Suasana ${skyPeriod}`}>
          {renderDynamicCelestialCorner(skyPeriod)}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 1. PRAYER SCHEDULE — Dynamic Time-of-Day Sky & Mosque Backdrop Card   */}
      {/* ===================================================================== */}
      <section
        aria-labelledby="home-section-prayer-schedule"
        data-home-section="prayer-schedule"
        data-sky-period={skyPeriod}
        className="relative overflow-hidden rounded-[28px] p-5 sm:p-6 text-white space-y-4 border transition-colors duration-500"
        style={{
          background: skyBackdrop,
          borderColor: 'color-mix(in srgb, var(--nashira-primary) 42%, rgba(255,255,255,0.18))',
          boxShadow: 'var(--nashira-elevation-2)',
        }}
      >
        <h2 id="home-section-prayer-schedule" className="sr-only">
          Jadwal Salat
        </h2>

        {/* Dynamic Atmospheric Sky & Bottom Mosque Silhouette Scene matching current time-of-day */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 260"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none select-none absolute inset-0 w-full h-full"
        >
          <defs>
            <linearGradient id={`nashiraCardMosqueRim-${skyPeriod}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop
                offset="0%"
                stopColor={
                  skyPeriod === 'pagi'
                    ? '#FDE68A'
                    : skyPeriod === 'siang'
                      ? '#BAE6FD'
                      : skyPeriod === 'sore'
                        ? '#FDBA74'
                        : '#FDE68A'
                }
                stopOpacity={skyPeriod === 'siang' ? '0.28' : '0.36'}
              />
              <stop offset="100%" stopColor="#090D16" stopOpacity="0.46" />
            </linearGradient>
            <radialGradient id={`nashiraCardSkyAura-${skyPeriod}`} cx="78%" cy="18%" r="55%">
              <stop
                offset="0%"
                stopColor={
                  skyPeriod === 'pagi'
                    ? '#FDE68A'
                    : skyPeriod === 'siang'
                      ? '#E0F2FE'
                      : skyPeriod === 'sore'
                        ? '#FB923C'
                        : '#93C5FD'
                }
                stopOpacity="0.22"
              />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width="420" height="260" fill={`url(#nashiraCardSkyAura-${skyPeriod})`} />

          {/* Sky ambience per period: dawn mist / midday rays / sunset horizon / night stars */}
          {skyPeriod === 'pagi' && (
            <g opacity="0.26">
              <path d="M235 66 C250 54 275 54 287 62 C300 58 318 63 320 71 L232 71 Z" fill="#FFFBEB" />
              <path d="M35 162 Q145 142 260 158 T420 152 L420 185 L0 185 Z" fill="#FDE68A" fillOpacity="0.18" />
            </g>
          )}
          {skyPeriod === 'siang' && (
            <g opacity="0.24">
              <circle cx="348" cy="46" r="24" fill="#FFFBEB" fillOpacity="0.32" />
              <path d="M250 76 C264 62 292 60 306 70 C320 66 340 72 344 82 L246 82 Z" fill="#FFFFFF" fillOpacity="0.45" />
              <path d="M72 60 C82 50 100 50 110 56 C120 53 132 58 134 65 L70 65 Z" fill="#FFFFFF" fillOpacity="0.3" />
            </g>
          )}
          {skyPeriod === 'sore' && (
            <g opacity="0.32">
              <ellipse cx="210" cy="182" rx="195" ry="52" fill="#FB923C" fillOpacity="0.22" />
              <path d="M244 62 C260 50 288 50 302 58 C316 55 334 60 338 69 L240 69 Z" fill="#FED7AA" fillOpacity="0.35" />
            </g>
          )}
          {skyPeriod === 'malam' && (
            <g opacity="0.55">
              <circle cx="62" cy="34" r="1.4" fill="#FFFFFF" />
              <circle cx="128" cy="52" r="1.1" fill="#E2E8F0" />
              <circle cx="195" cy="26" r="1.6" fill="#FDE68A" />
              <circle cx="272" cy="44" r="1.3" fill="#FFFFFF" />
              <circle cx="332" cy="28" r="1.8" fill="#FDE68A" />
              <circle cx="378" cy="64" r="1.2" fill="#E2E8F0" />
              <circle cx="90" cy="96" r="1.1" fill="#FFFFFF" />
            </g>
          )}

          {/* Bottom-Anchored Layered Mosque Silhouette matching Gambar 1 */}
          <g fill={`url(#nashiraCardMosqueRim-${skyPeriod})`}>
            {/* Far Left Minaret */}
            <rect x="20" y="138" width="14" height="122" rx="2" />
            <path d="M17 138 L27 110 L37 138 Z" />
            <circle cx="27" cy="106" r="2.6" fill="#FDE68A" fillOpacity="0.72" />

            {/* Left Side Dome */}
            <path d="M46 196 C46 164, 96 164, 96 196 L96 260 L46 260 Z" />
            <rect x="70" y="152" width="2" height="16" fill="#FDE68A" fillOpacity="0.55" />

            {/* Center Grand Mosque Dome + Minarets */}
            <rect x="128" y="164" width="11" height="96" rx="2" />
            <path d="M126 164 L133.5 144 L141 164 Z" />
            <path d="M148 198 C148 142, 272 142, 272 198 L272 260 L148 260 Z" />
            <rect x="208.5" y="130" width="3" height="22" fill="#FDE68A" fillOpacity="0.65" />
            <path
              d="M210 113 A7.5 7.5 0 1 0 217.5 124 A5.5 5.5 0 1 1 210 113 Z"
              fill="#FDE68A"
              fillOpacity="0.72"
            />
            <rect x="281" y="164" width="11" height="96" rx="2" />
            <path d="M279 164 L286.5 144 L294 164 Z" />

            {/* Right Side Dome + Far Right Minaret */}
            <path d="M314 196 C314 164, 364 164, 364 196 L364 260 L314 260 Z" />
            <rect x="338" y="152" width="2" height="16" fill="#FDE68A" fillOpacity="0.55" />
            <rect x="382" y="132" width="14" height="128" rx="2" />
            <path d="M379 132 L389 102 L399 132 Z" />
            <circle cx="389" cy="98" r="2.6" fill="#FDE68A" fillOpacity="0.72" />
          </g>

          {/* Subtle golden horizon glow & lit arch windows in sore/malam */}
          {(skyPeriod === 'sore' || skyPeriod === 'malam') && (
            <g fill="#FDE68A" fillOpacity={skyPeriod === 'malam' ? '0.22' : '0.16'}>
              <path d="M188 225 C188 212, 202 212, 202 225 L202 242 L188 242 Z" />
              <path d="M218 225 C218 212, 232 212, 232 225 L232 242 L218 242 Z" />
            </g>
          )}
        </svg>

        {hasConfiguredLocation ? (
          <div className="relative z-10 space-y-4">
            {/* Location Pill + Compact Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setRegionModalOpen(true)}
                className="nashira-tap min-h-[36px] px-3.5 py-1 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 text-white cursor-pointer max-w-full hover:bg-white/20 transition-colors"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  borderColor: 'rgba(255,255,255,0.18)',
                }}
              >
                <MapPin
                  className="w-3.5 h-3.5 shrink-0 text-white/95"
                />
                <span className="truncate font-semibold">
                  {regionSelection.region.name} · {regionSelection.region.timezone}
                </span>
              </button>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    void prayerTracker.detectGpsLocation();
                  }}
                  disabled={gpsStatus.state === 'locating'}
                  aria-label="Perbarui lokasi GPS saat ini"
                  className="nashira-tap min-h-[36px] px-2.5 py-1 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 text-white cursor-pointer disabled:opacity-60 hover:bg-white/20"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderColor: 'rgba(255,255,255,0.16)',
                  }}
                >
                  <LocateFixed
                    className="w-3.5 h-3.5 text-white/95"
                  />
                  <span>{gpsStatus.state === 'locating' ? t.beranda.locatingBtn : t.beranda.gpsBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRegionModalOpen(true)}
                  className="nashira-tap min-h-[36px] px-3 py-1 rounded-full border text-[11px] font-semibold text-white cursor-pointer hover:bg-white/20"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderColor: 'rgba(255,255,255,0.16)',
                  }}
                >
                  {t.beranda.prayerChangeRegion}
                </button>
                <button
                  type="button"
                  onClick={() => setReminderModalOpen(true)}
                  aria-label={t.settings.rowPrayerTitle}
                  className="nashira-tap min-h-[36px] px-2.5 py-1 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 text-white cursor-pointer hover:bg-white/20"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderColor: 'rgba(255,255,255,0.16)',
                  }}
                >
                  <Bell
                    className="w-3.5 h-3.5 text-white/95"
                  />
                  <span>{t.beranda.adzanBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetLocation}
                  aria-label={t.beranda.resetBtn}
                  className="min-h-[36px] px-2 py-1 rounded-full text-[11px] font-medium inline-flex items-center gap-1 text-white/75 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="sr-only sm:not-sr-only">{t.beranda.resetBtn}</span>
                </button>
              </div>
            </div>

            {gpsStatus.state === 'error' && (
              <div
                role="alert"
                className="rounded-2xl border px-3.5 py-2.5 text-xs flex items-start gap-2 text-white"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  borderColor: 'rgba(255,255,255,0.2)',
                }}
              >
                <ShieldAlert
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'color-mix(in srgb, var(--nashira-primary-container) 92%, #FFFFFF)' }}
                />
                <span>{gpsStatus.message}</span>
              </div>
            )}

            {/* Live Clean Local Clock + Qibla Shortcut + Amber Countdown Pill */}
            <PrayerCountdownTicker
              variant="clean-hero"
              nextPrayerLabel={localizedPrayerNames[schedule.nextPrayerKey]}
              nextPrayerTimeFormatted={schedule.nextPrayerTimeFormatted}
              nextPrayerTimestampMs={schedule.nextPrayerTimestampMs}
              prevBoundaryMs={schedule.prevBoundaryMs}
              isTomorrowNextPrayer={schedule.isTomorrowNextPrayer}
              tomorrowSuffix={t.beranda.prayerTomorrowSuffix}
              upcomingPrefix={t.beranda.prayerUpcomingPrefix}
              timezone={regionSelection.region.timezone}
              hourUnit={t.beranda.unitHourShort}
              minUnit={t.beranda.unitMinShort}
              secUnit={t.beranda.unitSecShort}
              countdownSuffix={t.beranda.prayerCountdownSuffix}
              localTimePrefix={t.beranda.prayerLocalTimePrefix}
              hourWord={t.beranda.countdownHourWord}
              minWord={t.beranda.countdownMinWord}
              secWord={t.beranda.countdownSecWord}
              towardsWord={t.beranda.countdownTowardsWord}
              timePrefix={t.beranda.countdownTimePrefix}
              qiblaLabel={t.beranda.qiblaLabel}
              onOpenQibla={() => onNavigateRoute('ibadah', 'Kiblat')}
              onOpenReminder={() => setReminderModalOpen(true)}
            />

            {/* Two Side-by-Side Translucent Date Cards: Masehi & Hijriyah (Image 2 Style) */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <div
                className="rounded-2xl border px-3.5 py-2.5"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.09)',
                  borderColor: 'rgba(255,255,255,0.14)',
                }}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/75">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.beranda.masehiLabel}</span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate capitalize">
                  {calendarBoxes.masehiShort}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigateRoute('ibadah', 'Kalender Hijriah')}
                className="rounded-2xl border px-3.5 py-2.5 text-left cursor-pointer hover:bg-white/15 transition-colors"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.09)',
                  borderColor: 'rgba(255,255,255,0.14)',
                }}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/75">
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.beranda.hijriLabel}</span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate">
                  {calendarBoxes.hijriShort}
                </div>
              </button>
            </div>

            {/* Clean Compact 5-Waktu Prayer Bar */}
            <div className="grid grid-cols-5 gap-1.5 text-center pt-0.5">
              {schedule.slots.map((slot) => (
                <button
                  key={slot.key}
                  type="button"
                  onClick={() => onNavigateRoute('ibadah')}
                  className="nashira-tap rounded-2xl border py-2 px-1 min-w-0 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: slot.isNext
                      ? 'rgba(255,255,255,0.96)'
                      : 'rgba(255,255,255,0.08)',
                    borderColor: slot.isNext
                      ? '#FFFFFF'
                      : 'rgba(255,255,255,0.14)',
                    color: slot.isNext
                      ? resolvedDark
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-primary)'
                      : '#FFFFFF',
                  }}
                >
                  <div
                    className="text-[10px] sm:text-xs font-medium truncate"
                    style={{ opacity: slot.isNext ? 0.85 : 0.75 }}
                  >
                    {localizedPrayerNames[slot.key]}
                  </div>
                  <div className="text-[11px] sm:text-sm font-bold tabular-nums mt-0.5">
                    {slot.timeFormatted}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Authentic Unconfigured Setup State inside Clean Green Card (NO fake Jakarta fallback!) */
          <div className="relative z-10 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.16)',
                    color: 'color-mix(in srgb, var(--nashira-primary-container) 92%, #FFFFFF)',
                  }}
                >
                  {isLocationDenied ? (
                    <ShieldAlert className="w-5 h-5" />
                  ) : (
                    <MapPin className="w-5 h-5" />
                  )}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="text-base sm:text-lg font-bold text-white">
                    {isLocationDenied
                      ? t.beranda.locationDeniedTitle
                      : t.beranda.locationSetupTitle}
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-white/85">
                    {isLocationDenied
                      ? t.beranda.locationDeniedDesc
                      : t.beranda.locationSetupDesc}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigateRoute('ibadah', 'Kiblat')}
                aria-label={t.beranda.qiblaLabel}
                title={t.beranda.qiblaLabel}
                className="nashira-tap w-11 h-11 rounded-2xl border flex items-center justify-center text-white cursor-pointer shrink-0 hover:bg-white/20"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  borderColor: 'rgba(255,255,255,0.2)',
                }}
              >
                <Compass className="w-5 h-5" />
              </button>
            </div>

            {gpsStatus.state === 'error' && gpsStatus.reason !== 'denied' && (
              <div
                role="alert"
                className="rounded-2xl border px-3.5 py-2.5 text-xs text-white"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  borderColor: 'rgba(255,255,255,0.22)',
                }}
              >
                {gpsStatus.message}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div
                className="rounded-2xl border px-3.5 py-2.5"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.09)',
                  borderColor: 'rgba(255,255,255,0.14)',
                }}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/75">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.beranda.masehiLabel}</span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate capitalize">
                  {calendarBoxes.masehiShort}
                </div>
              </div>

              <div
                className="rounded-2xl border px-3.5 py-2.5"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.09)',
                  borderColor: 'rgba(255,255,255,0.14)',
                }}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/75">
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.beranda.hijriLabel}</span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate">
                  {calendarBoxes.hijriShort}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={prayerTracker.detectGpsLocation}
                disabled={gpsStatus.state === 'locating'}
                className="nashira-tap min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-65 whitespace-nowrap shadow-sm"
                style={{
                  backgroundColor: resolvedDark ? 'var(--nashira-primary)' : '#FFFFFF',
                  color: resolvedDark ? 'var(--nashira-on-primary)' : 'var(--nashira-primary)',
                }}
              >
                <LocateFixed className="w-4 h-4 shrink-0" />
                <span>
                  {gpsStatus.state === 'locating' ? t.beranda.locatingBtn : t.ibadah.activateGpsBtn}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRegionModalOpen(true)}
                className="nashira-tap min-h-[44px] px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap text-white hover:bg-white/20"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  borderColor: 'rgba(255,255,255,0.24)',
                }}
              >
                <MapPin
                  className="w-4 h-4 shrink-0"
                  style={{ color: 'color-mix(in srgb, var(--nashira-primary-container) 92%, #FFFFFF)' }}
                />
                <span>{t.beranda.manualCityBtn}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ===================================================================== */}
      {/* 2. QUICK ACCESS: Android 17 Quick-Settings "Menu Utama" + Card Tray  */}
      {/* ===================================================================== */}
      <section aria-labelledby="home-section-quick-access" data-home-section="quick-access" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <h2 id="home-section-quick-access" className="text-sm sm:text-base font-bold tracking-tight">
            {t.beranda.menuUtamaTitle}
          </h2>

          <div className="flex items-center gap-1.5">
            {isCustomizingMenus && (
              <button
                type="button"
                onClick={() =>
                  updateMenuConfig({
                    ...DEFAULT_MENU_UTAMA_CONFIG,
                    itemIds: [...DEFAULT_MENU_UTAMA_ITEM_IDS],
                  })
                }
                className="min-h-[36px] px-3 rounded-full border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 nashira-tap"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                  color: 'var(--nashira-text)',
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsCustomizingMenus((prev) => !prev)}
              aria-pressed={isCustomizingMenus}
              className="min-h-[36px] px-3 rounded-full border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 nashira-tap transition-colors"
              style={{
                backgroundColor: isCustomizingMenus
                  ? 'var(--nashira-primary)'
                  : 'var(--nashira-surface-container)',
                borderColor: isCustomizingMenus ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: isCustomizingMenus ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
              }}
            >
              {isCustomizingMenus ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{language === 'EN' ? 'Done' : language === 'MS' ? 'Selesai' : 'Selesai'}</span>
                </>
              ) : (
                <>
                  <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
                  <span>{language === 'EN' ? 'Edit' : language === 'MS' ? 'Susun' : 'Atur'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setAllMenusOpen(true)}
              className="min-h-[36px] px-3 rounded-full border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 nashira-tap"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-primary)',
              }}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{t.beranda.allMenusBtn}</span>
            </button>
          </div>
        </div>

        {isCustomizingMenus && (
          <p className="text-[11px] sm:text-xs px-0.5 leading-snug" style={{ color: 'var(--nashira-text-muted)' }}>
            {language === 'EN'
              ? 'Drag any card directly to reorder, tap × to remove, or tap + to add more menus.'
              : 'Tahan dan seret langsung kartu mana saja untuk pindah posisi, ketuk × untuk hapus, atau + untuk menambah menu.'}
          </p>
        )}

        {/* Active Android 17 Material You Tonal Menu Grid */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {activeMenuItems.map((tile, idx) => {
            const Icon = tile.icon;
            const isDragging = draggingMenuId === tile.id;
            const tonalRole = idx % 3;
            const iconBg =
              tonalRole === 0
                ? 'var(--nashira-primary-container)'
                : tonalRole === 1
                  ? 'var(--nashira-secondary-container)'
                  : 'color-mix(in srgb, var(--nashira-tertiary) 18%, var(--nashira-primary-container))';
            const iconFg =
              tonalRole === 0
                ? 'var(--nashira-on-primary-container)'
                : tonalRole === 1
                  ? 'var(--nashira-on-secondary-container)'
                  : 'var(--nashira-on-primary-container)';
            const cardTint =
              tonalRole === 0
                ? resolvedDark
                  ? 'color-mix(in srgb, var(--nashira-primary-container) 22%, var(--nashira-surface))'
                  : 'color-mix(in srgb, var(--nashira-primary-container) 34%, var(--nashira-surface))'
                : tonalRole === 1
                  ? resolvedDark
                    ? 'color-mix(in srgb, var(--nashira-secondary-container) 24%, var(--nashira-surface))'
                    : 'color-mix(in srgb, var(--nashira-secondary-container) 36%, var(--nashira-surface))'
                  : resolvedDark
                    ? 'color-mix(in srgb, var(--nashira-tertiary) 14%, var(--nashira-surface))'
                    : 'color-mix(in srgb, var(--nashira-tertiary) 10%, var(--nashira-surface))';

            return (
              <div
                key={tile.id}
                ref={(el) => {
                  menuTileRefs.current[tile.id] = el;
                }}
                onPointerDown={
                  isCustomizingMenus ? (e) => handleMenuTilePointerDown(e, tile.id, idx) : undefined
                }
                className={`relative rounded-[24px] transition-all duration-200 overflow-hidden ${
                  isCustomizingMenus ? 'cursor-grab active:cursor-grabbing select-none' : ''
                } ${
                  isCustomizingMenus && !isDragging ? 'nashira-menu-wiggle' : ''
                } ${isDragging ? 'border-2 border-dashed' : 'border'}`}
                style={{
                  touchAction: isCustomizingMenus ? 'none' : undefined,
                  animationDelay: isCustomizingMenus && !isDragging ? `${(idx % 4) * 65}ms` : undefined,
                  backgroundColor: isDragging
                    ? 'color-mix(in srgb, var(--nashira-primary-container) 28%, transparent)'
                    : cardTint,
                  borderColor: isDragging
                    ? 'var(--nashira-primary)'
                    : isCustomizingMenus
                      ? 'color-mix(in srgb, var(--nashira-primary) 54%, var(--nashira-outline))'
                      : 'color-mix(in srgb, var(--nashira-outline) 85%, transparent)',
                  boxShadow: isDragging ? 'none' : 'var(--nashira-elevation-1)',
                  opacity: isDragging ? 0.55 : 1,
                }}
              >
                {isCustomizingMenus ? (
                  <div className="p-3 sm:p-3.5 flex flex-col items-center justify-center gap-2 text-center min-h-[96px] sm:min-h-[104px] relative">
                    <span
                      aria-hidden="true"
                      className="absolute top-2 left-2 w-6 h-6 rounded-full flex items-center justify-center opacity-70"
                      style={{ color: 'var(--nashira-text-muted)' }}
                    >
                      <GripVertical className="w-3.5 h-3.5" />
                    </span>

                    <button
                      type="button"
                      disabled={activeMenuItems.length <= 1}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenuShortcut(tile.id);
                      }}
                      aria-label={`Hapus ${tile.label} dari Menu Utama`}
                      className="absolute top-1.5 right-1.5 min-h-[30px] min-w-[30px] rounded-full border flex items-center justify-center cursor-pointer disabled:opacity-35 shadow-xs"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'var(--nashira-outline)',
                        color: 'var(--nashira-text)',
                      }}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    <div
                      className="w-11 h-11 rounded-[16px] flex items-center justify-center border mt-1"
                      style={{
                        backgroundColor: iconBg,
                        color: iconFg,
                        borderColor: 'color-mix(in srgb, var(--nashira-primary) 18%, transparent)',
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-[11px] sm:text-xs font-bold leading-tight tracking-tight truncate max-w-full px-1">
                      {tile.label}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigateRoute(tile.route, tile.contextLabel)}
                    className="nashira-tap w-full h-full cursor-pointer transition-colors hover:brightness-[0.98] p-3 sm:p-3.5 flex flex-col items-center justify-center gap-2 text-center min-h-[96px] sm:min-h-[104px]"
                  >
                    <div
                      className="w-11 h-11 rounded-[16px] flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: iconBg,
                        color: iconFg,
                        borderColor: 'color-mix(in srgb, var(--nashira-primary) 18%, transparent)',
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 max-w-full">
                      <div className="text-[11px] sm:text-xs font-bold leading-tight tracking-tight truncate">
                        {tile.label}
                      </div>
                    </div>
                  </button>
                )}
              </div>
            );
          })}

          {/* In-Grid Android Quick Settings "+ Tambah Menu" Card */}
          {isCustomizingMenus && availableToAddMenus.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAddMenuTray(true)}
              aria-haspopup="dialog"
              aria-expanded={showAddMenuTray}
              className="nashira-tap rounded-[24px] border-2 border-dashed p-3 sm:p-3.5 flex flex-col items-center justify-center gap-2 text-center min-h-[96px] sm:min-h-[104px] cursor-pointer transition-colors"
              style={{
                backgroundColor: showAddMenuTray
                  ? 'var(--nashira-primary-container)'
                  : 'color-mix(in srgb, var(--nashira-primary-container) 18%, var(--nashira-surface))',
                borderColor: 'var(--nashira-primary)',
                color: showAddMenuTray ? 'var(--nashira-on-primary-container)' : 'var(--nashira-primary)',
              }}
            >
              <div
                className="w-11 h-11 rounded-[16px] flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-[11px] sm:text-xs font-bold leading-tight">
                {language === 'EN' ? 'Add Menu' : 'Tambah Menu'}
              </span>
            </button>
          )}
        </div>

        {/* Floating Drag-Follow Clone Card for smooth 4-directional movement */}
        {dragOverlay && (() => {
          const draggedItem = activeMenuItems.find((m) => m.id === dragOverlay.itemId);
          if (!draggedItem) return null;
          const DragIcon = draggedItem.icon;
          return (
            <div
              aria-hidden="true"
              className="fixed pointer-events-none z-50 rounded-[24px] border-2 p-3 sm:p-3.5 flex flex-col items-center justify-center gap-2 text-center"
              style={{
                left: `${dragOverlay.pointerX - dragOverlay.offsetX}px`,
                top: `${dragOverlay.pointerY - dragOverlay.offsetY}px`,
                width: `${dragOverlay.width}px`,
                height: `${dragOverlay.height}px`,
                backgroundColor: 'color-mix(in srgb, var(--nashira-primary-container) 78%, var(--nashira-surface))',
                borderColor: 'var(--nashira-primary)',
                boxShadow: '0 18px 38px rgba(0,0,0,0.34), 0 0 0 2px color-mix(in srgb, var(--nashira-primary) 35%, transparent)',
                transform: 'scale(1.07) rotate(1.5deg)',
              }}
            >
              <div
                className="w-11 h-11 rounded-[16px] flex items-center justify-center border mt-1"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                  borderColor: 'transparent',
                }}
              >
                <DragIcon className="w-5 h-5" />
              </div>
              <div className="text-[11px] sm:text-xs font-bold leading-tight tracking-tight truncate max-w-full px-1">
                {draggedItem.label}
              </div>
            </div>
          );
        })()}

        {/* Backdrop-Blurred Modal Popup for "Menu Tersedia" */}
        {isCustomizingMenus && showAddMenuTray && availableToAddMenus.length > 0 && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={language === 'EN' ? 'Available Menus' : 'Menu Tersedia'}
            onClick={() => setShowAddMenuTray(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-md nashira-view-enter"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[82dvh] rounded-[28px] border flex flex-col overflow-hidden"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: '0 24px 56px rgba(0, 0, 0, 0.36)',
              }}
            >
              <div
                className="px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0"
                style={{ borderColor: 'var(--nashira-outline)' }}
              >
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-bold">
                    {language === 'EN' ? 'Available Menus' : 'Menu Tersedia'}
                  </div>
                  <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {language === 'EN'
                      ? 'Tap a menu card to add it to Main Menu'
                      : 'Ketuk kartu untuk menambah ke Menu Utama'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddMenuTray(false)}
                  aria-label="Tutup daftar menu tersedia"
                  className="min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center cursor-pointer shrink-0 nashira-tap"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                    color: 'var(--nashira-text)',
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availableToAddMenus.map((menu, idx) => {
                  const Icon = menu.icon;
                  const tonalRole = idx % 2;
                  return (
                    <button
                      key={menu.id}
                      type="button"
                      onClick={() => toggleMenuShortcut(menu.id)}
                      className="nashira-tap rounded-[20px] border p-3 flex items-center gap-3 text-left cursor-pointer transition-colors hover:brightness-[0.98]"
                      style={{
                        backgroundColor:
                          tonalRole === 0
                            ? 'color-mix(in srgb, var(--nashira-primary-container) 24%, var(--nashira-surface))'
                            : 'color-mix(in srgb, var(--nashira-secondary-container) 24%, var(--nashira-surface))',
                        borderColor: 'var(--nashira-outline)',
                        color: 'var(--nashira-text)',
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor:
                            tonalRole === 0
                              ? 'var(--nashira-primary-container)'
                              : 'var(--nashira-secondary-container)',
                          color:
                            tonalRole === 0
                              ? 'var(--nashira-on-primary-container)'
                              : 'var(--nashira-on-secondary-container)',
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold leading-tight truncate">{menu.label}</div>
                        <div className="text-[10px] leading-snug truncate mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                          {menu.subtitle}
                        </div>
                      </div>
                      <Plus className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ===================================================================== */}
      {/* 3. CONTINUE READING (Al-Qur'an & Yasin/Tahlil/MC/Doa)                 */}
      {/* ===================================================================== */}
      <section
        aria-labelledby="home-section-continue-reading"
        data-home-section="continue-reading"
        className="rounded-3xl border p-5 sm:p-6"
        style={{
          backgroundColor: continueReading
            ? resolvedDark
              ? 'color-mix(in srgb, var(--nashira-primary-container) 34%, var(--nashira-surface))'
              : 'color-mix(in srgb, var(--nashira-primary-container) 54%, var(--nashira-surface))'
            : 'var(--nashira-surface)',
          borderColor: continueReading ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-1)',
        }}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <h2
              id="home-section-continue-reading"
              className="text-base sm:text-lg font-semibold tracking-tight"
            >
              {t.beranda.continueReading}
            </h2>
          </div>
          {continueReading?.updatedAt && (
            <span className="text-xs tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
              {formatShortTimestamp(continueReading.updatedAt)}
            </span>
          )}
        </div>

        {continueReading ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2.5 min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                <span>{continueReading.categoryLabel}</span>
                {continueReading.completedCount !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {continueReading.completedCount} {t.beranda.ofWord} {continueReading.totalCount}{' '}
                      {continueReading.category === 'quran' ? t.beranda.ayahLabel.toLowerCase() : t.beranda.partLabel.toLowerCase()}
                    </span>
                  </>
                )}
              </div>

              <div className="text-base sm:text-lg font-bold tracking-tight leading-snug">
                {continueReading.title}
              </div>

              {continueReading.progressPercent !== null && (
                <div className="space-y-1.5 max-w-md">
                  <Android17ProgressBar percent={continueReading.progressPercent} height="sm" />
                  <div
                    className="text-xs font-medium tabular-nums"
                    style={{ color: 'var(--nashira-primary)' }}
                  >
                    {t.beranda.progressLabel} {continueReading.progressPercent}%
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (continueReading.category === 'quran' && continueReading.quranSurahNumber) {
                  onNavigateRoute('bacaan', `Quran:${continueReading.quranSurahNumber}`);
                } else {
                  onNavigateRoute(
                    'bacaan',
                    `Lanjutkan Bacaan: ${continueReading.title} (${continueReading.categoryLabel})`
                  );
                }
              }}
              className="nashira-tap min-h-[44px] px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{t.beranda.continueReading}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <div className="text-sm sm:text-base font-semibold">{t.beranda.noHistoryTitle}</div>
                <p
                  className="text-xs sm:text-sm leading-relaxed"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  {t.beranda.noHistoryDesc}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateRoute('bacaan')}
              className="nashira-tap min-h-[44px] px-5 py-2.5 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              <span>{t.beranda.openReadingBtn}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        )}
      </section>

      {/* ===================================================================== */}
      {/* 4 & 5. MY COMMUNITY (OPTIONAL) & RECENT ACTIVITY                      */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        {/* 4. My Community */}
        <section
          aria-labelledby="home-section-my-community"
          data-home-section="my-community"
          className="rounded-3xl border p-5 sm:p-6 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h2
                  id="home-section-my-community"
                  className="text-base sm:text-lg font-semibold tracking-tight"
                >
                  {t.beranda.myCommunityTitle}
                </h2>
              </div>
              <Users className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            </div>

            {community ? (
              <div className="space-y-2.5">
                <div className="text-base font-bold leading-snug">{community.workspaceName}</div>
                {community.roleSummary && (
                  <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
                    {community.roleSummary}
                  </p>
                )}

                {community.nextSchedule ? (
                  <div
                    className="rounded-2xl border p-3.5 space-y-1.5 text-xs"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container-low)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    <div className="flex items-center gap-1.5 font-semibold">
                      <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                      <span>{community.nextSchedule.title}</span>
                    </div>
                    <div className="tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                      {formatDateByLang(community.nextSchedule.dateISO, language)} ·{' '}
                      {community.nextSchedule.timeLocal.replace(':', '.')} WIB ·{' '}
                      {community.nextSchedule.location}
                    </div>
                    <div className="tabular-nums" style={{ color: 'var(--nashira-primary)' }}>
                      {t.beranda.assignedCount(
                        Object.values(community.nextSchedule.assignments).filter(Boolean).length
                      )}
                    </div>
                  </div>
                ) : (
                  <EmptyAndErrorState
                    variant="empty-schedule"
                    onAction={() => onNavigateRoute('komunitas')}
                  />
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="text-sm font-semibold">{t.beranda.communityOptionalTitle}</div>
                <p
                  className="text-xs sm:text-sm leading-relaxed"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  {t.beranda.communityOptionalDesc}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateRoute('komunitas')}
            className="nashira-tap self-start min-h-[44px] px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <Users className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span>{community ? t.beranda.openCommunityBtn : t.beranda.exploreCommunityBtn}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </section>

        {/* 5. Recent Activity */}
        <section
          aria-labelledby="home-section-recent-activity"
          data-home-section="recent-activity"
          className="rounded-3xl border p-5 sm:p-6 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h2
                  id="home-section-recent-activity"
                  className="text-base sm:text-lg font-semibold tracking-tight"
                >
                  {t.beranda.recentActivityTitle}
                </h2>
              </div>
              <History className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            </div>

            {recentActivities.length > 0 ? (
              <ul className="divide-y" style={{ borderColor: 'var(--nashira-outline)' }}>
                {recentActivities.map((act) => {
                  const formattedTime = formatShortTimestamp(act.timestamp);
                  return (
                    <li
                      key={act.id}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                      style={{ borderColor: 'var(--nashira-outline)' }}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-sm font-medium truncate">{act.title}</span>
                        </div>
                        <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                          {act.kind === 'worship'
                            ? t.beranda.kindWorship
                            : act.kind === 'schedule'
                              ? t.beranda.kindSchedule
                              : t.beranda.kindReading}
                          {act.statusLabel ? ` · ${act.statusLabel}` : ''}
                          {act.detail ? ` · ${act.detail}` : ''}
                        </div>
                      </div>
                      {formattedTime && (
                        <span
                          className="text-xs tabular-nums whitespace-nowrap shrink-0"
                          style={{ color: 'var(--nashira-text-muted)' }}
                        >
                          {formattedTime}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="space-y-1.5">
                <div className="text-sm font-semibold">{t.beranda.noActivityTitle}</div>
                <p
                  className="text-xs sm:text-sm leading-relaxed"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  {t.beranda.noActivityDesc}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateRoute('bacaan')}
            className="nashira-tap self-start min-h-[44px] px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span>{t.beranda.startReadingActivityBtn}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </section>
      </div>

      {/* Reused Manual/GPS Region Picker Modal */}
      <RegionPickerModal
        open={regionModalOpen}
        regionSelection={hasConfiguredLocation ? regionSelection : UNSELECTED_REGION_PICKER_FALLBACK}
        gpsStatus={gpsStatus}
        onDetectGps={prayerTracker.detectGpsLocation}
        onSelectRegion={handleSelectRegion}
        onClose={() => setRegionModalOpen(false)}
      />

      {/* Reused Prayer Reminder Notification Modal */}
      {hasConfiguredLocation && (
        <PrayerReminderModal
          open={reminderModalOpen}
          onClose={() => setReminderModalOpen(false)}
          language={language}
          regionSelection={regionSelection}
          schedule={schedule}
          settings={reminderSettings}
          adzanPreviewing={prayerTracker.adzanPreviewing}
          notificationPermission={prayerTracker.notificationPermission}
          onRequestNotificationPermission={prayerTracker.requestNotificationPermission}
          onTestPushNotification={prayerTracker.sendTestPushAndAdzan}
          onUpdateSettings={prayerTracker.updateReminderSettings}
          onToggleAdzanPreview={prayerTracker.toggleAdzanPreview}
          onOpenRegionPicker={() => {
            setReminderModalOpen(false);
            setRegionModalOpen(true);
          }}
        />
      )}

      {/* Full Approved Feature Directory Modal */}
      <SemuaMenuModal
        open={allMenusOpen}
        onClose={() => setAllMenusOpen(false)}
        onSelectMenu={onNavigateRoute}
        language={language}
      />
    </div>
  );
}
