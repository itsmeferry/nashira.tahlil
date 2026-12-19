import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  CheckSquare,
  ChevronRight,
  Clock,
  FileText,
  Search,
  Square,
} from 'lucide-react';
import type { BookmarkItem, ReadingPreferences } from '../../../shared/domain/models';
import {
  KHUTBAH_COLLECTION,
  KHUTBAH_RUKUN_CHECKLIST,
  type KhutbahCategoryId,
  type KhutbahEntry,
} from '../../data/khutbahData';
import { useHorizontalTabSwipe } from '../../hooks/useHorizontalTabSwipe';

const KHUTBAH_FILTER_TABS: ReadonlyArray<'all' | KhutbahCategoryId> = [
  'all',
  'jumat',
  'idul-fitri',
  'idul-adha',
];

interface KhutbahViewProps {
  prefs: ReadingPreferences;
  initialCategory?: KhutbahCategoryId;
  initialKhutbahId?: string | null;
  bookmarks: BookmarkItem[];
  onToggleBookmark: (payload: {
    id: string;
    category: 'doa';
    title: string;
  }) => void;
  onBack: () => void;
  onRegisterBackHandler?: (fn: (() => boolean) | null) => void;
  onSubTitleChange?: (title: string | null) => void;
}

export function KhutbahView({
  prefs,
  initialCategory = 'jumat',
  initialKhutbahId = null,
  bookmarks,
  onToggleBookmark,
  onBack,
  onRegisterBackHandler,
  onSubTitleChange,
}: KhutbahViewProps) {
  const [category, setCategory] = useState<'all' | KhutbahCategoryId>(initialCategory || 'all');
  const filterBarRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(initialKhutbahId);
  const [activeKhutbahPart, setActiveKhutbahPart] = useState<1 | 2>(1);
  const [checkedRukun, setCheckedRukun] = useState<Record<string, boolean>>({});
  const [showRukunDrawer, setShowRukunDrawer] = useState(false);

  useEffect(() => {
    if (initialKhutbahId) setSelectedId(initialKhutbahId);
  }, [initialKhutbahId]);

  useEffect(() => {
    const active = selectedId ? KHUTBAH_COLLECTION.find((k) => k.id === selectedId) : null;
    onSubTitleChange?.(active ? active.title : 'Naskah Khutbah');
    return () => onSubTitleChange?.(null);
  }, [onSubTitleChange, selectedId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [selectedId, activeKhutbahPart]);

  useEffect(() => {
    if (!onRegisterBackHandler) return;
    onRegisterBackHandler(() => {
      if (showRukunDrawer) {
        setShowRukunDrawer(false);
        return true;
      }
      if (selectedId) {
        setSelectedId(null);
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler(null);
  }, [onRegisterBackHandler, selectedId, showRukunDrawer]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KHUTBAH_COLLECTION.filter((k) => {
      if (category !== 'all' && k.category !== category) return false;
      if (!q) return true;
      return (
        k.title.toLowerCase().includes(q) ||
        k.themeTag.toLowerCase().includes(q) ||
        k.khutbah1.bodyParagraphs.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  const selected: KhutbahEntry | null = useMemo(
    () => (selectedId ? KHUTBAH_COLLECTION.find((k) => k.id === selectedId) ?? null : null),
    [selectedId]
  );

  const arabPx = Math.round(23 * prefs.arabicScale);
  const latinPx = Math.round(14.5 * prefs.latinScale);
  const bodyPx = Math.round(15 * prefs.translationScale);

  const { swipeHandlers, panelAnimationClass } = useHorizontalTabSwipe({
    tabs: KHUTBAH_FILTER_TABS,
    activeTab: category,
    onChangeTab: setCategory,
    enabled: !selected,
    tabBarRef: filterBarRef,
  });

  if (selected) {
    const bmkId = `khutbah_${selected.id}`;
    const isBookmarked = bookmarks.some((b) => b.contentId === bmkId);
    const part = activeKhutbahPart === 1 ? selected.khutbah1 : selected.khutbah2;
    const completedRukunCount = KHUTBAH_RUKUN_CHECKLIST.filter((r) => checkedRukun[r.id]).length;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRukunDrawer((p) => !p)}
              className="nashira-tap min-h-[40px] px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: showRukunDrawer
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <CheckSquare className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
              <span className="tabular-nums">
                Rukun ({completedRukunCount}/{KHUTBAH_RUKUN_CHECKLIST.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onToggleBookmark({
                  id: bmkId,
                  category: 'doa',
                  title: `${selected.categoryLabel} · ${selected.title}`,
                })
              }
              aria-label="Simpan Khutbah ke Bookmark"
              className="nashira-tap min-h-[40px] min-w-[40px] rounded-full border flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: isBookmarked ? 'var(--nashira-primary)' : 'var(--nashira-surface)',
                borderColor: isBookmarked ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: isBookmarked ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
              }}
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Checklist Rukun Khutbah */}
        {showRukunDrawer && (
          <section
            className="rounded-3xl border p-4 space-y-2.5"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-primary)',
            }}
          >
            <div className="text-xs font-bold" style={{ color: 'var(--nashira-primary)' }}>
              Checklist Rukun Khutbah (Fiqih Syafi’iyah)
            </div>
            <div className="space-y-1.5">
              {KHUTBAH_RUKUN_CHECKLIST.map((r) => {
                const checked = Boolean(checkedRukun[r.id]);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() =>
                      setCheckedRukun((prev) => ({ ...prev, [r.id]: !prev[r.id] }))
                    }
                    className="w-full flex items-center gap-2.5 text-left text-xs py-1 cursor-pointer"
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                    ) : (
                      <Square className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
                    )}
                    <span className={checked ? 'line-through opacity-70' : ''}>{r.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <div
          className="rounded-3xl border p-5 space-y-1.5"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          <div className="text-xs font-semibold">
            {selected.categoryLabel} · {selected.themeTag}
          </div>
          <h1 className="text-xl font-bold tracking-tight">{selected.title}</h1>
          <div className="text-xs opacity-85 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5" />
            <span>
              Estimasi {selected.estimatedMinutes} menit · {selected.authorNote}
            </span>
          </div>
        </div>

        {/* Khutbah 1 / Khutbah 2 Switcher */}
        <div
          className="grid grid-cols-2 rounded-2xl p-1 border gap-1"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          {[
            { num: 1 as const, label: 'Khutbah Pertama' },
            { num: 2 as const, label: 'Khutbah Kedua & Doa' },
          ].map((opt) => {
            const active = activeKhutbahPart === opt.num;
            return (
              <button
                key={opt.num}
                type="button"
                onClick={() => setActiveKhutbahPart(opt.num)}
                className="min-h-[40px] rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--nashira-primary)' : 'transparent',
                  color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <article
          className="rounded-3xl border p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <h2 className="text-base font-bold">{part.title}</h2>

          {prefs.showArabic && (
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic text-right leading-[2.1] p-3.5 rounded-2xl"
              style={{
                fontSize: `${arabPx}px`,
                backgroundColor: 'var(--nashira-surface-container-low)',
              }}
            >
              {part.arabicIntro}
            </p>
          )}

          {prefs.showLatin && (
            <p
              className="italic font-medium leading-relaxed"
              style={{ fontSize: `${latinPx}px`, color: 'var(--nashira-primary)' }}
            >
              {part.latinIntro}
            </p>
          )}

          <div className="space-y-3 pt-1">
            {part.bodyParagraphs.map((para, i) => (
              <p key={i} className="leading-relaxed" style={{ fontSize: `${bodyPx}px` }}>
                {para}
              </p>
            ))}
          </div>

          <div
            className="rounded-2xl border p-3.5 text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text-muted)',
            }}
          >
            <strong>Rujukan Dalil:</strong> {part.dalilRef}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-4" {...swipeHandlers}>
      <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
        Naskah khutbah Jumat, Idul Fitri, dan Idul Adha lengkap dengan rukun khutbah, teks Arab mukadimah, dalil, dan doa penutup.
      </p>

      <div className="relative">
        <Search
          className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--nashira-text-muted)' }}
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari tema khutbah (takwa, ukhuwah, rezeki, syawal, kurban)..."
          aria-label="Cari naskah khutbah"
          className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl border text-sm"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text)',
          }}
        />
      </div>

      <div
        ref={filterBarRef}
        className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
      >
        {(
          [
            { id: 'all', label: 'Semua' },
            { id: 'jumat', label: 'Khutbah Jumat' },
            { id: 'idul-fitri', label: 'Idul Fitri' },
            { id: 'idul-adha', label: 'Idul Adha' },
          ] as const
        ).map((c) => {
          const active = category === c.id;
          return (
            <button
              key={c.id}
              data-tab-id={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className="nashira-tap min-h-[36px] px-3.5 rounded-full border text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              style={{
                backgroundColor: active ? 'var(--nashira-primary)' : 'var(--nashira-surface-container)',
                borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
              }}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      <div key={category} className={`space-y-2.5 ${panelAnimationClass}`.trim()}>
        {filtered.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setSelectedId(item.id);
              setActiveKhutbahPart(1);
            }}
            className="nashira-tap w-full rounded-3xl border p-4 sm:p-5 text-left flex items-center justify-between gap-3 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex items-start gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="text-[11px] font-semibold" style={{ color: 'var(--nashira-primary)' }}>
                  {item.categoryLabel} · {item.themeTag}
                </div>
                <h2 className="font-bold text-sm sm:text-base">{item.title}</h2>
                <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                  {item.estimatedMinutes} menit · Khutbah 1 &amp; 2 + Rukun Checklist
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
          </button>
        ))}
      </div>
    </div>
  );
}
