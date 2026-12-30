import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  ExternalLink,
  Search,
  ScrollText,
} from 'lucide-react';
import type { BookmarkItem, ReadingPreferences } from '../../../shared/domain/models';
import { ContinuousReader } from '../../components/ContinuousReader';
import type { AppLanguageCode } from '../../data/languages';
import {
  MAULID_KITABS,
  QASIDAH_COLLECTION,
  TOTAL_MAULID_SECTIONS,
  maulidSectionsToReadable,
  type MaulidKitab,
  type QasidahEntry,
} from '../../data/maulidData';

interface MaulidViewProps {
  language: AppLanguageCode;
  prefs: ReadingPreferences;
  onUpdatePrefs: (next: ReadingPreferences) => void;
  bookmarks: BookmarkItem[];
  onToggleBookmark: (payload: { id: string; category: 'doa'; title: string }) => void;
  onOpenPreferences: () => void;
  fullscreen: boolean;
  onToggleFullscreen: (next: boolean) => void;
  initialBookId?: string | null;
  onBack: () => void;
  onOpenShalawat?: () => void;
  onRegisterBackHandler?: (fn: (() => boolean) | null) => void;
  onReaderHeaderActiveChange?: (active: boolean) => void;
}

export function MaulidView({
  language,
  prefs,
  onUpdatePrefs,
  bookmarks,
  onToggleBookmark,
  onOpenPreferences,
  fullscreen,
  onToggleFullscreen,
  initialBookId = null,
  onBack: _onBack,
  onOpenShalawat,
  onRegisterBackHandler,
  onReaderHeaderActiveChange,
}: MaulidViewProps) {
  const [selectedKitabId, setSelectedKitabId] = useState<string | null>(initialBookId);
  const [selectedQasidahId, setSelectedQasidahId] = useState<string | null>(
    initialBookId === 'qasidah_li_khamsatun' ? 'qasidah_li_khamsatun' : null
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [tocSearch, setTocSearch] = useState('');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [showFasalPicker, setShowFasalPicker] = useState(false);

  useEffect(() => {
    if (initialBookId) {
      if (initialBookId.startsWith('qasidah_')) {
        setSelectedQasidahId(initialBookId);
        setSelectedKitabId(null);
      } else {
        setSelectedKitabId(initialBookId);
        setSelectedQasidahId(null);
      }
      setActiveIndex(0);
    }
  }, [initialBookId]);

  const activeKitab: MaulidKitab | null = useMemo(
    () => MAULID_KITABS.find((k) => k.id === selectedKitabId) ?? null,
    [selectedKitabId]
  );

  const activeQasidah: QasidahEntry | null = useMemo(
    () => QASIDAH_COLLECTION.find((q) => q.id === selectedQasidahId) ?? null,
    [selectedQasidahId]
  );

  useEffect(() => {
    onReaderHeaderActiveChange?.(Boolean(activeKitab || activeQasidah));
    return () => onReaderHeaderActiveChange?.(false);
  }, [activeKitab, activeQasidah, onReaderHeaderActiveChange]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [selectedKitabId, selectedQasidahId]);

  // Register contextual hardware Back handler: close reader/fasal picker before returning to Hub
  useEffect(() => {
    if (!onRegisterBackHandler) return;
    onRegisterBackHandler(() => {
      if (showFasalPicker) {
        setShowFasalPicker(false);
        return true;
      }
      if (selectedKitabId !== null || selectedQasidahId !== null) {
        onToggleFullscreen(false);
        setSelectedKitabId(null);
        setSelectedQasidahId(null);
        setActiveIndex(0);
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler(null);
  }, [
    onRegisterBackHandler,
    onToggleFullscreen,
    selectedKitabId,
    selectedQasidahId,
    showFasalPicker,
  ]);

  const filteredCatalogKitabs = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return MAULID_KITABS;
    return MAULID_KITABS.filter(
      (k) =>
        k.title.toLowerCase().includes(q) ||
        k.author.toLowerCase().includes(q) ||
        k.summary.toLowerCase().includes(q) ||
        k.sections.some(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.translation.toLowerCase().includes(q)
        )
    );
  }, [catalogSearch]);

  const activeTitle = activeKitab?.title ?? activeQasidah?.title ?? '';
  const activeSource = activeKitab?.sourceLabel ?? activeQasidah?.sourceLabel ?? '';
  const rawSections = activeKitab?.sections ?? activeQasidah?.sections ?? [];

  const filteredSections = useMemo(() => {
    const q = tocSearch.trim().toLowerCase();
    if (!q) return rawSections;
    return rawSections.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.latin.toLowerCase().includes(q) ||
        s.translation.toLowerCase().includes(q) ||
        s.arabic.includes(q)
    );
  }, [rawSections, tocSearch]);

  const readableItems = useMemo(
    () => maulidSectionsToReadable(filteredSections),
    [filteredSections]
  );

  // Active Kitab / Qasidah Reader
  if (activeKitab || activeQasidah) {
    const fasalToolbar = (
      <div
        className="rounded-3xl border p-4 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
              {activeSource}
            </div>
            <div className="font-bold text-sm">
              {activeTitle} · {rawSections.length} Bagian
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowFasalPicker((v) => !v)}
            className="nashira-tap min-h-[40px] px-3.5 rounded-full border text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: showFasalPicker
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            {showFasalPicker ? 'Tutup Daftar Fasal' : `Daftar Isi Fasal (${rawSections.length})`}
          </button>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--nashira-text-muted)' }}
          />
          <input
            type="search"
            value={tocSearch}
            onChange={(e) => {
              setTocSearch(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={`Cari fasal atau lafaz di dalam ${activeTitle}...`}
            aria-label={`Cari di dalam ${activeTitle}`}
            className="w-full min-h-[42px] pl-10 pr-4 rounded-2xl border text-xs sm:text-sm"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          />
        </div>

        {showFasalPicker && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pt-1">
            {filteredSections.map((sec, idx) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setShowFasalPicker(false);
                  window.setTimeout(() => {
                    document
                      .getElementById(`reading-item-${sec.id}`)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 80);
                }}
                className="text-left px-3 py-2 rounded-xl border text-xs cursor-pointer truncate"
                style={{
                  backgroundColor:
                    idx === activeIndex
                      ? 'var(--nashira-primary-container)'
                      : 'var(--nashira-surface-container-low)',
                  borderColor:
                    idx === activeIndex ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                }}
              >
                <span className="font-bold tabular-nums mr-1.5">{sec.sequence}.</span>
                <span>{sec.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );

    return (
      <ContinuousReader
        categoryKey="shalawat"
        title={activeTitle}
        subtitle={`${filteredSections.length} bagian · ${activeKitab?.author ?? activeQasidah?.author ?? ''}`}
        items={readableItems}
        activeIndex={activeIndex}
        onSelectIndex={(idx) => setActiveIndex(idx)}
        prefs={prefs}
        onUpdatePrefs={onUpdatePrefs}
        bookmarks={bookmarks}
        onToggleBookmark={(item) =>
          onToggleBookmark({
            id: item.id,
            category: 'doa',
            title: `${activeTitle} · ${item.title}`,
          })
        }
        onOpenPreferences={onOpenPreferences}
        fullscreen={fullscreen}
        onToggleFullscreen={onToggleFullscreen}
        language={language}
        subHeaderSlot={!fullscreen ? fasalToolbar : undefined}
        onBack={() => {
          onToggleFullscreen(false);
          setSelectedKitabId(null);
          setSelectedQasidahId(null);
          setTocSearch('');
        }}
      />
    );
  }

  // Maulid & Qasidah Directory
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-end">
        <span className="text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
          7 Kitab Maulid ({TOTAL_MAULID_SECTIONS} bacaan) · NU Online
        </span>
      </div>

      <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
        Tujuh kitab maulid mu’tabar ({TOTAL_MAULID_SECTIONS} fasal lengkap dengan Arab, Latin, terjemah, Auto-Baca, &amp; markah) beserta Qasidah pilihan.
      </p>

      <div className="relative">
        <Search
          className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--nashira-text-muted)' }}
        />
        <input
          type="search"
          value={catalogSearch}
          onChange={(e) => setCatalogSearch(e.target.value)}
          placeholder="Cari kitab maulid, pengarang, atau fasal..."
          aria-label="Cari kitab maulid"
          className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl border text-sm"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text)',
          }}
        />
      </div>

      {/* 7 Kitab Maulid Grid */}
      <section className="space-y-2.5">
        <h2 className="text-xs font-bold tracking-wide" style={{ color: 'var(--nashira-text-muted)' }}>
          Koleksi 7 Kitab Maulid ({TOTAL_MAULID_SECTIONS} Bacaan)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredCatalogKitabs.map((kitab) => (
            <button
              key={kitab.id}
              type="button"
              onClick={() => {
                setSelectedKitabId(kitab.id);
                setSelectedQasidahId(null);
                setActiveIndex(0);
              }}
              className="nashira-tap rounded-3xl border p-4 sm:p-5 text-left flex items-start justify-between gap-3 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: 'var(--nashira-elevation-1)',
              }}
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-base truncate">{kitab.title}</div>
                </div>
                <div dir="rtl" lang="ar" className="font-arabic text-base font-semibold" style={{ color: 'var(--nashira-primary)' }}>
                  {kitab.arabicTitle}
                </div>
                <div className="text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                  {kitab.author} · {kitab.sections.length} bagian
                </div>
                <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--nashira-text-muted)' }}>
                  {kitab.summary}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 shrink-0 mt-1" style={{ color: 'var(--nashira-text-muted)' }} />
            </button>
          ))}
        </div>
      </section>

      {/* Submenu Qasidah (Update terbaru NU Online: Qasidah Burdah + Li Khamsatun Uthfii Biha) */}
      <section className="space-y-2.5">
        <h2 className="text-xs font-bold tracking-wide" style={{ color: 'var(--nashira-text-muted)' }}>
          Qasidah Pilihan
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {QASIDAH_COLLECTION.map((qasidah) => (
            <button
              key={qasidah.id}
              type="button"
              onClick={() => {
                if (qasidah.linkedBookId) {
                  setSelectedKitabId(qasidah.linkedBookId);
                  setSelectedQasidahId(null);
                } else {
                  setSelectedQasidahId(qasidah.id);
                  setSelectedKitabId(null);
                }
                setActiveIndex(0);
              }}
              className="nashira-tap rounded-3xl border p-4 sm:p-5 text-left flex items-start justify-between gap-3 cursor-pointer"
              style={{
                backgroundColor: 'rgb(calc(var(--nashira-primary-container-r)*0.3 + var(--nashira-surface-r)*0.7), calc(var(--nashira-primary-container-g)*0.3 + var(--nashira-surface-g)*0.7), calc(var(--nashira-primary-container-b)*0.3 + var(--nashira-surface-b)*0.7))',
                borderColor: 'var(--nashira-primary)',
              }}
            >
              <div className="space-y-1 min-w-0">
                <div className="font-bold text-base truncate">{qasidah.title}</div>
                <div dir="rtl" lang="ar" className="font-arabic text-base font-semibold" style={{ color: 'var(--nashira-primary)' }}>
                  {qasidah.arabicTitle}
                </div>
                <div className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                  {qasidah.author}
                </div>
                <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--nashira-text-muted)' }}>
                  {qasidah.summary}
                </p>
              </div>
              <BookOpen className="w-5 h-5 shrink-0 mt-1" style={{ color: 'var(--nashira-primary)' }} />
            </button>
          ))}
        </div>

        {/* Kartu Qasidah & Shalawat (Tautan qasidah.nu.or.id + Shalawat Masyhur) */}
        <div
          className="rounded-3xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--nashira-surface-container-low)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <ScrollText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm">Qasidah &amp; Shalawat NU Online</div>
              <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                Jelajahi koleksi qasidah di qasidah.nu.or.id atau buka Kumpulan Shalawat Nashira.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenShalawat && (
              <button
                type="button"
                onClick={onOpenShalawat}
                className="nashira-tap min-h-[40px] px-3.5 rounded-full text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                Kumpulan Shalawat
              </button>
            )}
            <a
              href="https://qasidah.nu.or.id"
              target="_blank"
              rel="noopener noreferrer"
              className="nashira-tap min-h-[40px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              <span>qasidah.nu.or.id</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
