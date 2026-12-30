import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Feather,
  RefreshCw,
  RotateCcw,
  Search,
  WifiOff,
} from 'lucide-react';
import type { BookmarkItem, ContentCategory, ReadingPreferences } from '../../../shared/domain/models';
import { Android17ProgressBar } from '../../components/Android17Controls';
import { HorizontalScrollMenu } from '../../components/HorizontalScrollMenu';
import { DZIKIR_ENTRIES, type DzikirGroupId } from '../../data/dzikirData';
import {
  DOA_NEED_FILTERS,
  DOA_NU_CATEGORIES,
  DOA_NU_ITEMS,
  type DoaNeedTag,
  type DoaNuItem,
} from '../../data/doaNuData';
import {
  WIRID_NU_CATEGORIES,
  WIRID_NU_ENTRIES,
  type WiridNuEntry,
} from '../../data/wiridNuData';
import {
  loadDailyDoaCatalog,
  type OnlineDoaItem,
} from '../../services/onlineContentService';

import { useHorizontalTabSwipe } from '../../hooks/useHorizontalTabSwipe';

export type DzikirDoaTab = 'setelah-sholat' | 'pagi-petang' | 'doa-harian' | 'wirid';

const DZIKIR_DOA_TAB_ORDER: readonly DzikirDoaTab[] = [
  'setelah-sholat',
  'pagi-petang',
  'doa-harian',
  'wirid',
];

interface DzikirDoaViewProps {
  prefs: ReadingPreferences;
  onUpdatePrefs?: (next: ReadingPreferences) => void;
  initialTab?: DzikirDoaTab;
  initialPagiPetangMode?: 'pagi' | 'petang' | null;
  initialCategoryId?: string | null;
  initialItemId?: string | null;
  bookmarks?: BookmarkItem[];
  onToggleBookmark?: (payload: {
    id: string;
    category: ContentCategory;
    title: string;
  }) => void;
  onOpenQuranSurah?: (surahNumber: number) => void;
  onOpenShalawatItem?: (shalawatId: string) => void;
  onBack: () => void;
  onRegisterBackHandler?: (fn: (() => boolean) | null) => void;
  onSubTitleChange?: (title: string | null) => void;
}

const DOA_COMPLETED_KEY = 'nashira.doa.completed.v1';

function loadCompletedDoaSet(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(DOA_COMPLETED_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function DzikirDoaView({
  prefs,
  onUpdatePrefs: _onUpdatePrefs,
  initialTab = 'setelah-sholat',
  initialPagiPetangMode = null,
  initialCategoryId = null,
  initialItemId = null,
  bookmarks = [],
  onToggleBookmark,
  onOpenQuranSurah,
  onOpenShalawatItem,
  onRegisterBackHandler,
  onSubTitleChange,
}: DzikirDoaViewProps) {
  const [tab, setTab] = useState<DzikirDoaTab>(initialTab);
  const tabBarRef = useRef<HTMLDivElement | null>(null);
  const [pagiPetangMode, setPagiPetangMode] = useState<'pagi' | 'petang'>(
    initialPagiPetangMode ?? 'pagi'
  );
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>(loadCompletedDoaSet);

  // 180 Doa Harian + katalog doa tambahan lokal/daring state
  const [doaCategoryId, setDoaCategoryId] = useState<string>(initialCategoryId || 'keseharian');
  const [needFilter, setNeedFilter] = useState<DoaNeedTag>('Semua');
  const [doaQuery, setDoaQuery] = useState('');
  const [selectedDoaId, setSelectedDoaId] = useState<string | null>(initialItemId);
  const [sourceExpanded, setSourceExpanded] = useState(true);

  const [onlineDoaItems, setOnlineDoaItems] = useState<OnlineDoaItem[]>([]);
  const [doaLoading, setDoaLoading] = useState(false);
  const [doaError, setDoaError] = useState<string | null>(null);

  // Wirid 88 state
  const [wiridCategoryId, setWiridCategoryId] = useState<string>(
    initialTab === 'wirid' && initialCategoryId ? initialCategoryId : 'wirid-harian'
  );
  const [wiridQuery, setWiridQuery] = useState('');
  const [selectedWiridId, setSelectedWiridId] = useState<string | null>(
    initialTab === 'wirid' ? initialItemId : null
  );

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialPagiPetangMode) {
      setPagiPetangMode(initialPagiPetangMode);
    }
  }, [initialPagiPetangMode]);

  useEffect(() => {
    if (!initialCategoryId) return;
    if (initialTab === 'wirid') {
      setWiridCategoryId(initialCategoryId);
    } else {
      setDoaCategoryId(initialCategoryId);
    }
  }, [initialCategoryId, initialTab]);

  useEffect(() => {
    if (!initialItemId) return;
    if (initialTab === 'wirid') {
      setSelectedWiridId(initialItemId);
    } else {
      setSelectedDoaId(initialItemId);
    }
  }, [initialItemId, initialTab]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [tab, pagiPetangMode, selectedDoaId, selectedWiridId]);

  useEffect(() => {
    if (!onRegisterBackHandler) return;
    onRegisterBackHandler(() => {
      if (selectedDoaId) {
        setSelectedDoaId(null);
        return true;
      }
      if (selectedWiridId) {
        setSelectedWiridId(null);
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler(null);
  }, [onRegisterBackHandler, selectedDoaId, selectedWiridId]);

  const fetchOnlineDoa = useCallback(async () => {
    setDoaLoading(true);
    setDoaError(null);
    try {
      const res = await loadDailyDoaCatalog();
      setOnlineDoaItems(res.items);
    } catch (err) {
      setDoaError(err instanceof Error ? err.message : 'Gagal memuat katalog doa tambahan.');
    } finally {
      setDoaLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'doa-harian' && onlineDoaItems.length === 0 && !doaError && !doaLoading) {
      void fetchOnlineDoa();
    }
  }, [tab, onlineDoaItems.length, doaError, doaLoading, fetchOnlineDoa]);

  const toggleCompletedDoa = (id: string) => {
    setCompletedMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(DOA_COMPLETED_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors
        }
      }
      return next;
    });
  };

  const isBookmarked = useCallback(
    (contentId: string) => bookmarks.some((b) => b.contentId === contentId),
    [bookmarks]
  );

  const activeDzikirList = useMemo(() => {
    const group: DzikirGroupId = tab === 'setelah-sholat' ? 'setelah-sholat' : pagiPetangMode;
    return DZIKIR_ENTRIES.filter((entry) => entry.group === group);
  }, [tab, pagiPetangMode]);

  const normalizedOnlineDoaItems = useMemo<DoaNuItem[]>(() => {
    const existingTitles = new Set(
      DOA_NU_ITEMS.map((d) => d.title.trim().toLowerCase().replace(/[^a-z0-9]/g, ''))
    );
    const results: DoaNuItem[] = [];
    for (const item of onlineDoaItems) {
      const norm = item.judul.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!norm || existingTitles.has(norm)) continue;
      existingTitles.add(norm);
      const textBlob = `${item.judul} ${item.artinya}`.toLowerCase();
      const inferredTags: DoaNeedTag[] = ['Semua'];
      if (textBlob.includes('safar') || textBlob.includes('perjalanan') || textBlob.includes('kendaraan')) {
        inferredTags.push('Perjalanan');
      }
      if (textBlob.includes('sakit') || textBlob.includes('sehat') || textBlob.includes('sembuh')) {
        inferredTags.push('Kesehatan');
      }
      if (textBlob.includes('lindung') || textBlob.includes('selamat') || textBlob.includes('bala')) {
        inferredTags.push('Tolak Bala & Perlindungan');
      }
      if (textBlob.includes('rezeki') || textBlob.includes('usaha') || textBlob.includes('kerja')) {
        inferredTags.push('Rezeki & Pekerjaan');
      }
      if (textBlob.includes('keluarga') || textBlob.includes('orang tua') || textBlob.includes('anak')) {
        inferredTags.push('Keluarga');
      }
      if (textBlob.includes('ilmu') || textBlob.includes('belajar') || textBlob.includes('ujian')) {
        inferredTags.push('Belajar');
      }
      results.push({
        id: `doa_eq_${item.id}`,
        categoryId: 'daring-equran',
        categoryLabel: 'Doa Pilihan Tambahan',
        title: item.judul,
        arab: item.arab,
        latin: item.latin,
        translation: item.artinya,
        sourceRef: item.sourceCategory || 'Pustaka Doa Harian NASHIRA',
        needTags: inferredTags,
      });
    }
    return results;
  }, [onlineDoaItems]);

  const allDoaCatalog = useMemo(
    () => [...DOA_NU_ITEMS, ...normalizedOnlineDoaItems],
    [normalizedOnlineDoaItems]
  );

  const doaCategoriesWithOnline = useMemo(() => {
    if (normalizedOnlineDoaItems.length === 0) return DOA_NU_CATEGORIES;
    return [
      ...DOA_NU_CATEGORIES,
      {
        id: 'daring-equran',
        label: 'Doa Pilihan Tambahan',
        targetCount: normalizedOnlineDoaItems.length,
        description: 'Katalog doa harian tambahan tersimpan untuk akses luring.',
      },
    ];
  }, [normalizedOnlineDoaItems.length]);

  const filteredDoaNuList = useMemo(() => {
    const q = doaQuery.trim().toLowerCase();
    return allDoaCatalog.filter((item) => {
      if (!q && needFilter === 'Semua' && item.categoryId !== doaCategoryId) return false;
      if (needFilter !== 'Semua' && !item.needTags.includes(needFilter)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q) ||
        item.latin.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [allDoaCatalog, doaCategoryId, doaQuery, needFilter]);

  const selectedDoa: DoaNuItem | null = useMemo(
    () => (selectedDoaId ? allDoaCatalog.find((d) => d.id === selectedDoaId) ?? null : null),
    [allDoaCatalog, selectedDoaId]
  );

  const selectedDoaSiblings = useMemo(() => {
    if (!selectedDoa) return [];
    return allDoaCatalog.filter((d) => d.categoryId === selectedDoa.categoryId);
  }, [allDoaCatalog, selectedDoa]);

  const filteredWiridList = useMemo(() => {
    const q = wiridQuery.trim().toLowerCase();
    return WIRID_NU_ENTRIES.filter((entry) => {
      if (!q && entry.categoryId !== wiridCategoryId) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.composerOrSource.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [wiridCategoryId, wiridQuery]);

  const selectedWirid: WiridNuEntry | null = useMemo(
    () => (selectedWiridId ? WIRID_NU_ENTRIES.find((w) => w.id === selectedWiridId) ?? null : null),
    [selectedWiridId]
  );

  useEffect(() => {
    if (tab === 'doa-harian' && selectedDoa) {
      onSubTitleChange?.(selectedDoa.title);
    } else if (tab === 'wirid' && selectedWirid) {
      onSubTitleChange?.(selectedWirid.title);
    } else {
      onSubTitleChange?.('Wirid & Doa');
    }
    return () => onSubTitleChange?.(null);
  }, [onSubTitleChange, selectedDoa, selectedWirid, tab]);

  const arabPx = Math.round(25 * prefs.arabicScale);
  const latinPx = Math.round(14.5 * prefs.latinScale);
  const transPx = Math.round(14 * prefs.translationScale);

  const { swipeHandlers, panelAnimationClass } = useHorizontalTabSwipe({
    tabs: DZIKIR_DOA_TAB_ORDER,
    activeTab: tab,
    onChangeTab: setTab,
    enabled: !selectedDoa && !selectedWirid,
    tabBarRef,
  });

  // Individual Doa Reader Pager View ("1/19", Prev/Next, Sumber & Keterangan, Lainnya di kategori)
  if (tab === 'doa-harian' && selectedDoa) {
    const posIdx = selectedDoaSiblings.findIndex((d) => d.id === selectedDoa.id);
    const totalInCat = selectedDoaSiblings.length;
    const prevDoa = posIdx > 0 ? selectedDoaSiblings[posIdx - 1] : null;
    const nextDoa = posIdx >= 0 && posIdx < totalInCat - 1 ? selectedDoaSiblings[posIdx + 1] : null;
    const done = Boolean(completedMap[selectedDoa.id]);
    const saved = isBookmarked(selectedDoa.id);

    return (
      <div className="space-y-4">
        <article
          className="rounded-3xl border p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold truncate" style={{ color: 'var(--nashira-primary)' }}>
                {selectedDoa.categoryLabel}
              </div>
              <div
                className="inline-flex items-center rounded-full border p-0.5 shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <span
                  className="text-[11px] font-bold tabular-nums px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  {posIdx + 1}/{totalInCat}
                </span>
                {onToggleBookmark && (
                  <button
                    type="button"
                    onClick={() =>
                      onToggleBookmark({
                        id: selectedDoa.id,
                        category: 'doa',
                        title: selectedDoa.title,
                      })
                    }
                    aria-label={saved ? 'Hapus dari bookmark' : 'Simpan doa ke bookmark'}
                    className="nashira-tap h-7 w-7 ml-0.5 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                    style={{
                      backgroundColor: saved ? 'var(--nashira-primary)' : 'transparent',
                      color: saved ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                    }}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                  </button>
                )}
              </div>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{selectedDoa.title}</h1>
          </div>

          {prefs.showArabic && (
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic text-right leading-[2.1] py-2"
              style={{ fontSize: `${Math.round(arabPx * 1.1)}px` }}
            >
              {selectedDoa.arab}
            </p>
          )}

          {prefs.showLatin && (
            <p
              className="italic font-medium leading-relaxed"
              style={{ fontSize: `${latinPx}px`, color: 'var(--nashira-primary)' }}
            >
              {selectedDoa.latin}
            </p>
          )}

          {prefs.showTranslation && (
            <p
              className="leading-relaxed"
              style={{ fontSize: `${transPx}px`, color: 'var(--nashira-text-muted)' }}
            >
              {selectedDoa.translation}
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t" style={{ borderColor: 'var(--nashira-outline)' }}>
            <button
              type="button"
              onClick={() => toggleCompletedDoa(selectedDoa.id)}
              className="nashira-tap min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              style={{
                backgroundColor: done ? 'var(--nashira-primary)' : 'var(--nashira-primary-container)',
                color: done ? 'var(--nashira-on-primary)' : 'var(--nashira-on-primary-container)',
              }}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{done ? 'Sudah Diamalkan' : 'Tandai Selesai'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!prevDoa}
                onClick={() => prevDoa && setSelectedDoaId(prevDoa.id)}
                className="min-h-[40px] px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                style={{ borderColor: 'var(--nashira-outline)' }}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>
              <button
                type="button"
                disabled={!nextDoa}
                onClick={() => nextDoa && setSelectedDoaId(nextDoa.id)}
                className="min-h-[40px] px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                style={{ borderColor: 'var(--nashira-outline)' }}
              >
                <span>Berikutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </article>

        {/* Sumber & Keterangan */}
        <section
          className="rounded-3xl border p-4 sm:p-5 space-y-2"
          style={{
            backgroundColor: 'var(--nashira-surface-container-low)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <button
            type="button"
            onClick={() => setSourceExpanded((p) => !p)}
            className="w-full flex items-center justify-between text-xs font-bold cursor-pointer"
          >
            <span>Sumber &amp; Keterangan</span>
            <span style={{ color: 'var(--nashira-primary)' }}>
              {sourceExpanded ? 'Tutup' : 'Lihat'}
            </span>
          </button>
          {sourceExpanded && (
            <div className="text-xs leading-relaxed space-y-1" style={{ color: 'var(--nashira-text-muted)' }}>
              <p>
                <strong>Rujukan:</strong> {selectedDoa.sourceRef}
              </p>
              <p>
                <strong>Kebutuhan Doa:</strong> {selectedDoa.needTags.join(', ')}
              </p>
            </div>
          )}
        </section>

        {/* Lainnya di kategori */}
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold">Lainnya di {selectedDoa.categoryLabel}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {selectedDoaSiblings
              .filter((d) => d.id !== selectedDoa.id)
              .slice(0, 6)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedDoaId(item.id)}
                  className="nashira-tap rounded-2xl border p-3.5 text-left flex items-center justify-between gap-2 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-surface)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{item.title}</div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                      {item.sourceRef}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
                </button>
              ))}
          </div>
        </section>
      </div>
    );
  }

  // Individual Wirid Reader View
  if (tab === 'wirid' && selectedWirid) {
    const saved = isBookmarked(selectedWirid.id);
    return (
      <div className="space-y-4">
        <div
          className="rounded-3xl border p-5 space-y-1.5"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-semibold truncate">{selectedWirid.categoryLabel}</div>
            {onToggleBookmark && (
              <button
                type="button"
                onClick={() =>
                  onToggleBookmark({
                    id: selectedWirid.id,
                    category: 'doa',
                    title: selectedWirid.title,
                  })
                }
                aria-label={saved ? 'Hapus dari bookmark' : 'Simpan wirid ke bookmark'}
                className="nashira-tap min-h-[32px] px-2.5 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                style={{
                  backgroundColor: saved ? 'var(--nashira-primary)' : 'var(--nashira-surface)',
                  borderColor: saved ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                  color: saved ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                }}
              >
                <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                <span>{saved ? 'Tersimpan' : 'Bookmark'}</span>
              </button>
            )}
          </div>
          <h1 className="text-xl font-bold tracking-tight">{selectedWirid.title}</h1>
          <p className="text-xs opacity-85">
            {selectedWirid.composerOrSource} · {selectedWirid.recommendedTime}
          </p>
        </div>

        <div className="space-y-3">
          {selectedWirid.sections.map((sec) => {
            const countKey = `${selectedWirid.id}_${sec.id}`;
            const cur = counts[countKey] ?? 0;
            const done = cur >= sec.repeatCount;
            return (
              <article
                key={sec.id}
                className="rounded-3xl border p-4 sm:p-5 space-y-3"
                style={{
                  backgroundColor: done
                    ? 'rgb(calc(var(--nashira-primary-container-r)*0.34 + var(--nashira-surface-r)*0.66), calc(var(--nashira-primary-container-g)*0.34 + var(--nashira-surface-g)*0.66), calc(var(--nashira-primary-container-b)*0.34 + var(--nashira-surface-b)*0.66))'
                    : 'var(--nashira-surface)',
                  borderColor: done ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-sm sm:text-base">{sec.title}</h3>
                  <div className="flex items-center gap-1.5">
                    {sec.repeatCount > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setCounts((prev) => ({
                              ...prev,
                              [countKey]: Math.min(sec.repeatCount, (prev[countKey] ?? 0) + 1),
                            }))
                          }
                          className="nashira-tap min-h-[38px] px-3.5 rounded-full text-xs font-bold tabular-nums cursor-pointer"
                          style={{
                            backgroundColor: done
                              ? 'var(--nashira-primary)'
                              : 'var(--nashira-primary-container)',
                            color: done
                              ? 'var(--nashira-on-primary)'
                              : 'var(--nashira-on-primary-container)',
                          }}
                        >
                          {cur} / {sec.repeatCount}×
                        </button>
                        {cur > 0 && (
                          <button
                            type="button"
                            onClick={() => setCounts((prev) => ({ ...prev, [countKey]: 0 }))}
                            aria-label="Reset hitungan"
                            className="min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center cursor-pointer"
                            style={{ borderColor: 'var(--nashira-outline)' }}
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {prefs.showArabic && (
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-right leading-[2.05]"
                    style={{ fontSize: `${arabPx}px` }}
                  >
                    {sec.arabic}
                  </p>
                )}
                {prefs.showLatin && (
                  <p
                    className="italic font-medium leading-relaxed"
                    style={{ fontSize: `${latinPx}px`, color: 'var(--nashira-primary)' }}
                  >
                    {sec.latin}
                  </p>
                )}
                {prefs.showTranslation && (
                  <p
                    className="leading-relaxed"
                    style={{ fontSize: `${transPx}px`, color: 'var(--nashira-text-muted)' }}
                  >
                    {sec.translation}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4" {...swipeHandlers}>
      <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
        {allDoaCatalog.length} Doa harian lengkap dalam 16+ kategori kebutuhan, {WIRID_NU_ENTRIES.length} Wirid tradisi pesantren, serta dzikir sholat.
      </p>

      {/* 4-Tab Mode Switcher */}
      <div
        ref={tabBarRef}
        className="grid grid-cols-4 rounded-full p-1 border gap-1 overflow-x-auto"
        style={{
          backgroundColor: 'var(--nashira-surface-container)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        {[
          { id: 'setelah-sholat' as const, label: 'Sholat' },
          { id: 'pagi-petang' as const, label: 'Pagi/Sore' },
          { id: 'doa-harian' as const, label: `Doa (${allDoaCatalog.length})` },
          { id: 'wirid' as const, label: `Wirid (${WIRID_NU_ENTRIES.length})` },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              data-tab-id={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className="min-h-[34px] px-1.5 rounded-full text-[11px] sm:text-xs font-semibold cursor-pointer transition-colors truncate"
              style={{
                backgroundColor: active ? 'var(--nashira-primary)' : 'transparent',
                color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div key={tab} className={`space-y-4 ${panelAnimationClass}`.trim()}>

      {/* Sub-mode for Pagi & Petang + Cross-link QS Al-Waqi'ah */}
      {tab === 'pagi-petang' && (
        <div className="space-y-3">
          <div className="inline-grid grid-cols-2 rounded-full p-1 border gap-1" style={{ borderColor: 'var(--nashira-outline)' }}>
            {[
              { id: 'pagi' as const, label: 'Dzikir Pagi' },
              { id: 'petang' as const, label: 'Dzikir Petang' },
            ].map((sub) => {
              const active = pagiPetangMode === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setPagiPetangMode(sub.id)}
                  className="min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--nashira-primary-container)' : 'transparent',
                    color: active ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                  }}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>

          {onOpenQuranSurah && (
            <button
              type="button"
              onClick={() => onOpenQuranSurah(56)}
              className="nashira-tap w-full rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
              style={{
                backgroundColor: 'rgb(calc(var(--nashira-primary-container-r)*0.35 + var(--nashira-surface-r)*0.65), calc(var(--nashira-primary-container-g)*0.35 + var(--nashira-surface-g)*0.65), calc(var(--nashira-primary-container-b)*0.35 + var(--nashira-surface-b)*0.65))',
                borderColor: 'var(--nashira-primary)',
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <BookOpen className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">Amalan Pembuka Rezeki: QS. Al-Waqi’ah (56)</div>
                  <div className="text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    Dianjurkan dibaca rutin setiap pagi/petang — ketuk untuk membuka surah
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            </button>
          )}
        </div>
      )}

      {/* TAB 1 & 2: Dzikir Setelah Sholat / Pagi Petang */}
      {(tab === 'setelah-sholat' || tab === 'pagi-petang') && (
        <div className="space-y-3">
          {activeDzikirList.map((entry, idx) => {
            const cur = counts[entry.id] ?? 0;
            const done = cur >= entry.repeatCount;
            return (
              <article
                key={entry.id}
                className="rounded-3xl border p-4 sm:p-5 space-y-3"
                style={{
                  backgroundColor: done
                    ? 'rgb(calc(var(--nashira-primary-container-r)*0.36 + var(--nashira-surface-r)*0.64), calc(var(--nashira-primary-container-g)*0.36 + var(--nashira-surface-g)*0.64), calc(var(--nashira-primary-container-b)*0.36 + var(--nashira-surface-b)*0.64))'
                    : idx % 2 === 0
                      ? 'var(--nashira-surface)'
                      : 'var(--nashira-surface-container-low)',
                  borderColor: done ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-sm sm:text-base">{entry.title}</h3>
                    <div className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                      {entry.sourceRef}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {entry.repeatCount > 1 ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setCounts((prev) => ({
                              ...prev,
                              [entry.id]: Math.min(entry.repeatCount, (prev[entry.id] ?? 0) + 1),
                            }))
                          }
                          className="nashira-tap min-h-[38px] px-3.5 rounded-full text-xs font-bold tabular-nums cursor-pointer"
                          style={{
                            backgroundColor: done
                              ? 'var(--nashira-primary)'
                              : 'var(--nashira-primary-container)',
                            color: done
                              ? 'var(--nashira-on-primary)'
                              : 'var(--nashira-on-primary-container)',
                          }}
                        >
                          {cur} / {entry.repeatCount}×
                        </button>
                        {cur > 0 && (
                          <button
                            type="button"
                            onClick={() => setCounts((prev) => ({ ...prev, [entry.id]: 0 }))}
                            aria-label={`Reset hitungan ${entry.title}`}
                            className="min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center cursor-pointer"
                            style={{ borderColor: 'var(--nashira-outline)' }}
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    ) : (
                      <span
                        className="text-xs font-semibold px-2.5 py-1 rounded-full"
                        style={{
                          backgroundColor: 'var(--nashira-surface-container)',
                          color: 'var(--nashira-text-muted)',
                        }}
                      >
                        1×
                      </span>
                    )}
                  </div>
                </div>

                {prefs.showArabic && (
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-right leading-[2.05]"
                    style={{ fontSize: `${arabPx}px` }}
                  >
                    {entry.arabic}
                  </p>
                )}
                {prefs.showLatin && (
                  <p
                    className="italic font-medium leading-relaxed"
                    style={{ fontSize: `${latinPx}px`, color: 'var(--nashira-primary)' }}
                  >
                    {entry.latin}
                  </p>
                )}
                {prefs.showTranslation && (
                  <p
                    className="leading-relaxed"
                    style={{ fontSize: `${transPx}px`, color: 'var(--nashira-text-muted)' }}
                  >
                    {entry.translation}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 3: 180 Doa Harian (16 Kategori + Filter Kebutuhan + Pager Reader) */}
      {tab === 'doa-harian' && (
        <div className="space-y-4">
          <div className="relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--nashira-text-muted)' }}
            />
            <input
              type="search"
              value={doaQuery}
              onChange={(e) => setDoaQuery(e.target.value)}
              placeholder={`Cari dari ${allDoaCatalog.length} doa (selamat, sapu jagad, tidur, safar, qunut)...`}
              aria-label="Cari doa"
              className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </div>

          {/* Need Filters */}
          <HorizontalScrollMenu ariaLabel="Filter kebutuhan doa">
            {DOA_NEED_FILTERS.map((tag) => {
              const active = needFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setNeedFilter(tag)}
                  className="nashira-tap min-h-[36px] px-3.5 rounded-full border text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'var(--nashira-primary)'
                      : 'var(--nashira-surface-container)',
                    borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                  }}
                >
                  {tag}
                </button>
              );
            })}
          </HorizontalScrollMenu>

          {/* Category Selector including integrated Online Doa Pilihan */}
          {needFilter === 'Semua' && !doaQuery.trim() && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {doaCategoriesWithOnline.map((cat) => {
                const active = doaCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setDoaCategoryId(cat.id)}
                    className="nashira-tap rounded-2xl border p-2.5 text-left cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface)',
                      borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color: active ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold truncate">{cat.label}</span>
                      <span className="text-[11px] font-bold tabular-nums opacity-80">
                        {cat.targetCount}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {doaLoading && (
            <div className="rounded-3xl border p-4 space-y-2" style={{ borderColor: 'var(--nashira-outline)' }}>
              <div className="text-xs font-semibold">Menyelaraskan koleksi doa tambahan...</div>
              <Android17ProgressBar indeterminate height="md" showEndDot={false} />
            </div>
          )}

          {doaError && !doaLoading && onlineDoaItems.length === 0 && (
            <div
              className="rounded-3xl border p-3.5 flex items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--nashira-surface-container-low)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center gap-2 text-xs min-w-0">
                <WifiOff className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
                <span className="truncate">{doaError}</span>
              </div>
              <button
                type="button"
                onClick={() => void fetchOnlineDoa()}
                className="min-h-[34px] px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                style={{ backgroundColor: 'var(--nashira-primary)', color: 'var(--nashira-on-primary)' }}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Muat Ulang</span>
              </button>
            </div>
          )}

          {/* Filtered Doa Cards */}
          <div className="space-y-2.5">
            {filteredDoaNuList.map((doa) => (
              <button
                key={doa.id}
                type="button"
                onClick={() => setSelectedDoaId(doa.id)}
                className="nashira-tap w-full rounded-3xl border p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm truncate">{doa.title}</span>
                    {completedMap[doa.id] && (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                    )}
                  </div>
                  <p className="text-xs line-clamp-1" style={{ color: 'var(--nashira-text-muted)' }}>
                    {doa.categoryLabel} · {doa.translation}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: 88 Wirid (8 Kategori NU + Link ke Li Khamsatun) */}
      {tab === 'wirid' && (
        <div className="space-y-4">
          <div className="relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--nashira-text-muted)' }}
            />
            <input
              type="search"
              value={wiridQuery}
              onChange={(e) => setWiridQuery(e.target.value)}
              placeholder="Cari dari 93 wirid (Wirdul Latif, Ratib al-Haddad, Hizib Nashr, Istighotsah)..."
              aria-label="Cari wirid"
              className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </div>

          {!wiridQuery.trim() && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {WIRID_NU_CATEGORIES.map((cat) => {
                const active = wiridCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setWiridCategoryId(cat.id)}
                    className="nashira-tap rounded-2xl border p-2.5 text-left cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface)',
                      borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color: active ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold truncate">{cat.label}</span>
                      <span className="text-[11px] font-bold tabular-nums opacity-80">
                        {cat.targetCount}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {onOpenShalawatItem && wiridCategoryId === 'shalawat' && (
            <button
              type="button"
              onClick={() => onOpenShalawatItem('shl_35_li_khamsatun')}
              className="nashira-tap w-full rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
              style={{
                backgroundColor: 'rgb(calc(var(--nashira-primary-container-r)*0.35 + var(--nashira-surface-r)*0.65), calc(var(--nashira-primary-container-g)*0.35 + var(--nashira-surface-g)*0.65), calc(var(--nashira-primary-container-b)*0.35 + var(--nashira-surface-b)*0.65))',
                borderColor: 'var(--nashira-primary)',
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Feather className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">Qasidah Li Khamsatun Uthfii Biha</div>
                  <div className="text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    Tawassul 5 sosok suci Ahlul Bait (Nabi, Ali, Fatimah, Hasan, Husain)
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            </button>
          )}

          <div className="space-y-2.5">
            {filteredWiridList.map((wirid) => (
              <button
                key={wirid.id}
                type="button"
                onClick={() => setSelectedWiridId(wirid.id)}
                className="nashira-tap w-full rounded-3xl border p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="font-bold text-sm truncate">{wirid.title}</div>
                  <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {wirid.composerOrSource} · {wirid.recommendedTime}
                  </div>
                </div>
                <span
                  className="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 tabular-nums"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  {wirid.repeatLabel}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
