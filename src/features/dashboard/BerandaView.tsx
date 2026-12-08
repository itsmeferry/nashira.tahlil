import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppWindow,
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
import { PrayerWidgetModal } from '../../components/PrayerWidgetModal';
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
  type PrayerKey,
  type RegionSelection,
} from '../../services/prayerTimesService';
import {
  buildWidgetStatePayload,
  loadPrayerWidgetPrefs,
  resolveRealtimeAtmosphere,
  savePrayerWidgetPrefs,
  syncPrayerWidgetToNativeAndroid,
  type PrayerWidgetPreferences,
  type PrayerWidgetThemeStyle,
  type SkyAtmospherePhase,
  type SkyPeriod,
} from '../../services/prayerWidgetService';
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

function getSkyPeriodBackdrop(
  phase: SkyAtmospherePhase,
  themeStyle: PrayerWidgetThemeStyle,
  resolvedDark: boolean
): string {
  if (themeStyle === 'dark-elegant') {
    return 'linear-gradient(158deg, #0C172B 0%, #162643 56%, #1D3156 100%)';
  }
  if (themeStyle === 'material-you') {
    return resolvedDark
      ? 'linear-gradient(158deg, color-mix(in srgb, var(--nashira-primary-container) 78%, #0E1728) 0%, color-mix(in srgb, var(--nashira-secondary-container) 70%, #14223B) 100%)'
      : 'linear-gradient(158deg, var(--nashira-primary) 0%, color-mix(in srgb, var(--nashira-primary) 72%, var(--nashira-secondary)) 100%)';
  }

  if (resolvedDark) {
    switch (phase) {
      case 'subuh-fajar':
        return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary-container) 48%, #152544) 0%, color-mix(in srgb, var(--nashira-secondary-container) 42%, #2D355C) 54%, color-mix(in srgb, var(--nashira-primary-container) 36%, #614358) 100%)';
      case 'pagi-cerah':
        return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary-container) 54%, #153D5E) 0%, color-mix(in srgb, var(--nashira-secondary-container) 46%, #235870) 56%, color-mix(in srgb, var(--nashira-primary-container) 38%, #635339) 100%)';
      case 'siang-terik':
        return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary-container) 58%, #0F3961) 0%, color-mix(in srgb, var(--nashira-secondary-container) 50%, #18517C) 56%, color-mix(in srgb, var(--nashira-primary-container) 44%, #1C6487) 100%)';
      case 'sore-ashar':
        return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary-container) 48%, #1C3559) 0%, color-mix(in srgb, var(--nashira-secondary-container) 42%, #473A63) 56%, color-mix(in srgb, var(--nashira-primary-container) 36%, #7D4D38) 100%)';
      case 'senja-maghrib':
        return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary-container) 44%, #21244B) 0%, color-mix(in srgb, var(--nashira-secondary-container) 40%, #582F52) 56%, color-mix(in srgb, var(--nashira-primary-container) 36%, #944432) 100%)';
      case 'malam-berbintang':
      default:
        return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary-container) 58%, #0A1429) 0%, color-mix(in srgb, var(--nashira-secondary-container) 48%, #122140) 58%, color-mix(in srgb, var(--nashira-primary-container) 42%, #192C52) 100%)';
    }
  }

  switch (phase) {
    case 'subuh-fajar':
      return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary) 64%, #1E3D6B) 0%, color-mix(in srgb, var(--nashira-primary) 52%, #4B5382) 54%, color-mix(in srgb, var(--nashira-secondary) 46%, #B46A63) 100%)';
    case 'pagi-cerah':
      return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary) 68%, #176A96) 0%, color-mix(in srgb, var(--nashira-primary) 54%, #2B8AA1) 54%, color-mix(in srgb, var(--nashira-secondary) 48%, #C98242) 100%)';
    case 'siang-terik':
      return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary) 72%, #0F67A8) 0%, color-mix(in srgb, var(--nashira-primary) 58%, #1882C2) 56%, color-mix(in srgb, var(--nashira-secondary) 56%, #2088B0) 100%)';
    case 'sore-ashar':
      return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary) 62%, #234770) 0%, color-mix(in srgb, var(--nashira-primary) 52%, #59446E) 56%, color-mix(in srgb, var(--nashira-secondary) 48%, #BD6B3E) 100%)';
    case 'senja-maghrib':
      return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary) 56%, #282B59) 0%, color-mix(in srgb, var(--nashira-primary) 48%, #73345C) 55%, color-mix(in srgb, var(--nashira-secondary) 48%, #CC5835) 100%)';
    case 'malam-berbintang':
    default:
      return 'linear-gradient(160deg, color-mix(in srgb, var(--nashira-primary) 64%, #0D1936) 0%, color-mix(in srgb, var(--nashira-primary) 54%, #16294F) 58%, color-mix(in srgb, var(--nashira-secondary) 48%, #1C2E57) 100%)';
  }
}

function getSkyPhaseDisplayLabel(phase: SkyAtmospherePhase, language: AppLanguageCode): string {
  const isEn = language === 'EN';
  switch (phase) {
    case 'subuh-fajar':
      return isEn ? 'Dawn · Fajr' : 'Fajar Subuh';
    case 'pagi-cerah':
      return isEn ? 'Morning Sun' : 'Pagi Cerah';
    case 'siang-terik':
      return isEn ? 'Midday Sky' : 'Siang Terang';
    case 'sore-ashar':
      return isEn ? 'Golden Afternoon' : 'Sore Ashar';
    case 'senja-maghrib':
      return isEn ? 'Sunset Dusk' : 'Senja Maghrib';
    case 'malam-berbintang':
    default:
      return isEn ? 'Starry Night' : 'Malam Tenang';
  }
}

function renderDynamicCelestialCorner(
  period: SkyPeriod,
  phase: SkyAtmospherePhase,
  resolvedDark: boolean,
  language: AppLanguageCode
) {
  const label = getSkyPhaseDisplayLabel(phase, language);

  const badgeGradient =
    period === 'pagi'
      ? resolvedDark
        ? 'linear-gradient(145deg, rgba(30,78,121,0.58) 0%, rgba(217,119,6,0.34) 100%)'
        : 'linear-gradient(145deg, rgba(224,242,254,0.95) 0%, rgba(254,243,199,0.95) 100%)'
      : period === 'siang'
        ? resolvedDark
          ? 'linear-gradient(145deg, rgba(14,116,144,0.52) 0%, rgba(37,99,235,0.38) 100%)'
          : 'linear-gradient(145deg, rgba(224,242,254,0.95) 0%, rgba(186,230,253,0.9) 100%)'
        : period === 'sore'
          ? resolvedDark
            ? 'linear-gradient(145deg, rgba(91,33,182,0.42) 0%, rgba(234,88,12,0.42) 100%)'
            : 'linear-gradient(145deg, rgba(254,243,199,0.96) 0%, rgba(254,215,170,0.94) 100%)'
          : resolvedDark
            ? 'linear-gradient(145deg, rgba(15,23,42,0.86) 0%, rgba(30,58,138,0.58) 100%)'
            : 'linear-gradient(145deg, rgba(226,232,240,0.92) 0%, rgba(199,210,254,0.9) 100%)';

  const borderGlow =
    period === 'sore'
      ? 'color-mix(in srgb, #FB923C 42%, var(--nashira-outline))'
      : period === 'malam'
        ? 'color-mix(in srgb, #93C5FD 38%, var(--nashira-outline))'
        : 'color-mix(in srgb, var(--nashira-primary) 34%, var(--nashira-outline))';

  return (
    <div
      title={label}
      aria-label={label}
      className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-[20px] border flex items-center justify-center shrink-0 overflow-hidden shadow-xs"
      style={{
        background: badgeGradient,
        borderColor: borderGlow,
      }}
    >
      {period === 'pagi' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14">
          <defs>
            <linearGradient id="celSunPagi" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="55%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="celCloudPagi" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>
          <circle cx="38" cy="26" r="11" fill="url(#celSunPagi)" />
          <g stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" opacity="0.85">
            <line x1="38" y1="9" x2="38" y2="12" />
            <line x1="51" y1="14" x2="48.5" y2="16.5" />
            <line x1="55" y1="26" x2="52" y2="26" />
            <line x1="25" y1="14" x2="27.5" y2="16.5" />
          </g>
          <path
            d="M14 45 C14 39.5 18.5 35.5 24 36 C26.2 31.8 31.8 30.8 35.5 34 C38 32.8 42.5 34.2 43.2 38 C46.8 38.4 49 41.2 49 45 C49 48 46.5 50 43.5 50 L19.5 50 C16.2 50 14 47.8 14 45 Z"
            fill="url(#celCloudPagi)"
          />
        </svg>
      )}

      {period === 'siang' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14">
          <defs>
            <radialGradient id="celSunSiang" cx="38%" cy="34%" r="65%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="55%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </radialGradient>
          </defs>
          <g stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round">
            <line x1="32" y1="10" x2="32" y2="14.5" />
            <line x1="32" y1="49.5" x2="32" y2="54" />
            <line x1="10" y1="32" x2="14.5" y2="32" />
            <line x1="49.5" y1="32" x2="54" y2="32" />
            <line x1="16.5" y1="16.5" x2="19.8" y2="19.8" />
            <line x1="44.2" y1="44.2" x2="47.5" y2="47.5" />
            <line x1="16.5" y1="47.5" x2="19.8" y2="44.2" />
            <line x1="44.2" y1="19.8" x2="47.5" y2="16.5" />
          </g>
          <circle cx="32" cy="32" r="12.5" fill="url(#celSunSiang)" />
          <path
            d="M27 48.5 C27 45 30 42.5 33.8 43 C35.5 40.5 39.5 40.2 41.8 42.4 C44.5 42.6 46.5 44.6 46.5 47.4 C46.5 49.4 44.8 51 42.5 51 L30.2 51 C28.2 51 27 49.9 27 48.5 Z"
            fill="#FFFFFF"
            fillOpacity="0.92"
          />
        </svg>
      )}

      {period === 'sore' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14">
          <defs>
            <linearGradient id="celSunSore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="52%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
            <linearGradient id="celCloudSore" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF7ED" />
              <stop offset="100%" stopColor="#FDBA74" />
            </linearGradient>
          </defs>
          <path
            d="M46 13 L47.4 16.4 L50.8 17.8 L47.4 19.2 L46 22.6 L44.6 19.2 L41.2 17.8 L44.6 16.4 Z"
            fill={resolvedDark ? '#FDE68A' : '#EA580C'}
            fillOpacity="0.9"
          />
          <circle cx="30" cy="34" r="12" fill="url(#celSunSore)" />
          <path
            d="M13 46 C13 41.2 17.2 37.8 22 38.2 C24.4 34.4 29.8 33.8 33.2 36.8 C36.2 35.8 40.4 37.2 41.2 40.4 C44.5 40.8 47 43.2 47 46.2 C47 48.8 44.8 50.5 42 50.5 L18 50.5 C15 50.5 13 48.6 13 46 Z"
            fill="url(#celCloudSore)"
          />
          <line
            x1="15"
            y1="54"
            x2="49"
            y2="54"
            stroke={resolvedDark ? '#FDBA74' : '#C2410C'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />
        </svg>
      )}

      {period === 'malam' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14">
          <defs>
            <linearGradient id="celMoonMalam" x1="16" y1="14" x2="48" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="55%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <path
            d="M37.5 14 C26.2 14 17 22.8 17 34 C17 45.2 26.2 54 37.5 54 C42 54 46.2 52.4 49.5 49.6 C40.2 49.2 33 41.8 33 32.5 C33 24.4 38.5 17.6 46 15.2 C43.4 14.4 40.5 14 37.5 14 Z"
            fill="url(#celMoonMalam)"
          />
          <path
            d="M45 21 L46.6 25 L50.6 26.4 L47 29.2 L48.2 33.2 L45 30.8 L41.8 33.2 L43 29.2 L39.4 26.4 L43.4 25 Z"
            fill={resolvedDark ? '#FEF3C7' : '#D97706'}
          />
          <circle cx="19" cy="18" r="1.5" fill={resolvedDark ? '#E2E8F0' : '#475569'} fillOpacity="0.8" />
          <circle cx="51" cy="41" r="1.3" fill={resolvedDark ? '#FDE68A' : '#D97706'} fillOpacity="0.8" />
        </svg>
      )}
    </div>
  );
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
  const [widgetModalOpen, setWidgetModalOpen] = useState(false);
  const [widgetPrefs, setWidgetPrefs] = useState<PrayerWidgetPreferences>(loadPrayerWidgetPrefs);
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
  const { skyPeriod, skyPhase } = resolveRealtimeAtmosphere(
    hasConfiguredLocation ? schedule : null,
    regionSelection.region.timezone,
    nowClock
  );
  const skyBackdrop = getSkyPeriodBackdrop(skyPhase, widgetPrefs.themeStyle, resolvedDark);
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

  useEffect(() => {
    const syncWidgetEvent = (ev: Event) => {
      const custom = ev as CustomEvent<PrayerWidgetPreferences>;
      if (custom.detail) setWidgetPrefs(custom.detail);
      else setWidgetPrefs(loadPrayerWidgetPrefs());
    };
    const openWidgetEvent = () => setWidgetModalOpen(true);
    window.addEventListener('nashira-widget-prefs-sync', syncWidgetEvent);
    window.addEventListener('nashira-open-widget-modal', openWidgetEvent);
    return () => {
      window.removeEventListener('nashira-widget-prefs-sync', syncWidgetEvent);
      window.removeEventListener('nashira-open-widget-modal', openWidgetEvent);
    };
  }, []);

  useEffect(() => {
    if (!hasConfiguredLocation) return;
    const payload = buildWidgetStatePayload({
      schedule,
      regionSelection,
      prefs: widgetPrefs,
      nowDate: nowClock,
      language,
      localizedPrayerNames: {
        subuh: t.beranda.prayerSubuh,
        dzuhur: t.beranda.prayerDzuhur,
        ashar: t.beranda.prayerAshar,
        maghrib: t.beranda.prayerMaghrib,
        isya: t.beranda.prayerIsya,
      },
    });
    syncPrayerWidgetToNativeAndroid(payload);
  }, [
    hasConfiguredLocation,
    language,
    nowClock,
    regionSelection,
    schedule,
    t.beranda.prayerAshar,
    t.beranda.prayerDzuhur,
    t.beranda.prayerIsya,
    t.beranda.prayerMaghrib,
    t.beranda.prayerSubuh,
    widgetPrefs,
  ]);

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

        <div className="pt-0.5 shrink-0">
          {renderDynamicCelestialCorner(skyPeriod, skyPhase, resolvedDark, language)}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 1. PRAYER SCHEDULE — Dynamic Real-Time Sky & Mosque Skyline + Widget  */}
      {/* ===================================================================== */}
      <section
        aria-labelledby="home-section-prayer-schedule"
        data-home-section="prayer-schedule"
        data-sky-period={skyPeriod}
        data-sky-phase={skyPhase}
        data-widget-size={widgetPrefs.homeSize}
        className="relative overflow-hidden rounded-[28px] p-5 sm:p-6 text-white space-y-4 border transition-colors duration-500"
        style={{
          background: skyBackdrop,
          borderColor: 'color-mix(in srgb, var(--nashira-primary) 42%, rgba(255,255,255,0.22))',
          boxShadow: 'var(--nashira-elevation-2)',
        }}
      >
        <h2 id="home-section-prayer-schedule" className="sr-only">
          Jadwal Salat
        </h2>

        {/* Refined Bottom-Anchored Architectural Mosque Horizon (unobstructed upper text zone) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 260"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none select-none absolute inset-0 w-full h-full"
        >
          <defs>
            <linearGradient id={`nashiraSkylineFill-${skyPhase}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop
                offset="0%"
                stopColor={
                  skyPeriod === 'pagi'
                    ? '#FEF3C7'
                    : skyPeriod === 'siang'
                      ? '#E0F2FE'
                      : skyPeriod === 'sore'
                        ? '#FED7AA'
                        : '#C7D2FE'
                }
                stopOpacity={skyPeriod === 'siang' ? '0.18' : '0.24'}
              />
              <stop offset="48%" stopColor="#0F172A" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#090D16" stopOpacity="0.46" />
            </linearGradient>
            <linearGradient id={`nashiraSkyGlow-${skyPhase}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop
                offset="0%"
                stopColor={
                  skyPeriod === 'pagi'
                    ? '#FDE68A'
                    : skyPeriod === 'siang'
                      ? '#7DD3FC'
                      : skyPeriod === 'sore'
                        ? '#FB923C'
                        : '#818CF8'
                }
                stopOpacity={skyPeriod === 'sore' ? '0.28' : '0.18'}
              />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </linearGradient>
            <radialGradient id={`nashiraCelestialAura-${skyPhase}`} cx="84%" cy="18%" r="45%">
              <stop
                offset="0%"
                stopColor={
                  skyPeriod === 'pagi'
                    ? '#FDE68A'
                    : skyPeriod === 'siang'
                      ? '#E0F2FE'
                      : skyPeriod === 'sore'
                        ? '#FDBA74'
                        : '#A5B4FC'
                }
                stopOpacity="0.24"
              />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width="420" height="260" fill={`url(#nashiraCelestialAura-${skyPhase})`} />

          {/* Upper-Corner Atmospheric Accent */}
          {skyPeriod === 'pagi' && (
            <g opacity="0.32">
              <path d="M275 56 C290 44 316 44 328 53 C342 49 360 55 362 63 L272 63 Z" fill="#FFFBEB" />
              <path d="M0 198 Q125 182 260 194 T420 188 L420 215 L0 215 Z" fill="#FDE68A" fillOpacity="0.2" />
            </g>
          )}
          {skyPeriod === 'siang' && (
            <g opacity="0.26">
              <path d="M268 62 C284 48 314 46 329 56 C344 52 365 59 368 68 L264 68 Z" fill="#FFFFFF" fillOpacity="0.48" />
              <path d="M46 52 C56 42 74 42 84 49 C94 46 106 51 108 58 L44 58 Z" fill="#FFFFFF" fillOpacity="0.32" />
            </g>
          )}
          {skyPeriod === 'sore' && (
            <g opacity="0.38">
              <ellipse cx="210" cy="204" rx="205" ry="44" fill={`url(#nashiraSkyGlow-${skyPhase})`} />
              <path d="M286 54 C300 43 324 43 336 51 C348 48 364 53 367 60 L283 60 Z" fill="#FED7AA" fillOpacity="0.35" />
            </g>
          )}
          {skyPeriod === 'malam' && (
            <g opacity="0.65">
              <circle cx="52" cy="32" r="1.3" fill="#FFFFFF" />
              <circle cx="118" cy="48" r="1" fill="#E2E8F0" />
              <circle cx="242" cy="28" r="1.4" fill="#FDE68A" />
              <circle cx="318" cy="40" r="1.2" fill="#FFFFFF" />
              <circle cx="372" cy="26" r="1.6" fill="#FDE68A" />
              <circle cx="394" cy="56" r="1.1" fill="#CBD5E1" />
              <path
                d="M366 36 A8 8 0 1 0 374 48 A6 6 0 1 1 366 36 Z"
                fill="#FDE68A"
                fillOpacity="0.55"
              />
            </g>
          )}

          {/* Crisp Architectural Mosque Horizon strictly in Bottom Band (y=170..260) */}
          <g fill={`url(#nashiraSkylineFill-${skyPhase})`}>
            {/* Far Left Tiered Minaret */}
            <rect x="24" y="176" width="11" height="84" rx="1.5" />
            <rect x="21" y="191" width="17" height="3.5" rx="1.5" />
            <path d="M23 176 L29.5 157 L36 176 Z" />
            <circle cx="29.5" cy="153.5" r="1.8" fill="#FDE68A" fillOpacity="0.55" />

            {/* Left Arched Colonnade & Side Dome */}
            <path d="M46 218 C46 196, 86 196, 86 218 L86 260 L46 260 Z" />
            <rect x="65.2" y="191" width="1.6" height="8" fill="#FDE68A" fillOpacity="0.45" />
            <rect x="92" y="218" width="44" height="42" />

            {/* Central Grand Dome Complex (clean low-profile horizon y>=174) */}
            <rect x="140" y="186" width="9" height="74" rx="1.5" />
            <path d="M138.5 186 L144.5 170 L150.5 186 Z" />
            <path d="M158 214 C158 174, 262 174, 262 214 L262 260 L158 260 Z" />
            <rect x="209" y="168" width="2" height="12" fill="#FDE68A" fillOpacity="0.55" />
            <circle cx="210" cy="165.5" r="2.1" fill="#FDE68A" fillOpacity="0.6" />
            <rect x="271" y="186" width="9" height="74" rx="1.5" />
            <path d="M269.5 186 L275.5 170 L281.5 186 Z" />

            {/* Right Arched Colonnade & Side Dome */}
            <rect x="284" y="218" width="44" height="42" />
            <path d="M334 218 C334 196, 374 196, 374 218 L374 260 L334 260 Z" />
            <rect x="353.2" y="191" width="1.6" height="8" fill="#FDE68A" fillOpacity="0.45" />

            {/* Far Right Tiered Minaret */}
            <rect x="385" y="176" width="11" height="84" rx="1.5" />
            <rect x="382" y="191" width="17" height="3.5" rx="1.5" />
            <path d="M384 176 L390.5 157 L397 176 Z" />
            <circle cx="390.5" cy="153.5" r="1.8" fill="#FDE68A" fillOpacity="0.55" />
          </g>

          {/* Subtle Arched Windows Glow on Dusk/Night Horizon */}
          {(skyPeriod === 'sore' || skyPeriod === 'malam') && (
            <g fill="#FDE68A" fillOpacity={skyPeriod === 'malam' ? '0.24' : '0.16'}>
              <path d="M188 232 C188 223, 198 223, 198 232 L198 244 L188 244 Z" />
              <path d="M205 230 C205 220, 215 220, 215 230 L215 244 L205 244 Z" />
              <path d="M222 232 C222 223, 232 223, 232 232 L232 244 L222 244 Z" />
            </g>
          )}
        </svg>

        {hasConfiguredLocation ? (
          <div className="relative z-10 space-y-4">
            {/* Location Pill + Compact Action Buttons including Widget (3 Ukuran) */}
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
                <MapPin className="w-3.5 h-3.5 shrink-0 text-white/95" />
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
                  <LocateFixed className="w-3.5 h-3.5 text-white/95" />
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
                  <Bell className="w-3.5 h-3.5 text-white/95" />
                  <span>{t.beranda.adzanBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWidgetModalOpen(true)}
                  aria-label={language === 'EN' ? 'Configure Prayer Widgets' : 'Atur Widget Sholat'}
                  className="nashira-tap min-h-[36px] px-2.5 py-1 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 text-white cursor-pointer hover:bg-white/20"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.16)',
                    borderColor: 'rgba(255,255,255,0.24)',
                  }}
                >
                  <AppWindow className="w-3.5 h-3.5 text-white/95" />
                  <span>Widget</span>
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

            {/* Live Clean Local Clock + Qibla Shortcut + Countdown Pill */}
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

            {/* Two Side-by-Side Translucent Date Cards: Shown in 4x2 Large Widget Size */}
            {widgetPrefs.homeSize === 'large' && (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div
                  className="rounded-2xl border px-3.5 py-2.5"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderColor: 'rgba(255,255,255,0.16)',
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
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderColor: 'rgba(255,255,255,0.16)',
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
            )}

            {/* Clean Compact 5-Waktu Prayer Bar: Shown in Medium (4x1) and Large (4x2) Widget Sizes */}
            {widgetPrefs.homeSize !== 'compact' && (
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
                        : 'rgba(255,255,255,0.1)',
                      borderColor: slot.isNext
                        ? '#FFFFFF'
                        : 'rgba(255,255,255,0.16)',
                      color: slot.isNext
                        ? resolvedDark
                          ? 'var(--nashira-primary-container)'
                          : 'var(--nashira-primary)'
                        : '#FFFFFF',
                    }}
                  >
                    <div
                      className="text-[10px] sm:text-xs font-medium truncate"
                      style={{ opacity: slot.isNext ? 0.85 : 0.8 }}
                    >
                      {localizedPrayerNames[slot.key]}
                    </div>
                    <div className="text-[11px] sm:text-sm font-bold tabular-nums mt-0.5">
                      {slot.timeFormatted}
                    </div>
                  </button>
                ))}
              </div>
            )}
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

      {/* Multi-Size Home & Android Screen Prayer Reminder Widget Manager */}
      <PrayerWidgetModal
        open={widgetModalOpen}
        onClose={() => setWidgetModalOpen(false)}
        language={language}
        resolvedDark={resolvedDark}
        schedule={schedule}
        regionSelection={regionSelection}
        prefs={widgetPrefs}
        onUpdatePrefs={(next) => {
          setWidgetPrefs(next);
          savePrayerWidgetPrefs(next);
        }}
        localizedPrayerNames={localizedPrayerNames}
      />
    </div>
  );
}
