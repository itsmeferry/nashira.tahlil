import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronRight,
  FileText,
  Layers,
  MessageCircleHeart,
  Mic,
  Play,
  ScrollText,
  Search,
  SlidersHorizontal,
  Square,
  Trash2,
} from 'lucide-react';
import {
  OFFICER_ROLE_METADATA,
  type BookmarkItem,
  type ContentCategory,
  type ContentRecord,
  type MajelisSessionConfig,
  type MajelisStageKey,
  type OfficerRoleKey,
  type ReadingPreferences,
} from '../../../shared/domain/models';
import { Android17Slider, Android17Switch } from '../../components/Android17Controls';
import { ContinuousReader, type ReadableSectionItem } from '../../components/ContinuousReader';
import { OfflineMurottalManagerPanel } from '../../components/OfflineMurottalManagerPanel';
import { useAppStrings } from '../../data/i18n';
import type { AppLanguageCode } from '../../data/languages';
import { PREVIEW_READING_CONTENT } from '../../data/readingContent';
import type { ShalawatItem } from '../../data/shalawatData';
import {
  QARI_OPTIONS,
  getReadingSectionCategory,
  previewQariVoice,
  resolveValidQariId,
  stopQariPreview,
  type QariId,
} from '../../services/recitationPlayer';

const ShalawatView = lazy(() => import('./ShalawatView').then((m) => ({ default: m.ShalawatView })));
const QuranView = lazy(() => import('./QuranView').then((m) => ({ default: m.QuranView })));
const DzikirDoaView = lazy(() => import('./DzikirDoaView').then((m) => ({ default: m.DzikirDoaView })));
const AsmaulHusnaView = lazy(() => import('./AsmaulHusnaView').then((m) => ({ default: m.AsmaulHusnaView })));
const MaulidView = lazy(() => import('./MaulidView').then((m) => ({ default: m.MaulidView })));
const CariAyatView = lazy(() => import('./CariAyatView').then((m) => ({ default: m.CariAyatView })));
const TahlilView = lazy(() => import('./TahlilView').then((m) => ({ default: m.TahlilView })));
const KhutbahView = lazy(() => import('./KhutbahView').then((m) => ({ default: m.KhutbahView })));

function BacaanViewFallback() {
  return (
    <div className="space-y-4 py-4 animate-pulse" aria-busy="true" aria-label="Memuat bacaan">
      <div
        className="h-24 rounded-3xl border"
        style={{
          backgroundColor: 'var(--nashira-surface-container)',
          borderColor: 'var(--nashira-outline)',
        }}
      />
      <div
        className="h-44 rounded-3xl border"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      />
    </div>
  );
}

export type ReadingSubView =
  | { type: 'role-select' }
  | { type: 'quran'; surahNumber?: number | null; ayahNumber?: number | null; juzNumber?: number | null }
  | { type: 'cari-ayat' }
  | { type: 'maulid'; bookId?: string | null }
  | {
      type: 'dzikir-doa';
      tab?: 'setelah-sholat' | 'pagi-petang' | 'doa-harian' | 'wirid';
      pagiPetangMode?: 'pagi' | 'petang' | null;
      categoryId?: string | null;
      itemId?: string | null;
    }
  | { type: 'asmaul-husna' }
  | { type: 'tahlil'; initialVersion?: 'ringkas' | 'lengkap' | 'kustom' }
  | { type: 'khutbah'; category?: 'jumat' | 'idul-fitri' | 'idul-adha'; khutbahId?: string | null }
  | { type: 'reader'; category: ContentCategory }
  | { type: 'shalawat'; selectedId: string | null }
  | { type: 'preferences' }
  | { type: 'bookmarks' };

const ROLE_ICONS: Record<OfficerRoleKey, typeof Mic> = {
  mc: Mic,
  yasin: BookOpen,
  tahlil: Layers,
  doa: MessageCircleHeart,
};

interface BacaanHubProps {
  language: AppLanguageCode;
  subView: ReadingSubView;
  onChangeSubView: (view: ReadingSubView) => void;
  indices: Record<ContentCategory, number>;
  onSelectIndex: (category: ContentCategory, nextIndex: number, record?: ContentRecord) => void;
  prefs: ReadingPreferences;
  onUpdatePrefs: (next: ReadingPreferences) => void;
  bookmarks: BookmarkItem[];
  onToggleBookmark: (record: ContentRecord) => void;
  onToggleGenericBookmark: (payload: {
    id: string;
    category: ContentCategory;
    title: string;
  }) => void;
  shalawatList: ShalawatItem[];
  onAddShalawat: (created: ShalawatItem[]) => void;
  onDeleteCustomShalawat: (id: string) => void;
  fullscreen: boolean;
  onToggleFullscreen: (next: boolean) => void;
  isDarkTheme?: boolean;
  onToggleDarkTheme?: () => void;
  onRegisterBackHandler?: (fn: (() => boolean) | null) => void;
  onContinuousReaderActiveChange?: (active: boolean) => void;
  onQuranReaderActiveChange?: (active: boolean) => void;
  onSubTitleChange?: (title: string | null) => void;
  quranSettingsSignal?: number;
  isActiveTab?: boolean;
  majelisSession?: MajelisSessionConfig | null;
  onChangeMajelisStage?: (stage: MajelisStageKey) => void;
  onExitMajelisSession?: () => void;
}

export function BacaanHub({
  language,
  subView,
  onChangeSubView,
  indices,
  onSelectIndex,
  prefs,
  onUpdatePrefs,
  bookmarks,
  onToggleBookmark,
  onToggleGenericBookmark,
  shalawatList,
  onAddShalawat,
  onDeleteCustomShalawat,
  fullscreen,
  onToggleFullscreen,
  isDarkTheme,
  onToggleDarkTheme,
  onRegisterBackHandler,
  onContinuousReaderActiveChange,
  onQuranReaderActiveChange,
  onSubTitleChange,
  quranSettingsSignal,
  isActiveTab = true,
  majelisSession = null,
  onChangeMajelisStage,
  onExitMajelisSession,
}: BacaanHubProps) {
  const t = useAppStrings(language);
  const [previewingQariId, setPreviewingQariId] = useState<QariId | null>(null);
  const [maulidReaderActive, setMaulidReaderActive] = useState(false);
  const [tahlilReaderActive, setTahlilReaderActive] = useState(false);
  const [quranReaderActive, setQuranReaderActive] = useState(false);

  useEffect(() => {
    const isOpen = subView.type === 'quran' && quranReaderActive;
    onQuranReaderActiveChange?.(isOpen);
    return () => onQuranReaderActiveChange?.(false);
  }, [onQuranReaderActiveChange, quranReaderActive, subView.type]);

  useEffect(() => {
    const active =
      subView.type === 'reader' ||
      (subView.type === 'quran' && quranReaderActive) ||
      (subView.type === 'shalawat' && subView.selectedId !== null) ||
      (subView.type === 'maulid' && maulidReaderActive) ||
      (subView.type === 'tahlil' && tahlilReaderActive);
    onContinuousReaderActiveChange?.(active);
    return () => onContinuousReaderActiveChange?.(false);
  }, [maulidReaderActive, onContinuousReaderActiveChange, quranReaderActive, subView, tahlilReaderActive]);

  useEffect(() => {
    if (
      subView.type !== 'dzikir-doa' &&
      subView.type !== 'khutbah' &&
      subView.type !== 'tahlil'
    ) {
      onSubTitleChange?.(null);
    }
  }, [onSubTitleChange, subView.type]);

  useEffect(() => {
    if (typeof window === 'undefined' || !isActiveTab) return;
    if (subView.type === 'quran' && subView.ayahNumber && subView.ayahNumber > 1) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [isActiveTab, subView]);

  useEffect(() => {
    return () => {
      onRegisterBackHandler?.(null);
      stopQariPreview();
    };
  }, [onRegisterBackHandler, subView.type]);

  const readerCategory = subView.type === 'reader' ? subView.category : 'yasin';
  const readableItems: ReadableSectionItem[] = useMemo(() => {
    const list = PREVIEW_READING_CONTENT[readerCategory];
    return list.map((rec) => ({
      id: rec.id,
      sequence: rec.sequence,
      title: rec.title,
      sectionCategory: getReadingSectionCategory(readerCategory, rec.sequence),
      arabic: rec.arabic,
      latin: rec.latin,
      translation: rec.translation,
      notes: rec.notes,
      repeatCount: rec.repeatCount,
    }));
  }, [readerCategory]);

  const handleToggleQariPreview = (qId: QariId) => {
    if (previewingQariId === qId) {
      stopQariPreview();
      setPreviewingQariId(null);
      return;
    }
    setPreviewingQariId(qId);
    void previewQariVoice(qId, () => {
      setPreviewingQariId((cur) => (cur === qId ? null : cur));
    });
  };

  const roleLabels: Record<OfficerRoleKey, string> = {
    mc: t.beranda.cardMcTitle,
    yasin: t.beranda.cardYasinTitle,
    tahlil: t.beranda.cardTahlilTitle,
    doa: t.beranda.cardDoaTitle,
  };

  // Hub — Role & Shalawat Selection
  if (subView.type === 'role-select') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t.bacaan.roleSelectTitle}</h1>
            <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
              {t.bacaan.roleSelectSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onChangeSubView({ type: 'bookmarks' })}
              className="min-h-[44px] px-4 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              <Bookmark className="w-4 h-4" />
              <span className="tabular-nums">{t.bacaan.bookmarksBtn(bookmarks.length)}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeSubView({ type: 'preferences' })}
              className="min-h-[44px] px-4 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{t.bacaan.preferencesBtn}</span>
            </button>
          </div>
        </div>

        {/* Core Islamic Companion Library Banner Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <button
            type="button"
            onClick={() => onChangeSubView({ type: 'quran', surahNumber: null })}
            className="nashira-tap rounded-3xl border p-4 sm:p-5 text-left flex items-center justify-between gap-3 cursor-pointer"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--nashira-primary-container) 50%, var(--nashira-surface))',
              borderColor: 'var(--nashira-primary)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                dir="rtl"
                lang="ar"
                className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 font-arabic text-base font-bold"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  borderColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                قرآن
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm sm:text-base truncate">{t.bacaan.quranBannerTitle}</div>
                <p className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.bacaan.quranBannerDesc}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
          </button>

          <button
            type="button"
            onClick={() => onChangeSubView({ type: 'dzikir-doa', tab: 'setelah-sholat' })}
            className="nashira-tap rounded-3xl border p-4 sm:p-5 text-left flex items-center justify-between gap-3 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                dir="rtl"
                lang="ar"
                className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 font-arabic text-base font-bold"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  borderColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                ذِكْر
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm sm:text-base truncate">{t.bacaan.wiridDoaBannerTitle}</div>
                <p className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.bacaan.wiridDoaBannerDesc}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
          </button>

          <button
            type="button"
            onClick={() => onChangeSubView({ type: 'asmaul-husna' })}
            className="nashira-tap rounded-3xl border p-4 sm:p-5 text-left flex items-center justify-between gap-3 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                dir="rtl"
                lang="ar"
                className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 font-arabic text-base font-bold"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  borderColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                حسنى
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm sm:text-base truncate">{t.bacaan.husnaBannerTitle}</div>
                <p className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.bacaan.husnaBannerDesc}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
          </button>
        </div>

        {/* Maulid, Cari Ayat & Khutbah Quick Library */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <button
            type="button"
            onClick={() => onChangeSubView({ type: 'maulid', bookId: null })}
            className="nashira-tap rounded-3xl border p-4 sm:p-5 text-left flex items-center justify-between gap-3 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  borderColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <ScrollText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm sm:text-base truncate">{t.bacaan.maulidBannerTitle}</div>
                <p className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.bacaan.maulidBannerDesc}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
          </button>

          <button
            type="button"
            onClick={() => onChangeSubView({ type: 'cari-ayat' })}
            className="nashira-tap rounded-3xl border p-4 sm:p-5 text-left flex items-center justify-between gap-3 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  borderColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <Search className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm sm:text-base truncate">{t.bacaan.cariAyatBannerTitle}</div>
                <p className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.bacaan.cariAyatBannerDesc}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
          </button>

          <button
            type="button"
            onClick={() => onChangeSubView({ type: 'khutbah', category: 'jumat' })}
            className="nashira-tap rounded-3xl border p-4 sm:p-5 text-left flex items-center justify-between gap-3 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  borderColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm sm:text-base truncate">{t.bacaan.khutbahBannerTitle}</div>
                <p className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.bacaan.khutbahBannerDesc}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
          </button>
        </div>

        {/* Highlight Banner for Shalawat Masyhur (14+ + Custom & Audio) */}
        <button
          type="button"
          onClick={() => onChangeSubView({ type: 'shalawat', selectedId: null })}
          className="w-full rounded-3xl border p-5 flex items-center justify-between gap-4 text-left cursor-pointer transition-transform active:scale-[0.99]"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--nashira-primary-container) 32%, var(--nashira-surface))',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="flex items-center gap-4 min-w-0">
            <div
              dir="rtl"
              className="w-12 h-12 rounded-[26%] border flex items-center justify-center shrink-0 font-arabic text-lg font-bold"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                borderColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              ﷺ
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="font-bold text-base">{t.bacaan.shalawatCardTitle}</div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                {t.bacaan.shalawatCardDesc(shalawatList.length)}
              </p>
            </div>
          </div>
          <span
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 shrink-0"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            <span>{t.bacaan.shalawatOpenBtn}</span>
            <ChevronRight className="w-4 h-4" />
          </span>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(Object.keys(OFFICER_ROLE_METADATA) as OfficerRoleKey[]).map((roleKey) => {
            const meta = OFFICER_ROLE_METADATA[roleKey];
            const Icon = ROLE_ICONS[roleKey];
            const total = PREVIEW_READING_CONTENT[roleKey].length;
            const currentPos = (indices[roleKey] ?? 0) + 1;
            return (
              <button
                key={roleKey}
                type="button"
                onClick={() =>
                  roleKey === 'tahlil'
                    ? onChangeSubView({ type: 'tahlil' })
                    : onChangeSubView({ type: 'reader', category: roleKey })
                }
                className="rounded-2xl border p-5 flex items-center justify-between gap-4 text-left cursor-pointer transition-transform active:scale-[0.99]"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                  boxShadow: 'var(--nashira-elevation-1)',
                }}
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--nashira-primary-container)',
                      color: 'var(--nashira-on-primary-container)',
                    }}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="font-semibold text-base">
                      {roleKey === 'tahlil' ? t.bacaan.tahlilCardTitle : roleLabels[roleKey]}
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                      {roleKey === 'tahlil' ? t.bacaan.tahlilCardDesc : meta.description}
                    </p>
                    <p className="text-xs font-medium tabular-nums" style={{ color: 'var(--nashira-primary)' }}>
                      {roleKey === 'tahlil'
                        ? t.bacaan.tahlilCardMeta
                        : t.bacaan.savedPosition(currentPos, total)}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (subView.type === 'quran') {
    return (
      <Suspense fallback={<BacaanViewFallback />}>
        <QuranView
          language={language}
          prefs={prefs}
          onUpdatePrefs={onUpdatePrefs}
          isDarkTheme={isDarkTheme}
          onToggleDarkTheme={onToggleDarkTheme}
          bookmarks={bookmarks}
          onToggleBookmark={(payload) => onToggleGenericBookmark(payload)}
          initialSurahNumber={subView.surahNumber ?? null}
          initialAyahNumber={subView.ayahNumber ?? null}
          initialJuzNumber={subView.juzNumber ?? null}
          onOpenCariAyat={() => onChangeSubView({ type: 'cari-ayat' })}
          onBack={() => onChangeSubView({ type: 'role-select' })}
          onRegisterBackHandler={onRegisterBackHandler}
          onReaderActiveChange={setQuranReaderActive}
          settingsOpenSignal={quranSettingsSignal}
          isActiveTab={isActiveTab}
        />
      </Suspense>
    );
  }

  if (subView.type === 'cari-ayat') {
    return (
      <Suspense fallback={<BacaanViewFallback />}>
        <CariAyatView
          onOpenQuranAyah={(surahNumber, ayahNumber) =>
            onChangeSubView({ type: 'quran', surahNumber, ayahNumber: ayahNumber ?? null })
          }
          onOpenJuz={(juzNumber) =>
            onChangeSubView({ type: 'quran', surahNumber: null, juzNumber })
          }
          onOpenMaulidBook={(bookId) => onChangeSubView({ type: 'maulid', bookId })}
          onOpenDzikirTab={() => onChangeSubView({ type: 'dzikir-doa', tab: 'doa-harian' })}
          onBack={() => onChangeSubView({ type: 'role-select' })}
        />
      </Suspense>
    );
  }

  if (subView.type === 'maulid') {
    return (
      <Suspense fallback={<BacaanViewFallback />}>
        <MaulidView
          language={language}
          prefs={prefs}
          onUpdatePrefs={onUpdatePrefs}
          bookmarks={bookmarks}
          onToggleBookmark={(payload) => onToggleGenericBookmark(payload)}
          onOpenPreferences={() => onChangeSubView({ type: 'preferences' })}
          fullscreen={fullscreen}
          onToggleFullscreen={onToggleFullscreen}
          initialBookId={subView.bookId ?? null}
          onBack={() => onChangeSubView({ type: 'role-select' })}
          onOpenShalawat={() => onChangeSubView({ type: 'shalawat', selectedId: null })}
          onRegisterBackHandler={onRegisterBackHandler}
          onReaderHeaderActiveChange={setMaulidReaderActive}
        />
      </Suspense>
    );
  }

  if (subView.type === 'dzikir-doa') {
    return (
      <Suspense fallback={<BacaanViewFallback />}>
        <DzikirDoaView
          prefs={prefs}
          onUpdatePrefs={onUpdatePrefs}
          initialTab={subView.tab ?? 'setelah-sholat'}
          initialPagiPetangMode={subView.pagiPetangMode ?? null}
          initialCategoryId={subView.categoryId ?? null}
          initialItemId={subView.itemId ?? null}
          bookmarks={bookmarks}
          onToggleBookmark={onToggleGenericBookmark}
          onOpenQuranSurah={(surahNo) => onChangeSubView({ type: 'quran', surahNumber: surahNo })}
          onOpenShalawatItem={(shalawatId) =>
            onChangeSubView({ type: 'shalawat', selectedId: shalawatId })
          }
          onBack={() => onChangeSubView({ type: 'role-select' })}
          onRegisterBackHandler={onRegisterBackHandler}
          onSubTitleChange={onSubTitleChange}
        />
      </Suspense>
    );
  }

  if (subView.type === 'tahlil') {
    return (
      <Suspense fallback={<BacaanViewFallback />}>
        <TahlilView
          initialVersion={subView.initialVersion}
          prefs={prefs}
          onUpdatePrefs={onUpdatePrefs}
          bookmarks={bookmarks}
          onToggleGenericBookmark={(payload) => onToggleGenericBookmark(payload)}
          onOpenPreferences={() => onChangeSubView({ type: 'preferences' })}
          fullscreen={fullscreen}
          onToggleFullscreen={onToggleFullscreen}
          language={language}
          onBack={() => onChangeSubView({ type: 'role-select' })}
          onRegisterBackHandler={onRegisterBackHandler}
          onReaderHeaderActiveChange={setTahlilReaderActive}
          onSubTitleChange={onSubTitleChange}
          majelisSession={majelisSession}
          onChangeMajelisStage={onChangeMajelisStage}
          onExitMajelisSession={onExitMajelisSession}
        />
      </Suspense>
    );
  }

  if (subView.type === 'khutbah') {
    return (
      <Suspense fallback={<BacaanViewFallback />}>
        <KhutbahView
          prefs={prefs}
          initialCategory={subView.category ?? 'jumat'}
          initialKhutbahId={subView.khutbahId ?? null}
          bookmarks={bookmarks}
          onToggleBookmark={(payload) => onToggleGenericBookmark(payload)}
          onBack={() => onChangeSubView({ type: 'role-select' })}
          onRegisterBackHandler={onRegisterBackHandler}
          onSubTitleChange={onSubTitleChange}
        />
      </Suspense>
    );
  }

  if (subView.type === 'asmaul-husna') {
    return (
      <Suspense fallback={<BacaanViewFallback />}>
        <AsmaulHusnaView
          prefs={prefs}
          onUpdatePrefs={onUpdatePrefs}
          onBack={() => onChangeSubView({ type: 'role-select' })}
        />
      </Suspense>
    );
  }

  // Shalawat Library & Reader View
  if (subView.type === 'shalawat') {
    return (
      <Suspense fallback={<BacaanViewFallback />}>
        <ShalawatView
          items={shalawatList}
          onAddShalawat={onAddShalawat}
          onDeleteCustomShalawat={onDeleteCustomShalawat}
          selectedShalawatId={subView.selectedId}
          onSelectShalawat={(id) => onChangeSubView({ type: 'shalawat', selectedId: id })}
          prefs={prefs}
          onUpdatePrefs={onUpdatePrefs}
          bookmarks={bookmarks}
          onToggleBookmark={(item, parentTitle) =>
            onToggleGenericBookmark({
              id: item.id,
              category: 'doa',
              title: `${parentTitle} · ${item.title}`,
            })
          }
          onOpenPreferences={() => onChangeSubView({ type: 'preferences' })}
          fullscreen={fullscreen}
          onToggleFullscreen={onToggleFullscreen}
          language={language}
        />
      </Suspense>
    );
  }

  // Reading & Audio Preferences View (SCR-011) — Material 3 Expressive Grouped Cards
  if (subView.type === 'preferences') {
    const toggleKey = (key: 'showArabic' | 'showLatin' | 'showTranslation') => {
      onUpdatePrefs({ ...prefs, [key]: !prefs[key] });
    };

    const latinPx = Math.round(18 * prefs.latinScale);
    const arabicPx = Math.round(28 * prefs.arabicScale);
    const transPx = Math.round(14.5 * prefs.translationScale);
    const currentAudioSpeed = prefs.audioSpeed ?? 1;
    const currentScrollSpeed = prefs.scrollSpeed ?? 1;
    const currentAutoFollow = prefs.autoFollow !== false;
    const currentAutoScroll = Boolean(prefs.autoScrollEnabled);
    const currentShowSurahPill = prefs.showSurahAudioPill !== false;
    const currentMiniPlayerBehavior = prefs.miniPlayerBehavior ?? 'playing-only';
    const currentDynamicWaveform = prefs.dynamicWaveformEnabled !== false;
    const currentQariId = resolveValidQariId(prefs.qariId);
    const scrollSpeedOptions = [0.5, 1, 1.5, 2] as const;
    const activeScrollIdx = Math.max(0, scrollSpeedOptions.indexOf(currentScrollSpeed as 0.5 | 1 | 1.5 | 2));

    const miniPlayerOptions: Array<{
      value: 'playing-only' | 'always-active' | 'off';
      label: string;
      desc: string;
    }> = [
      {
        value: 'playing-only',
        label: 'Saat Diputar (Auto-Hide)',
        desc: 'Otomatis sembunyi saat audio dijeda atau keluar halaman bacaan',
      },
      {
        value: 'always-active',
        label: 'Selalu Saat Aktif',
        desc: 'Tetap tampil selama sesi audio belum ditutup dengan tombol ×',
      },
      {
        value: 'off',
        label: 'Nonaktif',
        desc: 'Sembunyikan Mini Player di luar halaman Surat Yasin & Al-Qur’an',
      },
    ];

    return (
      <div className="max-w-3xl mx-auto space-y-5 pb-8">
        <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
          {t.bacaan.prefsSubtitle}
        </p>

        {/* Grup 1: Pemutar & Pill Audio */}
        <section
          aria-labelledby="prefs-group-player"
          className="rounded-3xl border p-5 sm:p-6 space-y-5"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="space-y-0.5">
            <h2 id="prefs-group-player" className="text-sm font-bold tracking-tight">
              Pemutar &amp; Pill Audio
            </h2>
            <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              Atur tampilan floating pill di halaman bacaan dan perilaku Mini Player global.
            </p>
          </div>

          <div
            className="rounded-2xl border divide-y overflow-hidden"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div
              className="px-4 py-3.5 flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold">Pill Audio di Halaman Surah</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                  Tampilkan floating pill di Surat Yasin &amp; Al-Qur’an
                </div>
              </div>
              <Android17Switch
                checked={currentShowSurahPill}
                ariaLabel="Pill Audio di Halaman Surah"
                onChange={(next) => onUpdatePrefs({ ...prefs, showSurahAudioPill: next })}
              />
            </div>

            <div
              className="px-4 py-3.5 flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold">Gelombang Suara Dinamis</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                  Animasi bar waveform mengikuti suara bacaan Qari secara real-time
                </div>
              </div>
              <Android17Switch
                checked={currentDynamicWaveform}
                ariaLabel="Gelombang Suara Dinamis"
                onChange={(next) => onUpdatePrefs({ ...prefs, dynamicWaveformEnabled: next })}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-semibold" style={{ color: 'var(--nashira-text)' }}>
              Perilaku Mini Player
            </div>
            <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label="Perilaku Mini Player">
              {miniPlayerOptions.map((opt) => {
                const selected = currentMiniPlayerBehavior === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onUpdatePrefs({ ...prefs, miniPlayerBehavior: opt.value })}
                    className="nashira-tap w-full rounded-2xl border px-4 py-3 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: selected
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface-container-low)',
                      borderColor: selected ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color: selected
                        ? 'var(--nashira-on-primary-container)'
                        : 'var(--nashira-text)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold leading-snug">{opt.label}</div>
                      <div
                        className="text-[11px] leading-snug mt-0.5"
                        style={{
                          color: selected
                            ? 'var(--nashira-on-primary-container)'
                            : 'var(--nashira-text-muted)',
                          opacity: selected ? 0.85 : 1,
                        }}
                      >
                        {opt.desc}
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className="w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0"
                      style={{
                        borderColor: selected ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      }}
                    >
                      {selected && (
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: 'var(--nashira-primary)' }}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Grup 2: Tampilan Bacaan & Subtitle */}
        <section
          aria-labelledby="prefs-group-reading"
          className="rounded-3xl border p-5 sm:p-6 space-y-5"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="space-y-0.5">
            <h2 id="prefs-group-reading" className="text-sm font-bold tracking-tight">
              Tampilan Bacaan &amp; Subtitle
            </h2>
            <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              Atur lapisan teks default, ukuran huruf, dan pratinjau langsung.
            </p>
          </div>

          <div
            className="rounded-2xl border divide-y overflow-hidden"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            {[
              {
                key: 'showArabic' as const,
                label: t.bacaan.prefsArabicLayer,
                desc: 'Tampilkan teks Arab Utsmani (RTL)',
              },
              {
                key: 'showLatin' as const,
                label: 'Transliterasi Latin',
                desc: 'Default tampilan subtitle Latin di seluruh bacaan',
              },
              {
                key: 'showTranslation' as const,
                label: 'Arti / Terjemahan',
                desc: 'Default tampilan arti ayat di seluruh bacaan',
              },
            ].map((item) => (
              <div
                key={item.key}
                className="px-4 py-3.5 flex items-center justify-between gap-3"
                style={{ borderColor: 'var(--nashira-outline)' }}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{item.label}</div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                    {item.desc}
                  </div>
                </div>
                <Android17Switch
                  checked={prefs[item.key]}
                  ariaLabel={item.label}
                  onChange={() => toggleKey(item.key)}
                />
              </div>
            ))}
          </div>

          <div className="space-y-4 pt-1">
            <h3 className="text-xs font-semibold">{t.bacaan.prefsFontHeading}</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="space-y-2 text-xs">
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

              <div className="space-y-2 text-xs">
                <div className="flex justify-between font-medium">
                  <span>Arab (RTL)</span>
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

              <div className="space-y-2 text-xs">
                <div className="flex justify-between font-medium">
                  <span>{t.bacaan.prefsTranslationLayer}</span>
                  <span className="tabular-nums font-bold" style={{ color: 'var(--nashira-primary)' }}>
                    {transPx}px
                  </span>
                </div>
                <Android17Slider
                  min={13}
                  max={22}
                  value={transPx}
                  ariaLabel="Ukuran huruf Terjemahan"
                  onChange={(val) =>
                    onUpdatePrefs({ ...prefs, translationScale: val / 15 })
                  }
                />
              </div>
            </div>
          </div>

          <div
            className="rounded-2xl border p-4 sm:p-5 space-y-2.5 text-center"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            {prefs.showArabic && (
              <p
                lang="ar"
                dir="rtl"
                className="font-arabic"
                style={{
                  fontSize: `${prefs.elderMode ? Math.max(36, arabicPx) : arabicPx}px`,
                }}
              >
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
              </p>
            )}
            {prefs.showLatin && (
              <p
                className="font-semibold"
                style={{
                  fontSize: `${prefs.elderMode ? Math.max(19, latinPx) : latinPx}px`,
                  color: 'var(--nashira-primary)',
                }}
              >
                Bismillaahir-rahmaanir-rahiim.
              </p>
            )}
            {prefs.showTranslation && (
              <p
                style={{
                  fontSize: `${prefs.elderMode ? Math.max(18, transPx) : transPx}px`,
                  color: 'var(--nashira-text-muted)',
                }}
              >
                Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang.
              </p>
            )}
          </div>

          <div
            className="rounded-2xl border divide-y overflow-hidden"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div
              className="px-4 py-3.5 flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.bacaan.prefsAutoFollow}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                  Ikuti ayat yang sedang dibacakan secara otomatis
                </div>
              </div>
              <Android17Switch
                checked={currentAutoFollow}
                ariaLabel={t.bacaan.prefsAutoFollow}
                onChange={(next) => onUpdatePrefs({ ...prefs, autoFollow: next })}
              />
            </div>

            <div
              className="px-4 py-3.5 flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold">Layar Tetap Menyala Saat Membaca</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                  Mencegah layar mati otomatis saat membaca Al-Qur’an, Yasin, dan Tahlil
                </div>
              </div>
              <Android17Switch
                checked={prefs.keepScreenOn !== false}
                ariaLabel="Layar Tetap Menyala Saat Membaca"
                onChange={(next) => onUpdatePrefs({ ...prefs, keepScreenOn: next })}
              />
            </div>

            <div
              className="px-4 py-3.5 flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold">Mode Ramah Lansia / Baca Bersama</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                  Perbesar huruf Arab (≥36px), Latin &amp; Terjemahan dengan bingkai kontras tinggi
                </div>
              </div>
              <Android17Switch
                checked={Boolean(prefs.elderMode)}
                ariaLabel="Mode Ramah Lansia"
                onChange={(nextElder) => {
                  onUpdatePrefs({
                    ...prefs,
                    elderMode: nextElder,
                    arabicScale: nextElder ? Math.max(prefs.arabicScale, 1.32) : prefs.arabicScale,
                    latinScale: nextElder ? Math.max(prefs.latinScale, 1.15) : prefs.latinScale,
                    translationScale: nextElder ? Math.max(prefs.translationScale, 1.2) : prefs.translationScale,
                  });
                }}
              />
            </div>
          </div>
        </section>

        {/* Grup 3: Qari Global, Kecepatan Putar & Auto-Scroll */}
        <section
          aria-labelledby="prefs-group-qari"
          className="rounded-3xl border p-5 sm:p-6 space-y-5"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="space-y-0.5">
            <h2 id="prefs-group-qari" className="text-sm font-bold tracking-tight">
              Qari Global &amp; Kecepatan Putar
            </h2>
            <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              Pilihan Qari dan tempo bacaan berlaku langsung pada Al-Qur’an &amp; Surat Yasin.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-semibold">Qari Global</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QARI_OPTIONS.map((qari) => {
                const selected = currentQariId === qari.id;
                const isPreviewing = previewingQariId === qari.id;
                return (
                  <div
                    key={qari.id}
                    className="rounded-2xl border px-3.5 py-3 flex items-center justify-between gap-2.5 transition-colors"
                    style={{
                      backgroundColor: selected
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface-container-low)',
                      borderColor: selected ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color: selected
                        ? 'var(--nashira-on-primary-container)'
                        : 'var(--nashira-text)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onUpdatePrefs({ ...prefs, qariId: qari.id })}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="font-bold text-xs sm:text-[13px] truncate">{qari.name}</div>
                      <div className="text-[11px] opacity-80 truncate mt-0.5">
                        {qari.style} · {qari.origin}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleQariPreview(qari.id)}
                      aria-label={isPreviewing ? `Hentikan contoh suara ${qari.name}` : `Dengarkan contoh suara ${qari.name}`}
                      title={isPreviewing ? 'Hentikan pratinjau' : 'Dengarkan suara Qari ini'}
                      className="w-8 h-8 rounded-full border flex items-center justify-center shrink-0 cursor-pointer nashira-tap"
                      style={{
                        backgroundColor: isPreviewing
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-surface)',
                        borderColor: isPreviewing
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-outline)',
                        color: isPreviewing
                          ? 'var(--nashira-on-primary)'
                          : 'var(--nashira-primary)',
                      }}
                    >
                      {isPreviewing ? (
                        <Square className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 text-xs pt-1">
            <div className="font-semibold">Kecepatan Putar</div>
            <div className="grid grid-cols-5 gap-2">
              {[0.5, 0.75, 1, 1.25, 1.5].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => onUpdatePrefs({ ...prefs, audioSpeed: spd })}
                  className="min-h-[42px] rounded-full border font-semibold tabular-nums cursor-pointer nashira-tap"
                  style={{
                    backgroundColor:
                      currentAudioSpeed === spd
                        ? 'var(--nashira-primary)'
                        : 'var(--nashira-surface-container-low)',
                    borderColor:
                      currentAudioSpeed === spd ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color:
                      currentAudioSpeed === spd ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                  }}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {/* Auto-Scroll Bacaan Card */}
          <div
            className="rounded-2xl border p-4 space-y-4"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div className="w-full flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.bacaan.prefsAutoScrollTitle}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.bacaan.prefsAutoScrollSwitch}
                </div>
              </div>
              <Android17Switch
                checked={currentAutoScroll}
                ariaLabel={t.bacaan.prefsAutoScrollTitle}
                onChange={(next) => onUpdatePrefs({ ...prefs, autoScrollEnabled: next })}
              />
            </div>

            <div className="space-y-2 pt-3 border-t text-xs" style={{ borderColor: 'var(--nashira-outline)' }}>
              <div className="font-semibold">{t.bacaan.prefsScrollSpeed}</div>
              <div
                className="relative grid grid-cols-4 rounded-full p-1 border overflow-hidden"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute top-1 bottom-1 rounded-full transition-all duration-200 ease-out"
                  style={{
                    left: '4px',
                    width: 'calc((100% - 8px) / 4)',
                    transform: `translateX(${activeScrollIdx * 100}%)`,
                    backgroundColor: 'var(--nashira-primary)',
                  }}
                />
                {scrollSpeedOptions.map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onUpdatePrefs({ ...prefs, scrollSpeed: spd })}
                    className="relative z-10 min-h-[36px] rounded-full font-semibold tabular-nums cursor-pointer text-center transition-colors"
                    style={{
                      color:
                        currentScrollSpeed === spd
                          ? 'var(--nashira-on-primary)'
                          : 'var(--nashira-text)',
                    }}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Grup 4: Unduhan Murottal Luring */}
        <section
          className="rounded-3xl border p-5 sm:p-6"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <OfflineMurottalManagerPanel qariId={currentQariId} />
        </section>
      </div>
    );
  }

  // Bookmarks Screen (SCR-020)
  if (subView.type === 'bookmarks') {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
          {t.bacaan.bookmarksSubtitle}
        </p>

        {bookmarks.length === 0 ? (
          <div
            className="rounded-2xl border p-8 text-center space-y-3"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <Bookmark className="w-8 h-8 mx-auto" style={{ color: 'var(--nashira-text-muted)' }} />
            <div className="font-semibold text-base">{t.bacaan.bookmarksEmptyTitle}</div>
            <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              {t.bacaan.bookmarksEmptyDesc}
            </p>
          </div>
        ) : (
          <div
            className="rounded-2xl border divide-y"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            {bookmarks.map((bmk) => (
              <div
                key={bmk.id}
                className="p-4 flex items-center justify-between gap-3"
                style={{ borderColor: 'var(--nashira-outline)' }}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (bmk.contentId.startsWith('quran_')) {
                      const parts = bmk.contentId.split('_');
                      const surahNo = parseInt(parts[1] ?? '1', 10);
                      onChangeSubView({
                        type: 'quran',
                        surahNumber: Number.isFinite(surahNo) ? surahNo : 1,
                      });
                      return;
                    }
                    if (bmk.contentId.startsWith('shl_')) {
                      const parentShalawat = shalawatList.find(
                        (s) => s.id === bmk.contentId || s.verses.some((v) => v.id === bmk.contentId)
                      );
                      if (parentShalawat) {
                        onChangeSubView({ type: 'shalawat', selectedId: parentShalawat.id });
                        return;
                      }
                    }
                    if (bmk.contentId.startsWith('maulid_') || bmk.contentId.startsWith('qasidah_')) {
                      const bookMatch = bmk.contentId.startsWith('qasidah_')
                        ? 'qasidah_li_khamsatun'
                        : bmk.contentId.split('_').slice(0, 2).join('_');
                      onChangeSubView({ type: 'maulid', bookId: bookMatch });
                      return;
                    }
                    if (bmk.contentId.startsWith('khutbah_')) {
                      onChangeSubView({ type: 'khutbah', khutbahId: bmk.contentId });
                      return;
                    }
                    if (bmk.contentId.startsWith('doa_nu_')) {
                      onChangeSubView({ type: 'dzikir-doa', tab: 'doa-harian', itemId: bmk.contentId });
                      return;
                    }
                    if (bmk.contentId.startsWith('wrd_')) {
                      onChangeSubView({ type: 'dzikir-doa', tab: 'wirid', itemId: bmk.contentId });
                      return;
                    }
                    if (
                      bmk.contentId.startsWith('tl_') ||
                      bmk.contentId.startsWith('tr_') ||
                      bmk.contentId.startsWith('tahlil_')
                    ) {
                      onChangeSubView({ type: 'tahlil' });
                      return;
                    }
                    const listForBmk = PREVIEW_READING_CONTENT[bmk.category];
                    const idx = listForBmk.findIndex((rec) => rec.id === bmk.contentId);
                    if (idx >= 0) {
                      onSelectIndex(bmk.category, idx, listForBmk[idx]);
                    }
                    onChangeSubView({ type: 'reader', category: bmk.category });
                  }}
                  className="text-left min-w-0 flex-1 cursor-pointer space-y-0.5"
                >
                  <div className="font-semibold text-sm truncate">{bmk.title}</div>
                  <div className="text-xs tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                    {OFFICER_ROLE_METADATA[bmk.category].label} · ID {bmk.contentId}
                  </div>
                </button>
                <button
                  type="button"
                  aria-label={`Hapus markah ${bmk.title}`}
                  onClick={() => {
                    onToggleGenericBookmark({
                      id: bmk.contentId,
                      category: bmk.category,
                      title: bmk.title,
                    });
                  }}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl cursor-pointer"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Reader View: MC, Yasin, Tahlil, Doa using ContinuousReader
  const category = subView.category;
  const list = PREVIEW_READING_CONTENT[category];

  const readerSubtitle =
    category === 'yasin'
      ? `${roleLabels.yasin} · ${list.length} ${t.beranda.ayahLabel.toLowerCase()} · Makkiyah`
      : `${roleLabels[category]} · ${list.length} ${category === 'mc' ? t.beranda.stageLabel.toLowerCase() : t.beranda.partLabel.toLowerCase()}`;

  return (
    <ContinuousReader
      categoryKey={category}
      title={roleLabels[category]}
      subtitle={readerSubtitle}
      items={readableItems}
      activeIndex={indices[category] ?? 0}
      onSelectIndex={(nextIdx) => {
        const rec = list[nextIdx];
        onSelectIndex(category, nextIdx, rec);
      }}
      prefs={prefs}
      onUpdatePrefs={onUpdatePrefs}
      bookmarks={bookmarks}
      onToggleBookmark={(item) => {
        const rec = list.find((r) => r.id === item.id);
        if (rec) onToggleBookmark(rec);
      }}
      onOpenPreferences={() => onChangeSubView({ type: 'preferences' })}
      fullscreen={fullscreen}
      onToggleFullscreen={onToggleFullscreen}
      language={language}
      isActiveTab={isActiveTab}
      majelisSession={majelisSession}
      onChangeMajelisStage={onChangeMajelisStage}
      onExitMajelisSession={onExitMajelisSession}
      onBack={() => {
        onToggleFullscreen(false);
        if (majelisSession && onExitMajelisSession) {
          onExitMajelisSession();
        } else {
          onChangeSubView({ type: 'role-select' });
        }
      }}
    />
  );
}
