import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  List,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import type { BookmarkItem, ReadingPreferences } from '../../shared/domain/models';
import { useAppStrings } from '../data/i18n';
import type { AppLanguageCode } from '../data/languages';
import {
  estimateTrackDurationMs,
  getReadingSectionCategory,
  resolveMurottalAudioUrl,
  selectPreferredVoice,
  splitKaraokeWords,
  stopAllAudioPlayback,
} from '../services/recitationPlayer';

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
}

type ScrollSpeed = 0.5 | 1 | 1.5 | 2;
type AudioRate = 0.75 | 1 | 1.25;

/**
 * Splits text by whitespace tokens so Arabic connected ligatures inside every word
 * remain 100% intact while animating word-by-word karaoke highlighting.
 */
function KaraokeLine({
  text,
  progress,
  isPlayingThis,
  isArabic = false,
  isItalic = false,
  fontSizePx,
  baseColor,
}: {
  text: string;
  progress: number;
  isPlayingThis: boolean;
  isArabic?: boolean;
  isItalic?: boolean;
  fontSizePx: number;
  baseColor: string;
}) {
  const words = useMemo(() => splitKaraokeWords(text), [text]);
  const tokens = useMemo(() => text.split(/(\s+)/), [text]);

  const className = isArabic
    ? 'font-arabic whitespace-pre-line text-right'
    : `font-medium leading-relaxed whitespace-pre-line ${isItalic ? 'italic' : ''}`;

  if (!isPlayingThis || words.length === 0) {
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

  const activeWordFloat = progress * words.length;
  const activeWordIndex = Math.min(words.length - 1, Math.floor(activeWordFloat));
  let wordPointer = -1;

  return (
    <p
      lang={isArabic ? 'ar' : undefined}
      dir={isArabic ? 'rtl' : undefined}
      className={className}
      style={{ fontSize: `${fontSizePx}px` }}
    >
      {tokens.map((tok, i) => {
        if (/^\s+$/.test(tok)) {
          return <span key={i}>{tok}</span>;
        }
        wordPointer += 1;
        const idx = wordPointer;
        const isCurrent = idx === activeWordIndex;
        const isSpoken = idx < activeWordIndex;
        return (
          <span
            key={i}
            className="transition-colors duration-100 rounded px-0.5"
            style={{
              color: isCurrent
                ? 'var(--nashira-primary)'
                : isSpoken
                  ? 'var(--nashira-text)'
                  : baseColor,
              backgroundColor: isCurrent
                ? 'color-mix(in srgb, var(--nashira-primary-container) 78%, transparent)'
                : 'transparent',
              opacity: !isSpoken && !isCurrent ? 0.68 : 1,
            }}
          >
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
  language,
  autoStartAudioToken,
  onBack,
  onBackFromShalawat,
}: ContinuousReaderProps) {
  const t = useAppStrings(language);
  const [tapCounts, setTapCounts] = useState<Record<string, number>>({});
  const [tocOpen, setTocOpen] = useState(false);
  const [quickPrefsOpen, setQuickPrefsOpen] = useState(false);

  // Scroll-Spy category tracking for Daftar Isi highlight
  const [stickyCategory, setStickyCategory] = useState<string>(() =>
    getReadingSectionCategory(categoryKey, items[0]?.sequence ?? 1, items[0]?.sectionCategory)
  );

  // Auto-Scroll controlled from Settings (prefs.autoScrollEnabled & prefs.scrollSpeed)
  const [autoScrollRunning, setAutoScrollRunning] = useState<boolean>(
    Boolean(prefs.autoScrollEnabled)
  );
  const scrollSpeed = (prefs.scrollSpeed as ScrollSpeed | undefined) ?? 1;

  useEffect(() => {
    setAutoScrollRunning(Boolean(prefs.autoScrollEnabled));
  }, [prefs.autoScrollEnabled]);

  // Live Recitation Audio + Karaoke state
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [karaokeProgress, setKaraokeProgress] = useState(0);
  const audioRate = (prefs.audioSpeed as AudioRate | undefined) ?? 1;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechTickerRef = useRef<number | null>(null);
  const playbackSessionRef = useRef(0);
  const autoFollowEnabled = prefs.autoFollow !== false;

  const safeIdx = Math.min(Math.max(activeIndex, 0), Math.max(0, items.length - 1));
  const current = items[safeIdx];

  const latinPx = Math.round(18 * prefs.latinScale);
  const arabicPx = Math.round(28 * prefs.arabicScale);
  const transPx = Math.round(14.5 * prefs.translationScale);

  const handleBackAction = onBackFromShalawat ?? onBack;

  const stopPlayback = useCallback(() => {
    playbackSessionRef.current += 1;
    if (speechTickerRef.current !== null) {
      cancelAnimationFrame(speechTickerRef.current);
      speechTickerRef.current = null;
    }
    stopAllAudioPlayback(audioRef.current);
    setPlayingIdx(null);
    setIsPaused(false);
    setKaraokeProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [categoryKey, items, stopPlayback]);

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
    (idx: number) => {
      const target = items[idx];
      if (!target) {
        stopPlayback();
        return;
      }

      const session = playbackSessionRef.current + 1;
      playbackSessionRef.current = session;
      if (speechTickerRef.current !== null) {
        cancelAnimationFrame(speechTickerRef.current);
        speechTickerRef.current = null;
      }
      stopAllAudioPlayback(audioRef.current);
      playbackSessionRef.current = session;

      setPlayingIdx(idx);
      setIsPaused(false);
      setKaraokeProgress(0);
      onSelectIndex(idx, target);
      if (autoFollowEnabled) {
        scrollVerseIntoView(target.id, 'center');
      }

      const finishAndAdvance = () => {
        if (playbackSessionRef.current !== session) return;
        setKaraokeProgress(1);
        if (idx + 1 < items.length) {
          window.setTimeout(() => {
            if (playbackSessionRef.current === session) {
              startPlaybackAt(idx + 1);
            }
          }, 300);
        } else {
          stopPlayback();
        }
      };

      const startSpeechWithTimerFallback = () => {
        if (playbackSessionRef.current !== session) return;
        const textToSpeak =
          categoryKey === 'mc'
            ? target.latin || target.translation || target.title
            : target.arabic || target.latin || target.title;
        const lang: 'ar' | 'id' = categoryKey === 'mc' ? 'id' : 'ar';
        const estimatedMs = estimateTrackDurationMs(
          {
            id: target.id,
            sequence: target.sequence,
            title: target.title,
            arabic: target.arabic,
            latin: target.latin,
            lang: lang === 'ar' ? 'ar-SA' : 'id-ID',
          },
          audioRate
        );

        let speechDone = false;
        const startedAt = performance.now();

        const tickTimer = (now: number) => {
          if (playbackSessionRef.current !== session || speechDone) return;
          const elapsed = now - startedAt;
          const ratio = Math.min(0.98, elapsed / estimatedMs);
          setKaraokeProgress((prev) => Math.max(prev, ratio));
          if (elapsed >= estimatedMs) {
            speechDone = true;
            finishAndAdvance();
            return;
          }
          speechTickerRef.current = requestAnimationFrame(tickTimer);
        };
        speechTickerRef.current = requestAnimationFrame(tickTimer);

        if (typeof window !== 'undefined' && 'speechSynthesis' in window && textToSpeak) {
          try {
            const utter = new SpeechSynthesisUtterance(textToSpeak);
            utter.lang = lang === 'ar' ? 'ar-SA' : 'id-ID';
            utter.rate = audioRate;
            const voice = selectPreferredVoice(lang);
            if (voice) utter.voice = voice;

            utter.onboundary = (ev) => {
              if (playbackSessionRef.current !== session) return;
              if (typeof ev.charIndex === 'number' && textToSpeak.length > 0) {
                const charRatio = Math.min(0.98, ev.charIndex / textToSpeak.length);
                setKaraokeProgress(charRatio);
              }
            };
            utter.onend = () => {
              if (playbackSessionRef.current !== session || speechDone) return;
              speechDone = true;
              if (speechTickerRef.current !== null) {
                cancelAnimationFrame(speechTickerRef.current);
              }
              finishAndAdvance();
            };
            utter.onerror = () => {
              // Keep smooth timer fallback active
            };
            window.speechSynthesis.speak(utter);
          } catch {
            // Keep smooth timer fallback active
          }
        }
      };

      const murottalUrl =
        typeof navigator !== 'undefined' && navigator.onLine === false
          ? null
          : resolveMurottalAudioUrl(categoryKey, target.sequence, target.id);

      if (murottalUrl && typeof Audio !== 'undefined') {
        try {
          const audio = new Audio(murottalUrl);
          audioRef.current = audio;
          audio.playbackRate = audioRate;

          const syncAudioFrame = () => {
            if (playbackSessionRef.current !== session || audio.paused) return;
            if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
              setKaraokeProgress(Math.min(1, audio.currentTime / audio.duration));
            }
            speechTickerRef.current = requestAnimationFrame(syncAudioFrame);
          };

          audio.onplay = () => {
            if (playbackSessionRef.current !== session) return;
            speechTickerRef.current = requestAnimationFrame(syncAudioFrame);
          };
          audio.onended = () => {
            if (playbackSessionRef.current !== session) return;
            if (speechTickerRef.current !== null) cancelAnimationFrame(speechTickerRef.current);
            finishAndAdvance();
          };
          audio.onerror = () => {
            if (playbackSessionRef.current !== session) return;
            if (speechTickerRef.current !== null) cancelAnimationFrame(speechTickerRef.current);
            startSpeechWithTimerFallback();
          };

          const playPromise = audio.play();
          if (playPromise) {
            playPromise.catch(() => {
              if (playbackSessionRef.current === session) {
                startSpeechWithTimerFallback();
              }
            });
          }
          return;
        } catch {
          startSpeechWithTimerFallback();
          return;
        }
      }

      startSpeechWithTimerFallback();
    },
    [
      audioRate,
      autoFollowEnabled,
      categoryKey,
      items,
      onSelectIndex,
      scrollVerseIntoView,
      stopPlayback,
    ]
  );

  // Trigger auto-start if opened via "Putar Audio" button on Shalawat list
  const handledAutoTokenRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (
      autoStartAudioToken &&
      autoStartAudioToken > 0 &&
      handledAutoTokenRef.current !== autoStartAudioToken
    ) {
      handledAutoTokenRef.current = autoStartAudioToken;
      startPlaybackAt(0);
    }
  }, [autoStartAudioToken, startPlaybackAt]);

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

  // Smooth Auto-Scroll Loop when enabled in Settings + Smart Touch Pause
  useEffect(() => {
    if (!autoScrollRunning) return;

    let rafId = 0;
    let lastTs = performance.now();
    const pxPerSec = 32 * scrollSpeed;

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      window.scrollBy({ top: pxPerSec * dt, behavior: 'auto' });

      const reachedBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (reachedBottom) {
        setAutoScrollRunning(false);
        return;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    const pauseOnUserTouch = () => {
      setAutoScrollRunning(false);
    };

    window.addEventListener('touchstart', pauseOnUserTouch, { passive: true });
    window.addEventListener('wheel', pauseOnUserTouch, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('touchstart', pauseOnUserTouch);
      window.removeEventListener('wheel', pauseOnUserTouch);
    };
  }, [autoScrollRunning, scrollSpeed]);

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
  const pillLabel =
    categoryKey === 'yasin'
      ? `${t.beranda.ayahLabel} ${pillTargetItem?.sequence ?? 1}`
      : categoryKey === 'mc'
        ? `${t.beranda.stageLabel} ${pillTargetItem?.sequence ?? 1}`
        : `${t.beranda.partLabel} ${pillTargetItem?.sequence ?? 1}`;

  return (
    <div
      className={
        fullscreen
          ? 'max-w-3xl mx-auto w-full px-4 min-h-screen space-y-4 pb-40'
          : 'max-w-3xl mx-auto space-y-4 pb-36'
      }
    >
      {/* Clean Minimalist Sticky Reader Header: Back + Title/Subtitle + 3 Icons (Markah, Daftar Isi, Aa) */}
      <header
        className="sticky top-0 z-20 -mx-4 md:-mx-8 px-4 md:px-8 h-14 border-b flex items-center justify-between gap-2.5 backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--nashira-surface) 93%, transparent)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {handleBackAction && (
            <button
              type="button"
              onClick={handleBackAction}
              aria-label={t.nav.back}
              className="w-10 h-10 -ml-1.5 rounded-full flex items-center justify-center cursor-pointer nashira-tap shrink-0"
              style={{ color: 'var(--nashira-text)' }}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold tracking-tight truncate leading-tight">
              {title}
            </h1>
            <p className="text-[11px] sm:text-xs truncate tabular-nums" style={{ color: 'var(--nashira-primary)' }}>
              {subtitle}
            </p>
          </div>
        </div>

        {/* Strictly 3 Clean Header Icon Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          {current && (
            <button
              type="button"
              onClick={() => onToggleBookmark(current)}
              aria-label={currentBookmarkActive ? 'Hapus markah' : 'Simpan markah'}
              title={currentBookmarkActive ? 'Tersimpan di Markah' : 'Markah bagian aktif'}
              className="w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer nashira-tap"
              style={{
                backgroundColor: currentBookmarkActive
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface-container)',
                borderColor: currentBookmarkActive ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: currentBookmarkActive
                  ? 'var(--nashira-on-primary-container)'
                  : 'var(--nashira-text)',
              }}
            >
              <Star className={`w-4 h-4 ${currentBookmarkActive ? 'fill-current' : ''}`} />
            </button>
          )}

          <button
            type="button"
            onClick={() => setTocOpen(true)}
            aria-label={t.bacaan.tableOfContents}
            title={t.bacaan.tableOfContents}
            className="w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer nashira-tap"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <List className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setQuickPrefsOpen((prev) => !prev)}
            aria-label="Pengaturan huruf & tampilan (Aa)"
            title="Ukuran Huruf & Lapisan (Aa)"
            className="w-10 h-10 rounded-full border text-xs font-extrabold flex items-center justify-center cursor-pointer nashira-tap"
            style={{
              backgroundColor: quickPrefsOpen
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface-container)',
              borderColor: quickPrefsOpen ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              color: quickPrefsOpen
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text)',
            }}
          >
            Aa
          </button>
        </div>
      </header>

      {/* Quick Aa Typography & Layers Popup */}
      {quickPrefsOpen && (
        <div
          className="rounded-3xl border p-4 space-y-3.5"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-primary)',
            boxShadow: 'var(--nashira-elevation-2)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold">Pengaturan Cepat Huruf &amp; Lapisan</div>
            <div className="flex items-center gap-2">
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

          <div className="grid grid-cols-3 gap-2">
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
                  className="min-h-[38px] rounded-full border text-xs font-semibold cursor-pointer nashira-tap"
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="flex items-center gap-3">
              <span className="w-16 shrink-0 tabular-nums">Arab ({arabicPx}px)</span>
              <input
                type="range"
                min={22}
                max={44}
                value={arabicPx}
                onChange={(e) =>
                  onUpdatePrefs({ ...prefs, arabicScale: Number(e.target.value) / 28 })
                }
                className="flex-1 accent-[var(--nashira-primary)]"
              />
            </label>
            <label className="flex items-center gap-3">
              <span className="w-16 shrink-0 tabular-nums">Latin ({latinPx}px)</span>
              <input
                type="range"
                min={14}
                max={28}
                value={latinPx}
                onChange={(e) =>
                  onUpdatePrefs({ ...prefs, latinScale: Number(e.target.value) / 18 })
                }
                className="flex-1 accent-[var(--nashira-primary)]"
              />
            </label>
          </div>
        </div>
      )}

      {/* Clean Alternating Android 17 Rounded Verse Cards */}
      <div className="space-y-3 pt-1">
        {items.map((item, idx) => {
          const isPlayingThis = playingIdx === idx && !isPaused;
          const isSelected = safeIdx === idx;
          const itemTaps = tapCounts[item.id] ?? 0;
          const secCategory = getReadingSectionCategory(
            categoryKey,
            item.sequence,
            item.sectionCategory
          );

          const cardBg = isPlayingThis
            ? 'color-mix(in srgb, var(--nashira-primary-container) 56%, var(--nashira-surface))'
            : idx % 2 === 0
              ? 'var(--nashira-surface-container-low)'
              : 'var(--nashira-surface-container)';

          return (
            <article
              key={item.id}
              id={`reading-item-${item.id}`}
              data-section-category={secCategory}
              data-item-idx={idx}
              onClick={() => onSelectIndex(idx, item)}
              className="rounded-3xl border p-5 sm:p-6 space-y-4 scroll-mt-20 transition-all duration-200 cursor-pointer"
              style={{
                backgroundColor: cardBg,
                borderColor: isPlayingThis
                  ? 'var(--nashira-primary)'
                  : isSelected
                    ? 'color-mix(in srgb, var(--nashira-primary) 45%, var(--nashira-outline))'
                    : 'var(--nashira-outline)',
                boxShadow: isPlayingThis ? 'var(--nashira-elevation-2)' : 'none',
              }}
            >
              {/* Clean Card Top Row: Optional Title (MC/Tahlil/Doa) + Small Circular Verse Number Badge Top-Right */}
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs font-semibold truncate" style={{ color: 'var(--nashira-primary)' }}>
                  {categoryKey === 'yasin' ? secCategory : item.title}
                </div>
                <span
                  className="w-7 h-7 rounded-full border text-[11px] font-bold tabular-nums flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor:
                      isPlayingThis || isSelected
                        ? 'var(--nashira-primary)'
                        : 'var(--nashira-surface)',
                    borderColor:
                      isPlayingThis || isSelected
                        ? 'var(--nashira-primary)'
                        : 'var(--nashira-outline)',
                    color:
                      isPlayingThis || isSelected
                        ? 'var(--nashira-on-primary)'
                        : 'var(--nashira-text-muted)',
                  }}
                >
                  {item.sequence}
                </span>
              </div>

              {/* Layer 1: Clear Uthmani Arabic Script */}
              {prefs.showArabic && item.arabic && (
                <KaraokeLine
                  text={item.arabic}
                  progress={isPlayingThis ? karaokeProgress : 0}
                  isPlayingThis={isPlayingThis}
                  isArabic
                  fontSizePx={arabicPx}
                  baseColor="var(--nashira-text)"
                />
              )}

              {/* Layer 2: Italic Latin Transliteration with Thin Left Vertical Accent Line */}
              {(prefs.showLatin || categoryKey === 'mc') && item.latin && (
                <div
                  className="border-l-2 pl-3.5 py-0.5"
                  style={{
                    borderColor: isPlayingThis
                      ? 'var(--nashira-primary)'
                      : 'color-mix(in srgb, var(--nashira-primary) 55%, transparent)',
                  }}
                >
                  <KaraokeLine
                    text={item.latin}
                    progress={isPlayingThis ? karaokeProgress : 0}
                    isPlayingThis={isPlayingThis}
                    isItalic={categoryKey !== 'mc'}
                    fontSizePx={
                      categoryKey === 'mc'
                        ? Math.max(15, Math.round(16 * prefs.latinScale))
                        : latinPx
                    }
                    baseColor={
                      categoryKey === 'mc' ? 'var(--nashira-text)' : 'var(--nashira-primary)'
                    }
                  />
                </div>
              )}

              {/* Layer 3: Soft Readable Translation */}
              {prefs.showTranslation && item.translation && (
                <p
                  className="leading-relaxed whitespace-pre-line"
                  style={{ fontSize: `${transPx}px`, color: 'var(--nashira-text-muted)' }}
                >
                  {categoryKey === 'mc' ? `Arti lafaz: ${item.translation}` : item.translation}
                </p>
              )}

              {/* Notes if applicable */}
              {item.notes && (
                <p
                  className="text-xs leading-relaxed pt-2 border-t"
                  style={{
                    borderColor: 'var(--nashira-outline)',
                    color: 'var(--nashira-text-muted)',
                  }}
                >
                  {item.notes}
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

      {/* Compact Android 17 Floating Audio Pill Following Scroll (above Bottom Dock) */}
      <div className="fixed bottom-21 md:bottom-5 left-1/2 -translate-x-1/2 z-25 pointer-events-none">
        <div
          className="pointer-events-auto inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full border backdrop-blur-xl"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--nashira-surface-high) 94%, transparent)',
            borderColor: playingIdx !== null ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-3)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              if (isPlaying) {
                stopPlayback();
              } else {
                startPlaybackAt(pillTargetIdx);
              }
            }}
            aria-label={isPlaying ? t.bacaan.pauseAudio : t.bacaan.playAudio}
            className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer nashira-tap shrink-0"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          <div className="px-1.5 min-w-[68px] text-center">
            <div className="text-xs font-bold tabular-nums leading-tight">{pillLabel}</div>
            {isPlaying && (
              <div
                className="h-1 w-14 mx-auto mt-1 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--nashira-surface-container)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${Math.round(karaokeProgress * 100)}%`,
                    backgroundColor: 'var(--nashira-primary)',
                  }}
                />
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={pillTargetIdx >= items.length - 1}
            onClick={() => {
              const nextIdx = Math.min(items.length - 1, pillTargetIdx + 1);
              if (playingIdx !== null) {
                startPlaybackAt(nextIdx);
              } else {
                const nextItem = items[nextIdx];
                if (nextItem) {
                  onSelectIndex(nextIdx, nextItem);
                  scrollVerseIntoView(nextItem.id, 'center');
                }
              }
            }}
            aria-label={t.bacaan.nextPart}
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer nashira-tap disabled:opacity-35"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              color: 'var(--nashira-text)',
            }}
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          {playingIdx !== null && (
            <button
              type="button"
              onClick={stopPlayback}
              aria-label="Hentikan audio"
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer nashira-tap"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                color: 'var(--nashira-text-muted)',
              }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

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
