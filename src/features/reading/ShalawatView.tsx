import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Play,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { BookmarkItem, ReadingPreferences } from '../../../shared/domain/models';
import { ContinuousReader, type ReadableSectionItem } from '../../components/ContinuousReader';
import { useAppStrings } from '../../data/i18n';
import type { AppLanguageCode } from '../../data/languages';
import {
  SHALAWAT_CATEGORIES,
  buildShalawatFromDraft,
  parseShalawatImportText,
  type ShalawatCategory,
  type ShalawatItem,
} from '../../data/shalawatData';

interface ShalawatViewProps {
  items: ShalawatItem[];
  onAddShalawat: (created: ShalawatItem[]) => void;
  onDeleteCustomShalawat: (id: string) => void;
  selectedShalawatId: string | null;
  onSelectShalawat: (id: string | null) => void;
  prefs: ReadingPreferences;
  onUpdatePrefs: (next: ReadingPreferences) => void;
  bookmarks: BookmarkItem[];
  onToggleBookmark: (item: ReadableSectionItem, parentTitle: string) => void;
  onOpenPreferences: () => void;
  fullscreen: boolean;
  onToggleFullscreen: (next: boolean) => void;
  language: AppLanguageCode;
}

export function ShalawatView({
  items,
  onAddShalawat,
  onDeleteCustomShalawat,
  selectedShalawatId,
  onSelectShalawat,
  prefs,
  onUpdatePrefs,
  bookmarks,
  onToggleBookmark,
  onOpenPreferences,
  fullscreen,
  onToggleFullscreen,
  language,
}: ShalawatViewProps) {
  const t = useAppStrings(language);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ShalawatCategory>('Semua');
  const [activeVerseIdx, setActiveVerseIdx] = useState(0);
  const [autoAudioToken, setAutoAudioToken] = useState(0);

  // + Tambah Custom Shalawat modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftAltName, setDraftAltName] = useState('');
  const [draftCount, setDraftCount] = useState('1× / 3×');
  const [draftVirtue, setDraftVirtue] = useState('');
  const [draftCategory, setDraftCategory] = useState<ShalawatCategory>('Harian');
  const [draftArabic, setDraftArabic] = useState('');
  const [draftLatin, setDraftLatin] = useState('');
  const [draftTranslation, setDraftTranslation] = useState('');

  // Impor JSON / Teks modal state
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importRawText, setImportRawText] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!addModalOpen && !importModalOpen) return;
    const onHandleBack = (ev: Event) => {
      if (addModalOpen) {
        ev.preventDefault();
        setAddModalOpen(false);
        return;
      }
      if (importModalOpen) {
        ev.preventDefault();
        setImportModalOpen(false);
      }
    };
    window.addEventListener('nashira-handle-back', onHandleBack);
    return () => window.removeEventListener('nashira-handle-back', onHandleBack);
  }, [addModalOpen, importModalOpen]);

  const selectedShalawat = useMemo(
    () => (selectedShalawatId ? items.find((item) => item.id === selectedShalawatId) ?? null : null),
    [items, selectedShalawatId]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== 'Semua' && !item.categories.includes(selectedCategory)) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.altName.toLowerCase().includes(q) ||
        item.virtueSummary.toLowerCase().includes(q) ||
        item.verses.some(
          (v) =>
            v.latin.toLowerCase().includes(q) ||
            v.translation.toLowerCase().includes(q) ||
            v.arabic.includes(searchQuery.trim())
        )
      );
    });
  }, [items, searchQuery, selectedCategory]);

  const catLabels: Record<'Semua' | ShalawatCategory, string> = {
    Semua: t.shalawat.allCat,
    Harian: t.shalawat.catHarian,
    Maulid: t.shalawat.catMaulid,
    Tahlil: t.shalawat.catTahlil,
    Doa: t.shalawat.catDoa,
    'Mahallul Qiyam': t.shalawat.catMahallulQiyam,
  };

  const selectedShalawatReadableItems: ReadableSectionItem[] = useMemo(() => {
    if (!selectedShalawat) return [];
    return selectedShalawat.verses.map((v) => ({
      id: v.id,
      sequence: v.sequence,
      title: v.title,
      sectionCategory: v.sectionCategory,
      arabic: v.arabic,
      latin: v.latin,
      translation: v.translation,
      notes: v.notes ?? selectedShalawat.virtueSummary,
    }));
  }, [selectedShalawat]);

  // Reader View when a Shalawat card is opened
  if (selectedShalawat) {
    return (
      <ContinuousReader
        categoryKey="shalawat"
        title={selectedShalawat.title}
        subtitle={`${selectedShalawat.altName} · ${t.shalawat.recCountPrefix}: ${selectedShalawat.recommendedCount}`}
        items={selectedShalawatReadableItems}
        activeIndex={activeVerseIdx}
        onSelectIndex={(idx) => setActiveVerseIdx(idx)}
        prefs={prefs}
        onUpdatePrefs={onUpdatePrefs}
        bookmarks={bookmarks}
        onToggleBookmark={(item) => onToggleBookmark(item, selectedShalawat.title)}
        onOpenPreferences={onOpenPreferences}
        fullscreen={fullscreen}
        onToggleFullscreen={onToggleFullscreen}
        language={language}
        autoStartAudioToken={autoAudioToken}
        onBackFromShalawat={() => {
          onToggleFullscreen(false);
          setActiveVerseIdx(0);
          onSelectShalawat(null);
        }}
      />
    );
  }

  // Library View (Original Android 17 Material You Design with Squircle Numbers & Calligraphy Snippets)
  return (
    <div className="space-y-5">
      {/* Header + Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.shalawat.pageTitle}</h1>
          <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.shalawat.pageSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="nashira-tap min-h-[42px] px-4 py-2 rounded-full border text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <Upload className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
            <span>{t.shalawat.importBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="nashira-tap min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            <Plus className="w-4 h-4" />
            <span>{t.shalawat.addBtn.replace(/^\+\s*/, '')}</span>
          </button>
        </div>
      </div>

      {/* Instant Search Bar */}
      <div
        className="rounded-2xl border px-3.5 py-2.5 flex items-center gap-2.5"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-1)',
        }}
      >
        <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.shalawat.searchPlaceholder}
          className="w-full bg-transparent text-sm outline-none"
          style={{ color: 'var(--nashira-text)' }}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Hapus pencarian"
            className="p-1 cursor-pointer"
            style={{ color: 'var(--nashira-text-muted)' }}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Interactive Category Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {SHALAWAT_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className="nashira-tap min-h-[38px] px-4 py-1.5 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: active
                  ? 'var(--nashira-primary)'
                  : 'var(--nashira-surface)',
                borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
              }}
            >
              {catLabels[cat]}
            </button>
          );
        })}
      </div>

      {/* Original Material You Squircle Shalawat Cards */}
      {filteredItems.length === 0 ? (
        <div
          className="rounded-3xl border p-8 text-center space-y-2"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <BookOpen className="w-8 h-8 mx-auto" style={{ color: 'var(--nashira-text-muted)' }} />
          <div className="font-semibold text-base">{t.shalawat.emptySearchTitle}</div>
          <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.shalawat.emptySearchDesc}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-3xl border p-5 flex flex-col justify-between gap-4 transition-colors"
              style={{
                backgroundColor:
                  idx % 2 === 0
                    ? 'var(--nashira-surface)'
                    : 'var(--nashira-surface-container-low)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: 'var(--nashira-elevation-1)',
              }}
            >
              {/* Top Section: Android 17 Squircle Badge + Arabic Calligraphy Snippet */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    {/* Android 17 Squircle Number Badge */}
                    <div
                      className="w-11 h-11 rounded-[28%] flex items-center justify-center font-bold text-sm tabular-nums shrink-0 border"
                      style={{
                        backgroundColor: 'var(--nashira-primary-container)',
                        borderColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary-container)',
                      }}
                    >
                      {item.numberLabel}
                    </div>

                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveVerseIdx(0);
                          onSelectShalawat(item.id);
                        }}
                        className="text-left cursor-pointer hover:underline"
                      >
                        <h2 className="font-bold text-base leading-snug">{item.title}</h2>
                      </button>
                      <div className="text-xs font-semibold mt-0.5 truncate" style={{ color: 'var(--nashira-primary)' }}>
                        {item.altName}
                      </div>
                    </div>
                  </div>

                  {/* Calligraphy Snippet */}
                  <div
                    dir="rtl"
                    className="font-arabic text-sm sm:text-base font-bold text-right max-w-[140px] leading-relaxed shrink-0"
                    style={{ color: 'var(--nashira-primary)' }}
                  >
                    {item.arabicSnippet}
                  </div>
                </div>

                {/* Virtue Summary */}
                <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                  {item.virtueSummary}
                </p>
              </div>

              {/* Footer Metadata & Action Controls */}
              <div
                className="pt-3 border-t flex flex-wrap items-center justify-between gap-2"
                style={{ borderColor: 'var(--nashira-outline)' }}
              >
                <div className="text-[11px] font-medium truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.shalawat.recCountPrefix}: <strong style={{ color: 'var(--nashira-text)' }}>{item.recommendedCount}</strong> ·{' '}
                  {item.categories.join(' · ')} · {t.shalawat.versesCount(item.verses.length)}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {item.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomShalawat(item.id)}
                      aria-label={`Hapus ${item.title}`}
                      className="nashira-tap min-h-[36px] min-w-[36px] rounded-full border flex items-center justify-center cursor-pointer"
                      style={{
                        borderColor: 'var(--nashira-outline)',
                        color: 'var(--nashira-text-muted)',
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setActiveVerseIdx(0);
                      onSelectShalawat(item.id);
                    }}
                    className="nashira-tap min-h-[36px] px-3.5 py-1.5 rounded-full border text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    Baca Utuh
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveVerseIdx(0);
                      setAutoAudioToken((prev) => prev + 1);
                      onSelectShalawat(item.id);
                    }}
                    className="nashira-tap min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{t.shalawat.playAudioBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: + Tambah Shalawat Kustom */}
      {addModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tambah Shalawat Kustom"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.52)' }}
          onClick={() => setAddModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!draftTitle.trim() || (!draftArabic.trim() && !draftLatin.trim())) return;
              const created = buildShalawatFromDraft({
                title: draftTitle,
                altName: draftAltName,
                arabicText: draftArabic,
                latinText: draftLatin,
                translationText: draftTranslation,
                virtueSummary: draftVirtue,
                recommendedCount: draftCount,
                categories: [draftCategory],
                existingCount: items.length,
              });
              onAddShalawat([created]);
              setDraftTitle('');
              setDraftAltName('');
              setDraftVirtue('');
              setDraftArabic('');
              setDraftLatin('');
              setDraftTranslation('');
              setAddModalOpen(false);
            }}
            className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl border p-5 sm:p-6 space-y-4"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-3)',
            }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Tambah Shalawat Kustom</h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Tutup"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold">Judul Shalawat *</span>
                <input
                  required
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Contoh: Shalawat Nahdliyah"
                  className="w-full min-h-[40px] px-3 rounded-xl border bg-transparent"
                  style={{ borderColor: 'var(--nashira-outline)' }}
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-semibold">Nama Lain / Keterangan</span>
                  <input
                    value={draftAltName}
                    onChange={(e) => setDraftAltName(e.target.value)}
                    placeholder="Contoh: Syair KH. Hasan"
                    className="w-full min-h-[40px] px-3 rounded-xl border bg-transparent"
                    style={{ borderColor: 'var(--nashira-outline)' }}
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-semibold">Kategori</span>
                  <select
                    value={draftCategory}
                    onChange={(e) => setDraftCategory(e.target.value as ShalawatCategory)}
                    className="w-full min-h-[40px] px-3 rounded-xl border bg-transparent"
                    style={{ borderColor: 'var(--nashira-outline)' }}
                  >
                    <option value="Harian">Harian</option>
                    <option value="Maulid">Maulid</option>
                    <option value="Tahlil">Tahlil</option>
                    <option value="Doa">Doa</option>
                    <option value="Mahallul Qiyam">Mahallul Qiyam</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-semibold">Anjuran Hitungan</span>
                  <input
                    value={draftCount}
                    onChange={(e) => setDraftCount(e.target.value)}
                    placeholder="1× / 3× / 11×"
                    className="w-full min-h-[40px] px-3 rounded-xl border bg-transparent"
                    style={{ borderColor: 'var(--nashira-outline)' }}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold">Ringkasan Keutamaan</span>
                  <input
                    value={draftVirtue}
                    onChange={(e) => setDraftVirtue(e.target.value)}
                    placeholder="Keutamaan singkat…"
                    className="w-full min-h-[40px] px-3 rounded-xl border bg-transparent"
                    style={{ borderColor: 'var(--nashira-outline)' }}
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-semibold">Teks Arab (pisahkan bait dengan baris kosong)</span>
                <textarea
                  rows={3}
                  dir="rtl"
                  value={draftArabic}
                  onChange={(e) => setDraftArabic(e.target.value)}
                  placeholder="اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ..."
                  className="w-full p-3 rounded-xl border bg-transparent font-arabic text-base"
                  style={{ borderColor: 'var(--nashira-outline)' }}
                />
              </label>

              <label className="block space-y-1">
                <span className="font-semibold">Transliterasi Latin *</span>
                <textarea
                  required={!draftArabic.trim()}
                  rows={2}
                  value={draftLatin}
                  onChange={(e) => setDraftLatin(e.target.value)}
                  placeholder="Allaahumma shalli 'alaa sayyidinaa Muhammad..."
                  className="w-full p-3 rounded-xl border bg-transparent"
                  style={{ borderColor: 'var(--nashira-outline)' }}
                />
              </label>

              <label className="block space-y-1">
                <span className="font-semibold">Terjemahan Bahasa Indonesia</span>
                <textarea
                  rows={2}
                  value={draftTranslation}
                  onChange={(e) => setDraftTranslation(e.target.value)}
                  placeholder="Ya Allah limpahkanlah shalawat…"
                  className="w-full p-3 rounded-xl border bg-transparent"
                  style={{ borderColor: 'var(--nashira-outline)' }}
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="min-h-[40px] px-4 rounded-xl border text-xs font-medium cursor-pointer"
                style={{ borderColor: 'var(--nashira-outline)' }}
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-5 rounded-xl text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                Simpan Shalawat
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Impor JSON / Teks */}
      {importModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Impor Shalawat"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.52)' }}
          onClick={() => setImportModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border p-5 sm:p-6 space-y-4"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-3)',
            }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Impor Shalawat (JSON / Teks)</h2>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                aria-label="Tutup"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              Tempel array JSON atau format baris: <code>Judul | Arab | Latin | Terjemahan</code>.
            </p>

            <textarea
              rows={5}
              value={importRawText}
              onChange={(e) => setImportRawText(e.target.value)}
              placeholder={'Contoh:\nShalawat Busyro | اَللّٰهُمَّ صَلِّ وَسَلِّمْ عَلٰى سَيِّدِنَا مُحَمَّدٍ صَاحِبِ الْبُشْرٰى | Allaahumma shalli wa sallim... | Ya Allah limpahkanlah shalawat...'}
              className="w-full p-3 rounded-xl border bg-transparent text-xs"
              style={{ borderColor: 'var(--nashira-outline)' }}
            />

            {importFeedback && (
              <p className="text-xs font-medium" style={{ color: 'var(--nashira-primary)' }}>
                {importFeedback}
              </p>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="min-h-[40px] px-4 rounded-xl border text-xs font-medium cursor-pointer"
                style={{ borderColor: 'var(--nashira-outline)' }}
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  const parsed = parseShalawatImportText(importRawText, items.length);
                  if (parsed.length === 0) {
                    setImportFeedback('Format belum dikenali. Gunakan JSON valid atau Judul | Arab | Latin.');
                    return;
                  }
                  onAddShalawat(parsed);
                  setImportRawText('');
                  setImportFeedback(`${parsed.length} shalawat berhasil diimpor!`);
                  window.setTimeout(() => {
                    setImportFeedback(null);
                    setImportModalOpen(false);
                  }, 600);
                }}
                className="min-h-[40px] px-5 rounded-xl text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                Proses Impor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
