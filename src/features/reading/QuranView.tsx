import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowUpDown,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Moon,
  MoreVertical,
  Pause,
  Play,
  RefreshCw,
  Search,
  Share2,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Square,
  Sun,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  BookmarkItem,
  QuranTranslationLanguage,
  ReadingPreferences,
} from '../../../shared/domain/models';
import {
  Android17ProgressBar,
  Android17Slider,
  Android17Switch,
} from '../../components/Android17Controls';
type AutoScrollSpeed = 0.5 | 1 | 1.5 | 2;
import {
  HeaderActionPill,
  HeaderPillDivider,
  HeaderScrimLayer,
} from '../../components/shell/HeaderChrome';
import {
  JUZ_BOUNDARIES_30,
  loadJuzContinuous,
  loadQuranLastRead,
  loadQuranSurahDetail,
  loadQuranSurahList,
  loadSurahTafsir,
  loadSurahTranslationMap,
  saveQuranLastRead,
  type ContentFetchSource,
  type JuzSurahSlice,
  type QuranAyahItem,
  type QuranAyahTafsir,
  type QuranLastReadPosition,
  type QuranSurahDetail,
  type QuranSurahSummary,
} from '../../services/onlineContentService';
import { appendActivityLogEntry } from '../../services/appStorageService';
import { advanceKhatamPages, loadKhatamFastingState } from '../../services/dailyIbadahService';
import { recordReadingSession } from '../../services/frameProgressService';
import { resolvePlayableMurottalUrl } from '../../services/offlineMurottalService';
import { OfflineMurottalManagerPanel } from '../../components/OfflineMurottalManagerPanel';
import {
  QARI_OPTIONS,
  applyAudioPlaybackRate,
  buildMurottalTrackForSurahAyah,
  clearGlobalPlayback,
  resolveValidQariId,
  updateGlobalPlaybackSnapshot,
  type QariId,
} from '../../services/recitationPlayer';
import { useKeepScreenOn } from '../../services/wakeLockService';

import { CleanSelectDropdown } from '../../components/ui/CleanSelectDropdown';
import { getLocaleExt } from '../../data/localeExtensions';
import type { AppLanguageCode } from '../../data/languages';

interface QuranViewProps {
  language?: AppLanguageCode;
  prefs: ReadingPreferences;
  onUpdatePrefs?: (next: ReadingPreferences) => void;
  isDarkTheme?: boolean;
  onToggleDarkTheme?: () => void;
  bookmarks: BookmarkItem[];
  onToggleBookmark: (payload: { id: string; category: 'yasin'; title: string }) => void;
  initialSurahNumber?: number | null;
  initialAyahNumber?: number | null;
  initialJuzNumber?: number | null;
  onOpenCariAyat?: () => void;
  onBack: () => void;
  onRegisterBackHandler?: (fn: (() => boolean) | null) => void;
  onReaderActiveChange?: (active: boolean) => void;
  settingsOpenSignal?: number;
  isActiveTab?: boolean;
}

type QuranIndexTab = 'surah' | 'juz' | 'amma';

const SURAT_PILIHAN_QUICK = [
  {
    nomor: 18,
    name: 'Al-Kahfi',
    arabic: 'الكهف',
    meta: '110 Ayat · Makkiyah',
  },
  {
    nomor: 55,
    name: 'Ar-Rahman',
    arabic: 'الرحمن',
    meta: '78 Ayat · Madaniyah',
  },
  {
    nomor: 56,
    name: "Al-Waqi'ah",
    arabic: 'الواقعة',
    meta: '96 Ayat · Makkiyah',
  },
  {
    nomor: 67,
    name: 'Al-Mulk',
    arabic: 'الملك',
    meta: '30 Ayat · Makkiyah',
  },
  {
    nomor: 44,
    name: 'Ad-Dukhan',
    arabic: 'الدخان',
    meta: '59 Ayat · Makkiyah',
  },
  {
    nomor: 31,
    name: 'Luqman',
    arabic: 'لقمان',
    meta: '34 Ayat · Makkiyah',
  },
  {
    nomor: 12,
    name: 'Yusuf',
    arabic: 'يوسف',
    meta: '111 Ayat · Makkiyah',
  },
  {
    nomor: 19,
    name: 'Maryam',
    arabic: 'مريم',
    meta: '98 Ayat · Makkiyah',
  },
  {
    nomor: 94,
    name: 'Al-Insyirah',
    arabic: 'الشرح',
    meta: '8 Ayat · Makkiyah',
  },
] as const;

const QURAN_LANG_OPTIONS: { code: QuranTranslationLanguage; label: string }[] = [
  { code: 'ID', label: 'Indonesia (Kemenag)' },
  { code: 'EN', label: 'English (Sahih)' },
  { code: 'MY', label: 'Melayu (Basmeih)' },
  { code: 'FR', label: 'Français' },
  { code: 'DE', label: 'Deutsch' },
  { code: 'TR', label: 'Türkçe' },
];

const AUDIO_RATES = [0.5, 0.75, 1, 1.25, 1.5] as const;

/**
 * Colorizes subtle Arabic tajwid hints (Allah/shaddah/tanwin/madd) when Tajwid toggle is ON,
 * keeping harakat contiguous inside Arabic runs.
 */
function renderTajwidArabic(text: string, tajwidEnabled: boolean, isyaratMode: boolean) {
  if (!tajwidEnabled && !isyaratMode) return text;
  if (!tajwidEnabled && isyaratMode) {
    return `${text}  ۝`;
  }
  const tokens = text.split(/(\s+)/);
  return tokens.map((tok, i) => {
    if (/^\s+$/.test(tok)) return tok;
    // Madd wajib/jaiz marker (madda above) or Allah lam jalalah
    if (tok.includes('ٰ') || tok.includes('ٓ') || tok.includes('اللّٰ')) {
      return (
        <span key={i} style={{ color: '#0e7490' }}>
          {tok}
        </span>
      );
    }
    // Ghunnah / Qalqalah letters with shaddah/sukun
    if (tok.includes('نّ') || tok.includes('مّ')) {
      return (
        <span key={i} style={{ color: '#b45309' }}>
          {tok}
        </span>
      );
    }
    if (tok.includes('ْ') && /[قطبجد]ْ/.test(tok)) {
      return (
        <span key={i} style={{ color: '#047857' }}>
          {tok}
        </span>
      );
    }
    return tok;
  });
}

function formatAudioSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function renderHighlightedVerseText(text: string, ratio: number, isArabic = false) {
  const tokens = text.split(/(\s+)/);
  let total = 0;
  for (const tok of tokens) {
    if (tok && !/^\s+$/.test(tok)) total += 1;
  }
  const activeWordIdx =
    total > 0
      ? Math.min(total - 1, Math.max(0, Math.floor(Math.min(0.9999, ratio) * total)))
      : -1;
  let cursor = 0;
  return tokens.map((tok, idx) => {
    if (!tok || /^\s+$/.test(tok)) return tok;
    const wIdx = cursor++;
    if (wIdx === activeWordIdx) {
      return (
        <span
          key={idx}
          style={{
            color: 'var(--nashira-primary)',
            backgroundColor: 'color-mix(in srgb, var(--nashira-primary) 22%, transparent)',
            boxShadow: '0 0 0 2px color-mix(in srgb, var(--nashira-primary) 22%, transparent)',
            borderRadius: '4px',
            fontWeight: isArabic ? undefined : 700,
          }}
        >
          {tok}
        </span>
      );
    }
    if (wIdx < activeWordIdx) {
      return (
        <span key={idx} style={{ color: isArabic ? 'var(--nashira-primary)' : undefined }}>
          {tok}
        </span>
      );
    }
    return (
      <span key={idx} style={{ opacity: 0.6 }}>
        {tok}
      </span>
    );
  });
}

export function QuranView({
  language = 'ID',
  prefs,
  onUpdatePrefs,
  isDarkTheme = false,
  onToggleDarkTheme,
  bookmarks,
  onToggleBookmark,
  initialSurahNumber = null,
  initialAyahNumber = null,
  initialJuzNumber = null,
  onOpenCariAyat: _onOpenCariAyat,
  onBack,
  onRegisterBackHandler,
  onReaderActiveChange,
  settingsOpenSignal,
  isActiveTab = true,
}: QuranViewProps) {
  const ext = getLocaleExt(language);
  const [surahs, setSurahs] = useState<QuranSurahSummary[]>([]);
  const [, setListSource] = useState<ContentFetchSource>('online');
  const [, setListAttribution] = useState('Mushaf Standar Indonesia');
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [indexTab, setIndexTab] = useState<QuranIndexTab>('surah');
  const [sortAZ, setSortAZ] = useState(false);
  const [reverseOrder, setReverseOrder] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedJuzFilter, setSelectedJuzFilter] = useState<number | 'all'>('all');
  const [jumpAyahValue, setJumpAyahValue] = useState('');
  const [lastRead, setLastRead] = useState<QuranLastReadPosition | null>(() => loadQuranLastRead());

  // Reader mode: either a Surah OR a continuous Juz
  const [activeSurahNumber, setActiveSurahNumber] = useState<number | null>(initialSurahNumber);
  const [surahDetail, setSurahDetail] = useState<QuranSurahDetail | null>(null);
  const [extraTranslations, setExtraTranslations] = useState<Record<number, string>>({});
  const [tafsirMap, setTafsirMap] = useState<Record<number, QuranAyahTafsir>>({});
  const [openTafsirAyahs, setOpenTafsirAyahs] = useState<Record<number, 'wajiz' | 'tahlili' | null>>({});
  const [openMenuAyah, setOpenMenuAyah] = useState<number | null>(null);

  const [activeJuzNumber, setActiveJuzNumber] = useState<number | null>(initialJuzNumber);
  const [juzSlices, setJuzSlices] = useState<JuzSurahSlice[]>([]);

  const [, setDetailSource] = useState<ContentFetchSource>('online');
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Header pickers & settings drawer
  const [surahPickerOpen, setSurahPickerOpen] = useState(false);
  const [surahPickerSearch, setSurahPickerSearch] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const prevSettingsSignalRef = useRef(settingsOpenSignal ?? 0);
  const [copiedNote, setCopiedNote] = useState<string | null>(null);

  useEffect(() => {
    if (
      settingsOpenSignal !== undefined &&
      settingsOpenSignal !== prevSettingsSignalRef.current
    ) {
      prevSettingsSignalRef.current = settingsOpenSignal;
      setSettingsOpen(true);
    }
  }, [settingsOpenSignal]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onOpenSettings = () => setSettingsOpen(true);
    window.addEventListener('nashira-open-quran-settings', onOpenSettings);
    return () => {
      window.removeEventListener('nashira-open-quran-settings', onOpenSettings);
    };
  }, []);

  // Floating audio bar state
  const [playingTrack, setPlayingTrack] = useState<{ surah: number; ayah: number } | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [audioCurrentSec, setAudioCurrentSec] = useState(0);
  const [audioDurationSec, setAudioDurationSec] = useState(0);
  const [audioStatusNote, setAudioStatusNote] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioTickerRef = useRef<number | null>(null);
  const audioSessionRef = useRef(0);
  const activeBlobUrlRef = useRef<string | null>(null);
  const audioListContextRef = useRef<{ surah: number; ayahs: QuranAyahItem[] } | null>(null);

  const elderMode = Boolean(prefs.elderMode);
  const translationLang: QuranTranslationLanguage = prefs.translationLang ?? 'ID';
  const showTafsirPref = Boolean(prefs.showTafsir);
  const tajwidEnabled = Boolean(prefs.tajwidEnabled);
  const isyaratMode = Boolean(prefs.isyaratMode);
  const audioSpeed = prefs.audioSpeed ?? 1;
  const keepScreenOnEnabled = prefs.keepScreenOn !== false;
  const quranReaderActive = activeSurahNumber !== null || activeJuzNumber !== null;

  // Al-Qur'an Exclusive Smooth Auto-Scroll State (strictly scoped to active Surah/Juz reading)
  const quranScrollSpeed = (prefs.scrollSpeed as AutoScrollSpeed | undefined) ?? 1;
  const [autoScrollPlaying, setAutoScrollPlaying] = useState<boolean>(() =>
    Boolean(isActiveTab && quranReaderActive && prefs.autoScrollEnabled)
  );
  const autoScrollPlayingRef = useRef(autoScrollPlaying);
  autoScrollPlayingRef.current = autoScrollPlaying;
  const [autoScrollTouchPaused, setAutoScrollTouchPaused] = useState(false);
  const autoScrollFloatYRef = useRef(0);
  const autoScrollProgrammaticUntilRef = useRef(0);
  const autoScrollWheelResumeRef = useRef<number | null>(null);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const onUpdatePrefsRef = useRef(onUpdatePrefs);
  onUpdatePrefsRef.current = onUpdatePrefs;
  const playingTrackRef = useRef(playingTrack);
  playingTrackRef.current = playingTrack;
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;
  const audioRatioRef = useRef(0);
  audioRatioRef.current =
    audioDurationSec > 0 ? Math.max(0, Math.min(0.999, audioCurrentSec / audioDurationSec)) : 0;
  const audioSpeedRef = useRef(audioSpeed);
  audioSpeedRef.current = audioSpeed;

  useEffect(() => {
    if (!isActiveTab || !quranReaderActive) {
      setAutoScrollPlaying(false);
      setAutoScrollTouchPaused(false);
      if (prefsRef.current.autoScrollEnabled) {
        onUpdatePrefsRef.current?.({ ...prefsRef.current, autoScrollEnabled: false });
      }
      return;
    }
    setAutoScrollPlaying(Boolean(prefs.autoScrollEnabled));
    setAutoScrollTouchPaused(false);
  }, [isActiveTab, prefs.autoScrollEnabled, quranReaderActive]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        setAutoScrollPlaying(false);
        if (prefsRef.current.autoScrollEnabled) {
          onUpdatePrefsRef.current?.({ ...prefsRef.current, autoScrollEnabled: false });
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    setAutoScrollTouchPaused(false);
  }, [activeSurahNumber, activeJuzNumber]);

  useEffect(() => {
    onReaderActiveChange?.(quranReaderActive);
    return () => onReaderActiveChange?.(false);
  }, [onReaderActiveChange, quranReaderActive]);

  useKeepScreenOn(keepScreenOnEnabled && quranReaderActive && isActiveTab);

  // Ultra-smooth Al-Qur'an-only Auto-Scroll Engine (160Hz+ friendly sub-pixel float accumulation)
  useEffect(() => {
    if (!isActiveTab || !quranReaderActive || detailLoading || !autoScrollPlaying) return;

    const clearWheelTimer = () => {
      if (autoScrollWheelResumeRef.current !== null) {
        window.clearTimeout(autoScrollWheelResumeRef.current);
        autoScrollWheelResumeRef.current = null;
      }
    };

    const onTouchStart = () => {
      clearWheelTimer();
      setAutoScrollTouchPaused(true);
    };

    const onTouchEnd = () => {
      clearWheelTimer();
      autoScrollWheelResumeRef.current = window.setTimeout(() => {
        autoScrollFloatYRef.current = window.scrollY;
        setAutoScrollTouchPaused(false);
      }, 650);
    };

    const onWheel = () => {
      clearWheelTimer();
      setAutoScrollTouchPaused(true);
      autoScrollWheelResumeRef.current = window.setTimeout(() => {
        autoScrollFloatYRef.current = window.scrollY;
        setAutoScrollTouchPaused(false);
      }, 900);
    };

    const onScroll = () => {
      if (performance.now() >= autoScrollProgrammaticUntilRef.current) {
        autoScrollFloatYRef.current = window.scrollY;
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let rafId = 0;
    if (!autoScrollTouchPaused) {
      autoScrollFloatYRef.current = window.scrollY;
      let lastTs = performance.now();

      const step = (now: number) => {
        const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
        lastTs = now;
        const maxScrollY = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );

        const activeTrack = playingTrackRef.current;
        const activeAyahEl =
          activeTrack && !isPausedRef.current
            ? document.getElementById(`quran-ayah-${activeTrack.surah}-${activeTrack.ayah}`)
            : null;

        if (activeAyahEl) {
          const rect = activeAyahEl.getBoundingClientRect();
          const cardTopDoc = window.scrollY + rect.top;
          const progress = audioRatioRef.current;
          const headerOffset =
            rect.height > window.innerHeight * 0.55
              ? 92
              : Math.max(92, Math.round(window.innerHeight * 0.22));
          const travelSpan =
            rect.height > window.innerHeight * 0.55
              ? Math.max(0, rect.height - Math.min(rect.height * 0.42, window.innerHeight * 0.36))
              : Math.max(0, rect.height * 0.18);
          const targetY = Math.max(
            0,
            Math.min(maxScrollY, cardTopDoc - headerOffset + travelSpan * progress)
          );
          const followRate = 5.4 * Math.max(0.65, audioSpeedRef.current);
          const gain = Math.min(1, dt * followRate);
          autoScrollFloatYRef.current += (targetY - autoScrollFloatYRef.current) * gain;
          autoScrollProgrammaticUntilRef.current = performance.now() + 80;
          window.scrollTo({ top: autoScrollFloatYRef.current, behavior: 'auto' });
          rafId = requestAnimationFrame(step);
          return;
        }

        const pxPerSec = 38 * quranScrollSpeed;
        autoScrollFloatYRef.current += pxPerSec * dt;
        if (autoScrollFloatYRef.current >= maxScrollY - 2) {
          window.scrollTo({ top: maxScrollY, behavior: 'auto' });
          setAutoScrollPlaying(false);
          return;
        }
        autoScrollProgrammaticUntilRef.current = performance.now() + 80;
        window.scrollTo({ top: autoScrollFloatYRef.current, behavior: 'auto' });
        rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearWheelTimer();
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
    };
  }, [
    autoScrollPlaying,
    autoScrollTouchPaused,
    detailLoading,
    isActiveTab,
    quranReaderActive,
    quranScrollSpeed,
  ]);

  const fetchList = useCallback(async () => {
    setListLoading(true);
    setListError(null);
    try {
      const res = await loadQuranSurahList();
      setSurahs(res.items);
      setListSource(res.source);
      setListAttribution(res.sourceAttribution);
    } catch (err) {
      setListError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat daftar Al-Qur’an. Periksa koneksi internet Anda.'
      );
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchList();
  }, [fetchList]);

  const stopAudio = useCallback(() => {
    audioSessionRef.current += 1;
    if (audioTickerRef.current !== null) {
      cancelAnimationFrame(audioTickerRef.current);
      audioTickerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current = null;
    }
    if (activeBlobUrlRef.current) {
      try {
        URL.revokeObjectURL(activeBlobUrlRef.current);
      } catch {
        // Ignore
      }
      activeBlobUrlRef.current = null;
    }
    setPlayingTrack(null);
    setIsPaused(false);
    setAudioCurrentSec(0);
    setAudioDurationSec(0);
    clearGlobalPlayback('quran');
  }, []);

  useEffect(() => {
    if (!playingTrack) return;
    const surahMeta = surahs.find((s) => s.nomor === playingTrack.surah);
    const activeQariOpt = QARI_OPTIONS.find((q) => q.id === resolveValidQariId(prefs.qariId));
    const ratio = audioDurationSec > 0 ? Math.min(1, audioCurrentSec / audioDurationSec) : 0;
    updateGlobalPlaybackSnapshot(
      {
        active: true,
        isPlaying: !isPaused,
        isPaused,
        source: 'quran',
        title: surahMeta ? `QS. ${surahMeta.namaLatin} · Ayat ${playingTrack.ayah}` : `Surah ${playingTrack.surah}:${playingTrack.ayah}`,
        subtitle: `Al-Qur'an`,
        qariName: activeQariOpt?.name ?? 'Qari Terpilih',
        progressRatio: ratio,
        routeTarget: `quran:${playingTrack.surah}:${playingTrack.ayah}`,
      },
      {
        onTogglePause: () => {
          if (!audioRef.current) return;
          if (audioRef.current.paused) {
            void audioRef.current.play();
            setIsPaused(false);
          } else {
            audioRef.current.pause();
            setIsPaused(true);
          }
        },
        onStop: () => stopAudio(),
      }
    );
  }, [audioCurrentSec, audioDurationSec, isPaused, playingTrack, prefs.qariId, stopAudio, surahs]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  // Register contextual Back handler cleanly
  useEffect(() => {
    if (!onRegisterBackHandler) return;
    onRegisterBackHandler(() => {
      if (settingsOpen) {
        setSettingsOpen(false);
        return true;
      }
      if (surahPickerOpen) {
        setSurahPickerOpen(false);
        return true;
      }
      if (openMenuAyah !== null) {
        setOpenMenuAyah(null);
        return true;
      }
      if (activeSurahNumber !== null || activeJuzNumber !== null) {
        stopAudio();
        setAutoScrollPlaying(false);
        setActiveSurahNumber(null);
        setActiveJuzNumber(null);
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler(null);
  }, [
    activeJuzNumber,
    activeSurahNumber,
    onRegisterBackHandler,
    openMenuAyah,
    settingsOpen,
    stopAudio,
    surahPickerOpen,
  ]);

  const openSurah = useCallback(
    async (nomor: number, targetAyah?: number) => {
      stopAudio();
      setActiveJuzNumber(null);
      setActiveSurahNumber(nomor);
      setSurahPickerOpen(false);
      setDetailLoading(true);
      setDetailError(null);
      setAudioStatusNote(null);
      setOpenTafsirAyahs({});
      if (typeof window !== 'undefined' && (!targetAyah || targetAyah <= 1)) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      try {
        const [res, tafsir] = await Promise.all([
          loadQuranSurahDetail(nomor),
          loadSurahTafsir(nomor).catch(() => ({} as Record<number, QuranAyahTafsir>)),
        ]);
        setSurahDetail(res.items);
        setTafsirMap(tafsir);
        setDetailSource(res.source);

        if (translationLang !== 'ID') {
          const transMap = await loadSurahTranslationMap(nomor, translationLang);
          setExtraTranslations(transMap);
        } else {
          setExtraTranslations({});
        }

        const ayahNum =
          targetAyah && targetAyah >= 1 && targetAyah <= res.items.jumlahAyat ? targetAyah : 1;
        const nextPos: QuranLastReadPosition = {
          surahNumber: res.items.nomor,
          surahNameLatin: res.items.namaLatin,
          surahArabic: res.items.nama,
          ayahNumber: ayahNum,
          totalAyahs: res.items.jumlahAyat,
          updatedAt: new Date().toISOString(),
        };
        saveQuranLastRead(nextPos);
        setLastRead(nextPos);
        appendActivityLogEntry({
          id: `act_quran_${res.items.nomor}_${Date.now()}`,
          kind: 'reading',
          title: `QS. ${res.items.namaLatin}`,
          detail: `Ayat ${ayahNum} · ${res.items.juzRange}`,
          progressLabel: `${res.items.jumlahAyat} ayat`,
          timestamp: nextPos.updatedAt,
        });
        recordReadingSession('quran');
        if (targetAyah && targetAyah > 1) {
          window.setTimeout(() => {
            document
              .getElementById(`quran-ayah-${res.items.nomor}-${targetAyah}`)
              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 220);
        }
      } catch (err) {
        setSurahDetail(null);
        setDetailError(
          err instanceof Error ? err.message : 'Surah gagal dimuat. Periksa koneksi Anda.'
        );
      } finally {
        setDetailLoading(false);
      }
    },
    [stopAudio, translationLang]
  );

  const openJuz = useCallback(
    async (juzNo: number) => {
      stopAudio();
      setActiveSurahNumber(null);
      setActiveJuzNumber(juzNo);
      setDetailLoading(true);
      setDetailError(null);
      setAudioStatusNote(null);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      try {
        const loaded = await loadJuzContinuous(juzNo);
        setJuzSlices(loaded.slices);
        setDetailSource('online');
      } catch (err) {
        setJuzSlices([]);
        setDetailError(
          err instanceof Error ? err.message : `Juz ${juzNo} gagal dimuat. Periksa koneksi internet Anda.`
        );
      } finally {
        setDetailLoading(false);
      }
    },
    [stopAudio]
  );

  useEffect(() => {
    if (initialJuzNumber && initialJuzNumber >= 1 && initialJuzNumber <= 30) {
      void openJuz(initialJuzNumber);
      return;
    }
    if (initialSurahNumber && initialSurahNumber >= 1 && initialSurahNumber <= 114) {
      void openSurah(initialSurahNumber, initialAyahNumber ?? undefined);
    }
  }, [initialAyahNumber, initialJuzNumber, initialSurahNumber, openJuz, openSurah]);

  // Reload non-Indonesian translation when language changes inside Surah reader
  useEffect(() => {
    if (!surahDetail) return;
    if (translationLang === 'ID') {
      setExtraTranslations({});
      return;
    }
    void loadSurahTranslationMap(surahDetail.nomor, translationLang).then((m) => {
      setExtraTranslations(m);
    });
  }, [surahDetail, translationLang]);

  const handleMarkAyahLastRead = (surahMeta: QuranSurahDetail, ayahNum: number) => {
    const nextPos: QuranLastReadPosition = {
      surahNumber: surahMeta.nomor,
      surahNameLatin: surahMeta.namaLatin,
      surahArabic: surahMeta.nama,
      ayahNumber: ayahNum,
      totalAyahs: surahMeta.jumlahAyat,
      updatedAt: new Date().toISOString(),
    };
    saveQuranLastRead(nextPos);
    setLastRead(nextPos);
    setCopiedNote(`Ditandai terakhir dibaca: QS. ${surahMeta.namaLatin} ayat ${ayahNum}`);
    window.setTimeout(() => setCopiedNote(null), 2200);
  };

  const handleCopyAyah = async (surahMeta: QuranSurahDetail, ayah: QuranAyahItem) => {
    const transText =
      (translationLang !== 'ID' && extraTranslations[ayah.nomorAyat]) || ayah.teksIndonesia;
    const text = `QS. ${surahMeta.namaLatin} (${surahMeta.nomor}:${ayah.nomorAyat})\n${ayah.teksArab}\n${ayah.teksLatin}\n"${transText}"`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopiedNote(`Ayat ${surahMeta.nomor}:${ayah.nomorAyat} disalin.`);
        window.setTimeout(() => setCopiedNote(null), 2200);
      }
    } catch {
      // Ignore clipboard error
    }
  };

  const handleShareAyah = async (surahMeta: QuranSurahDetail, ayah: QuranAyahItem) => {
    const transText =
      (translationLang !== 'ID' && extraTranslations[ayah.nomorAyat]) || ayah.teksIndonesia;
    const text = `QS. ${surahMeta.namaLatin} (${surahMeta.nomor}:${ayah.nomorAyat})\n${ayah.teksArab}\n"${transText}"`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `QS. ${surahMeta.namaLatin} : ${ayah.nomorAyat}`,
          text,
        });
        return;
      } catch {
        // Fall through to copy
      }
    }
    await handleCopyAyah(surahMeta, ayah);
  };

  const handlePlayAyah = useCallback(
    (
      surahNum: number,
      ayahNum: number,
      fallbackAudioUrl: string | null,
      ayahList: QuranAyahItem[],
      qariOverride?: QariId
    ) => {
      if (!qariOverride && playingTrack?.surah === surahNum && playingTrack?.ayah === ayahNum) {
        if (audioRef.current) {
          if (audioRef.current.paused) {
            void audioRef.current.play();
            setIsPaused(false);
          } else {
            audioRef.current.pause();
            setIsPaused(true);
          }
        }
        return;
      }
      stopAudio();
      const session = audioSessionRef.current;
      audioListContextRef.current = { surah: surahNum, ayahs: ayahList };

      const qariId = qariOverride ?? resolveValidQariId(prefs.qariId);
      const qariTrack = buildMurottalTrackForSurahAyah(qariId, surahNum, ayahNum);
      const candidateUrls = [qariTrack.primaryUrl, qariTrack.fallbackUrl, fallbackAudioUrl].filter(
        (u, idx, arr): u is string => Boolean(u) && arr.indexOf(u) === idx
      );

      setPlayingTrack({ surah: surahNum, ayah: ayahNum });
      setIsPaused(false);
      setAudioStatusNote(null);

      // Highlight & scroll active verse cleanly unless audio-synced Auto-Scroll is steering continuously
      if (!autoScrollPlayingRef.current) {
        window.setTimeout(() => {
          document
            .getElementById(`quran-ayah-${surahNum}-${ayahNum}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }

      const startTier = (tierIdx: number) => {
        if (audioSessionRef.current !== session) return;
        const url = candidateUrls[tierIdx];
        if (!url) {
          stopAudio();
          setAudioStatusNote('Audio murottal tidak tersedia saat luring atau koneksi terganggu.');
          return;
        }
        void resolvePlayableMurottalUrl(url).then(({ url: playableUrl, isBlob }) => {
          if (audioSessionRef.current !== session) {
            if (isBlob) {
              try {
                URL.revokeObjectURL(playableUrl);
              } catch {
                // Ignore
              }
            }
            return;
          }
          if (activeBlobUrlRef.current) {
            try {
              URL.revokeObjectURL(activeBlobUrlRef.current);
            } catch {
              // Ignore
            }
            activeBlobUrlRef.current = null;
          }
          if (isBlob) {
            activeBlobUrlRef.current = playableUrl;
          }
          const audio = new Audio(playableUrl);
          applyAudioPlaybackRate(audio, audioSpeedRef.current);
          audio.muted = isMuted;
          audioRef.current = audio;

          const startTicker = () => {
            if (audioTickerRef.current !== null) {
              cancelAnimationFrame(audioTickerRef.current);
              audioTickerRef.current = null;
            }
            const tick = () => {
              if (audioSessionRef.current !== session || audio.paused || audio.ended) {
                audioTickerRef.current = null;
                return;
              }
              setAudioCurrentSec(audio.currentTime || 0);
              if (Number.isFinite(audio.duration) && audio.duration > 0) {
                setAudioDurationSec(audio.duration);
              }
              audioTickerRef.current = window.requestAnimationFrame(tick);
            };
            audioTickerRef.current = window.requestAnimationFrame(tick);
          };

          audio.ontimeupdate = () => {
            if (audioSessionRef.current !== session) return;
            setAudioCurrentSec(audio.currentTime || 0);
            setAudioDurationSec(Number.isFinite(audio.duration) ? audio.duration : 0);
          };

          audio.onplay = () => {
            if (audioSessionRef.current !== session) return;
            applyAudioPlaybackRate(audio, audioSpeedRef.current);
            startTicker();
          };

          audio.onended = () => {
            if (audioSessionRef.current !== session) return;
            if (audioTickerRef.current !== null) {
              cancelAnimationFrame(audioTickerRef.current);
              audioTickerRef.current = null;
            }
            const ctx = audioListContextRef.current;
            if (ctx) {
              const curIdx = ctx.ayahs.findIndex((a) => a.nomorAyat === ayahNum);
              if (curIdx >= 0 && curIdx + 1 < ctx.ayahs.length) {
                const nextA = ctx.ayahs[curIdx + 1];
                handlePlayAyah(surahNum, nextA.nomorAyat, nextA.audioUrl, ctx.ayahs, qariId);
                return;
              }
            }
            stopAudio();
          };

          audio.onerror = () => {
            if (audioSessionRef.current !== session) return;
            if (audioTickerRef.current !== null) {
              cancelAnimationFrame(audioTickerRef.current);
              audioTickerRef.current = null;
            }
            startTier(tierIdx + 1);
          };

          void audio.play().catch(() => {
            if (audioSessionRef.current !== session) return;
            startTier(tierIdx + 1);
          });
        });
      };

      startTier(0);
    },
    [isMuted, playingTrack, prefs.qariId, stopAudio]
  );

  // Sync live audio speed & mute changes without resetting playback position
  useEffect(() => {
    if (audioRef.current) {
      applyAudioPlaybackRate(audioRef.current, audioSpeed);
      audioRef.current.muted = isMuted;
    }
  }, [audioSpeed, isMuted]);

  // Sync global Qari selection immediately when user changes Qira'ah while playing
  const prevQariIdRef = useRef<QariId>(resolveValidQariId(prefs.qariId));
  useEffect(() => {
    const nextQari = resolveValidQariId(prefs.qariId);
    if (prevQariIdRef.current !== nextQari) {
      prevQariIdRef.current = nextQari;
      if (playingTrack && audioListContextRef.current) {
        const ctx = audioListContextRef.current;
        const item = ctx.ayahs.find((a) => a.nomorAyat === playingTrack.ayah);
        handlePlayAyah(
          playingTrack.surah,
          playingTrack.ayah,
          item?.audioUrl ?? null,
          ctx.ayahs,
          nextQari
        );
      }
    }
  }, [handlePlayAyah, playingTrack, prefs.qariId]);

  const orderedSurahs = useMemo(() => {
    let base = [...surahs];
    if (indexTab === 'amma') {
      base = base.filter((s) => s.nomor >= 78 && s.nomor <= 114);
    }
    if (sortAZ) {
      base.sort((a, b) => a.namaLatin.localeCompare(b.namaLatin));
    }
    if (reverseOrder) {
      base.reverse();
    }
    const q = query.trim().toLowerCase();
    return base.filter((s) => {
      if (indexTab !== 'amma' && typeof selectedJuzFilter === 'number' && !s.juzNumbers.includes(selectedJuzFilter))
        return false;
      if (!q) return true;
      return (
        s.namaLatin.toLowerCase().includes(q) ||
        s.arti.toLowerCase().includes(q) ||
        String(s.nomor) === q
      );
    });
  }, [indexTab, query, reverseOrder, selectedJuzFilter, sortAZ, surahs]);

  const pickerFilteredSurahs = useMemo(() => {
    const q = surahPickerSearch.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.namaLatin.toLowerCase().includes(q) ||
        s.arti.toLowerCase().includes(q) ||
        String(s.nomor) === q
    );
  }, [surahPickerSearch, surahs]);

  const arabPx = Math.max(elderMode ? 36 : 22, Math.round(28 * prefs.arabicScale));
  const latinPx = Math.max(elderMode ? 19 : 13, Math.round(15.5 * prefs.latinScale));
  const transPx = Math.max(elderMode ? 18 : 13, Math.round(14.5 * prefs.translationScale));

  const activePlayingAyah = useMemo(() => {
    if (!playingTrack) return null;
    if (surahDetail && surahDetail.nomor === playingTrack.surah) {
      return surahDetail.ayat.find((a) => a.nomorAyat === playingTrack.ayah) ?? null;
    }
    for (const slice of juzSlices) {
      if (slice.surah.nomor === playingTrack.surah) {
        const found = slice.ayahs.find((a) => a.nomorAyat === playingTrack.ayah);
        if (found) return found;
      }
    }
    return audioListContextRef.current?.ayahs.find((a) => a.nomorAyat === playingTrack.ayah) ?? null;
  }, [juzSlices, playingTrack, surahDetail]);

  const activeAudioRatio = useMemo(() => {
    if (!playingTrack) return 0;
    if (audioDurationSec > 0) {
      return Math.max(0, Math.min(0.999, audioCurrentSec / audioDurationSec));
    }
    return 0;
  }, [audioCurrentSec, audioDurationSec, playingTrack]);

  const renderFloatingAudioBar = () => {
    if (!playingTrack) return null;
    const activeQari = QARI_OPTIONS.find((q) => q.id === resolveValidQariId(prefs.qariId));
    const ctx = audioListContextRef.current;
    const curIdx = ctx ? ctx.ayahs.findIndex((a) => a.nomorAyat === playingTrack.ayah) : -1;
    const hasPrev = Boolean(ctx && curIdx > 0);
    const hasNext = Boolean(ctx && curIdx >= 0 && curIdx + 1 < ctx.ayahs.length);

    return (
      <div className="fixed bottom-[calc(67px+max(12px,env(safe-area-inset-bottom),var(--nashira-safe-bottom,0px)))] md:bottom-6 left-1/2 -translate-x-1/2 z-40 pointer-events-none flex flex-col items-center max-w-[92vw]">
        <div
          className="pointer-events-auto relative overflow-hidden inline-flex items-center gap-0.5 px-1 py-0.5 rounded-full border backdrop-blur-xl"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--nashira-surface-high) 95%, transparent)',
            borderColor: 'var(--nashira-primary)',
            boxShadow: 'var(--nashira-elevation-3)',
          }}
        >
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => {
              if (!ctx || curIdx <= 0) return;
              const prevA = ctx.ayahs[curIdx - 1];
              handlePlayAyah(
                ctx.surah,
                prevA.nomorAyat,
                prevA.audioUrl,
                ctx.ayahs,
                resolveValidQariId(prefs.qariId)
              );
            }}
            aria-label="Ayat sebelumnya"
            className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-35"
            style={{ backgroundColor: 'var(--nashira-surface-container)' }}
          >
            <SkipBack className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (!audioRef.current) return;
              if (audioRef.current.paused) {
                void audioRef.current.play();
                setIsPaused(false);
              } else {
                audioRef.current.pause();
                setIsPaused(true);
              }
            }}
            aria-label={isPaused ? 'Lanjutkan murottal' : 'Jeda murottal'}
            className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 fill-current ml-0.5" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
          </button>

          <span
            className="px-1.5 text-[11px] font-bold tabular-nums whitespace-nowrap"
            title={activeQari?.name ?? 'Qari'}
          >
            {playingTrack.surah}:{playingTrack.ayah} · {formatAudioSeconds(audioCurrentSec)}
          </span>

          <button
            type="button"
            onClick={() => {
              const idx = AUDIO_RATES.indexOf(audioSpeed as 0.5 | 0.75 | 1 | 1.25 | 1.5);
              const nextRate = AUDIO_RATES[(idx + 1) % AUDIO_RATES.length];
              onUpdatePrefs?.({ ...prefs, audioSpeed: nextRate });
            }}
            aria-label="Ubah kecepatan audio"
            className="h-6 px-1.5 rounded-full border text-[10px] font-bold tabular-nums cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            {audioSpeed}x
          </button>

          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? 'Nyalakan suara' : 'Matikan suara'}
            className="w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: isMuted
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface-container)',
              borderColor: isMuted ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
            }}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => {
              if (!ctx || curIdx < 0 || curIdx + 1 >= ctx.ayahs.length) return;
              const nextA = ctx.ayahs[curIdx + 1];
              handlePlayAyah(
                ctx.surah,
                nextA.nomorAyat,
                nextA.audioUrl,
                ctx.ayahs,
                resolveValidQariId(prefs.qariId)
              );
            }}
            aria-label="Ayat berikutnya"
            className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-35"
            style={{ backgroundColor: 'var(--nashira-surface-container)' }}
          >
            <SkipForward className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={stopAudio}
            aria-label="Tutup pemutar audio"
            className="w-6 h-6 rounded-full flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              color: 'var(--nashira-text-muted)',
            }}
          >
            <X className="w-3 h-3" />
          </button>

          <div
            aria-hidden="true"
            className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full overflow-hidden"
            style={{ backgroundColor: 'color-mix(in srgb, var(--nashira-outline) 50%, transparent)' }}
          >
            <div
              className="h-full transition-all duration-100"
              style={{
                width: `${Math.round(activeAudioRatio * 100)}%`,
                backgroundColor: 'var(--nashira-primary)',
              }}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderSettingsDrawer = () => {
    if (!settingsOpen || typeof document === 'undefined') return null;
    const currentQariId = resolveValidQariId(prefs.qariId);
    return createPortal(
      <div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        onClick={() => setSettingsOpen(false)}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={ext.quran.settingsModalTitle}
          className="relative z-[60] w-full max-w-lg rounded-t-3xl sm:rounded-3xl border p-5 space-y-4 max-h-[88vh] overflow-y-auto"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-3)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold">{ext.quran.settingsModalTitle}</h2>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              aria-label={ext.quran.closeSettings}
              className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'var(--nashira-surface-container)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {onToggleDarkTheme && (
            <button
              type="button"
              onClick={onToggleDarkTheme}
              className="w-full min-h-[44px] px-4 rounded-2xl border flex items-center justify-between text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <span className="flex items-center gap-2">
                {isDarkTheme ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                <span>{ext.quran.darkModeLabel}</span>
              </span>
              <span>{isDarkTheme ? ext.quran.activeLabel : ext.quran.inactiveLabel}</span>
            </button>
          )}

          <div className="space-y-3 text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between font-medium">
                <span>{ext.quran.arabicFontSize}</span>
                <span className="tabular-nums font-bold">{arabPx}px</span>
              </div>
              <Android17Slider
                min={22}
                max={46}
                value={arabPx}
                ariaLabel={ext.quran.arabicFontSize}
                onChange={(val) => onUpdatePrefs?.({ ...prefs, arabicScale: val / 28 })}
              />
            </div>

            {/* Al-Qur'an Auto-Scroll Setting */}
            <div
              className="rounded-2xl border p-3.5 space-y-3"
              style={{
                backgroundColor: 'var(--nashira-surface-container-low)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold text-xs">Auto-Scroll Al-Qur’an</div>
                  <div className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                    Menggulir otomatis hanya saat membaca Surah atau Juz Al-Qur’an
                  </div>
                </div>
                <Android17Switch
                  checked={Boolean(prefs.autoScrollEnabled)}
                  ariaLabel="Aktifkan Auto-Scroll Al-Qur'an"
                  onChange={(nextVal) => {
                    setAutoScrollPlaying(nextVal);
                    onUpdatePrefs?.({ ...prefs, autoScrollEnabled: nextVal });
                  }}
                />
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {([0.5, 1, 1.5, 2] as const).map((spd) => {
                  const selected = quranScrollSpeed === spd;
                  return (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => onUpdatePrefs?.({ ...prefs, scrollSpeed: spd })}
                      className="min-h-[34px] rounded-full border text-xs font-bold tabular-nums cursor-pointer"
                      style={{
                        backgroundColor: selected
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-surface-container)',
                        borderColor: selected ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                        color: selected ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                      }}
                    >
                      {spd}x
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { key: 'tajwidEnabled' as const, label: 'Tajwid Warna', val: tajwidEnabled },
                { key: 'isyaratMode' as const, label: 'Isyarat Ayat', val: isyaratMode },
                { key: 'elderMode' as const, label: 'Mode Lansia', val: elderMode },
                { key: 'showLatin' as const, label: 'Transliterasi', val: prefs.showLatin },
                { key: 'showTranslation' as const, label: 'Terjemahan', val: prefs.showTranslation },
                { key: 'showTafsir' as const, label: 'Tafsir Otomatis', val: showTafsirPref },
              ].map((tItem) => (
                <button
                  key={tItem.key}
                  type="button"
                  onClick={() =>
                    onUpdatePrefs?.({ ...prefs, [tItem.key]: !tItem.val })
                  }
                  className="min-h-[40px] px-3 rounded-full border text-xs font-semibold text-left flex items-center justify-between cursor-pointer"
                  style={{
                    backgroundColor: tItem.val
                      ? 'var(--nashira-primary-container)'
                      : 'var(--nashira-surface-container)',
                    borderColor: tItem.val ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color: tItem.val ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                  }}
                >
                  <span>{tItem.label}</span>
                  <span>{tItem.val ? 'ON' : 'OFF'}</span>
                </button>
              ))}
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="font-semibold">Bahasa Terjemahan</div>
              <div className="grid grid-cols-3 gap-1.5">
                {QURAN_LANG_OPTIONS.map((opt) => {
                  const selected = translationLang === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => onUpdatePrefs?.({ ...prefs, translationLang: opt.code })}
                      className="min-h-[38px] px-2.5 rounded-xl border text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: selected
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-surface-container)',
                        borderColor: selected ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                        color: selected ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                      }}
                    >
                      {opt.code} · {opt.label.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="font-semibold">Pilih Qari (NU Web &amp; Koleksi Nashira)</div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {QARI_OPTIONS.map((q) => {
                  const active = currentQariId === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => onUpdatePrefs?.({ ...prefs, qariId: q.id })}
                      className="w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer"
                      style={{
                        backgroundColor: active
                          ? 'var(--nashira-primary-container)'
                          : 'var(--nashira-surface-container-low)',
                        borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      }}
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-xs truncate">{q.name}</div>
                        <div className="text-[11px] opacity-80 truncate">
                          {q.style} · {q.origin}
                        </div>
                      </div>
                      {active && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <OfflineMurottalManagerPanel qariId={currentQariId} />
          </div>
        </div>
      </div>,
      document.body
    );
  };

  const renderAyahCard = (
    surahMeta: QuranSurahDetail,
    ayah: QuranAyahItem,
    idx: number,
    siblings: QuranAyahItem[]
  ) => {
    const bookmarkContentId = `quran_${surahMeta.nomor}_${ayah.nomorAyat}`;
    const isBookmarked = bookmarks.some((b) => b.contentId === bookmarkContentId);
    const isLastRead =
      lastRead?.surahNumber === surahMeta.nomor && lastRead?.ayahNumber === ayah.nomorAyat;
    const isPlaying =
      playingTrack?.surah === surahMeta.nomor && playingTrack?.ayah === ayah.nomorAyat;
    const tafsirObj = tafsirMap[ayah.nomorAyat];
    const activeTafsirTab =
      openTafsirAyahs[ayah.nomorAyat] ?? (showTafsirPref ? 'wajiz' : null);
    const transDisplay =
      (translationLang !== 'ID' && extraTranslations[ayah.nomorAyat]) || ayah.teksIndonesia;
    const menuIsOpen = openMenuAyah === ayah.nomorAyat;

    return (
      <article
        key={`${surahMeta.nomor}_${ayah.nomorAyat}`}
        id={`quran-ayah-${surahMeta.nomor}-${ayah.nomorAyat}`}
        className={`nashira-scroll-card rounded-3xl ${elderMode ? 'border-2 p-5 sm:p-6 space-y-4' : 'border p-4 sm:p-5 space-y-3'} transition-colors duration-150`}
        style={{
          backgroundColor: isPlaying
            ? 'color-mix(in srgb, var(--nashira-primary-container) 40%, var(--nashira-surface))'
            : idx % 2 === 0
              ? 'var(--nashira-surface)'
              : 'var(--nashira-surface-container-low)',
          borderColor: isPlaying || elderMode ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center tabular-nums"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              {ayah.nomorAyat}
            </span>
            {isLastRead && (
              <span className="text-[11px] font-semibold" style={{ color: 'var(--nashira-primary)' }}>
                Terakhir dibaca
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 relative">
            <button
              type="button"
              onClick={() => handlePlayAyah(surahMeta.nomor, ayah.nomorAyat, ayah.audioUrl, siblings)}
              aria-label={isPlaying && !isPaused ? `Jeda ayat ${ayah.nomorAyat}` : `Putar ayat ${ayah.nomorAyat}`}
              className="min-h-[36px] px-3 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: isPlaying
                  ? 'var(--nashira-primary)'
                  : 'var(--nashira-surface-container)',
                borderColor: isPlaying ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: isPlaying ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
              }}
            >
              {isPlaying && !isPaused ? (
                <Square className="w-3 h-3 fill-current" />
              ) : (
                <Play className="w-3 h-3 fill-current" />
              )}
              <span>{isPlaying && !isPaused ? 'Jeda' : 'Putar'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setOpenTafsirAyahs((prev) => ({
                  ...prev,
                  [ayah.nomorAyat]: prev[ayah.nomorAyat] ? null : 'wajiz',
                }))
              }
              aria-label={`Lihat Tafsir Ayat ${ayah.nomorAyat}`}
              className="min-h-[36px] px-3 rounded-full border text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor:
                  activeTafsirTab !== null
                    ? 'var(--nashira-primary-container)'
                    : 'var(--nashira-surface-container)',
                borderColor: activeTafsirTab !== null ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              }}
            >
              Tafsir
            </button>

            <button
              type="button"
              onClick={() => setOpenMenuAyah(menuIsOpen ? null : ayah.nomorAyat)}
              aria-label={`Menu aksi Ayat ${ayah.nomorAyat}`}
              className="min-h-[36px] min-w-[36px] rounded-full border flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {menuIsOpen && (
              <div
                className="absolute right-0 top-10 z-30 w-52 rounded-2xl border p-1.5 space-y-0.5 text-xs"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                  boxShadow: 'var(--nashira-elevation-3)',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuAyah(null);
                    handlePlayAyah(surahMeta.nomor, ayah.nomorAyat, ayah.audioUrl, siblings);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2 hover:bg-[var(--nashira-surface-container)] cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Putar Ayat</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuAyah(null);
                    handleMarkAyahLastRead(surahMeta, ayah.nomorAyat);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2 hover:bg-[var(--nashira-surface-container)] cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Tandai Terakhir Baca</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuAyah(null);
                    onToggleBookmark({
                      id: bookmarkContentId,
                      category: 'yasin',
                      title: `QS. ${surahMeta.namaLatin} · Ayat ${ayah.nomorAyat}`,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2 hover:bg-[var(--nashira-surface-container)] cursor-pointer"
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                  <span>{isBookmarked ? 'Hapus dari Bookmark' : 'Simpan ke Bookmark'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuAyah(null);
                    setOpenTafsirAyahs((prev) => ({ ...prev, [ayah.nomorAyat]: 'wajiz' }));
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2 hover:bg-[var(--nashira-surface-container)] cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Lihat Tafsir</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuAyah(null);
                    void handleShareAyah(surahMeta, ayah);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2 hover:bg-[var(--nashira-surface-container)] cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Bagikan</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuAyah(null);
                    void handleCopyAyah(surahMeta, ayah);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2 hover:bg-[var(--nashira-surface-container)] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Text</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {prefs.showArabic && (
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-right leading-[2.15]"
            style={{ fontSize: `${arabPx}px` }}
          >
            {isPlaying && !tajwidEnabled && !isyaratMode
              ? renderHighlightedVerseText(ayah.teksArab, activeAudioRatio, true)
              : renderTajwidArabic(ayah.teksArab, tajwidEnabled, isyaratMode)}
          </p>
        )}

        {prefs.showLatin && ayah.teksLatin && (
          <p
            className="italic leading-relaxed font-medium"
            style={{ fontSize: `${latinPx}px`, color: 'var(--nashira-primary)' }}
          >
            {isPlaying
              ? renderHighlightedVerseText(ayah.teksLatin, activeAudioRatio, false)
              : ayah.teksLatin}
          </p>
        )}

        {prefs.showTranslation && transDisplay && (
          <p
            className="leading-relaxed"
            style={{ fontSize: `${transPx}px`, color: 'var(--nashira-text-muted)' }}
          >
            {isPlaying
              ? renderHighlightedVerseText(transDisplay, activeAudioRatio, false)
              : transDisplay}
          </p>
        )}

        {/* 2-Tab Tafsir Wajiz & Tafsir Tahlili below translation */}
        {activeTafsirTab !== null && (
          <div
            className="rounded-2xl border p-4 space-y-3"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl p-1 border" style={{ borderColor: 'var(--nashira-outline)' }}>
                <button
                  type="button"
                  onClick={() =>
                    setOpenTafsirAyahs((prev) => ({ ...prev, [ayah.nomorAyat]: 'wajiz' }))
                  }
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor:
                      activeTafsirTab === 'wajiz' ? 'var(--nashira-primary)' : 'transparent',
                    color:
                      activeTafsirTab === 'wajiz'
                        ? 'var(--nashira-on-primary)'
                        : 'var(--nashira-text-muted)',
                  }}
                >
                  Tafsir Wajiz
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setOpenTafsirAyahs((prev) => ({ ...prev, [ayah.nomorAyat]: 'tahlili' }))
                  }
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor:
                      activeTafsirTab === 'tahlili' ? 'var(--nashira-primary)' : 'transparent',
                    color:
                      activeTafsirTab === 'tahlili'
                        ? 'var(--nashira-on-primary)'
                        : 'var(--nashira-text-muted)',
                  }}
                >
                  Tafsir Tahlili
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenTafsirAyahs((prev) => ({ ...prev, [ayah.nomorAyat]: null }))
                }
                aria-label="Tutup Tafsir"
                className="text-xs font-medium cursor-pointer"
                style={{ color: 'var(--nashira-text-muted)' }}
              >
                Tutup
              </button>
            </div>

            {activeTafsirTab === 'wajiz' ? (
              <p className="text-xs sm:text-sm leading-relaxed">
                {tafsirObj?.wajiz ??
                  `Tafsir Wajiz QS. ${surahMeta.namaLatin} ayat ${ayah.nomorAyat}: ${transDisplay} Ayat ini menegaskan petunjuk langsung dari Allah SWT untuk diamalkan dengan penuh keyakinan dan ketakwaan.`}
              </p>
            ) : (
              <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed">
                {tafsirObj ? (
                  tafsirObj.tahliliSections.map((sec, sIdx) => (
                    <div key={sIdx} className="space-y-1.5">
                      <h4 className="font-bold text-xs" style={{ color: 'var(--nashira-primary)' }}>
                        {sec.subheading}
                      </h4>
                      <p>{sec.body}</p>
                      {sec.arabicHadith && (
                        <div
                          className="rounded-xl border p-3 space-y-1"
                          style={{
                            backgroundColor: 'var(--nashira-surface)',
                            borderColor: 'var(--nashira-outline)',
                          }}
                        >
                          <p dir="rtl" lang="ar" className="font-arabic text-base text-right">
                            {sec.arabicHadith}
                          </p>
                          {sec.hadithTranslation && (
                            <p className="text-xs italic" style={{ color: 'var(--nashira-text-muted)' }}>
                              {sec.hadithTranslation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p>
                    Tafsir Tahlili menguraikan makna kosakata, konteks turunnya ayat, serta keterkaitan hukum dan hikmah ibadah dalam QS. {surahMeta.namaLatin} ayat {ayah.nomorAyat}. Sambungkan ke internet sekali untuk menyimpan teks tafsir lengkap di perangkat Anda.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </article>
    );
  };

  // Continuous Juz Reader Mode (Halaman Juz)
  if (activeJuzNumber !== null) {
    const boundary = JUZ_BOUNDARIES_30[activeJuzNumber - 1];
    return (
      <div className="space-y-4 pb-44">
        <header className="nashira-sticky-bar sticky top-0 z-40 -mx-4 md:-mx-8 px-4 md:px-8 pt-[max(env(safe-area-inset-top),var(--nashira-safe-top,0px))] pb-2">
          <HeaderScrimLayer />
          <div className="relative z-10 min-h-[58px] w-full flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setAutoScrollPlaying(false);
                  setActiveJuzNumber(null);
                  if (typeof window !== 'undefined') {
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }
                }}
                aria-label="Kembali ke daftar Al-Qur'an"
                className="nashira-tap min-h-[44px] min-w-[44px] -ml-2 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)]"
                style={{ color: 'var(--nashira-text)' }}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-base font-bold truncate leading-tight">Juz {activeJuzNumber}</h1>
                <p className="text-[11px] truncate" style={{ color: 'var(--nashira-primary)' }}>
                  {boundary?.label}
                </p>
              </div>
            </div>

            <HeaderActionPill>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="nashira-tap min-h-[40px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)]"
                style={{ color: 'var(--nashira-text)' }}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Pengaturan</span>
              </button>
            </HeaderActionPill>
          </div>
        </header>

        <section
          className="rounded-3xl border p-5 space-y-2"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          <div className="text-xs font-medium opacity-85">Halaman Juz Berkelanjutan</div>
          <h1 className="text-xl sm:text-2xl font-bold">
            Juz {activeJuzNumber} · {boundary?.label}
          </h1>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {activeJuzNumber > 1 && (
              <button
                type="button"
                onClick={() => void openJuz(activeJuzNumber - 1)}
                className="min-h-[38px] px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  color: 'var(--nashira-text)',
                }}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Juz Sebelumnya</span>
              </button>
            )}
            {activeJuzNumber < 30 && (
              <button
                type="button"
                onClick={() => void openJuz(activeJuzNumber + 1)}
                className="min-h-[38px] px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  color: 'var(--nashira-text)',
                }}
              >
                <span>Juz Berikutnya</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </section>

        {detailLoading && (
          <div className="rounded-3xl border p-6 space-y-3" style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}>
            <div className="text-sm font-semibold">Memuat seluruh ayat Juz {activeJuzNumber}...</div>
            <Android17ProgressBar indeterminate height="md" showEndDot={false} />
          </div>
        )}

        {detailError && !detailLoading && (
          <div role="alert" className="rounded-3xl border p-6 space-y-3" style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}>
            <div className="font-bold text-sm">{detailError}</div>
            <button
              type="button"
              onClick={() => void openJuz(activeJuzNumber)}
              className="min-h-[40px] px-4 rounded-full text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--nashira-primary)', color: 'var(--nashira-on-primary)' }}
            >
              Coba Lagi
            </button>
          </div>
        )}

        {!detailLoading &&
          juzSlices.map((slice) => (
            <div key={slice.surah.nomor} className="space-y-3">
              <div
                className="rounded-2xl border px-4 py-3 flex items-center justify-between"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <div>
                  <div className="font-bold text-sm">
                    {slice.surah.nomor}. {slice.surah.namaLatin} ({slice.surah.arti})
                  </div>
                  <div className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                    {slice.surah.tempatTurun} · {slice.ayahs.length} ayat dalam Juz {activeJuzNumber}
                  </div>
                </div>
                <div dir="rtl" lang="ar" className="font-arabic text-xl font-bold" style={{ color: 'var(--nashira-primary)' }}>
                  {slice.surah.nama}
                </div>
              </div>
              {slice.ayahs.map((a, idx) => renderAyahCard(slice.surah, a, idx, slice.ayahs))}
            </div>
          ))}

        {renderFloatingAudioBar()}
        {renderSettingsDrawer()}
      </div>
    );
  }

  // Surah Detail Reader View
  if (activeSurahNumber !== null) {
    return (
      <div className="space-y-4 pb-44">
        <header className="nashira-sticky-bar sticky top-0 z-40 -mx-4 md:-mx-8 px-4 md:px-8 pt-[max(env(safe-area-inset-top),var(--nashira-safe-top,0px))] pb-2">
          <HeaderScrimLayer />
          <div className="relative z-10 min-h-[58px] w-full flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setAutoScrollPlaying(false);
                  setActiveSurahNumber(null);
                  if (typeof window !== 'undefined') {
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }
                }}
                aria-label="Kembali ke daftar surah"
                className="nashira-tap min-h-[44px] min-w-[44px] -ml-2 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)]"
                style={{ color: 'var(--nashira-text)' }}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-base font-bold truncate leading-tight">
                  {surahDetail ? `${surahDetail.nomor}. ${surahDetail.namaLatin}` : `Surah ${activeSurahNumber}`}
                </h1>
                {surahDetail && (
                  <p className="text-[11px] truncate" style={{ color: 'var(--nashira-primary)' }}>
                    {surahDetail.jumlahAyat} Ayat · {surahDetail.tempatTurun}
                  </p>
                )}
              </div>
            </div>

            <div className="relative shrink-0">
              <HeaderActionPill>
                <button
                  type="button"
                  onClick={() => setSurahPickerOpen((o) => !o)}
                  className={`nashira-tap min-h-[40px] px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors duration-150 ${
                    surahPickerOpen
                      ? ''
                      : 'hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)]'
                  }`}
                  style={{
                    backgroundColor: surahPickerOpen
                      ? 'var(--nashira-primary-container)'
                      : 'transparent',
                    color: surahPickerOpen
                      ? 'var(--nashira-on-primary-container)'
                      : 'var(--nashira-text)',
                  }}
                >
                  <span>Pilih Surah</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${surahPickerOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                <HeaderPillDivider />

                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  aria-label="Pengaturan Al-Qur'an"
                  className="nashira-tap min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)]"
                  style={{ color: 'var(--nashira-text)' }}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Pengaturan</span>
                </button>
              </HeaderActionPill>

              {surahPickerOpen && (
                <div
                  className="absolute right-0 top-[50px] z-40 w-72 sm:w-80 max-w-[calc(100vw-24px)] rounded-2xl border p-3 space-y-2"
                  style={{
                    backgroundColor: 'var(--nashira-surface)',
                    borderColor: 'var(--nashira-outline)',
                    boxShadow: 'var(--nashira-elevation-3)',
                  }}
                >
                <input
                  type="search"
                  value={surahPickerSearch}
                  onChange={(e) => setSurahPickerSearch(e.target.value)}
                  placeholder="Cari nama atau nomor surah..."
                  className="w-full min-h-[38px] px-3 rounded-xl border text-xs"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container-low)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                />
                <div className="max-h-64 overflow-y-auto space-y-1">
                  {pickerFilteredSurahs.map((s) => (
                    <button
                      key={s.nomor}
                      type="button"
                      onClick={() => void openSurah(s.nomor)}
                      className="w-full px-2.5 py-2 rounded-xl text-left text-xs flex items-center justify-between hover:bg-[var(--nashira-surface-container)] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-bold truncate">
                          {s.nomor}. {s.namaLatin} ({s.arti})
                        </div>
                        <div className="text-[11px] opacity-75">
                          {s.tempatTurun} · {s.jumlahAyat} ayat
                        </div>
                      </div>
                      <span className="font-arabic text-sm ml-2 shrink-0">{s.nama}</span>
                    </button>
                  ))}
                </div>
              </div>
              )}
            </div>
          </div>
        </header>

        {detailLoading && (
          <div
            className="rounded-3xl border p-6 space-y-3"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div className="text-sm font-semibold">Memuat Surah ke-{activeSurahNumber}...</div>
            <Android17ProgressBar indeterminate height="md" showEndDot={false} />
          </div>
        )}

        {detailError && !detailLoading && (
          <div
            role="alert"
            className="rounded-3xl border p-6 space-y-3"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              <WifiOff className="w-4 h-4" style={{ color: 'var(--nashira-primary)' }} />
              <span>Surah Belum Tersedia Luring</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              {detailError}
            </p>
            <button
              type="button"
              onClick={() => {
                void openSurah(activeSurahNumber);
              }}
              className="nashira-tap min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Coba Muat Ulang</span>
            </button>
          </div>
        )}

        {surahDetail && !detailLoading && (
          <>
            <section
              className="rounded-3xl border p-5 sm:p-6 space-y-3"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                borderColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="text-xs font-medium opacity-85">
                    Surah ke-{surahDetail.nomor} · {surahDetail.tempatTurun} · {surahDetail.jumlahAyat} Ayat · {surahDetail.juzRange}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                    {surahDetail.namaLatin} ({surahDetail.arti})
                  </h2>
                </div>
                <div dir="rtl" lang="ar" className="font-arabic text-2xl sm:text-3xl font-bold shrink-0">
                  {surahDetail.nama}
                </div>
              </div>

              {surahDetail.deskripsi && (
                <p className="text-xs leading-relaxed opacity-85 line-clamp-3">
                  {surahDetail.deskripsi}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                <span className="font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                  {surahDetail.juzRange}
                </span>

                <CleanSelectDropdown
                  value={jumpAyahValue}
                  onChange={(val) => {
                    setJumpAyahValue(val);
                    const num = Number(val);
                    if (num >= 1) {
                      document
                        .getElementById(`quran-ayah-${surahDetail.nomor}-${num}`)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                  }}
                  options={surahDetail.ayat.map((a) => ({
                    value: String(a.nomorAyat),
                    label: `${ext.quran.ayahWord} ${a.nomorAyat}`,
                  }))}
                  placeholder={`Pilih ${ext.quran.ayahWord} (1–${surahDetail.jumlahAyat})`}
                  ariaLabel="Pilih Ayat"
                  className="min-w-[148px]"
                  triggerClassName="!min-h-[38px] !rounded-full !text-xs !font-semibold !px-3.5"
                />
              </div>

              {/* Prev / Next Surah links & Khatam Tracker Quick Button */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {surahDetail.nomor > 1 ? (
                  <button
                    type="button"
                    onClick={() => void openSurah(surahDetail.nomor - 1)}
                    className="min-h-[36px] px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-surface)',
                      color: 'var(--nashira-text)',
                    }}
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Surah Sebelumnya</span>
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => {
                    const nextKhatam = advanceKhatamPages(loadKhatamFastingState(), 1);
                    setCopiedNote(
                      `Progres Khatam dicatat: halaman ${nextKhatam.currentPage}/604.`
                    );
                    window.setTimeout(() => setCopiedNote(null), 2200);
                  }}
                  className="nashira-tap min-h-[36px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>+1 Hal Khatam</span>
                </button>
                {surahDetail.nomor < 114 && (
                  <button
                    type="button"
                    onClick={() => void openSurah(surahDetail.nomor + 1)}
                    className="min-h-[36px] px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-surface)',
                      color: 'var(--nashira-text)',
                    }}
                  >
                    <span>Surah Berikutnya</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </section>

            {copiedNote && (
              <div
                role="status"
                className="rounded-2xl border px-4 py-2 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  borderColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                {copiedNote}
              </div>
            )}

            {audioStatusNote && (
              <div
                role="status"
                className="rounded-2xl border px-4 py-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                {audioStatusNote}
              </div>
            )}

            <div className="space-y-3">
              {surahDetail.ayat.map((ayah, idx) =>
                renderAyahCard(surahDetail, ayah, idx, surahDetail.ayat)
              )}
            </div>
          </>
        )}

        {renderFloatingAudioBar()}
        {renderSettingsDrawer()}
      </div>
    );
  }

  // Directory of 114 Surahs, Surat Pilihan, 3 Index Tabs (Surah | Juz | Urutan Turun) & A-Z Sort
  return (
    <div className="space-y-4">
      <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
        {ext.quran.directorySubtitle.replace('{lang}', translationLang)}
      </p>

      {lastRead && (
        <button
          type="button"
          onClick={() => {
            void openSurah(lastRead.surahNumber, lastRead.ayahNumber);
          }}
          className="nashira-tap w-full rounded-3xl border p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs opacity-85">{ext.quran.continueReadingBanner}</div>
              <div className="font-bold text-sm truncate">
                QS. {lastRead.surahNameLatin} · {ext.quran.ayahWord} {lastRead.ayahNumber}{' '}
                {ext.quran.ofWord} {lastRead.totalAyahs}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      )}

      {/* Surat Pilihan Horizontal Scroll Carousel (9 Surahs, NO Yasin) */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--nashira-text-muted)' }}>
          <BookmarkCheck className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
          <span>{ext.quran.featuredTitle}</span>
        </div>
        <div
          data-quran-featured-carousel="true"
          className="flex overflow-x-auto snap-x snap-mandatory nashira-no-scrollbar gap-2.5 pb-1 -mx-1 px-1"
        >
          {SURAT_PILIHAN_QUICK.map((sp) => (
            <button
              key={sp.nomor}
              type="button"
              onClick={() => void openSurah(sp.nomor)}
              className="nashira-tap snap-start shrink-0 w-[184px] sm:w-[202px] rounded-2xl border p-3.5 text-left space-y-1 cursor-pointer hover:bg-[var(--nashira-surface-container-low)]"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm truncate">{sp.name}</span>
                <span dir="rtl" lang="ar" className="font-arabic text-base font-bold shrink-0" style={{ color: 'var(--nashira-primary)' }}>
                  {sp.arabic}
                </span>
              </div>
              <div className="text-[11px] font-medium" style={{ color: 'var(--nashira-primary)' }}>
                QS {sp.nomor} · {sp.meta}
              </div>
              <p className="text-[11px] leading-snug line-clamp-2" style={{ color: 'var(--nashira-text-muted)' }}>
                {ext.quran.surahVirtues[sp.nomor] ?? ''}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Index Tabs: Surah | Juz (30) | Juz Amma + A-Z & Reverse Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-full p-1 border"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          {(
            [
              { id: 'surah', label: ext.quran.tabSurah },
              { id: 'juz', label: ext.quran.tabJuz },
              { id: 'amma', label: ext.quran.tabJuzAmma },
            ] as const
          ).map((tab) => {
            const active = indexTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setIndexTab(tab.id)}
                className="min-h-[34px] px-3 rounded-full text-[11px] sm:text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors"
                style={{
                  backgroundColor: active ? 'var(--nashira-primary)' : 'transparent',
                  color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text-muted)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {indexTab !== 'juz' && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSortAZ((s) => !s)}
              className="min-h-[34px] px-3 rounded-full border text-[11px] sm:text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: sortAZ
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface)',
                borderColor: sortAZ ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              }}
            >
              {ext.quran.sortAZ}
            </button>
            <button
              type="button"
              onClick={() => setReverseOrder((r) => !r)}
              aria-label={ext.quran.reverseBtn}
              className="min-h-[34px] px-3 rounded-full border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              style={{
                backgroundColor: reverseOrder
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface)',
                borderColor: reverseOrder ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              }}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>{ext.quran.reverseBtn}</span>
            </button>
          </div>
        )}
      </div>

      {/* Search & Juz Filter for Surah / Juz Amma tabs */}
      {indexTab !== 'juz' && (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className={`${indexTab === 'amma' ? 'sm:col-span-12' : 'sm:col-span-8'} relative`}>
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--nashira-text-muted)' }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ext.quran.searchPlaceholder}
              aria-label={ext.quran.searchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </div>

          {indexTab !== 'amma' && (
            <CleanSelectDropdown
              value={String(selectedJuzFilter)}
              onChange={(v) => {
                setSelectedJuzFilter(v === 'all' ? 'all' : Number(v));
              }}
              ariaLabel="Filter Juz Al-Qur'an"
              className="sm:col-span-4"
              options={[
                { value: 'all', label: ext.quran.allJuzOption },
                ...Array.from({ length: 30 }, (_, idx) => {
                  const j = idx + 1;
                  return { value: String(j), label: `${ext.quran.juzPrefix} ${j}` };
                }),
              ]}
            />
          )}
        </div>
      )}

      {/* Juz 1-30 Directory */}
      {indexTab === 'juz' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {JUZ_BOUNDARIES_30.map((b) => (
            <button
              key={b.juz}
              type="button"
              onClick={() => void openJuz(b.juz)}
              className="nashira-tap nashira-scroll-card rounded-2xl border p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[var(--nashira-surface-container-low)]"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-10 h-10 rounded-xl text-xs font-bold flex items-center justify-center shrink-0 tabular-nums"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  {b.juz}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-sm">Juz {b.juz}</div>
                  <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {b.label}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
            </button>
          ))}
        </div>
      )}

      {indexTab !== 'juz' && listLoading && (
        <div
          className="rounded-3xl border p-6 space-y-3"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="text-sm font-semibold">Memuat daftar 114 surah Al-Qur’an...</div>
          <Android17ProgressBar indeterminate height="md" showEndDot={false} />
        </div>
      )}

      {indexTab !== 'juz' && listError && !listLoading && (
        <div
          role="alert"
          className="rounded-3xl border p-6 space-y-3"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="flex items-center gap-2 text-sm font-bold">
            <WifiOff className="w-4 h-4" style={{ color: 'var(--nashira-primary)' }} />
            <span>Katalog Al-Qur’an Membutuhkan Koneksi Awal</span>
          </div>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            {listError}
          </p>
          <button
            type="button"
            onClick={() => {
              void fetchList();
            }}
            className="nashira-tap min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Muat Ulang</span>
          </button>
        </div>
      )}

      {indexTab !== 'juz' && !listLoading && !listError && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {orderedSurahs.map((s) => (
            <button
              key={s.nomor}
              type="button"
              onClick={() => {
                void openSurah(s.nomor);
              }}
              className="nashira-scroll-card nashira-tap rounded-2xl border p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[var(--nashira-surface-container-low)]"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-9 h-9 rounded-xl text-xs font-bold flex items-center justify-center shrink-0 tabular-nums"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  {s.nomor}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{s.namaLatin}</div>
                  <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {s.arti} · {s.tempatTurun} · {s.jumlahAyat} ayat · {s.juzRange}
                  </div>
                </div>
              </div>

              <div dir="rtl" lang="ar" className="font-arabic text-lg font-bold shrink-0" style={{ color: 'var(--nashira-primary)' }}>
                {s.nama}
              </div>
            </button>
          ))}
        </div>
      )}

      {renderSettingsDrawer()}
    </div>
  );
}
