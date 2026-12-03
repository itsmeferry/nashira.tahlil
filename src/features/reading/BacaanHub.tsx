import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronRight,
  Layers,
  Mic,
  Play,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import {
  OFFICER_ROLE_METADATA,
  type BookmarkItem,
  type ContentCategory,
  type ContentRecord,
  type OfficerRoleKey,
  type ReadingPreferences,
} from '../../../shared/domain/models';
import { Android17Slider } from '../../components/Android17Controls';
import { ContinuousReader, type ReadableSectionItem } from '../../components/ContinuousReader';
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
import { ShalawatView } from './ShalawatView';

export type ReadingSubView =
  | { type: 'role-select' }
  | { type: 'reader'; category: ContentCategory }
  | { type: 'shalawat'; selectedId: string | null }
  | { type: 'preferences' }
  | { type: 'bookmarks' };

const ROLE_ICONS: Record<OfficerRoleKey, typeof Mic> = {
  mc: Mic,
  yasin: BookOpen,
  tahlil: Layers,
  doa: Sparkles,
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
}: BacaanHubProps) {
  const t = useAppStrings(language);
  const [previewingQariId, setPreviewingQariId] = useState<QariId | null>(null);

  useEffect(() => {
    return () => {
      stopQariPreview();
    };
  }, [subView.type]);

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

        {/* Highlight Banner for Shalawat Masyhur (14+ + Custom & Audio) */}
        <button
          type="button"
          onClick={() => onChangeSubView({ type: 'shalawat', selectedId: null })}
          className="w-full rounded-3xl border p-5 flex items-center justify-between gap-4 text-left cursor-pointer transition-transform active:scale-[0.99]"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--nashira-primary-container) 45%, var(--nashira-surface))',
            borderColor: 'var(--nashira-primary)',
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
                onClick={() => onChangeSubView({ type: 'reader', category: roleKey })}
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
                    <div className="font-semibold text-base">{roleLabels[roleKey]}</div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                      {meta.description}
                    </p>
                    <p className="text-xs font-medium tabular-nums" style={{ color: 'var(--nashira-primary)' }}>
                      {t.bacaan.savedPosition(currentPos, total)}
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

  // Shalawat Library & Reader View
  if (subView.type === 'shalawat') {
    return (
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
    );
  }

  // Reading & Audio Preferences View (SCR-011)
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
    const currentQariId = resolveValidQariId(prefs.qariId);
    const scrollSpeedOptions = [0.5, 1, 1.5, 2] as const;
    const activeScrollIdx = Math.max(0, scrollSpeedOptions.indexOf(currentScrollSpeed as 0.5 | 1 | 1.5 | 2));

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.bacaan.prefsTitle}</h1>
          <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.bacaan.prefsSubtitle}
          </p>
        </div>

        <div
          className="rounded-3xl border p-6 space-y-6"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="space-y-3">
            <h2 className="text-sm font-semibold">{t.bacaan.prefsLayersHeading}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { key: 'showArabic' as const, label: t.bacaan.prefsArabicLayer },
                { key: 'showLatin' as const, label: t.bacaan.prefsLatinLayer },
                { key: 'showTranslation' as const, label: t.bacaan.prefsTranslationLayer },
              ].map((item) => {
                const active = prefs[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleKey(item.key)}
                    aria-pressed={active}
                    className="min-h-[48px] px-4 py-2.5 rounded-2xl border text-sm font-medium flex items-center justify-between gap-2 cursor-pointer"
                    style={{
                      backgroundColor: active
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface-container)',
                      borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color: active ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                    }}
                  >
                    <span>{item.label}</span>
                    <span className="text-xs">
                      {active ? t.bacaan.prefsActive : t.bacaan.prefsHidden}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t" style={{ borderColor: 'var(--nashira-outline)' }}>
            <h2 className="text-sm font-semibold">{t.bacaan.prefsFontHeading}</h2>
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

          {/* Auto-Scroll Bacaan Card (Android 17 Switch + Segmented Pill Speed) */}
          <div
            className="rounded-2xl border p-4 space-y-4"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <button
              type="button"
              role="switch"
              aria-checked={currentAutoScroll}
              onClick={() => onUpdatePrefs({ ...prefs, autoScrollEnabled: !currentAutoScroll })}
              className="w-full flex items-center justify-between gap-3 text-left cursor-pointer nashira-tap"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold">{t.bacaan.prefsAutoScrollTitle}</div>
                <div className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.bacaan.prefsAutoScrollSwitch}
                </div>
              </div>
              <span
                className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200"
                style={{
                  backgroundColor: currentAutoScroll
                    ? 'var(--nashira-primary)'
                    : 'var(--nashira-surface-high)',
                  borderColor: currentAutoScroll ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                }}
              >
                <span
                  className="inline-block h-5 w-5 rounded-full transition-transform duration-200"
                  style={{
                    transform: currentAutoScroll ? 'translateX(22px)' : 'translateX(3px)',
                    backgroundColor: currentAutoScroll
                      ? 'var(--nashira-on-primary)'
                      : 'var(--nashira-text-muted)',
                  }}
                />
              </span>
            </button>

            <div className="space-y-2 pt-2 border-t text-xs" style={{ borderColor: 'var(--nashira-outline)' }}>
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

          {/* Active Audio Recitation & Qira'ah Settings */}
          <div className="space-y-4 pt-2 border-t" style={{ borderColor: 'var(--nashira-outline)' }}>
            <h2 className="text-sm font-semibold">{t.bacaan.prefsAudioHeading}</h2>

            {/* Selectable Qira'ah / Qari Options with Live Voice Preview */}
            <div className="space-y-2 text-xs">
              <div className="font-medium">Pilihan Qira’ah / Qari Murottal</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {QARI_OPTIONS.map((qari) => {
                  const selected = currentQariId === qari.id;
                  const isPreviewing = previewingQariId === qari.id;
                  return (
                    <div
                      key={qari.id}
                      className="rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2.5 transition-colors"
                      style={{
                        backgroundColor: selected
                          ? 'var(--nashira-primary-container)'
                          : 'var(--nashira-surface-container)',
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
                        <div className="font-bold text-xs truncate">{qari.name}</div>
                        <div className="text-[11px] opacity-80 truncate">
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

            <div className="space-y-2 text-xs">
              <div className="font-medium">{t.bacaan.prefsAudioSpeed}</div>
              <div className="grid grid-cols-5 gap-1.5">
                {[0.5, 0.75, 1, 1.25, 1.5].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onUpdatePrefs({ ...prefs, audioSpeed: spd })}
                    className="min-h-[40px] rounded-full border font-semibold tabular-nums cursor-pointer nashira-tap"
                    style={{
                      backgroundColor:
                        currentAudioSpeed === spd
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-surface-container)',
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

            <button
              type="button"
              role="switch"
              aria-checked={currentAutoFollow}
              onClick={() => onUpdatePrefs({ ...prefs, autoFollow: !currentAutoFollow })}
              className="w-full flex items-center justify-between gap-3 pt-1 text-left cursor-pointer nashira-tap"
            >
              <span className="text-xs font-medium">{t.bacaan.prefsAutoFollow}</span>
              <span
                className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200"
                style={{
                  backgroundColor: currentAutoFollow
                    ? 'var(--nashira-primary)'
                    : 'var(--nashira-surface-high)',
                  borderColor: currentAutoFollow ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                }}
              >
                <span
                  className="inline-block h-5 w-5 rounded-full transition-transform duration-200"
                  style={{
                    transform: currentAutoFollow ? 'translateX(22px)' : 'translateX(3px)',
                    backgroundColor: currentAutoFollow
                      ? 'var(--nashira-on-primary)'
                      : 'var(--nashira-text-muted)',
                  }}
                />
              </span>
            </button>
          </div>

          <div
            className="rounded-2xl border p-5 space-y-3 text-center"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            {prefs.showArabic && (
              <p lang="ar" dir="rtl" className="font-arabic" style={{ fontSize: `${arabicPx}px` }}>
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
              </p>
            )}
            {prefs.showLatin && (
              <p className="font-semibold" style={{ fontSize: `${latinPx}px`, color: 'var(--nashira-primary)' }}>
                Bismillaahir-rahmaanir-rahiim.
              </p>
            )}
            {prefs.showTranslation && (
              <p style={{ fontSize: `${transPx}px`, color: 'var(--nashira-text-muted)' }}>
                Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Bookmarks Screen (SCR-020)
  if (subView.type === 'bookmarks') {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.bacaan.bookmarksTitle}</h1>
          <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.bacaan.bookmarksSubtitle}
          </p>
        </div>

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
                    if (bmk.contentId.startsWith('shl_')) {
                      const parentShalawat = shalawatList.find((s) =>
                        s.verses.some((v) => v.id === bmk.contentId)
                      );
                      if (parentShalawat) {
                        onChangeSubView({ type: 'shalawat', selectedId: parentShalawat.id });
                        return;
                      }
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
      onBack={() => {
        onToggleFullscreen(false);
        onChangeSubView({ type: 'role-select' });
      }}
    />
  );
}
