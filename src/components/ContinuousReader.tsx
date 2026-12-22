import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  BellOff,
  Check,
  ChevronRight,
  Copy,
  Languages,
  List,
  Maximize2,
  Minimize2,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Star,
  Subtitles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type {
  BookmarkItem,
  MajelisSessionConfig,
  MajelisStageKey,
  ReadingPreferences,
} from '../../shared/domain/models';
import { useAppStrings } from '../data/i18n';
import type { AppLanguageCode } from '../data/languages';
import {
  buildKhususonPrayerText,
  loadAhliKuburList,
  type AhliKuburEntry,
} from '../features/islamic/AhliKuburView';
import { useQuietMode } from '../hooks/useQuietMode';
import { resolvePlayableMurottalUrl } from '../services/offlineMurottalService';
import {
  QARI_OPTIONS,
  applyAudioPlaybackRate,
  clearGlobalPlayback,
  getReadingSectionCategory,
  resolveMurottalTrackQueue,
  resolveValidQariId,
  stopAllAudioPlayback,
  updateGlobalPlaybackSnapshot,
  type QariId,
} from '../services/recitationPlayer';
import { useKeepScreenOn } from '../services/wakeLockService';
import { Android17Slider } from './Android17Controls';
import { DynamicAudioMiniCapsule } from './DynamicAudioMiniCapsule';
import { HorizontalScrollMenu } from './HorizontalScrollMenu';
import { HeaderActionPill, HeaderScrimLayer } from './shell/HeaderChrome';

export interface ReadableSectionItem {
  id: string;
  sequence: number;
  title: string;
  sectionCategory?: string;
  arabic: string | null;
  latin: string | null;
  translation: string | null;
  notes?: string;
  repeatCount?: number | null;
}

interface ContinuousReaderProps {
  categoryKey: 'mc' | 'yasin' | 'tahlil' | 'doa' | 'shalawat';
  title: string;
  subtitle: string;
  items: ReadableSectionItem[];
  activeIndex: number;
  onSelectIndex: (index: number, item: ReadableSectionItem) => void;
  prefs: ReadingPreferences;
  onUpdatePrefs: (next: ReadingPreferences) => void;
  bookmarks: BookmarkItem[];
  onToggleBookmark: (item: ReadableSectionItem) => void;
  onOpenPreferences: () => void;
  fullscreen: boolean;
  onToggleFullscreen: (next: boolean) => void;
  language: AppLanguageCode;
  autoStartAudioToken?: number;
  onBack?: () => void;
  onBackFromShalawat?: () => void;
  subHeaderSlot?: ReactNode;
  onEditItem?: (index: number, item: ReadableSectionItem) => void;
  onDeleteItem?: (index: number, item: ReadableSectionItem) => void;
  isActiveTab?: boolean;
  majelisSession?: MajelisSessionConfig | null;
  onChangeMajelisStage?: (stage: MajelisStageKey) => void;
  onExitMajelisSession?: () => void;
  tawassulMode?: 'embedded-card' | 'inline';
}

const MAJELIS_STAGES: Array<{ key: MajelisStageKey; shortLabel: string; label: string }> = [
  { key: 'mc', shortLabel: '1. MC', label: 'Pembawa Acara' },
  { key: 'yasin', shortLabel: '2. Yasin', label: 'Surah Yasin' },
  { key: 'tahlil', shortLabel: '3. Tahlil', label: 'Tahlil & Dzikir' },
  { key: 'doa', shortLabel: '4. Doa', label: 'Doa Penutup' },
];

function applyMajelisTextReplacements(
  rawText: string | null | undefined,
  session?: MajelisSessionConfig | null,
  khususonNamesLine?: string | null
): string | null | undefined {
  if (!rawText) return rawText;
  let result = rawText;
  const almarhumLine = session?.ahliKuburLine?.trim() || khususonNamesLine?.trim();
  if (almarhumLine && result.includes('[Nama Almarhum/Almarhumah]')) {
    result = result.replace(/\[Nama Almarhum\/Almarhumah\]/g, almarhumLine);
  }
  if (session?.hostName?.trim() && result.includes('[Nama Tuan Rumah]')) {
    result = result.replace(/\[Nama Tuan Rumah\]/g, session.hostName.trim());
  }
  const assignments = session?.assignments;
  if (assignments) {
    const imamName =
      assignments.tahlil?.officerNameSnapshot || assignments.mc?.officerNameSnapshot;
    const yasinOfficer = assignments.yasin?.officerNameSnapshot;
    const tahlilOfficer = assignments.tahlil?.officerNameSnapshot;
    const doaOfficer = assignments.doa?.officerNameSnapshot;
    if (imamName && result.includes('[Nama Imam/Petugas Tawassul]')) {
      result = result.replace(/\[Nama Imam\/Petugas Tawassul\]/g, imamName);
    }
    if (yasinOfficer && result.includes('[Nama Pembaca Yasin]')) {
      result = result.replace(/\[Nama Pembaca Yasin\]/g, yasinOfficer);
    }
    if (tahlilOfficer && result.includes('[Nama Pembaca Tahlil]')) {
      result = result.replace(/\[Nama Pembaca Tahlil\]/g, tahlilOfficer);
    }
    if (doaOfficer && result.includes('[Nama Pembaca Doa]')) {
      result = result.replace(/\[Nama Pembaca Doa\]/g, doaOfficer);
    }
  }
  return result;
}

type AudioRate = 0.5 | 0.75 | 1 | 1.25 | 1.5;
const AUDIO_SPEED_OPTIONS: AudioRate[] = [0.5, 0.75, 1, 1.25, 1.5];

/**
 * Renders crystal-clear Arabic or Latin reading text, and applies zero-reflow
 * synchronized word highlighting when the card is actively being recited.
 */
function CrispReadingLine({
  text,
  isArabic = false,
  isItalic = false,
  fontSizePx,
  baseColor,
  highlightRatio = null,
  elderMode = false,
}: {
  text: string;
  isArabic?: boolean;
  isItalic?: boolean;
  fontSizePx: number;
  baseColor: string;
  highlightRatio?: number | null;
  elderMode?: boolean;
}) {
  const className = isArabic
    ? `font-arabic whitespace-pre-line text-right ${elderMode ? 'leading-[2.15]' : ''}`
    : `font-medium ${elderMode ? 'leading-[1.75]' : 'leading-relaxed'} whitespace-pre-line ${isItalic ? 'italic' : ''}`;

  if (highlightRatio === null || highlightRatio === undefined) {
    return (
      <p
        lang={isArabic ? 'ar' : undefined}
        dir={isArabic ? 'rtl' : undefined}
        className={className}
        style={{ fontSize: `${fontSizePx}px`, color: baseColor }}
      >
        {text}
      </p>
    );
  }

  const tokens = text.split(/(\s+)/);
  let wordTotal = 0;
  for (const tok of tokens) {
    if (tok && !/^\s+$/.test(tok)) wordTotal += 1;
  }
  const activeWordIdx =
    wordTotal > 0
      ? Math.min(wordTotal - 1, Math.max(0, Math.floor(Math.min(0.9999, highlightRatio) * wordTotal)))
      : -1;

  let cursor = 0;
  return (
    <p
      lang={isArabic ? 'ar' : undefined}
      dir={isArabic ? 'rtl' : undefined}
      className={className}
      style={{ fontSize: `${fontSizePx}px`, color: baseColor }}
    >
      {tokens.map((tok, i) => {
        if (!tok || /^\s+$/.test(tok)) return tok;
        const wIdx = cursor++;
        if (wIdx === activeWordIdx) {
          return (
            <span
              key={i}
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
            <span
              key={i}
              style={{
                color: isArabic ? 'var(--nashira-primary)' : baseColor,
                opacity: 1,
              }}
            >
              {tok}
            </span>
          );
        }
        return (
          <span key={i} style={{ opacity: 0.58 }}>
            {tok}
          </span>
        );
      })}
    </p>
  );
}

export function ContinuousReader({
  categoryKey,
  title,
  subtitle,
  items,
  activeIndex,
  onSelectIndex,
  prefs,
  onUpdatePrefs,
  bookmarks,
  onToggleBookmark,
  onOpenPreferences,
  fullscreen,
  onToggleFullscreen,
  language,
  autoStartAudioToken,
  onBack,
  onBackFromShalawat,
  subHeaderSlot,
  onEditItem,
  onDeleteItem,
  isActiveTab = true,
  majelisSession = null,
  onChangeMajelisStage,
  onExitMajelisSession,
  tawassulMode = 'embedded-card',
}: ContinuousReaderProps) {
  const t = useAppStrings(language);
  const { quietMode, remainingLabel: quietRemainingLabel, toggleQuietMode } = useQuietMode();
  const [tapCounts, setTapCounts] = useState<Record<string, number>>({});
  const [tocOpen, setTocOpen] = useState(false);
  const [quickPrefsOpen, setQuickPrefsOpen] = useState(false);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [ahliKuburEntries, setAhliKuburEntries] = useState<AhliKuburEntry[]>(loadAhliKuburList);
  const [tawassulCopied, setTawassulCopied] = useState(false);
  const quickPrefsPanelRef = useRef<HTMLDivElement | null>(null);
  const quickPrefsLastScrollYRef = useRef(0);
  const quickPrefsPointerDownRef = useRef(false);

  // Close Quick Preferences panel smoothly when user scrolls down to continue reading
  useEffect(() => {
    if (!quickPrefsOpen || typeof window === 'undefined') return;
    quickPrefsLastScrollYRef.current = window.scrollY;
    const onScrollClose = () => {
      if (quickPrefsPointerDownRef.current) return;
      const curY = window.scrollY;
      if (curY - quickPrefsLastScrollYRef.current > 28) {
        setQuickPrefsOpen(false);
        return;
      }
      if (curY < quickPrefsLastScrollYRef.current) {
        quickPrefsLastScrollYRef.current = curY;
      }
    };
    window.addEventListener('scroll', onScrollClose, { passive: true });
    return () => window.removeEventListener('scroll', onScrollClose);
  }, [quickPrefsOpen]);

  // Task 8: Reset scroll cleanly to top when opening ContinuousReader
  useEffect(() => {
    if (typeof window === 'undefined' || !isActiveTab) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [categoryKey, isActiveTab, title]);

  useEffect(() => {
    const syncAhliKubur = () => setAhliKuburEntries(loadAhliKuburList());
    window.addEventListener('nashira-ahli-kubur-updated', syncAhliKubur);
    return () => window.removeEventListener('nashira-ahli-kubur-updated', syncAhliKubur);
  }, []);

  const khususonData = useMemo(() => {
    const selected = ahliKuburEntries.filter((e) => e.checked);
    const active = selected.length > 0 ? selected : ahliKuburEntries;
    if (active.length === 0) return null;
    return buildKhususonPrayerText(active);
  }, [ahliKuburEntries]);

  // Scroll-Spy category tracking for Daftar Isi highlight
  const [stickyCategory, setStickyCategory] = useState<string>(() =>
    getReadingSectionCategory(categoryKey, items[0]?.sequence ?? 1, items[0]?.sectionCategory)
  );

  // Listen to global Back button handler so open TOC, Speed menu, or Aa popup closes before navigating away
  useEffect(() => {
    const onHandleBack = (ev: Event) => {
      if (tocOpen) {
        ev.preventDefault();
        setTocOpen(false);
        return;
      }
      if (quickPrefsOpen) {
        ev.preventDefault();
        setQuickPrefsOpen(false);
        return;
      }
      if (speedMenuOpen) {
        ev.preventDefault();
        setSpeedMenuOpen(false);
      }
    };
    window.addEventListener('nashira-handle-back', onHandleBack);
    return () => window.removeEventListener('nashira-handle-back', onHandleBack);
  }, [tocOpen, quickPrefsOpen, speedMenuOpen]);

  // Live Recitation Audio + Synchronized Card/Verse Scroll state
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isPillExpanded, setIsPillExpanded] = useState(false);
  const [karaokeProgress, setKaraokeProgress] = useState(0);
  const [audioElapsedSec, setAudioElapsedSec] = useState(0);
  const [audioDurationSec, setAudioDurationSec] = useState(0);
  const [audioErrorMsg, setAudioErrorMsg] = useState<string | null>(null);
  const rawAudioRate = prefs.audioSpeed ?? 1;
  const audioRate: AudioRate = AUDIO_SPEED_OPTIONS.includes(rawAudioRate as AudioRate)
    ? (rawAudioRate as AudioRate)
    : 1;
  const activeQariId = resolveValidQariId(prefs.qariId);
  const activeQari = useMemo(
    () => QARI_OPTIONS.find((q) => q.id === activeQariId) ?? QARI_OPTIONS[0],
    [activeQariId]
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechTickerRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const playbackSessionRef = useRef(0);
  const pauseResumeCallbackRef = useRef<(() => void) | null>(null);
  const pauseActionCallbackRef = useRef<(() => void) | null>(null);

  const itemsRef = useRef(items);
  itemsRef.current = items;
  const onSelectIndexRef = useRef(onSelectIndex);
  onSelectIndexRef.current = onSelectIndex;
  const autoFollowEnabled = prefs.autoFollow !== false;
  const autoFollowRef = useRef(autoFollowEnabled);
  autoFollowRef.current = autoFollowEnabled;
  const audioRateRef = useRef<AudioRate>(audioRate);
  audioRateRef.current = audioRate;
  const activeQariIdRef = useRef<QariId>(activeQariId);
  activeQariIdRef.current = activeQariId;
  const playingIdxRef = useRef<number | null>(playingIdx);
  playingIdxRef.current = playingIdx;
  const isPausedRef = useRef<boolean>(isPaused);
  isPausedRef.current = isPaused;
  const karaokeProgressRef = useRef<number>(karaokeProgress);
  karaokeProgressRef.current = karaokeProgress;

  // Apply playback speed changes live in real time without resetting currentTime or restarting playback
  const handleChangeAudioRate = useCallback(
    (nextRate: AudioRate) => {
      audioRateRef.current = nextRate;
      onUpdatePrefs({ ...prefs, audioSpeed: nextRate });
      applyAudioPlaybackRate(audioRef.current, nextRate);
    },
    [onUpdatePrefs, prefs]
  );

  const safeIdx = Math.min(Math.max(activeIndex, 0), Math.max(0, items.length - 1));
  const current = items[safeIdx];

  const elderMode = Boolean(prefs.elderMode);
  const baseLatinPx = Math.round(18 * prefs.latinScale);
  const baseArabicPx = Math.round(28 * prefs.arabicScale);
  const baseTransPx = Math.round(14.5 * prefs.translationScale);
  const latinPx = elderMode ? Math.max(19, Math.round(baseLatinPx * 1.15)) : baseLatinPx;
  const arabicPx = elderMode ? Math.max(36, Math.round(baseArabicPx * 1.25)) : baseArabicPx;
  const transPx = elderMode ? Math.max(18, Math.round(baseTransPx * 1.25)) : baseTransPx;

  const rawBackAction = onBackFromShalawat ?? onBack;
  const isYasinReader = categoryKey === 'yasin';
  const hasSyncedAudio = categoryKey === 'yasin';
  const yasinScrollSpeed = (prefs.scrollSpeed as 0.5 | 1 | 1.5 | 2 | undefined) ?? 1;
  const [autoScrollPlaying, setAutoScrollPlaying] = useState<boolean>(
    () => isYasinReader && isActiveTab && Boolean(prefs.autoScrollEnabled)
  );
  const autoScrollPlayingRef = useRef(autoScrollPlaying);
  autoScrollPlayingRef.current = autoScrollPlaying;
  const [autoScrollTouchPaused, setAutoScrollTouchPaused] = useState(false);
  const autoScrollFloatYRef = useRef(0);
  const autoScrollProgrammaticUntilRef = useRef(0);
  const autoScrollWheelResumeRef = useRef<number | null>(null);

  const handleBackAction = useCallback(() => {
    setAutoScrollPlaying(false);
    setAutoScrollTouchPaused(false);
    if (isYasinReader && prefs.autoScrollEnabled) {
      onUpdatePrefs({ ...prefs, autoScrollEnabled: false });
    }
    rawBackAction?.();
  }, [isYasinReader, onUpdatePrefs, prefs, rawBackAction]);

  // Sync Yasin autoScrollEnabled pref strictly while active in Yasin view
  useEffect(() => {
    if (!isYasinReader || !isActiveTab) {
      setAutoScrollPlaying(false);
      setAutoScrollTouchPaused(false);
      if (isYasinReader && prefs.autoScrollEnabled) {
        onUpdatePrefs({ ...prefs, autoScrollEnabled: false });
      }
      return;
    }
    setAutoScrollPlaying(Boolean(prefs.autoScrollEnabled));
    setAutoScrollTouchPaused(false);
  }, [isActiveTab, isYasinReader, onUpdatePrefs, prefs]);

  // Immediately stop auto-scroll if browser/app goes to background
  useEffect(() => {
    if (!isYasinReader || typeof document === 'undefined') return;
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        setAutoScrollPlaying(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [isYasinReader]);

  // Ultra-smooth Surah Yasin Auto-Scroll Engine (synchronizes dynamically with playing audio verse & playbackRate when active)
  useEffect(() => {
    if (!isYasinReader || !isActiveTab || !autoScrollPlaying) return;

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

        const activePlayingIdx = playingIdxRef.current;
        const activePlayingItem =
          activePlayingIdx !== null && !isPausedRef.current
            ? itemsRef.current[activePlayingIdx]
            : null;
        const activeCardEl = activePlayingItem
          ? document.getElementById(`reading-item-${activePlayingItem.id}`)
          : null;

        if (activeCardEl) {
          const rect = activeCardEl.getBoundingClientRect();
          const cardTopDoc = window.scrollY + rect.top;
          const progress = Math.max(0, Math.min(1, karaokeProgressRef.current));
          const headerOffset = rect.height > window.innerHeight * 0.55 ? 92 : Math.max(92, Math.round(window.innerHeight * 0.22));
          const travelSpan =
            rect.height > window.innerHeight * 0.55
              ? Math.max(0, rect.height - Math.min(rect.height * 0.42, window.innerHeight * 0.36))
              : Math.max(0, rect.height * 0.18);
          const targetY = Math.max(0, Math.min(maxScrollY, cardTopDoc - headerOffset + travelSpan * progress));
          const followRate = 5.4 * Math.max(0.65, audioRateRef.current);
          const gain = Math.min(1, dt * followRate);
          autoScrollFloatYRef.current += (targetY - autoScrollFloatYRef.current) * gain;
          autoScrollProgrammaticUntilRef.current = performance.now() + 80;
          window.scrollTo({ top: autoScrollFloatYRef.current, behavior: 'auto' });
          rafId = requestAnimationFrame(step);
          return;
        }

        const pxPerSec = 38 * yasinScrollSpeed;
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
  }, [autoScrollPlaying, autoScrollTouchPaused, isActiveTab, isYasinReader, yasinScrollSpeed]);

  const activeBlobUrlRef = useRef<string | null>(null);

  const revokeActiveBlobUrl = useCallback(() => {
    if (activeBlobUrlRef.current) {
      try {
        URL.revokeObjectURL(activeBlobUrlRef.current);
      } catch {
        // Ignore blob revocation error
      }
      activeBlobUrlRef.current = null;
    }
  }, []);

  const clearPlaybackTimers = useCallback(() => {
    if (speechTickerRef.current !== null) {
      cancelAnimationFrame(speechTickerRef.current);
      speechTickerRef.current = null;
    }
    if (timerIntervalRef.current !== null) {
      cancelAnimationFrame(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(() => {
    playbackSessionRef.current += 1;
    clearPlaybackTimers();
    pauseResumeCallbackRef.current = null;
    pauseActionCallbackRef.current = null;
    stopAllAudioPlayback(audioRef.current);
    audioRef.current = null;
    revokeActiveBlobUrl();
    setPlayingIdx(null);
    setIsPaused(false);
    setIsPillExpanded(false);
    setKaraokeProgress(0);
    setAudioElapsedSec(0);
    setAudioDurationSec(0);
    clearGlobalPlayback('reader');
  }, [clearPlaybackTimers, revokeActiveBlobUrl]);

  useKeepScreenOn(prefs.keepScreenOn !== false);

  useEffect(() => {
    if (playingIdx === null || !hasSyncedAudio) return;
    const item = itemsRef.current[playingIdx];
    if (!item) return;
    const shortTitle =
      categoryKey === 'yasin' ? `QS. Yasin · Ayat ${item.sequence}` : `${title} · ${item.title}`;
    updateGlobalPlaybackSnapshot(
      {
        active: true,
        isPlaying: !isPaused,
        isPaused,
        source: 'reader',
        title: shortTitle,
        subtitle: subtitle,
        qariName: activeQari.name,
        progressRatio: karaokeProgress,
        elapsedSec: audioElapsedSec,
        durationSec: audioDurationSec,
        routeTarget: categoryKey,
      },
      {
        onTogglePause: () => {
          if (isPaused) {
            pauseResumeCallbackRef.current?.();
            setIsPaused(false);
          } else {
            pauseActionCallbackRef.current?.();
            setIsPaused(true);
          }
        },
        onStop: () => stopPlayback(),
      }
    );
  }, [activeQari.name, audioDurationSec, audioElapsedSec, categoryKey, hasSyncedAudio, isPaused, karaokeProgress, playingIdx, stopPlayback, subtitle, title]);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [categoryKey, stopPlayback]);

  const scrollVerseIntoView = useCallback(
    (itemId: string, block: ScrollLogicalPosition = 'center') => {
      window.setTimeout(() => {
        const el = document.getElementById(`reading-item-${itemId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block });
        }
      }, 45);
    },
    []
  );

  const startPlaybackAt = useCallback(
    (idx: number, qariOverride?: QariId) => {
      const currentItems = itemsRef.current;
      const target = currentItems[idx];
      if (!target) {
        stopPlayback();
        return;
      }

      const session = playbackSessionRef.current + 1;
      playbackSessionRef.current = session;
      clearPlaybackTimers();
      pauseResumeCallbackRef.current = null;
      pauseActionCallbackRef.current = null;
      stopAllAudioPlayback(audioRef.current);
      audioRef.current = null;

      setPlayingIdx(idx);
      setIsPaused(false);
      setIsPillExpanded(true);
      setKaraokeProgress(0);
      setAudioElapsedSec(0);
      setAudioDurationSec(0);
      setAudioErrorMsg(null);
      onSelectIndexRef.current(idx, target);
      if (autoFollowRef.current && !(isYasinReader && autoScrollPlayingRef.current)) {
        scrollVerseIntoView(target.id, 'center');
      }

      const finishAndAdvance = () => {
        if (playbackSessionRef.current !== session) return;
        clearPlaybackTimers();
        setKaraokeProgress(1);
        const latestItems = itemsRef.current;
        if (idx + 1 < latestItems.length) {
          advanceTimerRef.current = window.setTimeout(() => {
            if (playbackSessionRef.current === session) {
              startPlaybackAt(idx + 1, qariOverride);
            }
          }, 240);
        } else {
          stopPlayback();
        }
      };

      const effectiveQari = qariOverride ?? activeQariIdRef.current;
      const qariDisplayName =
        QARI_OPTIONS.find((q) => q.id === effectiveQari)?.name ?? 'Qari Terpilih';

      const handleAudioUnavailable = () => {
        if (playbackSessionRef.current !== session) return;
        stopPlayback();
        setAudioErrorMsg(
          typeof navigator !== 'undefined' && navigator.onLine === false
            ? `Audio ${qariDisplayName} membutuhkan koneksi internet. Aktifkan internet lalu ketuk Muat Ulang Audio.`
            : `Audio ${qariDisplayName} gagal dimuat saat ini. Periksa jaringan lalu coba lagi.`
        );
      };

      const trackQueue = resolveMurottalTrackQueue(
        categoryKey,
        target.sequence,
        target.id,
        effectiveQari
      );

      const playQueueItem = (qIdx: number, useMirror = false) => {
        if (playbackSessionRef.current !== session) return;
        if (qIdx >= trackQueue.length) {
          finishAndAdvance();
          return;
        }
        const track = trackQueue[qIdx];
        const rawUrl = useMirror ? track.fallbackUrl : track.primaryUrl;

        void resolvePlayableMurottalUrl(rawUrl).then(({ url, isBlob }) => {
          if (playbackSessionRef.current !== session) {
            if (isBlob) {
              try {
                URL.revokeObjectURL(url);
              } catch {
                // Ignore
              }
            }
            return;
          }

          if (!isBlob && typeof navigator !== 'undefined' && navigator.onLine === false) {
            if (!useMirror && track.fallbackUrl && track.fallbackUrl !== track.primaryUrl) {
              playQueueItem(qIdx, true);
              return;
            }
            handleAudioUnavailable();
            return;
          }

          revokeActiveBlobUrl();
          if (isBlob) {
            activeBlobUrlRef.current = url;
          }

          try {
            const audio = new Audio(url);
            audioRef.current = audio;
            applyAudioPlaybackRate(audio, audioRateRef.current);

            const baseProgress = qIdx / trackQueue.length;
            const spanProgress = 1 / trackQueue.length;

            const startProgressMonitor = () => {
              if (timerIntervalRef.current !== null) {
                cancelAnimationFrame(timerIntervalRef.current);
                timerIntervalRef.current = null;
              }
              const tickProgress = () => {
                if (playbackSessionRef.current !== session || audio.paused || audio.ended) {
                  timerIntervalRef.current = null;
                  return;
                }
                if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
                  const segRatio = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
                  setKaraokeProgress(Math.min(1, baseProgress + segRatio * spanProgress));
                  setAudioElapsedSec(Math.max(0, audio.currentTime));
                  setAudioDurationSec(audio.duration);
                }
                timerIntervalRef.current = window.requestAnimationFrame(tickProgress);
              };
              timerIntervalRef.current = window.requestAnimationFrame(tickProgress);
            };

            pauseActionCallbackRef.current = () => {
              try {
                audio.pause();
                if (timerIntervalRef.current !== null) {
                  cancelAnimationFrame(timerIntervalRef.current);
                  timerIntervalRef.current = null;
                }
              } catch {
                // Ignore
              }
            };

            pauseResumeCallbackRef.current = () => {
              try {
                applyAudioPlaybackRate(audio, audioRateRef.current);
                void audio.play();
              } catch {
                // Ignore
              }
            };

            audio.onplay = () => {
              if (playbackSessionRef.current !== session) return;
              setAudioErrorMsg(null);
              applyAudioPlaybackRate(audio, audioRateRef.current);
              startProgressMonitor();
            };
            audio.onended = () => {
              if (playbackSessionRef.current !== session) return;
              clearPlaybackTimers();
              revokeActiveBlobUrl();
              if (qIdx + 1 < trackQueue.length) {
                playQueueItem(qIdx + 1, false);
              } else {
                finishAndAdvance();
              }
            };
            audio.onerror = () => {
              if (playbackSessionRef.current !== session) return;
              clearPlaybackTimers();
              revokeActiveBlobUrl();
              if (!useMirror && track.fallbackUrl && track.fallbackUrl !== track.primaryUrl) {
                playQueueItem(qIdx, true);
                return;
              }
              if (qIdx + 1 < trackQueue.length) {
                playQueueItem(qIdx + 1, false);
                return;
              }
              handleAudioUnavailable();
            };

            const playPromise = audio.play();
            if (playPromise) {
              playPromise.catch(() => {
                if (playbackSessionRef.current !== session) return;
                clearPlaybackTimers();
                revokeActiveBlobUrl();
                if (!useMirror && track.fallbackUrl && track.fallbackUrl !== track.primaryUrl) {
                  playQueueItem(qIdx, true);
                  return;
                }
                handleAudioUnavailable();
              });
            }
          } catch {
            revokeActiveBlobUrl();
            if (!useMirror && track.fallbackUrl && track.fallbackUrl !== track.primaryUrl) {
              playQueueItem(qIdx, true);
              return;
            }
            handleAudioUnavailable();
          }
        });
      };

      if (trackQueue.length > 0 && typeof Audio !== 'undefined') {
        playQueueItem(0, false);
        return;
      }

      handleAudioUnavailable();
    },
    [categoryKey, clearPlaybackTimers, revokeActiveBlobUrl, scrollVerseIntoView, stopPlayback]
  );

  // Trigger auto-start only when Yasin voice playback is supported
  const handledAutoTokenRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!hasSyncedAudio) return;
    if (
      autoStartAudioToken &&
      autoStartAudioToken > 0 &&
      handledAutoTokenRef.current !== autoStartAudioToken
    ) {
      handledAutoTokenRef.current = autoStartAudioToken;
      startPlaybackAt(0);
    }
  }, [autoStartAudioToken, hasSyncedAudio, startPlaybackAt]);

  // Live Qari synchronization: changing global Qira'ah/Qari switches active recitation immediately
  const prevQariIdRef = useRef<QariId>(activeQariId);
  useEffect(() => {
    if (prevQariIdRef.current !== activeQariId) {
      prevQariIdRef.current = activeQariId;
      if (hasSyncedAudio && playingIdx !== null) {
        startPlaybackAt(playingIdx, activeQariId);
      }
    }
  }, [activeQariId, hasSyncedAudio, playingIdx, startPlaybackAt]);

  // Background Scroll-Spy for Daftar Isi highlight
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const catAttr = visible[0].target.getAttribute('data-section-category');
          if (catAttr) {
            setStickyCategory(catAttr);
          }
        }
      },
      {
        rootMargin: '-18% 0px -65% 0px',
        threshold: 0.05,
      }
    );

    const nodes = document.querySelectorAll('[data-section-category]');
    nodes.forEach((n) => observer.observe(n));

    return () => observer.disconnect();
  }, [items]);

  // Build grouped TOC entries
  const tocSections = useMemo(() => {
    const groups: Array<{ categoryLabel: string; entries: Array<{ item: ReadableSectionItem; idx: number }> }> = [];
    items.forEach((item, idx) => {
      const cat = getReadingSectionCategory(categoryKey, item.sequence, item.sectionCategory);
      const last = groups[groups.length - 1];
      if (last && last.categoryLabel === cat) {
        last.entries.push({ item, idx });
      } else {
        groups.push({ categoryLabel: cat, entries: [{ item, idx }] });
      }
    });
    return groups;
  }, [categoryKey, items]);

  const currentBookmarkActive = current
    ? bookmarks.some((b) => b.contentId === current.id)
    : false;

  const isPlaying = playingIdx !== null && !isPaused;
  const pillTargetIdx = playingIdx ?? safeIdx;
  const pillTargetItem = items[pillTargetIdx] ?? current;

  return (
    <div
      className={
        fullscreen
          ? 'max-w-3xl mx-auto w-full px-3 sm:px-4 min-h-screen space-y-3.5 pb-24'
          : 'max-w-3xl mx-auto space-y-4 pb-6'
      }
    >
      {/* Clean Minimalist Safe-Area Sticky Reader Header: Back + Title/Subtitle + Unified Action Pill */}
      <header
        className={`nashira-sticky-bar sticky top-0 z-40 -mx-4 md:-mx-8 px-4 md:px-8 pt-[max(env(safe-area-inset-top),var(--nashira-safe-top,0px))] ${
          fullscreen ? 'pb-1.5' : 'pb-2'
        }`}
      >
        <HeaderScrimLayer />
        <div
          className={`relative z-10 w-full flex items-center justify-between gap-2 ${
            fullscreen ? 'min-h-[48px]' : 'min-h-[58px]'
          }`}
        >
        <div className="flex items-center gap-2 min-w-0">
          {rawBackAction && (
            <button
              type="button"
              onClick={handleBackAction}
              aria-label={t.nav.back}
              className={`nashira-tap -ml-2 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)] ${
                fullscreen ? 'min-h-[38px] min-w-[38px]' : 'min-h-[44px] min-w-[44px]'
              }`}
              style={{ color: 'var(--nashira-text)' }}
            >
              <ArrowLeft className={fullscreen ? 'w-4 h-4' : 'w-5 h-5'} />
            </button>
          )}
          <div className="min-w-0">
            <h1
              className={`font-bold tracking-tight truncate leading-tight ${
                fullscreen ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
              }`}
            >
              {title}
            </h1>
            <p className="text-[11px] sm:text-xs truncate tabular-nums" style={{ color: 'var(--nashira-primary)' }}>
              {subtitle}
            </p>
          </div>
        </div>

        {/* Unified Floating Glass Action Pill */}
        <HeaderActionPill className={fullscreen ? '!h-[38px] !p-0.5 !gap-0' : ''}>
          {current && (
            <button
              type="button"
              onClick={() => onToggleBookmark(current)}
              aria-label={currentBookmarkActive ? 'Hapus markah' : 'Simpan markah'}
              title={currentBookmarkActive ? 'Tersimpan di Markah' : 'Markah bagian aktif'}
              className={`rounded-full flex items-center justify-center cursor-pointer nashira-tap transition-colors duration-150 ${
                fullscreen ? 'w-8 h-8' : 'min-w-[40px] min-h-[40px]'
              } ${
                currentBookmarkActive
                  ? ''
                  : 'hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)]'
              }`}
              style={{
                backgroundColor: currentBookmarkActive
                  ? 'var(--nashira-primary-container)'
                  : 'transparent',
                color: currentBookmarkActive
                  ? 'var(--nashira-on-primary-container)'
                  : 'var(--nashira-text)',
              }}
            >
              <Star className={`${fullscreen ? 'w-3.5 h-3.5' : 'w-4 h-4'} ${currentBookmarkActive ? 'fill-current' : ''}`} />
            </button>
          )}

          <button
            type="button"
            onClick={() => setTocOpen(true)}
            aria-label={t.bacaan.tableOfContents}
            title={t.bacaan.tableOfContents}
            className={`rounded-full flex items-center justify-center cursor-pointer nashira-tap transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)] ${
              fullscreen ? 'w-8 h-8' : 'min-w-[40px] min-h-[40px]'
            }`}
            style={{
              backgroundColor: 'transparent',
              color: 'var(--nashira-text)',
            }}
          >
            <List className={fullscreen ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          </button>

          <button
            type="button"
            onClick={() => onToggleFullscreen(!fullscreen)}
            aria-label={fullscreen ? 'Keluar layar penuh' : 'Mode baca layar penuh'}
            title={fullscreen ? 'Keluar layar penuh' : 'Mode layar penuh'}
            className={`rounded-full flex items-center justify-center cursor-pointer nashira-tap transition-colors duration-150 ${
              fullscreen ? 'w-8 h-8' : 'min-w-[40px] min-h-[40px]'
            } ${
              fullscreen
                ? ''
                : 'hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)]'
            }`}
            style={{
              backgroundColor: fullscreen
                ? 'var(--nashira-primary-container)'
                : 'transparent',
              color: fullscreen
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text)',
            }}
          >
            {fullscreen ? (
              <Minimize2 className={fullscreen ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setQuickPrefsOpen((prev) => !prev)}
            aria-label="Pengaturan huruf & tampilan (Aa)"
            title="Ukuran Huruf & Lapisan (Aa)"
            className={`rounded-full font-extrabold flex items-center justify-center cursor-pointer nashira-tap transition-colors duration-150 ${
              fullscreen ? 'w-8 h-8 text-[11px]' : 'min-w-[40px] min-h-[40px] text-xs'
            } ${
              quickPrefsOpen
                ? ''
                : 'hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)]'
            }`}
            style={{
              backgroundColor: quickPrefsOpen
                ? 'var(--nashira-primary-container)'
                : 'transparent',
              color: quickPrefsOpen
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text)',
            }}
          >
            Aa
          </button>
        </HeaderActionPill>
        </div>
      </header>

      {majelisSession ? (
        <div
          className="rounded-3xl border p-3 sm:p-3.5 space-y-2.5"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-primary)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-primary)' }}>
                Mode Sesi Majelis
              </div>
              <div className="text-xs sm:text-sm font-bold truncate" style={{ color: 'var(--nashira-text)' }}>
                {majelisSession.title}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => toggleQuietMode('2h')}
                aria-pressed={quietMode.enabled}
                title={quietMode.enabled ? `Mode Tenang: ${quietRemainingLabel}` : 'Aktifkan Mode Tenang saat majelis'}
                className="nashira-tap min-h-[34px] px-2.5 py-1 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: quietMode.enabled
                    ? 'var(--nashira-primary-container)'
                    : 'var(--nashira-surface-container)',
                  borderColor: quietMode.enabled ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                  color: quietMode.enabled
                    ? 'var(--nashira-on-primary-container)'
                    : 'var(--nashira-text)',
                }}
              >
                <BellOff className="w-3.5 h-3.5 shrink-0" />
                <span>{quietMode.enabled ? 'Tenang ON' : 'Mode Tenang'}</span>
              </button>

              {onExitMajelisSession && (
                <button
                  type="button"
                  onClick={onExitMajelisSession}
                  className="nashira-tap min-h-[34px] px-3 py-1 rounded-full border text-[11px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                    color: 'var(--nashira-text)',
                  }}
                >
                  Keluar Sesi
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {MAJELIS_STAGES.map((stage) => {
              const currentIdx = MAJELIS_STAGES.findIndex((s) => s.key === majelisSession.currentStage);
              const stageIdx = MAJELIS_STAGES.findIndex((s) => s.key === stage.key);
              const isCurrent = stage.key === majelisSession.currentStage;
              const isPassed = stageIdx < currentIdx;
              return (
                <button
                  key={stage.key}
                  type="button"
                  onClick={() => onChangeMajelisStage?.(stage.key)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="nashira-tap min-h-[34px] px-2 py-1 rounded-xl border text-[11px] font-semibold truncate cursor-pointer text-center transition-colors"
                  style={{
                    backgroundColor: isCurrent
                      ? 'var(--nashira-primary)'
                      : isPassed
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface-container)',
                    borderColor: isCurrent || isPassed ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color: isCurrent
                      ? 'var(--nashira-on-primary)'
                      : isPassed
                        ? 'var(--nashira-on-primary-container)'
                        : 'var(--nashira-text-muted)',
                  }}
                >
                  {stage.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {subHeaderSlot ? <div className="pt-1">{subHeaderSlot}</div> : null}

      {/* Quick Aa Typography, Layers & Qari Popup (auto-closes smoothly on scroll down) */}
      {quickPrefsOpen && (
        <div
          ref={quickPrefsPanelRef}
          onPointerDown={() => {
            quickPrefsPointerDownRef.current = true;
          }}
          onPointerUp={() => {
            quickPrefsPointerDownRef.current = false;
            if (typeof window !== 'undefined') quickPrefsLastScrollYRef.current = window.scrollY;
          }}
          onPointerCancel={() => {
            quickPrefsPointerDownRef.current = false;
          }}
          className="rounded-3xl border p-4 space-y-3.5"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-primary)',
            boxShadow: 'var(--nashira-elevation-2)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold">
              {hasSyncedAudio
                ? 'Pengaturan Cepat Huruf, Lapisan & Qari'
                : 'Pengaturan Cepat Huruf & Lapisan'}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFullscreen(!fullscreen)}
                className="text-xs font-semibold hover:underline cursor-pointer flex items-center gap-1"
                style={{ color: 'var(--nashira-primary)' }}
              >
                {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{fullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickPrefsOpen(false);
                  onOpenPreferences();
                }}
                className="text-xs font-semibold hover:underline cursor-pointer flex items-center gap-1"
                style={{ color: 'var(--nashira-primary)' }}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Pengaturan Lengkap</span>
              </button>
              <button
                type="button"
                onClick={() => setQuickPrefsOpen(false)}
                aria-label="Tutup"
                className="w-8 h-8 flex items-center justify-center rounded-full cursor-pointer nashira-tap"
                style={{ backgroundColor: 'var(--nashira-surface-container)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { key: 'showArabic' as const, label: 'Arab' },
              { key: 'showLatin' as const, label: 'Latin' },
              { key: 'showTranslation' as const, label: 'Terjemah' },
            ].map((l) => {
              const on = prefs[l.key];
              return (
                <button
                  key={l.key}
                  type="button"
                  onClick={() => onUpdatePrefs({ ...prefs, [l.key]: !on })}
                  className="min-h-[42px] rounded-full border text-xs font-semibold cursor-pointer nashira-tap"
                  style={{
                    backgroundColor: on
                      ? 'var(--nashira-primary-container)'
                      : 'var(--nashira-surface-container)',
                    borderColor: on ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color: on ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                  }}
                >
                  {l.label}: {on ? 'ON' : 'OFF'}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onUpdatePrefs({ ...prefs, elderMode: !elderMode })}
              aria-pressed={elderMode}
              className="min-h-[42px] rounded-full border text-xs font-semibold cursor-pointer nashira-tap"
              style={{
                backgroundColor: elderMode
                  ? 'var(--nashira-primary)'
                  : 'var(--nashira-surface-container)',
                borderColor: elderMode ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: elderMode ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
              }}
            >
              Mode Lansia: {elderMode ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between font-medium">
                <span>Arab</span>
                <span className="tabular-nums font-bold" style={{ color: 'var(--nashira-primary)' }}>
                  {arabicPx}px
                </span>
              </div>
              <Android17Slider
                min={22}
                max={44}
                value={arabicPx}
                ariaLabel="Ukuran huruf Arab"
                onChange={(val) =>
                  onUpdatePrefs({ ...prefs, arabicScale: val / 28 })
                }
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between font-medium">
                <span>Latin</span>
                <span className="tabular-nums font-bold" style={{ color: 'var(--nashira-primary)' }}>
                  {latinPx}px
                </span>
              </div>
              <Android17Slider
                min={14}
                max={28}
                value={latinPx}
                ariaLabel="Ukuran huruf Latin"
                onChange={(val) =>
                  onUpdatePrefs({ ...prefs, latinScale: val / 18 })
                }
              />
            </div>
          </div>

          {hasSyncedAudio && (
            <>
              {/* Quick Audio Playback Speed Slider (consistent Android17Slider style) */}
              <div className="pt-2 border-t space-y-1.5 text-xs" style={{ borderColor: 'var(--nashira-outline)' }}>
                <div className="flex items-center justify-between font-medium">
                  <span>{t.bacaan.prefsAudioSpeed}</span>
                  <span className="tabular-nums font-bold" style={{ color: 'var(--nashira-primary)' }}>
                    {audioRate}x
                  </span>
                </div>
                <Android17Slider
                  min={0.5}
                  max={1.5}
                  step={0.25}
                  value={audioRate}
                  ariaLabel={t.bacaan.prefsAudioSpeed}
                  onChange={(val) =>
                    handleChangeAudioRate(Number(val.toFixed(2)) as AudioRate)
                  }
                />
              </div>

              {/* Surah Yasin Auto-Scroll Quick Control */}
              <div className="pt-2 border-t flex items-center justify-between gap-2 text-xs" style={{ borderColor: 'var(--nashira-outline)' }}>
                <div>
                  <div className="font-semibold">Auto-Scroll Surat Yasin</div>
                  <div className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                    Gulir otomatis halus {yasinScrollSpeed}x saat membaca Yasin
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !autoScrollPlaying;
                    setAutoScrollTouchPaused(false);
                    setAutoScrollPlaying(next);
                    onUpdatePrefs({ ...prefs, autoScrollEnabled: next });
                  }}
                  aria-pressed={autoScrollPlaying}
                  className="min-h-[34px] px-3.5 rounded-full border text-[11px] font-bold cursor-pointer nashira-tap shrink-0"
                  style={{
                    backgroundColor: autoScrollPlaying
                      ? 'var(--nashira-primary)'
                      : 'var(--nashira-surface-container)',
                    borderColor: autoScrollPlaying ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color: autoScrollPlaying ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                  }}
                >
                  {autoScrollPlaying ? 'Aktif (Jeda)' : 'Mulai'}
                </button>
              </div>

              {/* Quick Qira'ah / Qari Selector */}
              <div className="pt-2 border-t space-y-2 text-xs" style={{ borderColor: 'var(--nashira-outline)' }}>
                <div className="font-semibold flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
                  <span>Qira’ah / Qari Audio Bacaan</span>
                </div>
                <HorizontalScrollMenu ariaLabel="Pilih Qari audio bacaan" scrollStepPx={220}>
                  {QARI_OPTIONS.map((qari) => {
                    const selected = activeQariId === qari.id;
                    return (
                      <button
                        key={qari.id}
                        type="button"
                        onClick={() => {
                          onUpdatePrefs({ ...prefs, qariId: qari.id });
                          if (playingIdx !== null) {
                            startPlaybackAt(playingIdx, qari.id);
                          }
                        }}
                        className="px-3 py-1.5 rounded-full border text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer nashira-tap"
                        style={{
                          backgroundColor: selected
                            ? 'var(--nashira-primary)'
                            : 'var(--nashira-surface-container)',
                          borderColor: selected ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                          color: selected ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                        }}
                      >
                        {qari.name.replace('Syekh ', '')}
                      </button>
                    );
                  })}
                </HorizontalScrollMenu>
              </div>
            </>
          )}
        </div>
      )}

      {/* Clean Alternating Android 17 Rounded Verse Cards (Crisp Text, Synchronized Active Card Highlight) */}
      <div className="space-y-3 pt-1">
        {items.map((item, idx) => {
          const isPlayingThis = playingIdx === idx && !isPaused;
          const isPausedThis = playingIdx === idx && isPaused;
          const isSelected = safeIdx === idx;
          const itemTaps = tapCounts[item.id] ?? 0;
          const secCategory = getReadingSectionCategory(
            categoryKey,
            item.sequence,
            item.sectionCategory
          );

          const cardBg = isPlayingThis || isPausedThis
            ? 'color-mix(in srgb, var(--nashira-primary-container) 48%, var(--nashira-surface))'
            : idx % 2 === 0
              ? 'var(--nashira-surface-container-low)'
              : 'var(--nashira-surface-container)';

          const effectiveAlmarhumLine =
            majelisSession?.ahliKuburLine?.trim() || khususonData?.namesLine || null;

          const showKhususonHere =
            Boolean(khususonData || majelisSession?.ahliKuburLine) &&
            ((categoryKey === 'mc' && (item.id === 'mc_003' || idx === 2)) ||
              (categoryKey === 'tahlil' && idx === 0));

          const displayLatin = applyMajelisTextReplacements(
            item.latin,
            majelisSession,
            effectiveAlmarhumLine
          );

          const displayTrans = applyMajelisTextReplacements(
            item.translation,
            majelisSession,
            effectiveAlmarhumLine
          );

          const displayNotes = applyMajelisTextReplacements(
            item.notes,
            majelisSession,
            effectiveAlmarhumLine
          );

          return (
            <article
              key={item.id}
              id={`reading-item-${item.id}`}
              data-section-category={secCategory}
              data-item-idx={idx}
              onClick={() => onSelectIndex(idx, item)}
              className="nashira-scroll-card rounded-3xl border p-5 sm:p-6 space-y-4 scroll-mt-20 transition-colors duration-150 cursor-pointer"
              style={{
                backgroundColor: cardBg,
                borderColor: isPlayingThis || isPausedThis || elderMode
                  ? 'var(--nashira-primary)'
                  : isSelected
                    ? 'color-mix(in srgb, var(--nashira-primary) 45%, var(--nashira-outline))'
                    : 'var(--nashira-outline)',
                boxShadow: isPlayingThis ? 'var(--nashira-elevation-2)' : 'none',
              }}
            >
              {/* Clean Card Top Row: Section Title + Active Reading Indicator + Verse Badge */}
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="text-xs font-semibold truncate" style={{ color: 'var(--nashira-primary)' }}>
                    {categoryKey === 'yasin' ? secCategory : item.title}
                  </div>
                  {(isPlayingThis || isPausedThis) && (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      <Volume2 className="w-2.5 h-2.5" />
                      <span>{isPlayingThis ? 'Dibaca' : 'Dijeda'}</span>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onEditItem && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditItem(idx, item);
                      }}
                      aria-label={`Ubah bacaan ${item.title}`}
                      title="Ubah bacaan menjadi Tahlil Kustom"
                      className="nashira-tap w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--nashira-primary-container)]"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'var(--nashira-outline)',
                        color: 'var(--nashira-text-muted)',
                      }}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {onDeleteItem && items.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteItem(idx, item);
                      }}
                      aria-label={`Hapus bacaan ${item.title}`}
                      title="Hapus bagian ini"
                      className="nashira-tap w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer transition-colors hover:bg-[color-mix(in_srgb,var(--nashira-error,#ef4444)_15%,transparent)]"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'var(--nashira-outline)',
                        color: 'var(--nashira-text-muted)',
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <span
                    className="w-7 h-7 rounded-full border text-[11px] font-bold tabular-nums flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor:
                        isPlayingThis || isPausedThis || isSelected
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-surface)',
                      borderColor:
                        isPlayingThis || isPausedThis || isSelected
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-outline)',
                      color:
                        isPlayingThis || isPausedThis || isSelected
                          ? 'var(--nashira-on-primary)'
                          : 'var(--nashira-text-muted)',
                    }}
                  >
                    {item.sequence}
                  </span>
                </div>
              </div>

              {/* Integrated Ahli Kubur Tawassul (Tahlil & MC only — inline flow or embedded card) */}
              {showKhususonHere && khususonData && (
                tawassulMode === 'inline' && categoryKey === 'tahlil' ? (
                  <div
                    data-tahlil-tawassul="inline"
                    onClick={(e) => e.stopPropagation()}
                    className="border-l-2 pl-3.5 py-1 space-y-1.5"
                    style={{ borderColor: 'var(--nashira-primary)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[11px] font-bold tracking-wide"
                        style={{ color: 'var(--nashira-primary)' }}
                      >
                        Tawassul Ahli Kubur (Disisipkan)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard
                            ?.writeText(`${khususonData.arabicHeader}\n${khususonData.latinText}`)
                            .then(() => {
                              setTawassulCopied(true);
                              window.setTimeout(() => setTawassulCopied(false), 1600);
                            })
                            .catch(() => {});
                        }}
                        className="nashira-tap h-6 px-2.5 rounded-full text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--nashira-primary-container)',
                          color: 'var(--nashira-on-primary-container)',
                        }}
                      >
                        {tawassulCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{tawassulCopied ? 'Tersalin' : 'Salin'}</span>
                      </button>
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic leading-loose"
                      style={{ fontSize: `${Math.max(18, arabicPx - 4)}px`, color: 'var(--nashira-text)' }}
                    >
                      {khususonData.arabicHeader}
                    </p>
                    <p
                      className="italic font-medium leading-relaxed"
                      style={{ fontSize: `${Math.max(13, latinPx - 1)}px`, color: 'var(--nashira-primary)' }}
                    >
                      {khususonData.latinText}
                    </p>
                  </div>
                ) : (
                  <div
                    data-tahlil-tawassul="embedded-card"
                    onClick={(e) => e.stopPropagation()}
                    className="rounded-2xl border p-3.5 space-y-2"
                    style={{
                      backgroundColor: 'var(--nashira-primary-container)',
                      borderColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary-container)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">
                        Tawassul Ahli Kubur Tersemat
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard
                            ?.writeText(`${khususonData.arabicHeader}\n${khususonData.latinText}`)
                            .then(() => {
                              setTawassulCopied(true);
                              window.setTimeout(() => setTawassulCopied(false), 1600);
                            })
                            .catch(() => {});
                        }}
                        className="min-h-[34px] px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--nashira-primary)',
                          color: 'var(--nashira-on-primary)',
                        }}
                      >
                        {tawassulCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{tawassulCopied ? 'Tersalin' : 'Salin Tawassul'}</span>
                      </button>
                    </div>
                    <p dir="rtl" lang="ar" className="font-arabic text-base sm:text-lg leading-loose">
                      {khususonData.arabicHeader}
                    </p>
                    <p className="text-xs sm:text-sm font-medium leading-relaxed">
                      {khususonData.latinText}
                    </p>
                  </div>
                )
              )}

              {/* Layer 1: Crisp Uthmani Arabic Script with Live Word Highlight */}
              {prefs.showArabic && item.arabic && (
                <CrispReadingLine
                  text={item.arabic}
                  isArabic
                  fontSizePx={arabicPx}
                  baseColor="var(--nashira-text)"
                  highlightRatio={isPlayingThis || isPausedThis ? karaokeProgress : null}
                  elderMode={elderMode}
                />
              )}

              {/* Layer 2: Italic Latin Transliteration with Live Subtitle Word Highlight */}
              {(prefs.showLatin || categoryKey === 'mc') && displayLatin && (
                <div
                  className="border-l-2 pl-3.5 py-0.5"
                  style={{
                    borderColor: isPlayingThis
                      ? 'var(--nashira-primary)'
                      : 'color-mix(in srgb, var(--nashira-primary) 55%, transparent)',
                  }}
                >
                  <CrispReadingLine
                    text={displayLatin}
                    isItalic={categoryKey !== 'mc'}
                    fontSizePx={
                      categoryKey === 'mc'
                        ? Math.max(elderMode ? 19 : 15, Math.round((elderMode ? 19 : 16) * prefs.latinScale))
                        : latinPx
                    }
                    baseColor={
                      categoryKey === 'mc' ? 'var(--nashira-text)' : 'var(--nashira-primary)'
                    }
                    highlightRatio={isPlayingThis || isPausedThis ? karaokeProgress : null}
                    elderMode={elderMode}
                  />
                </div>
              )}

              {/* Layer 3: Soft Readable Translation (highlights words gently while playing) */}
              {prefs.showTranslation && displayTrans && (
                <CrispReadingLine
                  text={categoryKey === 'mc' ? `Arti lafaz: ${displayTrans}` : displayTrans}
                  fontSizePx={transPx}
                  baseColor="var(--nashira-text-muted)"
                  highlightRatio={isPlayingThis || isPausedThis ? karaokeProgress : null}
                  elderMode={elderMode}
                />
              )}

              {/* Notes if applicable */}
              {displayNotes && (
                <p
                  className="text-xs leading-relaxed pt-2 border-t"
                  style={{
                    borderColor: 'var(--nashira-outline)',
                    color: 'var(--nashira-text-muted)',
                  }}
                >
                  {displayNotes}
                </p>
              )}

              {/* Tahlil Dhikr Tap Counter (Preserved cleanly where repeatCount > 1) */}
              {(item.repeatCount ?? 1) > 1 && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2"
                  style={{
                    backgroundColor: 'var(--nashira-surface)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  <span className="text-xs font-semibold tabular-nums">
                    Ketuk Dzikir: {itemTaps} / {item.repeatCount}×
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTapCounts((p) => ({ ...p, [item.id]: 0 }))}
                      aria-label="Ulangi hitungan"
                      className="min-h-[36px] min-w-[36px] rounded-full border flex items-center justify-center cursor-pointer nashira-tap"
                      style={{
                        backgroundColor: 'var(--nashira-surface-container)',
                        borderColor: 'var(--nashira-outline)',
                      }}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setTapCounts((p) => ({
                          ...p,
                          [item.id]: Math.min((p[item.id] ?? 0) + 1, item.repeatCount ?? 33),
                        }))
                      }
                      className="min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer nashira-tap"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      + Hitung
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {majelisSession && (
        <div
          className="rounded-3xl border p-4 flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          {(() => {
            const curStageIdx = MAJELIS_STAGES.findIndex((s) => s.key === majelisSession.currentStage);
            const nextStage =
              curStageIdx >= 0 && curStageIdx + 1 < MAJELIS_STAGES.length
                ? MAJELIS_STAGES[curStageIdx + 1]
                : null;
            return (
              <>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider opacity-85">
                    {nextStage ? 'Tahap Majelis Berikutnya' : 'Akhir Rangkaian Majelis'}
                  </div>
                  <div className="text-sm font-bold truncate">
                    {nextStage ? nextStage.label : 'Tutup & Kembali ke Jadwal'}
                  </div>
                </div>
                {nextStage ? (
                  <button
                    type="button"
                    onClick={() => onChangeMajelisStage?.(nextStage.key)}
                    className="nashira-tap min-h-[42px] px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    <span>Lanjut {nextStage.shortLabel.replace(/^\d+\.\s*/, '')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onExitMajelisSession?.()}
                    className="nashira-tap min-h-[42px] px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    <Check className="w-4 h-4" />
                    <span>Selesai Sesi</span>
                  </button>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* Portaled Floating Audio / Navigation Controls (always viewport-fixed during scroll) */}
      {typeof document !== 'undefined' && hasSyncedAudio && (() => {
        const showExpanded = isPillExpanded || playingIdx !== null;
        const progressPct = Math.max(0, Math.min(100, (karaokeProgress || 0) * 100));
        const formattedSec = `${String(Math.floor(audioElapsedSec)).padStart(2, '0')}s`;
        const bottomClass = fullscreen
          ? 'bottom-[calc(20px+env(safe-area-inset-bottom,0px))]'
          : 'bottom-[calc(74px+env(safe-area-inset-bottom,0px))] md:bottom-6';

        const handleToggleCenterPlay = () => {
          if (playingIdx !== null && !isPaused) {
            setIsPaused(true);
            pauseActionCallbackRef.current?.();
          } else if (playingIdx !== null && isPaused) {
            setIsPaused(false);
            pauseResumeCallbackRef.current?.();
          } else {
            setIsPillExpanded(true);
            startPlaybackAt(pillTargetIdx);
          }
        };

        const handleCollapseAndStop = () => {
          setSpeedMenuOpen(false);
          setIsPillExpanded(false);
          stopPlayback();
        };

        // Fullscreen Reading Mode: use Dynamic Slim Mini Player Capsule (same style as Home)
        if (fullscreen && showExpanded) {
          const shortTitle =
            categoryKey === 'yasin'
              ? `QS. Yasin · Ayat ${pillTargetItem?.sequence ?? 1}`
              : `${title} · ${pillTargetItem?.title ?? ''}`;
          return (
            <>
              {audioErrorMsg &&
                createPortal(
                  <div
                    role="status"
                    className="fixed left-1/2 -translate-x-1/2 z-40 bottom-[calc(78px+env(safe-area-inset-bottom,0px))] flex items-center gap-2 px-3 py-1.5 rounded-2xl border backdrop-blur-xl text-[11px] font-medium max-w-[calc(100vw-32px)] sm:max-w-sm"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--nashira-surface-high) 96%, transparent)',
                      borderColor: 'var(--nashira-primary)',
                      boxShadow: 'var(--nashira-elevation-3)',
                      color: 'var(--nashira-text)',
                    }}
                  >
                    <span className="flex-1 leading-snug">{audioErrorMsg}</span>
                    <button
                      type="button"
                      onClick={() => startPlaybackAt(pillTargetIdx)}
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 cursor-pointer nashira-tap"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      Muat Ulang
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudioErrorMsg(null)}
                      aria-label="Tutup pesan audio"
                      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                      style={{ color: 'var(--nashira-text-muted)' }}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>,
                  document.body
                )}
              <DynamicAudioMiniCapsule
                title={shortTitle}
                qariName={activeQari.name}
                progressRatio={karaokeProgress}
                isPlaying={isPlaying}
                fullscreenOffset
                ariaLabel="Pemutar audio mode layar penuh"
                onJumpToPlayer={() => {
                  if (pillTargetItem) {
                    scrollVerseIntoView(pillTargetItem.id, 'center');
                  }
                }}
                onTogglePlay={handleToggleCenterPlay}
                onClose={handleCollapseAndStop}
              />
            </>
          );
        }

        // Normal Reading Mode (and Collapsed Idle in Fullscreen): Floating Morphing Audio + Subtitle Pill
        const wave5Bars = [
          { height: 11, duration: '0.78s', delay: '0s' },
          { height: 19, duration: '0.62s', delay: '0.12s' },
          { height: 22, duration: '0.86s', delay: '0.24s' },
          { height: 17, duration: '0.68s', delay: '0.08s' },
          { height: 12, duration: '0.82s', delay: '0.18s' },
        ];

        return createPortal(
          <div
            data-floating-audio-pill="true"
            data-audio-pill-state={showExpanded ? 'expanded' : 'collapsed'}
            className={`fixed left-1/2 -translate-x-1/2 z-40 ${bottomClass} flex flex-col items-center gap-2 pointer-events-none`}
          >
            {audioErrorMsg && (
              <div
                role="status"
                className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-2xl border backdrop-blur-xl text-[11px] font-medium max-w-[calc(100vw-32px)] sm:max-w-sm"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--nashira-surface-high) 96%, transparent)',
                  borderColor: 'var(--nashira-primary)',
                  boxShadow: 'var(--nashira-elevation-3)',
                  color: 'var(--nashira-text)',
                }}
              >
                <span className="flex-1 leading-snug">{audioErrorMsg}</span>
                <button
                  type="button"
                  onClick={() => startPlaybackAt(pillTargetIdx)}
                  className="px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 cursor-pointer nashira-tap"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  Muat Ulang
                </button>
                <button
                  type="button"
                  onClick={() => setAudioErrorMsg(null)}
                  aria-label="Tutup pesan audio"
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {!showExpanded ? (
              /* Collapsed (Idle): Single solid accent circle 48×48 px with Play icon */
              <button
                type="button"
                data-audio-pill-trigger="true"
                onClick={() => {
                  setIsPillExpanded(true);
                  startPlaybackAt(pillTargetIdx);
                }}
                aria-label={t.bacaan.playAudio}
                title="Putar audio murottal"
                className="pointer-events-auto nashira-tap nashira-audio-orb-enter w-[48px] h-[48px] rounded-full flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                  boxShadow:
                    '0 6px 20px color-mix(in srgb, var(--nashira-primary) 42%, transparent), var(--nashira-elevation-3)',
                }}
              >
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </button>
            ) : (
              /* Expanded (Active): 3 separated elements + small close × button */
              <div
                role="region"
                aria-label="Kontrol audio dan subtitle"
                className="pointer-events-auto h-[48px] flex items-center gap-2 nashira-audio-pill-expand"
              >
                {/* Left (48×48 px rounded-full): Subtitle Latin toggle */}
                <button
                  type="button"
                  data-yasin-toggle-subtitle="true"
                  aria-pressed={prefs.showLatin}
                  aria-label={prefs.showLatin ? 'Sembunyikan subtitle Latin' : 'Tampilkan subtitle Latin'}
                  title={prefs.showLatin ? 'Subtitle Latin: Aktif' : 'Subtitle Latin: Nonaktif'}
                  onClick={() => onUpdatePrefs({ ...prefs, showLatin: !prefs.showLatin })}
                  className="nashira-tap w-[48px] h-[48px] rounded-full border flex items-center justify-center cursor-pointer backdrop-blur-xl"
                  style={{
                    backgroundColor: prefs.showLatin
                      ? 'var(--nashira-primary)'
                      : 'color-mix(in srgb, var(--nashira-surface-container-high, var(--nashira-surface)) 92%, transparent)',
                    borderColor: prefs.showLatin
                      ? 'var(--nashira-primary)'
                      : 'color-mix(in srgb, var(--nashira-outline) 78%, transparent)',
                    color: prefs.showLatin
                      ? 'var(--nashira-on-primary)'
                      : 'var(--nashira-text-muted)',
                    boxShadow: prefs.showLatin
                      ? '0 4px 16px color-mix(in srgb, var(--nashira-primary) 36%, transparent), var(--nashira-elevation-2)'
                      : 'var(--nashira-elevation-2)',
                    transition:
                      'background-color 220ms ease, border-color 220ms ease, color 220ms ease, box-shadow 220ms ease, transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                  }}
                >
                  <Subtitles className="w-[19px] h-[19px]" />
                </button>

                {/* Center (112×48 px capsule): Outer SVG progress ring + 5-bar waveform / paused Play+timer */}
                <button
                  type="button"
                  data-audio-pill-center="true"
                  onClick={handleToggleCenterPlay}
                  aria-label={isPlaying ? t.bacaan.pauseAudio : t.bacaan.playAudio}
                  className="nashira-tap relative w-[112px] h-[48px] rounded-full flex items-center justify-center cursor-pointer backdrop-blur-xl overflow-hidden"
                  style={{
                    backgroundColor:
                      'color-mix(in srgb, var(--nashira-surface-container-high, var(--nashira-surface)) 95%, transparent)',
                    boxShadow: 'var(--nashira-elevation-3)',
                  }}
                >
                  {/* Exact outer perimeter SVG progress ring */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 112 48"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  >
                    <rect
                      x="1.5"
                      y="1.5"
                      width="109"
                      height="45"
                      rx="22.5"
                      ry="22.5"
                      fill="none"
                      stroke="color-mix(in srgb, var(--nashira-outline) 65%, transparent)"
                      strokeWidth="2.5"
                    />
                    <rect
                      x="1.5"
                      y="1.5"
                      width="109"
                      height="45"
                      rx="22.5"
                      ry="22.5"
                      pathLength="100"
                      fill="none"
                      stroke="var(--nashira-primary)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray="100"
                      strokeDashoffset={100 - progressPct}
                      style={{ transition: 'stroke-dashoffset 140ms linear' }}
                    />
                  </svg>

                  {/* Playing: 5-bar live waveform */}
                  <span
                    aria-hidden={!isPlaying}
                    className={`absolute inset-0 flex items-center justify-center gap-[4px] transition-all duration-200 ${
                      isPlaying ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
                    }`}
                  >
                    {wave5Bars.map((bar, i) => (
                      <span
                        key={i}
                        className="w-[3.5px] rounded-full nashira-wave-bar"
                        style={{
                          height: `${bar.height}px`,
                          backgroundColor: 'var(--nashira-primary)',
                          animationDuration: bar.duration,
                          animationDelay: bar.delay,
                        }}
                      />
                    ))}
                  </span>

                  {/* Paused: smooth morph to Play icon + compact timer (e.g. 04s) */}
                  <span
                    aria-hidden={isPlaying}
                    className={`absolute inset-0 flex items-center justify-center gap-1.5 transition-all duration-200 ${
                      !isPlaying ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
                    }`}
                    style={{ color: 'var(--nashira-primary)' }}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span
                      className="text-[12.5px] font-bold tabular-nums tracking-tight"
                      style={{ color: 'var(--nashira-text)' }}
                    >
                      {formattedSec}
                    </span>
                  </span>
                </button>

                {/* Right (48×48 px rounded-full): Arti / Terjemahan toggle */}
                <button
                  type="button"
                  data-yasin-toggle-translation="true"
                  aria-pressed={prefs.showTranslation}
                  aria-label={prefs.showTranslation ? 'Sembunyikan terjemahan' : 'Tampilkan terjemahan'}
                  title={prefs.showTranslation ? 'Arti / Terjemahan: Aktif' : 'Arti / Terjemahan: Nonaktif'}
                  onClick={() => onUpdatePrefs({ ...prefs, showTranslation: !prefs.showTranslation })}
                  className="nashira-tap w-[48px] h-[48px] rounded-full border flex items-center justify-center cursor-pointer backdrop-blur-xl"
                  style={{
                    backgroundColor: prefs.showTranslation
                      ? 'var(--nashira-primary)'
                      : 'color-mix(in srgb, var(--nashira-surface-container-high, var(--nashira-surface)) 92%, transparent)',
                    borderColor: prefs.showTranslation
                      ? 'var(--nashira-primary)'
                      : 'color-mix(in srgb, var(--nashira-outline) 78%, transparent)',
                    color: prefs.showTranslation
                      ? 'var(--nashira-on-primary)'
                      : 'var(--nashira-text-muted)',
                    boxShadow: prefs.showTranslation
                      ? '0 4px 16px color-mix(in srgb, var(--nashira-primary) 36%, transparent), var(--nashira-elevation-2)'
                      : 'var(--nashira-elevation-2)',
                    transition:
                      'background-color 220ms ease, border-color 220ms ease, color 220ms ease, box-shadow 220ms ease, transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                  }}
                >
                  <Languages className="w-[19px] h-[19px]" />
                </button>

                {/* Far Right (34×34 px rounded-full): Close × to pause & collapse */}
                <button
                  type="button"
                  data-audio-pill-close="true"
                  onClick={handleCollapseAndStop}
                  aria-label="Jeda dan perkecil pemutar audio"
                  title="Tutup pemutar"
                  className="nashira-tap w-[34px] h-[34px] rounded-full border flex items-center justify-center cursor-pointer backdrop-blur-xl"
                  style={{
                    backgroundColor:
                      'color-mix(in srgb, var(--nashira-surface-container-high, var(--nashira-surface)) 92%, transparent)',
                    borderColor: 'color-mix(in srgb, var(--nashira-outline) 78%, transparent)',
                    color: 'var(--nashira-text-muted)',
                    boxShadow: 'var(--nashira-elevation-2)',
                  }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>,
          document.body
        );
      })()}

      {/* Compact Floating Navigation Capsule for non-audio readings (MC, Tahlil, Doa, Shalawat) */}
      {typeof document !== 'undefined' && !hasSyncedAudio &&
        createPortal(
          <div
            className={`${
              fullscreen
                ? 'fixed bottom-[calc(20px+env(safe-area-inset-bottom,0px))]'
                : 'fixed bottom-[calc(74px+env(safe-area-inset-bottom,0px))] md:bottom-6'
            } left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center gap-1 max-w-[92vw]`}
          >
            <div
              className="pointer-events-auto relative overflow-hidden inline-flex items-center gap-0.5 px-1.5 h-[40px] rounded-full border backdrop-blur-xl"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--nashira-surface-high) 94%, transparent)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: 'var(--nashira-elevation-3)',
              }}
            >
              <button
                type="button"
                disabled={pillTargetIdx <= 0}
                onClick={() => {
                  const prevIdx = Math.max(0, pillTargetIdx - 1);
                  const prevItem = items[prevIdx];
                  if (prevItem) {
                    onSelectIndex(prevIdx, prevItem);
                    scrollVerseIntoView(prevItem.id, 'center');
                  }
                }}
                aria-label={t.bacaan.prevPart}
                className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer nashira-tap disabled:opacity-35"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  color: 'var(--nashira-text)',
                }}
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <span
                className="px-2 text-[11px] font-bold tabular-nums whitespace-nowrap"
                title={title}
              >
                {pillTargetItem?.sequence ?? 1}/{items.length}
              </span>

              <button
                type="button"
                disabled={pillTargetIdx >= items.length - 1}
                onClick={() => {
                  const nextIdx = Math.min(items.length - 1, pillTargetIdx + 1);
                  const nextItem = items[nextIdx];
                  if (nextItem) {
                    onSelectIndex(nextIdx, nextItem);
                    scrollVerseIntoView(nextItem.id, 'center');
                  }
                }}
                aria-label={t.bacaan.nextPart}
                className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer nashira-tap disabled:opacity-35"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  color: 'var(--nashira-text)',
                }}
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>,
          document.body
        )}

      {/* Table of Contents (Daftar Isi) Modal */}
      {tocOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.bacaan.tableOfContents}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 backdrop-blur-sm"
          style={{ backgroundColor: 'rgba(0,0,0,0.52)' }}
          onClick={() => setTocOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[82vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] border overflow-hidden"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-3)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-5 py-4 border-b flex items-center justify-between gap-2"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <div>
                <h2 className="font-bold text-base">{t.bacaan.tableOfContents}</h2>
                <p className="text-xs truncate" style={{ color: 'var(--nashira-primary)' }}>
                  Aktif: {stickyCategory}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTocOpen(false)}
                aria-label="Tutup"
                className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer nashira-tap"
                style={{ backgroundColor: 'var(--nashira-surface-container)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 space-y-4">
              {tocSections.map((group) => {
                const isGroupActive = group.categoryLabel === stickyCategory;
                return (
                  <div key={group.categoryLabel} className="space-y-2">
                    <div
                      className="text-xs font-bold px-3 py-1.5 rounded-full inline-block"
                      style={{
                        backgroundColor: isGroupActive
                          ? 'var(--nashira-primary-container)'
                          : 'var(--nashira-surface-container)',
                        color: isGroupActive
                          ? 'var(--nashira-on-primary-container)'
                          : 'var(--nashira-text)',
                      }}
                    >
                      {group.categoryLabel}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {group.entries.map(({ item, idx }) => {
                        const isItemActive = safeIdx === idx;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setTocOpen(false);
                              onSelectIndex(idx, item);
                              scrollVerseIntoView(item.id, 'start');
                            }}
                            className="min-h-[40px] px-3.5 py-1.5 rounded-2xl border text-left text-xs font-medium truncate cursor-pointer tabular-nums nashira-tap"
                            style={{
                              backgroundColor: isItemActive
                                ? 'var(--nashira-primary)'
                                : 'var(--nashira-surface)',
                              borderColor: isItemActive
                                ? 'var(--nashira-primary)'
                                : 'var(--nashira-outline)',
                              color: isItemActive
                                ? 'var(--nashira-on-primary)'
                                : 'var(--nashira-text)',
                            }}
                          >
                            {item.sequence}. {item.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
