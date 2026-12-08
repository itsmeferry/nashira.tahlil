import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Copy,
  GripVertical,
  Layers,
  Minus,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { BookmarkItem, ReadingPreferences } from '../../../shared/domain/models';
import { ContinuousReader, type ReadableSectionItem } from '../../components/ContinuousReader';
import type { AppLanguageCode } from '../../data/languages';
import {
  ACTIVE_TAHLIL_VERSION_KEY,
  TAHLIL_LENGKAP_RECORDS,
  TAHLIL_LIBRARY_CATALOG,
  TAHLIL_RINGKAS_RECORDS,
  buildBlocksFromPreset,
  loadCustomReadingBlocks,
  loadCustomTahlilTemplates,
  saveCustomReadingBlocks,
  saveCustomTahlilTemplates,
  type CustomTahlilTemplate,
  type TahlilReadingBlock,
  type TahlilVersionId,
} from '../../data/tahlilVersions';

interface TahlilViewProps {
  initialVersion?: TahlilVersionId;
  prefs: ReadingPreferences;
  onUpdatePrefs: (next: ReadingPreferences) => void;
  bookmarks: BookmarkItem[];
  onToggleGenericBookmark: (payload: {
    id: string;
    category: 'tahlil';
    title: string;
  }) => void;
  onOpenPreferences: () => void;
  fullscreen: boolean;
  onToggleFullscreen: (next: boolean) => void;
  language: AppLanguageCode;
  onBack: () => void;
  onRegisterBackHandler?: (fn: (() => boolean) | null) => void;
  onReaderHeaderActiveChange?: (active: boolean) => void;
}

const PROGRESS_MAP_KEY = 'nashira.tahlil.versionProgress.v1';

function loadVersionProgress(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_MAP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function TahlilView({
  initialVersion,
  prefs,
  onUpdatePrefs,
  bookmarks,
  onToggleGenericBookmark,
  onOpenPreferences,
  fullscreen,
  onToggleFullscreen,
  language,
  onBack,
  onRegisterBackHandler,
  onReaderHeaderActiveChange,
}: TahlilViewProps) {
  const [version, setVersion] = useState<TahlilVersionId>(() => {
    if (initialVersion) return initialVersion;
    if (typeof window === 'undefined') return 'ringkas';
    const stored = window.localStorage.getItem(ACTIVE_TAHLIL_VERSION_KEY);
    return stored === 'lengkap' || stored === 'kustom' ? stored : 'ringkas';
  });

  const [templates, setTemplates] = useState<CustomTahlilTemplate[]>(loadCustomTahlilTemplates);
  const [userBlocks, setUserBlocks] = useState<TahlilReadingBlock[]>(loadCustomReadingBlocks);
  const [progressByKey, setProgressByKey] = useState<Record<string, number>>(loadVersionProgress);

  // Kustom sub-navigation
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [readingTemplateId, setReadingTemplateId] = useState<string | null>(null);
  const [newTplModalOpen, setNewTplModalOpen] = useState(false);
  const [newTplName, setNewTplName] = useState('');
  const [newTplPreset, setNewTplPreset] = useState<'kosong' | 'ringkas' | 'lengkap'>('lengkap');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<string>('Semua');
  const [draggingBlockId, setDraggingBlockId] = useState<string | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [repeatDrafts, setRepeatDrafts] = useState<Record<string, string>>({});
  const blockCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const dragSessionRef = useRef<{
    blockId: string;
    startPointerY: number;
    currentIdx: number;
  } | null>(null);

  // Add own reading block form inside Builder
  const [ownBlockModalOpen, setOwnBlockModalOpen] = useState(false);
  const [ownTitle, setOwnTitle] = useState('');
  const [ownArabic, setOwnArabic] = useState('');
  const [ownLatin, setOwnLatin] = useState('');
  const [ownTrans, setOwnTrans] = useState('');
  const [ownRepeatDraft, setOwnRepeatDraft] = useState('1');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(ACTIVE_TAHLIL_VERSION_KEY, version);
      } catch {
        // Ignore
      }
    }
  }, [version]);

  useEffect(() => {
    const readerActive = version !== 'kustom' || readingTemplateId !== null;
    onReaderHeaderActiveChange?.(readerActive);
    return () => onReaderHeaderActiveChange?.(false);
  }, [onReaderHeaderActiveChange, readingTemplateId, version]);

  useEffect(() => {
    if (!onRegisterBackHandler) return;
    onRegisterBackHandler(() => {
      if (ownBlockModalOpen) {
        setOwnBlockModalOpen(false);
        return true;
      }
      if (newTplModalOpen) {
        setNewTplModalOpen(false);
        return true;
      }
      if (readingTemplateId) {
        setReadingTemplateId(null);
        return true;
      }
      if (editingTemplateId) {
        setEditingTemplateId(null);
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler(null);
  }, [editingTemplateId, newTplModalOpen, onRegisterBackHandler, ownBlockModalOpen, readingTemplateId]);

  const updateProgress = (progressKey: string, idx: number) => {
    setProgressByKey((prev) => {
      const next = { ...prev, [progressKey]: idx };
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(PROGRESS_MAP_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
      }
      return next;
    });
  };

  const commitTemplates = (next: CustomTahlilTemplate[]) => {
    setTemplates(next);
    saveCustomTahlilTemplates(next);
  };

  const handleCreateTemplate = () => {
    const name = newTplName.trim() || `Tahlil Kustom ${templates.length + 1}`;
    const created: CustomTahlilTemplate = {
      id: `tahlil_tpl_${Date.now()}`,
      name,
      description:
        newTplPreset === 'kosong'
          ? 'Susunan kosong pribadi'
          : newTplPreset === 'ringkas'
            ? 'Disalin dari Tahlil Ringkas'
            : 'Disalin dari Tahlil Lengkap',
      isDefault: templates.length === 0,
      blocks: buildBlocksFromPreset(newTplPreset),
      updatedAt: new Date().toISOString(),
    };
    const next = [created, ...templates];
    commitTemplates(next);
    setNewTplName('');
    setNewTplModalOpen(false);
    setEditingTemplateId(created.id);
  };

  const handleDuplicateTemplate = (tpl: CustomTahlilTemplate) => {
    const dup: CustomTahlilTemplate = {
      ...tpl,
      id: `tahlil_tpl_${Date.now()}`,
      name: `${tpl.name} (Salinan)`,
      isDefault: false,
      blocks: tpl.blocks.map((b) => ({ ...b, id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` })),
      updatedAt: new Date().toISOString(),
    };
    commitTemplates([dup, ...templates]);
  };

  const handleSetDefaultTemplate = (tplId: string) => {
    commitTemplates(
      templates.map((t) => ({
        ...t,
        isDefault: t.id === tplId,
      }))
    );
  };

  const handleDeleteTemplate = (tplId: string) => {
    commitTemplates(templates.filter((t) => t.id !== tplId));
    if (editingTemplateId === tplId) setEditingTemplateId(null);
    if (readingTemplateId === tplId) setReadingTemplateId(null);
  };

  const editingTemplate = useMemo(
    () => (editingTemplateId ? templates.find((t) => t.id === editingTemplateId) ?? null : null),
    [editingTemplateId, templates]
  );

  const readingTemplate = useMemo(
    () => (readingTemplateId ? templates.find((t) => t.id === readingTemplateId) ?? null : null),
    [readingTemplateId, templates]
  );

  const combinedCatalog = useMemo(() => {
    const own = userBlocks.map((b) => ({
      catalogId: b.catalogId,
      categoryTag: 'Kustom' as const,
      title: b.title,
      arabic: b.arabic,
      latin: b.latin,
      translation: b.translation,
      repeatCount: b.repeatCount,
      notes: b.notes,
    }));
    return [...own, ...TAHLIL_LIBRARY_CATALOG];
  }, [userBlocks]);

  const filteredCatalog = useMemo(() => {
    if (catalogCategoryFilter === 'Semua') return combinedCatalog;
    return combinedCatalog.filter((c) => c.categoryTag === catalogCategoryFilter);
  }, [catalogCategoryFilter, combinedCatalog]);

  const addBlockToEditingTemplate = (blockSeed: Omit<TahlilReadingBlock, 'id'>) => {
    if (!editingTemplate) return;
    const newBlock: TahlilReadingBlock = {
      ...blockSeed,
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };
    commitTemplates(
      templates.map((t) =>
        t.id === editingTemplate.id
          ? { ...t, blocks: [...t.blocks, newBlock], updatedAt: new Date().toISOString() }
          : t
      )
    );
  };

  const moveBlockInEditingTemplate = (fromIdx: number, toIdx: number) => {
    if (!editingTemplate || toIdx < 0 || toIdx >= editingTemplate.blocks.length) return;
    const nextBlocks = [...editingTemplate.blocks];
    const [moved] = nextBlocks.splice(fromIdx, 1);
    nextBlocks.splice(toIdx, 0, moved);
    commitTemplates(
      templates.map((t) =>
        t.id === editingTemplate.id
          ? { ...t, blocks: nextBlocks, updatedAt: new Date().toISOString() }
          : t
      )
    );
  };

  const updateBlockRepeat = (blockId: string, repeatCount: number) => {
    if (!editingTemplate) return;
    const safeCount = Math.max(1, Math.min(1000, Number.isFinite(repeatCount) ? repeatCount : 1));
    commitTemplates(
      templates.map((t) =>
        t.id === editingTemplate.id
          ? {
              ...t,
              blocks: t.blocks.map((b) => (b.id === blockId ? { ...b, repeatCount: safeCount } : b)),
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );
  };

  const removeBlockFromEditingTemplate = (blockId: string) => {
    if (!editingTemplate) return;
    commitTemplates(
      templates.map((t) =>
        t.id === editingTemplate.id
          ? {
              ...t,
              blocks: t.blocks.filter((b) => b.id !== blockId),
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );
  };

  const updateRepeatDraft = (blockId: string, rawInput: string) => {
    const cleaned = rawInput.replace(/[^0-9]/g, '');
    setRepeatDrafts((prev) => ({ ...prev, [blockId]: cleaned }));
    if (cleaned !== '') {
      const parsed = parseInt(cleaned, 10);
      if (Number.isFinite(parsed) && parsed >= 1) {
        updateBlockRepeat(blockId, Math.min(1000, parsed));
      }
    }
  };

  const commitRepeatDraft = (blockId: string, currentRepeat: number) => {
    const draft = repeatDrafts[blockId];
    if (draft === undefined) return;
    const parsed = parseInt(draft, 10);
    const normalized = Number.isFinite(parsed) && parsed >= 1 ? Math.min(1000, parsed) : Math.max(1, currentRepeat || 1);
    updateBlockRepeat(blockId, normalized);
    setRepeatDrafts((prev) => {
      const next = { ...prev };
      delete next[blockId];
      return next;
    });
  };

  const stepBlockRepeat = (blockId: string, currentRepeat: number, delta: number) => {
    const nextVal = Math.max(1, Math.min(1000, currentRepeat + delta));
    updateBlockRepeat(blockId, nextVal);
    setRepeatDrafts((prev) => {
      if (!(blockId in prev)) return prev;
      const next = { ...prev };
      delete next[blockId];
      return next;
    });
  };

  const moveBlockIfCrossedMidpoint = (clientY: number) => {
    const session = dragSessionRef.current;
    if (!session) return;
    setTemplates((latestTemplates) => {
      const activeTpl = editingTemplateId
        ? latestTemplates.find((t) => t.id === editingTemplateId) ?? null
        : null;
      if (!activeTpl) return latestTemplates;
      const blocks = activeTpl.blocks;
      const deltaY = clientY - session.startPointerY;
      setDragOffsetY(deltaY);

      let targetIdx = session.currentIdx;
      for (let i = 0; i < blocks.length; i += 1) {
        if (i === session.currentIdx) continue;
        const el = blockCardRefs.current[blocks[i].id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const midpoint = rect.top + rect.height / 2;
        if (i < session.currentIdx && clientY < midpoint) {
          targetIdx = i;
          break;
        }
        if (i > session.currentIdx && clientY > midpoint) {
          targetIdx = i;
        }
      }

      if (targetIdx === session.currentIdx) {
        return latestTemplates;
      }

      const reordered = [...blocks];
      const [moved] = reordered.splice(session.currentIdx, 1);
      reordered.splice(targetIdx, 0, moved);
      session.currentIdx = targetIdx;
      session.startPointerY = clientY;
      setDragOffsetY(0);

      const nextTemplates = latestTemplates.map((t) =>
        t.id === activeTpl.id
          ? { ...t, blocks: reordered, updatedAt: new Date().toISOString() }
          : t
      );
      saveCustomTahlilTemplates(nextTemplates);
      return nextTemplates;
    });
  };

  useEffect(() => {
    if (!draggingBlockId || typeof window === 'undefined') return;
    const onWinMove = (ev: PointerEvent) => {
      if (!dragSessionRef.current) return;
      moveBlockIfCrossedMidpoint(ev.clientY);
    };
    const onWinEnd = () => {
      dragSessionRef.current = null;
      setDraggingBlockId(null);
      setDragOffsetY(0);
    };
    window.addEventListener('pointermove', onWinMove);
    window.addEventListener('pointerup', onWinEnd);
    window.addEventListener('pointercancel', onWinEnd);
    return () => {
      window.removeEventListener('pointermove', onWinMove);
      window.removeEventListener('pointerup', onWinEnd);
      window.removeEventListener('pointercancel', onWinEnd);
    };
  }, [draggingBlockId, editingTemplateId]);

  const handleGripPointerDown = (
    e: React.PointerEvent<HTMLElement>,
    blockId: string,
    idx: number
  ) => {
    if (!editingTemplate || editingTemplate.blocks.length < 2) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture failure in unsupported environments
    }
    dragSessionRef.current = {
      blockId,
      startPointerY: e.clientY,
      currentIdx: idx,
    };
    setDraggingBlockId(blockId);
    setDragOffsetY(0);
  };

  const versionSwitcher = (
    <div
      className="grid grid-cols-3 rounded-full p-1 border gap-1"
      style={{
        backgroundColor: 'var(--nashira-surface-container)',
        borderColor: 'var(--nashira-outline)',
      }}
    >
      {(
        [
          { id: 'ringkas', label: 'Ringkas (7)' },
          { id: 'lengkap', label: 'Lengkap (16)' },
          { id: 'kustom', label: `Kustom (${templates.length})` },
        ] as const
      ).map((opt) => {
        const active = version === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              setVersion(opt.id);
              setEditingTemplateId(null);
              setReadingTemplateId(null);
            }}
            className="min-h-[34px] px-2 rounded-full text-[11px] sm:text-xs font-semibold cursor-pointer transition-colors truncate"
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
  );

  // Reading a custom Tahlil template
  if (version === 'kustom' && readingTemplate) {
    const progressKey = `tahlil:custom:${readingTemplate.id}`;
    const items: ReadableSectionItem[] = readingTemplate.blocks.map((b, idx) => ({
      id: `tahlil_custom_${readingTemplate.id}_${b.catalogId}_${b.id}`,
      sequence: idx + 1,
      title: b.title,
      sectionCategory: b.categoryTag,
      arabic: b.arabic || null,
      latin: b.latin || null,
      translation: b.translation || null,
      notes: b.notes ?? '',
      repeatCount: b.repeatCount,
    }));

    return (
      <div className="space-y-4">
        <ContinuousReader
          categoryKey="tahlil"
          title={readingTemplate.name}
          subtitle={`Tahlil Kustom · ${items.length} bagian`}
          items={items}
          activeIndex={progressByKey[progressKey] ?? 0}
          onSelectIndex={(idx) => updateProgress(progressKey, idx)}
          prefs={prefs}
          onUpdatePrefs={onUpdatePrefs}
          bookmarks={bookmarks}
          onToggleBookmark={(item) =>
            onToggleGenericBookmark({
              id: item.id,
              category: 'tahlil',
              title: `${readingTemplate.name} · ${item.title}`,
            })
          }
          onOpenPreferences={onOpenPreferences}
          fullscreen={fullscreen}
          onToggleFullscreen={onToggleFullscreen}
          language={language}
          onBack={() => {
            onToggleFullscreen(false);
            setReadingTemplateId(null);
          }}
        />
      </div>
    );
  }

  // Kustom Builder UI (Susunan Saya + Pustaka Bacaan + Drag/Up-Down + Tambah Bacaan Sendiri)
  if (version === 'kustom' && editingTemplate) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            disabled={editingTemplate.blocks.length === 0}
            onClick={() => setReadingTemplateId(editingTemplate.id)}
            className="nashira-tap min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            <BookOpen className="w-4 h-4" />
            <span>Baca Susunan Ini ({editingTemplate.blocks.length})</span>
          </button>
        </div>

        <div
          className="rounded-3xl border p-4 space-y-2"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <label className="block space-y-1 text-xs">
            <span className="font-semibold">Nama Susunan Tahlil Kustom</span>
            <input
              type="text"
              value={editingTemplate.name}
              onChange={(e) => {
                const nextName = e.target.value;
                commitTemplates(
                  templates.map((t) =>
                    t.id === editingTemplate.id
                      ? { ...t, name: nextName, updatedAt: new Date().toISOString() }
                      : t
                  )
                );
              }}
              className="w-full min-h-[42px] px-3.5 rounded-xl border text-sm font-semibold"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Susunan Saya */}
          <section
            className="lg:col-span-6 rounded-3xl border p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold">Susunan Saya ({editingTemplate.blocks.length})</h2>
              <span className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                Seret atau ketuk ↑↓ untuk ubah urutan
              </span>
            </div>

            {editingTemplate.blocks.length === 0 ? (
              <div
                className="rounded-2xl border p-6 text-center text-xs"
                style={{
                  backgroundColor: 'var(--nashira-surface-container-low)',
                  borderColor: 'var(--nashira-outline)',
                  color: 'var(--nashira-text-muted)',
                }}
              >
                Belum ada bacaan. Tambahkan dari Pustaka Bacaan di samping atau buat bacaan sendiri.
              </div>
            ) : (
              <div className="space-y-2.5">
                {editingTemplate.blocks.map((blk, idx) => {
                  const isDragging = draggingBlockId === blk.id;
                  const draftValue = repeatDrafts[blk.id] ?? String(blk.repeatCount);
                  const previewLine = blk.arabic?.split('\n')[0] || blk.latin?.split('\n')[0] || '';
                  return (
                    <div
                      key={blk.id}
                      ref={(el) => {
                        blockCardRefs.current[blk.id] = el;
                      }}
                      className="rounded-[24px] border p-3.5 sm:p-4 transition-transform duration-150"
                      style={{
                        backgroundColor: isDragging
                          ? 'color-mix(in srgb, var(--nashira-primary-container) 42%, var(--nashira-surface))'
                          : idx % 2 === 0
                            ? 'color-mix(in srgb, var(--nashira-primary-container) 18%, var(--nashira-surface))'
                            : 'color-mix(in srgb, var(--nashira-secondary-container) 20%, var(--nashira-surface))',
                        borderColor: isDragging ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                        boxShadow: isDragging ? 'var(--nashira-elevation-3)' : 'var(--nashira-elevation-1)',
                        transform: isDragging
                          ? `translate3d(0, ${Math.max(-40, Math.min(40, dragOffsetY))}px, 0) scale(1.018)`
                          : undefined,
                        zIndex: isDragging ? 20 : undefined,
                        position: 'relative',
                      }}
                    >
                      <div className="flex items-start gap-3">
                        {/* Android 17 Tactile Grip Handle (Unified Pointer Events) */}
                        <button
                          type="button"
                          onPointerDown={(e) => handleGripPointerDown(e, blk.id, idx)}
                          aria-label={`Seret untuk memindahkan ${blk.title}`}
                          title="Tahan & seret atas/bawah"
                          className="nashira-tap min-h-[54px] min-w-[46px] rounded-[18px] border flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-grab active:cursor-grabbing select-none"
                          style={{
                            touchAction: 'none',
                            backgroundColor: isDragging
                              ? 'var(--nashira-primary)'
                              : 'var(--nashira-primary-container)',
                            borderColor: isDragging
                              ? 'var(--nashira-primary)'
                              : 'color-mix(in srgb, var(--nashira-primary) 26%, transparent)',
                            color: isDragging
                              ? 'var(--nashira-on-primary)'
                              : 'var(--nashira-on-primary-container)',
                          }}
                        >
                          <GripVertical className="w-4 h-4" />
                          <span className="text-[10px] font-extrabold tabular-nums leading-none">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </button>

                        {/* Block Title (also draggable), Category Metadata & Actions */}
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div
                              className="min-w-0 flex-1 cursor-grab active:cursor-grabbing select-none py-0.5"
                              style={{ touchAction: 'none' }}
                              onPointerDown={(e) => handleGripPointerDown(e, blk.id, idx)}
                            >
                              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                <span
                                  className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                                  style={{
                                    backgroundColor: 'var(--nashira-surface)',
                                    color: 'var(--nashira-primary)',
                                  }}
                                >
                                  {blk.categoryTag}
                                </span>
                                {isDragging && (
                                  <span
                                    className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full"
                                    style={{
                                      backgroundColor: 'var(--nashira-primary)',
                                      color: 'var(--nashira-on-primary)',
                                    }}
                                  >
                                    Menggeser...
                                  </span>
                                )}
                              </div>
                              <div className="text-xs sm:text-sm font-bold leading-snug line-clamp-2">
                                {blk.title}
                              </div>
                            </div>

                            {/* Accessible Reorder & Delete Actions */}
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveBlockInEditingTemplate(idx, idx - 1)}
                                aria-label="Naikkan urutan"
                                className="min-h-[34px] min-w-[34px] rounded-xl border flex items-center justify-center cursor-pointer disabled:opacity-35 hover:bg-[var(--nashira-surface-container)]"
                                style={{
                                  backgroundColor: 'var(--nashira-surface)',
                                  borderColor: 'var(--nashira-outline)',
                                }}
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === editingTemplate.blocks.length - 1}
                                onClick={() => moveBlockInEditingTemplate(idx, idx + 1)}
                                aria-label="Turunkan urutan"
                                className="min-h-[34px] min-w-[34px] rounded-xl border flex items-center justify-center cursor-pointer disabled:opacity-35 hover:bg-[var(--nashira-surface-container)]"
                                style={{
                                  backgroundColor: 'var(--nashira-surface)',
                                  borderColor: 'var(--nashira-outline)',
                                }}
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeBlockFromEditingTemplate(blk.id)}
                                aria-label={`Hapus ${blk.title}`}
                                className="min-h-[34px] min-w-[34px] rounded-xl border flex items-center justify-center cursor-pointer hover:bg-[var(--nashira-surface-container)]"
                                style={{
                                  backgroundColor: 'var(--nashira-surface)',
                                  borderColor: 'var(--nashira-outline)',
                                  color: 'var(--nashira-text-muted)',
                                }}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {previewLine && (
                            <p
                              className={`text-xs truncate ${blk.arabic ? 'font-arabic' : ''}`}
                              dir={blk.arabic ? 'rtl' : 'ltr'}
                              style={{ color: 'var(--nashira-text-muted)' }}
                            >
                              {previewLine}
                            </p>
                          )}

                          {/* Repeat Count Controls: Manual Text/Numeric Input + Stepper + Quick Chips */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
                            <div className="inline-flex items-center gap-1">
                              <span
                                className="text-[11px] font-semibold mr-0.5"
                                style={{ color: 'var(--nashira-text-muted)' }}
                              >
                                Hitungan:
                              </span>
                              <button
                                type="button"
                                disabled={blk.repeatCount <= 1}
                                onClick={() => stepBlockRepeat(blk.id, blk.repeatCount, -1)}
                                aria-label={`Kurangi hitungan ${blk.title}`}
                                className="min-h-[34px] min-w-[34px] rounded-xl border flex items-center justify-center cursor-pointer disabled:opacity-35 nashira-tap"
                                style={{
                                  backgroundColor: 'var(--nashira-surface)',
                                  borderColor: 'var(--nashira-outline)',
                                }}
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                value={draftValue}
                                onChange={(e) => updateRepeatDraft(blk.id, e.target.value)}
                                onBlur={() => commitRepeatDraft(blk.id, blk.repeatCount)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.currentTarget.blur();
                                  }
                                }}
                                onFocus={(e) => e.currentTarget.select()}
                                aria-label={`Jumlah hitungan ${blk.title}`}
                                className="w-16 min-h-[34px] px-2 rounded-xl border text-center text-xs font-bold tabular-nums outline-none focus:border-[var(--nashira-primary)]"
                                style={{
                                  backgroundColor: 'var(--nashira-surface)',
                                  borderColor: 'var(--nashira-outline)',
                                  color: 'var(--nashira-text)',
                                }}
                              />
                              <button
                                type="button"
                                disabled={blk.repeatCount >= 1000}
                                onClick={() => stepBlockRepeat(blk.id, blk.repeatCount, 1)}
                                aria-label={`Tambah hitungan ${blk.title}`}
                                className="min-h-[34px] min-w-[34px] rounded-xl border flex items-center justify-center cursor-pointer disabled:opacity-35 nashira-tap"
                                style={{
                                  backgroundColor: 'var(--nashira-surface)',
                                  borderColor: 'var(--nashira-outline)',
                                }}
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="flex items-center gap-1">
                              {[1, 3, 7, 33, 100].map((presetNum) => {
                                const activeChip = blk.repeatCount === presetNum && repeatDrafts[blk.id] === undefined;
                                return (
                                  <button
                                    key={presetNum}
                                    type="button"
                                    onClick={() => {
                                      updateBlockRepeat(blk.id, presetNum);
                                      setRepeatDrafts((prev) => {
                                        if (!(blk.id in prev)) return prev;
                                        const next = { ...prev };
                                        delete next[blk.id];
                                        return next;
                                      });
                                    }}
                                    className="min-h-[26px] px-2 rounded-lg text-[10px] font-bold tabular-nums cursor-pointer transition-colors"
                                    style={{
                                      backgroundColor: activeChip
                                        ? 'var(--nashira-primary)'
                                        : 'var(--nashira-surface)',
                                      color: activeChip
                                        ? 'var(--nashira-on-primary)'
                                        : 'var(--nashira-text-muted)',
                                      border: activeChip ? 'none' : '1px solid var(--nashira-outline)',
                                    }}
                                  >
                                    {presetNum}×
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Pustaka Bacaan */}
          <section
            className="lg:col-span-6 rounded-3xl border p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold">Pustaka Bacaan</h2>
              <button
                type="button"
                onClick={() => setOwnBlockModalOpen(true)}
                className="nashira-tap min-h-[36px] px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Bacaan Sendiri</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['Semua', 'Tahlil', 'Surat', 'Doa', 'Shalawat', 'Ratib', 'Wirid', 'Kustom'].map((cat) => {
                const active = catalogCategoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatalogCategoryFilter(cat)}
                    className="min-h-[32px] px-2.5 rounded-full border text-[11px] font-semibold cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--nashira-primary)' : 'var(--nashira-surface-container)',
                      borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {filteredCatalog.map((item) => (
                <div
                  key={item.catalogId}
                  className="rounded-2xl border p-3 flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container-low)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold truncate">{item.title}</div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                      {item.categoryTag} · {item.repeatCount}×
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addBlockToEditingTemplate(item)}
                    aria-label={`Tambahkan ${item.title}`}
                    className="nashira-tap min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center cursor-pointer shrink-0"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Add Own Reading Block Modal */}
        {ownBlockModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(10,18,12,0.55)' }}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Tambah Bacaan Sendiri"
              className="w-full max-w-lg rounded-3xl border p-5 space-y-3"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: 'var(--nashira-elevation-3)',
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">Tambah Bacaan Sendiri</h3>
                <button
                  type="button"
                  onClick={() => setOwnBlockModalOpen(false)}
                  className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!ownTitle.trim()) return;
                  const parsedOwnRepeat = parseInt(ownRepeatDraft, 10);
                  const safeOwnRepeat =
                    Number.isFinite(parsedOwnRepeat) && parsedOwnRepeat >= 1
                      ? Math.min(1000, parsedOwnRepeat)
                      : 1;
                  const blockSeed: Omit<TahlilReadingBlock, 'id'> = {
                    catalogId: `own_${Date.now()}`,
                    categoryTag: 'Kustom',
                    title: ownTitle.trim(),
                    arabic: ownArabic.trim(),
                    latin: ownLatin.trim(),
                    translation: ownTrans.trim(),
                    repeatCount: safeOwnRepeat,
                  };
                  const nextOwn = [{ ...blockSeed, id: blockSeed.catalogId }, ...userBlocks];
                  setUserBlocks(nextOwn);
                  saveCustomReadingBlocks(nextOwn);
                  addBlockToEditingTemplate(blockSeed);
                  setOwnTitle('');
                  setOwnArabic('');
                  setOwnLatin('');
                  setOwnTrans('');
                  setOwnRepeatDraft('1');
                  setOwnBlockModalOpen(false);
                }}
                className="space-y-3 text-xs"
              >
                <label className="block space-y-1">
                  <span className="font-semibold">Judul Bacaan</span>
                  <input
                    type="text"
                    required
                    value={ownTitle}
                    onChange={(e) => setOwnTitle(e.target.value)}
                    placeholder="Contoh: Tawassul Keluarga Besar"
                    className="w-full min-h-[40px] px-3 rounded-xl border text-sm"
                    style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold">Teks Arab (Opsional)</span>
                  <textarea
                    rows={2}
                    dir="rtl"
                    value={ownArabic}
                    onChange={(e) => setOwnArabic(e.target.value)}
                    className="w-full p-3 rounded-xl border text-base font-arabic"
                    style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold">Teks Latin / Keterangan</span>
                  <textarea
                    rows={2}
                    value={ownLatin}
                    onChange={(e) => setOwnLatin(e.target.value)}
                    className="w-full p-3 rounded-xl border text-sm"
                    style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="font-semibold">Arti Bahasa Indonesia</span>
                    <input
                      type="text"
                      value={ownTrans}
                      onChange={(e) => setOwnTrans(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-xl border text-sm"
                      style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-semibold">Jumlah Ulangan (×)</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={ownRepeatDraft}
                      onChange={(e) => setOwnRepeatDraft(e.target.value.replace(/[^0-9]/g, ''))}
                      onBlur={() => {
                        const parsed = parseInt(ownRepeatDraft, 10);
                        setOwnRepeatDraft(
                          Number.isFinite(parsed) && parsed >= 1 ? String(Math.min(1000, parsed)) : '1'
                        );
                      }}
                      className="w-full min-h-[40px] px-3 rounded-xl border text-sm tabular-nums"
                      style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
                    />
                  </label>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setOwnBlockModalOpen(false)}
                    className="min-h-[40px] px-4 rounded-full border font-semibold cursor-pointer"
                    style={{ borderColor: 'var(--nashira-outline)' }}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-5 rounded-full font-semibold cursor-pointer"
                    style={{ backgroundColor: 'var(--nashira-primary)', color: 'var(--nashira-on-primary)' }}
                  >
                    Simpan &amp; Tambahkan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Kustom Directory View
  if (version === 'kustom') {
    return (
      <div className="space-y-4">
        {versionSwitcher}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Tahlil Kustom Pribadi</h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
              Susun urutan Tahlil sesuai kebiasaan majelis Anda dan simpan secara lokal.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewTplModalOpen(true)}
            className="nashira-tap min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            <Plus className="w-4 h-4" />
            <span>Buat Tahlil Baru</span>
          </button>
        </div>

        {templates.length === 0 ? (
          <div
            className="rounded-3xl border p-8 text-center space-y-3"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <Layers className="w-8 h-8 mx-auto" style={{ color: 'var(--nashira-primary)' }} />
            <div className="font-bold text-base">Belum Ada Template Tahlil Kustom</div>
            <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--nashira-text-muted)' }}>
              Mulai dari template kosong atau salin susunan Tahlil Lengkap/Ringkas lalu ubah urutan bacaan dan hitungannya.
            </p>
            <button
              type="button"
              onClick={() => setNewTplModalOpen(true)}
              className="nashira-tap min-h-[42px] px-5 rounded-full text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--nashira-primary)', color: 'var(--nashira-on-primary)' }}
            >
              Buat Sekarang
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-3xl border p-4 sm:p-5 space-y-3"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: tpl.isDefault ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base">{tpl.name}</h3>
                      {tpl.isDefault && (
                        <span
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1"
                          style={{
                            backgroundColor: 'var(--nashira-primary-container)',
                            color: 'var(--nashira-on-primary-container)',
                          }}
                        >
                          <Star className="w-3 h-3" /> Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                      {tpl.blocks.length} bacaan · {tpl.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={tpl.blocks.length === 0}
                      onClick={() => setReadingTemplateId(tpl.id)}
                      className="nashira-tap min-h-[38px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-45"
                      style={{ backgroundColor: 'var(--nashira-primary)', color: 'var(--nashira-on-primary)' }}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Baca</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTemplateId(tpl.id)}
                      className="min-h-[38px] px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      style={{ borderColor: 'var(--nashira-outline)' }}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Susun</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicateTemplate(tpl)}
                      aria-label={`Duplikat ${tpl.name}`}
                      className="min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center cursor-pointer"
                      style={{ borderColor: 'var(--nashira-outline)' }}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {!tpl.isDefault && (
                      <button
                        type="button"
                        onClick={() => handleSetDefaultTemplate(tpl.id)}
                        title="Jadikan default"
                        className="min-h-[38px] px-3 rounded-full border text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                        style={{ borderColor: 'var(--nashira-outline)' }}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Default</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteTemplate(tpl.id)}
                      aria-label={`Hapus ${tpl.name}`}
                      className="min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center cursor-pointer"
                      style={{ borderColor: 'var(--nashira-outline)', color: 'var(--nashira-text-muted)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create New Template Modal */}
        {newTplModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(10,18,12,0.55)' }}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Buat Tahlil Kustom Baru"
              className="w-full max-w-md rounded-3xl border p-5 space-y-4"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: 'var(--nashira-elevation-3)',
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">Buat Susunan Tahlil Baru</h3>
                <button
                  type="button"
                  onClick={() => setNewTplModalOpen(false)}
                  className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <label className="block space-y-1 text-xs">
                <span className="font-semibold">Nama Susunan</span>
                <input
                  type="text"
                  value={newTplName}
                  onChange={(e) => setNewTplName(e.target.value)}
                  placeholder="Contoh: Tahlil Malam Jumat RT 05"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border text-sm"
                  style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
                />
              </label>

              <div className="space-y-1.5 text-xs">
                <div className="font-semibold">Mulai Dari</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'lengkap' as const, label: 'Salin Lengkap' },
                    { id: 'ringkas' as const, label: 'Salin Ringkas' },
                    { id: 'kosong' as const, label: 'Kosong' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setNewTplPreset(opt.id)}
                      className="min-h-[38px] px-2 rounded-xl border font-semibold cursor-pointer"
                      style={{
                        backgroundColor:
                          newTplPreset === opt.id
                            ? 'var(--nashira-primary-container)'
                            : 'var(--nashira-surface-container)',
                        borderColor:
                          newTplPreset === opt.id ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewTplModalOpen(false)}
                  className="min-h-[40px] px-4 rounded-full border text-xs font-semibold cursor-pointer"
                  style={{ borderColor: 'var(--nashira-outline)' }}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleCreateTemplate}
                  className="min-h-[40px] px-5 rounded-full text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--nashira-primary)', color: 'var(--nashira-on-primary)' }}
                >
                  Buat &amp; Susun
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Ringkas (default tab 1) or Lengkap (tab 2) ContinuousReader
  const activeRecords = version === 'ringkas' ? TAHLIL_RINGKAS_RECORDS : TAHLIL_LENGKAP_RECORDS;
  const progressKey = `tahlil:${version}`;
  const items: ReadableSectionItem[] = activeRecords.map((r) => ({
    id: r.id,
    sequence: r.sequence,
    title: r.title,
    sectionCategory: version === 'ringkas' ? 'Tahlil Ringkas' : 'Tahlil Lengkap',
    arabic: r.arabic,
    latin: r.latin,
    translation: r.translation,
    notes: r.notes,
    repeatCount: r.repeatCount,
  }));

  return (
    <ContinuousReader
      categoryKey="tahlil"
      title={version === 'ringkas' ? 'Tahlil Ringkas' : 'Tahlil Lengkap'}
      subtitle={
        version === 'ringkas'
          ? '7 intisari bacaan tahlil cepat (Al-Ikhlas–An-Nas, Ayat Kursi, Istighfar, Tahlil 33×, Sapu Jagad)'
          : '16 susunan lengkap (menyertakan QS Al-Ahzab: 56, Tahlil 100×, Tasbih/Tahmid/Takbir 33× & Ya Allah Biha)'
      }
      items={items}
      activeIndex={progressByKey[progressKey] ?? 0}
      onSelectIndex={(idx) => updateProgress(progressKey, idx)}
      prefs={prefs}
      onUpdatePrefs={onUpdatePrefs}
      bookmarks={bookmarks}
      onToggleBookmark={(item) =>
        onToggleGenericBookmark({
          id: item.id,
          category: 'tahlil',
          title: `${version === 'ringkas' ? 'Tahlil Ringkas' : 'Tahlil Lengkap'} · ${item.title}`,
        })
      }
      onOpenPreferences={onOpenPreferences}
      fullscreen={fullscreen}
      onToggleFullscreen={onToggleFullscreen}
      language={language}
      subHeaderSlot={!fullscreen ? versionSwitcher : undefined}
      onBack={() => {
        onToggleFullscreen(false);
        onBack();
      }}
    />
  );
}
