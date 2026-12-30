import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Copy,
  Layers,
  Minus,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type {
  BookmarkItem,
  MajelisSessionConfig,
  MajelisStageKey,
  ReadingPreferences,
} from '../../../shared/domain/models';
import { ContinuousReader, type ReadableSectionItem } from '../../components/ContinuousReader';
import { HorizontalScrollMenu } from '../../components/HorizontalScrollMenu';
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
  onSubTitleChange?: (title: string | null) => void;
  majelisSession?: MajelisSessionConfig | null;
  onChangeMajelisStage?: (stage: MajelisStageKey) => void;
  onExitMajelisSession?: () => void;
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
  onSubTitleChange,
  majelisSession,
  onChangeMajelisStage,
  onExitMajelisSession,
}: TahlilViewProps) {
  const [version, setVersion] = useState<TahlilVersionId>(() => {
    if (initialVersion) return initialVersion;
    if (typeof window === 'undefined') return 'ringkas';
    const stored = window.localStorage.getItem(ACTIVE_TAHLIL_VERSION_KEY);
    return stored === 'lengkap' || stored === 'kustom' ? stored : 'ringkas';
  });

  useEffect(() => {
    if (initialVersion) {
      setVersion(initialVersion);
    }
  }, [initialVersion]);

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

  // Long-press drag-to-merge state in Custom Tahlil Editor
  const [mergeSourceId, setMergeSourceId] = useState<string | null>(null);
  const [mergeTargetId, setMergeTargetId] = useState<string | null>(null);
  const [mergeDragDelta, setMergeDragDelta] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [pendingMergePair, setPendingMergePair] = useState<{
    firstIdx: number;
    secondIdx: number;
    firstBlock: TahlilReadingBlock;
    secondBlock: TahlilReadingBlock;
  } | null>(null);
  const [mergeTitleDraft, setMergeTitleDraft] = useState('');
  const [mergeRepeatDraft, setMergeRepeatDraft] = useState('1');

  // Direct edit/delete modal & instant custom fork feedback while reading Tahlil
  const [readerEditTarget, setReaderEditTarget] = useState<{
    sourceVersion: TahlilVersionId;
    templateId?: string;
    index: number;
  } | null>(null);
  const [readerEditTitle, setReaderEditTitle] = useState('');
  const [readerEditArabic, setReaderEditArabic] = useState('');
  const [readerEditLatin, setReaderEditLatin] = useState('');
  const [readerEditTranslation, setReaderEditTranslation] = useState('');
  const [readerEditRepeatDraft, setReaderEditRepeatDraft] = useState('1');
  const [tahlilToast, setTahlilToast] = useState<string | null>(null);

  const [repeatDrafts, setRepeatDrafts] = useState<Record<string, string>>({});
  const blockCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const holdTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<{
    blockId: string;
    startX: number;
    startY: number;
    pointerId: number;
  } | null>(null);
  const mergeTargetIdRef = useRef<string | null>(null);

  // Add own reading block form inside Builder
  const [ownBlockModalOpen, setOwnBlockModalOpen] = useState(false);
  const [ownTitle, setOwnTitle] = useState('');
  const [ownArabic, setOwnArabic] = useState('');
  const [ownLatin, setOwnLatin] = useState('');
  const [ownTrans, setOwnTrans] = useState('');
  const [ownRepeatDraft, setOwnRepeatDraft] = useState('1');
  const [tawassulMode, setTawassulMode] = useState<'embedded-card' | 'inline'>(() => {
    if (typeof window === 'undefined') return 'embedded-card';
    try {
      const saved = window.localStorage.getItem('nashira.tahlil.tawassulMode.v1');
      return saved === 'inline' ? 'inline' : 'embedded-card';
    } catch {
      return 'embedded-card';
    }
  });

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
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('nashira.tahlil.tawassulMode.v1', tawassulMode);
      } catch {
        // Ignore
      }
    }
  }, [tawassulMode]);

  useEffect(() => {
    if (!tahlilToast || typeof window === 'undefined') return;
    const timer = window.setTimeout(() => setTahlilToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [tahlilToast]);

  useEffect(() => {
    const readerActive = version !== 'kustom' || readingTemplateId !== null;
    onReaderHeaderActiveChange?.(readerActive);
    onSubTitleChange?.(version === 'kustom' ? 'Tahlil Kustom Pribadi' : 'Tahlil');
    return () => {
      onReaderHeaderActiveChange?.(false);
      onSubTitleChange?.(null);
    };
  }, [onReaderHeaderActiveChange, onSubTitleChange, readingTemplateId, version]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [editingTemplateId, readingTemplateId]);

  useEffect(() => {
    if (!onRegisterBackHandler) return;
    onRegisterBackHandler(() => {
      if (readerEditTarget) {
        setReaderEditTarget(null);
        return true;
      }
      if (pendingMergePair) {
        setPendingMergePair(null);
        return true;
      }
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
  }, [
    editingTemplateId,
    newTplModalOpen,
    onRegisterBackHandler,
    ownBlockModalOpen,
    pendingMergePair,
    readerEditTarget,
    readingTemplateId,
  ]);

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

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearHoldTimer();
  }, []);

  const findHoveredMergeTarget = (clientX: number, clientY: number, sourceId: string): string | null => {
    if (!editingTemplate) return null;
    for (const blk of editingTemplate.blocks) {
      if (blk.id === sourceId) continue;
      const el = blockCardRefs.current[blk.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left - 8 &&
        clientX <= rect.right + 8 &&
        clientY >= rect.top - 4 &&
        clientY <= rect.bottom + 4
      ) {
        return blk.id;
      }
    }
    return null;
  };

  useEffect(() => {
    if (!editingTemplate || typeof window === 'undefined') return;

    const handleWinMove = (ev: PointerEvent) => {
      const hold = holdStartRef.current;
      if (!hold) return;

      // Before long-press threshold triggers, cancel merge hold if the user is scrolling
      if (!mergeSourceId) {
        const dist = Math.hypot(ev.clientX - hold.startX, ev.clientY - hold.startY);
        if (dist > 10) {
          clearHoldTimer();
          holdStartRef.current = null;
        }
        return;
      }

      // Active merge drag tracking
      setMergeDragDelta({
        x: ev.clientX - hold.startX,
        y: ev.clientY - hold.startY,
      });
      const hovered = findHoveredMergeTarget(ev.clientX, ev.clientY, mergeSourceId);
      mergeTargetIdRef.current = hovered;
      setMergeTargetId(hovered);
    };

    const handleWinEnd = () => {
      clearHoldTimer();
      const activeSourceId = mergeSourceId;
      const activeTargetId = mergeTargetIdRef.current;
      holdStartRef.current = null;
      mergeTargetIdRef.current = null;
      setMergeSourceId(null);
      setMergeTargetId(null);
      setMergeDragDelta({ x: 0, y: 0 });

      if (activeSourceId && activeTargetId && activeSourceId !== activeTargetId) {
        const sIdx = editingTemplate.blocks.findIndex((b) => b.id === activeSourceId);
        const tIdx = editingTemplate.blocks.findIndex((b) => b.id === activeTargetId);
        if (sIdx !== -1 && tIdx !== -1) {
          const firstIdx = Math.min(sIdx, tIdx);
          const secondIdx = Math.max(sIdx, tIdx);
          const firstBlock = editingTemplate.blocks[firstIdx];
          const secondBlock = editingTemplate.blocks[secondIdx];
          setPendingMergePair({ firstIdx, secondIdx, firstBlock, secondBlock });
          setMergeTitleDraft(`${firstBlock.title} & ${secondBlock.title}`);
          setMergeRepeatDraft(String(Math.max(firstBlock.repeatCount || 1, secondBlock.repeatCount || 1)));
        }
      }
    };

    window.addEventListener('pointermove', handleWinMove, { passive: true });
    window.addEventListener('pointerup', handleWinEnd);
    window.addEventListener('pointercancel', handleWinEnd);
    return () => {
      window.removeEventListener('pointermove', handleWinMove);
      window.removeEventListener('pointerup', handleWinEnd);
      window.removeEventListener('pointercancel', handleWinEnd);
    };
  }, [editingTemplate, mergeSourceId]);

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>, blockId: string) => {
    if (!editingTemplate || editingTemplate.blocks.length < 2) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, textarea, select, a')) return;

    clearHoldTimer();
    const startX = e.clientX;
    const startY = e.clientY;
    holdStartRef.current = {
      blockId,
      startX,
      startY,
      pointerId: e.pointerId,
    };

    holdTimerRef.current = window.setTimeout(() => {
      if (holdStartRef.current?.blockId !== blockId) return;
      mergeTargetIdRef.current = null;
      setMergeSourceId(blockId);
      setMergeTargetId(null);
      setMergeDragDelta({ x: 0, y: 0 });
    }, 380);
  };

  const handleConfirmMergeBlocks = () => {
    if (!editingTemplate || !pendingMergePair) return;
    const { firstBlock, secondBlock } = pendingMergePair;
    const joinText = (a?: string, b?: string) =>
      [a?.trim(), b?.trim()].filter((part): part is string => Boolean(part)).join('\n\n');
    const parsedRepeat = parseInt(mergeRepeatDraft, 10);
    const mergedRepeat =
      Number.isFinite(parsedRepeat) && parsedRepeat >= 1 ? Math.min(1000, parsedRepeat) : 1;

    const mergedBlock: TahlilReadingBlock = {
      ...firstBlock,
      title: mergeTitleDraft.trim() || `${firstBlock.title} & ${secondBlock.title}`,
      arabic: joinText(firstBlock.arabic, secondBlock.arabic),
      latin: joinText(firstBlock.latin, secondBlock.latin),
      translation: joinText(firstBlock.translation, secondBlock.translation),
      notes: joinText(firstBlock.notes, secondBlock.notes) || undefined,
      repeatCount: mergedRepeat,
    };

    const nextBlocks = editingTemplate.blocks
      .map((b) => (b.id === firstBlock.id ? mergedBlock : b))
      .filter((b) => b.id !== secondBlock.id);

    commitTemplates(
      templates.map((t) =>
        t.id === editingTemplate.id
          ? { ...t, blocks: nextBlocks, updatedAt: new Date().toISOString() }
          : t
      )
    );
    setPendingMergePair(null);
    setTahlilToast(`"${firstBlock.title}" & "${secondBlock.title}" berhasil digabung.`);
  };

  // Instant custom template fork helper when editing/deleting directly in reader view
  const buildUniqueForkName = (baseVersion: 'ringkas' | 'lengkap') => {
    const base = baseVersion === 'ringkas' ? 'Tahlil Ringkas Kustom' : 'Tahlil Lengkap Kustom';
    if (!templates.some((t) => t.name === base)) return base;
    let seq = 2;
    while (templates.some((t) => t.name === `${base} (${seq})`)) {
      seq += 1;
    }
    return `${base} (${seq})`;
  };

  const handleReaderDeleteItem = (
    sourceVersion: TahlilVersionId,
    index: number,
    _item: ReadableSectionItem
  ) => {
    if (sourceVersion === 'kustom' && readingTemplate) {
      if (readingTemplate.blocks.length <= 1) {
        setTahlilToast('Minimal harus tersisa 1 bacaan dalam susunan Tahlil Kustom.');
        return;
      }
      const nextBlocks = readingTemplate.blocks.filter((_, idx) => idx !== index);
      commitTemplates(
        templates.map((t) =>
          t.id === readingTemplate.id
            ? { ...t, blocks: nextBlocks, updatedAt: new Date().toISOString() }
            : t
        )
      );
      const pKey = `tahlil:custom:${readingTemplate.id}`;
      updateProgress(pKey, Math.max(0, Math.min(index, nextBlocks.length - 1)));
      setTahlilToast('Bacaan dihapus dari susunan Tahlil Kustom.');
      return;
    }

    const baseVer = sourceVersion === 'ringkas' ? 'ringkas' : 'lengkap';
    const clonedBlocks = buildBlocksFromPreset(baseVer);
    if (clonedBlocks.length <= 1) return;
    clonedBlocks.splice(index, 1);

    const created: CustomTahlilTemplate = {
      id: `tahlil_tpl_${Date.now()}`,
      name: buildUniqueForkName(baseVer),
      description:
        baseVer === 'ringkas'
          ? 'Kustomisasi instan dari Tahlil Ringkas'
          : 'Kustomisasi instan dari Tahlil Lengkap',
      isDefault: templates.length === 0,
      blocks: clonedBlocks,
      updatedAt: new Date().toISOString(),
    };
    commitTemplates([created, ...templates]);
    updateProgress(`tahlil:custom:${created.id}`, Math.max(0, Math.min(index, clonedBlocks.length - 1)));
    setVersion('kustom');
    setReadingTemplateId(created.id);
    setTahlilToast(`Ayat dihapus & otomatis tersimpan sebagai "${created.name}".`);
  };

  const handleOpenReaderEdit = (
    sourceVersion: TahlilVersionId,
    index: number,
    item: ReadableSectionItem
  ) => {
    setReaderEditTarget({
      sourceVersion,
      templateId: sourceVersion === 'kustom' ? readingTemplate?.id : undefined,
      index,
    });
    setReaderEditTitle(item.title);
    setReaderEditArabic(item.arabic ?? '');
    setReaderEditLatin(item.latin ?? '');
    setReaderEditTranslation(item.translation ?? '');
    setReaderEditRepeatDraft(String(item.repeatCount ?? 1));
  };

  const handleSaveReaderEdit = () => {
    if (!readerEditTarget) return;
    const parsedRepeat = parseInt(readerEditRepeatDraft, 10);
    const safeRepeat =
      Number.isFinite(parsedRepeat) && parsedRepeat >= 1 ? Math.min(1000, parsedRepeat) : 1;

    if (readerEditTarget.sourceVersion === 'kustom' && readerEditTarget.templateId) {
      const targetTpl = templates.find((t) => t.id === readerEditTarget.templateId);
      if (!targetTpl) {
        setReaderEditTarget(null);
        return;
      }
      const nextBlocks = targetTpl.blocks.map((blk, i) =>
        i === readerEditTarget.index
          ? {
              ...blk,
              title: readerEditTitle.trim() || blk.title,
              arabic: readerEditArabic.trim(),
              latin: readerEditLatin.trim(),
              translation: readerEditTranslation.trim(),
              repeatCount: safeRepeat,
            }
          : blk
      );
      commitTemplates(
        templates.map((t) =>
          t.id === targetTpl.id
            ? { ...t, blocks: nextBlocks, updatedAt: new Date().toISOString() }
            : t
        )
      );
      setReaderEditTarget(null);
      setTahlilToast('Perubahan bacaan disimpan ke Tahlil Kustom.');
      return;
    }

    const baseVer = readerEditTarget.sourceVersion === 'ringkas' ? 'ringkas' : 'lengkap';
    const clonedBlocks = buildBlocksFromPreset(baseVer);
    const targetIdx = readerEditTarget.index;
    if (clonedBlocks[targetIdx]) {
      clonedBlocks[targetIdx] = {
        ...clonedBlocks[targetIdx],
        title: readerEditTitle.trim() || clonedBlocks[targetIdx].title,
        arabic: readerEditArabic.trim(),
        latin: readerEditLatin.trim(),
        translation: readerEditTranslation.trim(),
        repeatCount: safeRepeat,
      };
    }

    const created: CustomTahlilTemplate = {
      id: `tahlil_tpl_${Date.now()}`,
      name: buildUniqueForkName(baseVer),
      description:
        baseVer === 'ringkas'
          ? 'Kustomisasi instan dari Tahlil Ringkas'
          : 'Kustomisasi instan dari Tahlil Lengkap',
      isDefault: templates.length === 0,
      blocks: clonedBlocks,
      updatedAt: new Date().toISOString(),
    };
    commitTemplates([created, ...templates]);
    updateProgress(`tahlil:custom:${created.id}`, targetIdx);
    setReaderEditTarget(null);
    setVersion('kustom');
    setReadingTemplateId(created.id);
    setTahlilToast(`Diubah & otomatis tersimpan sebagai "${created.name}".`);
  };

  const versionSwitcher = (
    <div className="space-y-2.5">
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

      {/* Interactive Tawassul Ahli Kubur Display Toggle (Tahlil only) */}
      <div
        data-tahlil-tawassul-toggle="true"
        className="rounded-2xl border px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--nashira-surface-container-low)',
          borderColor: 'rgba(0, 0, 0, 0)',
        }}
      >
        <span className="text-[11px] font-bold" style={{ color: 'var(--nashira-text-muted)' }}>
          Tampilan Tawassul Ahli Kubur
        </span>
        <div
          role="group"
          aria-label="Mode tampilan Tawassul Ahli Kubur"
          className="inline-flex items-center rounded-full p-0.5 border gap-0.5 shrink-0"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'rgba(0, 0, 0, 0)',
          }}
        >
          <button
            type="button"
            aria-pressed={tawassulMode === 'inline'}
            data-tahlil-tawassul-mode="inline"
            onClick={() => setTawassulMode('inline')}
            className="nashira-tap h-7 px-2.5 rounded-full text-[10.5px] font-bold whitespace-nowrap cursor-pointer transition-colors"
            style={{
              backgroundColor: tawassulMode === 'inline' ? 'var(--nashira-primary)' : 'transparent',
              color: tawassulMode === 'inline' ? 'var(--nashira-on-primary)' : 'var(--nashira-text-muted)',
            }}
          >
            Sisipkan ke Bacaan
          </button>
          <button
            type="button"
            aria-pressed={tawassulMode === 'embedded-card'}
            data-tahlil-tawassul-mode="embedded-card"
            onClick={() => setTawassulMode('embedded-card')}
            className="nashira-tap h-7 px-2.5 rounded-full text-[10.5px] font-bold whitespace-nowrap cursor-pointer transition-colors"
            style={{
              backgroundColor: tawassulMode === 'embedded-card' ? 'var(--nashira-primary)' : 'transparent',
              color: tawassulMode === 'embedded-card' ? 'var(--nashira-on-primary)' : 'var(--nashira-text-muted)',
            }}
          >
            Kartu Tersemat
          </button>
        </div>
      </div>
    </div>
  );

  const readerEditModal = readerEditTarget && (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(10,18,12,0.58)' }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Edit Bacaan Tahlil"
        className="w-full max-w-lg max-h-[88dvh] overflow-y-auto rounded-[28px] border p-5 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-3)',
        }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold">Edit Bacaan Tahlil</h3>
            {readerEditTarget.sourceVersion !== 'kustom' && (
              <p className="text-[11px]" style={{ color: 'var(--nashira-primary)' }}>
                Perubahan otomatis membuat Tahlil Kustom baru.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setReaderEditTarget(null)}
            aria-label="Tutup edit bacaan"
            className="min-h-[38px] min-w-[38px] rounded-full flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSaveReaderEdit();
          }}
          className="space-y-3 text-xs"
        >
          <label className="block space-y-1">
            <span className="font-semibold">Judul Bacaan</span>
            <input
              type="text"
              required
              value={readerEditTitle}
              onChange={(e) => setReaderEditTitle(e.target.value)}
              className="w-full min-h-[42px] px-3.5 rounded-2xl border text-sm font-semibold"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-semibold">Teks Arab</span>
            <textarea
              rows={3}
              dir="rtl"
              value={readerEditArabic}
              onChange={(e) => setReaderEditArabic(e.target.value)}
              className="w-full p-3 rounded-2xl border text-base font-arabic"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-semibold">Teks Latin</span>
            <textarea
              rows={2}
              value={readerEditLatin}
              onChange={(e) => setReaderEditLatin(e.target.value)}
              className="w-full p-3 rounded-2xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <span className="font-semibold">Arti Bahasa Indonesia</span>
              <input
                type="text"
                value={readerEditTranslation}
                onChange={(e) => setReaderEditTranslation(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-2xl border text-sm"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-semibold">Jumlah Ulangan (×)</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={readerEditRepeatDraft}
                onChange={(e) => setReaderEditRepeatDraft(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full min-h-[42px] px-3.5 rounded-2xl border text-sm font-bold tabular-nums"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setReaderEditTarget(null)}
              className="min-h-[42px] px-4 rounded-full border font-semibold cursor-pointer"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 rounded-full font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              {readerEditTarget.sourceVersion === 'kustom'
                ? 'Simpan Perubahan'
                : 'Simpan sebagai Kustom'}
            </button>
          </div>
        </form>
      </div>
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
        {tahlilToast && (
          <div
            role="status"
            className="rounded-full border px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              borderColor: 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.28)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            <span className="truncate">{tahlilToast}</span>
            <button
              type="button"
              onClick={() => setEditingTemplateId(readingTemplate.id)}
              className="px-3 py-1 rounded-full text-[11px] font-bold shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              Susun
            </button>
          </div>
        )}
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
          onEditItem={(idx, item) => handleOpenReaderEdit('kustom', idx, item)}
          onDeleteItem={(idx, item) => handleReaderDeleteItem('kustom', idx, item)}
          majelisSession={majelisSession}
          onChangeMajelisStage={onChangeMajelisStage}
          onExitMajelisSession={onExitMajelisSession}
          tawassulMode={tawassulMode}
          onBack={() => {
            onToggleFullscreen(false);
            if (majelisSession && onExitMajelisSession) {
              onExitMajelisSession();
            } else {
              setReadingTemplateId(null);
            }
          }}
        />
        {readerEditModal}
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold">Susunan Saya ({editingTemplate.blocks.length})</h2>
              <span className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                Tahan &amp; geser ke kartu lain untuk gabung · ↑↓ ubah urutan
              </span>
            </div>

            {mergeSourceId && (
              <div
                className="rounded-full px-3.5 py-2 text-xs font-semibold text-center"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                {mergeTargetId
                  ? 'Lepaskan untuk menggabungkan kedua bacaan ini'
                  : 'Geser ke kartu tujuan lalu lepaskan untuk menggabungkan'}
              </div>
            )}

            {tahlilToast && (
              <div
                role="status"
                className="rounded-full px-3.5 py-2 text-xs font-semibold flex items-center justify-between gap-2"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <span className="truncate">{tahlilToast}</span>
                <button
                  type="button"
                  onClick={() => setTahlilToast(null)}
                  aria-label="Tutup notifikasi"
                  className="p-0.5 rounded-full cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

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
                  const isMergeSource = mergeSourceId === blk.id;
                  const isMergeTarget = mergeTargetId === blk.id;
                  const draftValue = repeatDrafts[blk.id] ?? String(blk.repeatCount);
                  const previewLine = blk.arabic?.split('\n')[0] || blk.latin?.split('\n')[0] || '';
                  return (
                    <div
                      key={blk.id}
                      ref={(el) => {
                        blockCardRefs.current[blk.id] = el;
                      }}
                      onPointerDown={(e) => handleCardPointerDown(e, blk.id)}
                      className="rounded-[24px] border p-3.5 sm:p-4 transition-[transform,border-color,box-shadow] duration-150 select-none"
                      style={{
                        backgroundColor: isMergeTarget
                          ? 'rgb(calc(var(--nashira-primary-container-r)*0.56 + var(--nashira-surface-r)*0.44), calc(var(--nashira-primary-container-g)*0.56 + var(--nashira-surface-g)*0.44), calc(var(--nashira-primary-container-b)*0.56 + var(--nashira-surface-b)*0.44))'
                          : isMergeSource
                            ? 'rgb(calc(var(--nashira-primary-container-r)*0.42 + var(--nashira-surface-r)*0.58), calc(var(--nashira-primary-container-g)*0.42 + var(--nashira-surface-g)*0.58), calc(var(--nashira-primary-container-b)*0.42 + var(--nashira-surface-b)*0.58))'
                            : idx % 2 === 0
                              ? 'rgb(calc(var(--nashira-primary-container-r)*0.18 + var(--nashira-surface-r)*0.82), calc(var(--nashira-primary-container-g)*0.18 + var(--nashira-surface-g)*0.82), calc(var(--nashira-primary-container-b)*0.18 + var(--nashira-surface-b)*0.82))'
                              : 'rgb(calc(var(--nashira-secondary-container-r)*0.2 + var(--nashira-surface-r)*0.8), calc(var(--nashira-secondary-container-g)*0.2 + var(--nashira-surface-g)*0.8), calc(var(--nashira-secondary-container-b)*0.2 + var(--nashira-surface-b)*0.8))',
                        borderColor:
                          isMergeSource || isMergeTarget ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                        borderStyle: isMergeTarget ? 'dashed' : 'solid',
                        borderWidth: isMergeTarget ? '2px' : undefined,
                        boxShadow: isMergeSource
                          ? 'var(--nashira-elevation-3)'
                          : 'var(--nashira-elevation-1)',
                        transform: isMergeSource
                          ? `translate3d(${Math.max(-36, Math.min(36, mergeDragDelta.x))}px, ${Math.max(-56, Math.min(56, mergeDragDelta.y))}px, 0) scale(1.02)`
                          : isMergeTarget
                            ? 'scale(1.015)'
                            : undefined,
                        touchAction: mergeSourceId ? 'none' : 'pan-y',
                        zIndex: isMergeSource ? 25 : undefined,
                        position: 'relative',
                      }}
                    >
                      <div className="flex items-start gap-3">
                        {/* Clean Number Badge without 6-dot grip icon */}
                        <div
                          className="min-h-[46px] min-w-[46px] rounded-2xl border flex items-center justify-center shrink-0 select-none"
                          style={{
                            backgroundColor: isMergeSource
                              ? 'var(--nashira-primary)'
                              : 'var(--nashira-primary-container)',
                            borderColor: isMergeSource
                              ? 'var(--nashira-primary)'
                              : 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.26)',
                            color: isMergeSource
                              ? 'var(--nashira-on-primary)'
                              : 'var(--nashira-on-primary-container)',
                          }}
                        >
                          <span className="text-xs font-extrabold tabular-nums leading-none">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>

                        {/* Block Title, Category Metadata & Actions */}
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1 py-0.5">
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
                                {isMergeSource && (
                                  <span
                                    className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full"
                                    style={{
                                      backgroundColor: 'var(--nashira-primary)',
                                      color: 'var(--nashira-on-primary)',
                                    }}
                                  >
                                    Siap digabung…
                                  </span>
                                )}
                                {isMergeTarget && (
                                  <span
                                    className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full"
                                    style={{
                                      backgroundColor: 'var(--nashira-primary)',
                                      color: 'var(--nashira-on-primary)',
                                    }}
                                  >
                                    Gabung ke kartu ini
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

            <HorizontalScrollMenu ariaLabel="Filter kategori pustaka" scrollStepPx={200}>
              {['Semua', 'Tahlil', 'Surat', 'Doa', 'Shalawat', 'Ratib', 'Wirid', 'Kustom'].map((cat) => {
                const active = catalogCategoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatalogCategoryFilter(cat)}
                    className="min-h-[34px] px-3 rounded-full border text-[11px] font-semibold cursor-pointer shrink-0 whitespace-nowrap transition-colors"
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
            </HorizontalScrollMenu>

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

        {/* Merge Confirmation Dialog */}
        {pendingMergePair && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(10,18,12,0.58)' }}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Konfirmasi Penggabungan Bacaan"
              className="w-full max-w-md rounded-[28px] border p-5 space-y-3.5"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: 'var(--nashira-elevation-3)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold">Gabungkan Ayat / Bacaan?</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                    Teks Arab, Latin, dan terjemahan dari kedua kartu akan digabung menjadi satu bagian.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingMergePair(null)}
                  aria-label="Tutup dialog gabung"
                  className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                className="rounded-2xl border p-3 space-y-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--nashira-surface-container-low)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <div className="font-bold">
                  #{String(pendingMergePair.firstIdx + 1).padStart(2, '0')} · {pendingMergePair.firstBlock.title}
                </div>
                <div className="text-[11px]" style={{ color: 'var(--nashira-primary)' }}>
                  + digabung dengan
                </div>
                <div className="font-bold">
                  #{String(pendingMergePair.secondIdx + 1).padStart(2, '0')} · {pendingMergePair.secondBlock.title}
                </div>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold">Judul Hasil Gabungan</span>
                <input
                  type="text"
                  value={mergeTitleDraft}
                  onChange={(e) => setMergeTitleDraft(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-2xl border text-sm font-semibold"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold">Jumlah Ulangan (×)</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={mergeRepeatDraft}
                  onChange={(e) => setMergeRepeatDraft(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full min-h-[42px] px-3.5 rounded-2xl border text-sm font-bold tabular-nums"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                />
              </label>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPendingMergePair(null)}
                  className="min-h-[42px] px-4 rounded-full border text-xs font-semibold cursor-pointer"
                  style={{ borderColor: 'var(--nashira-outline)' }}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmMergeBlocks}
                  className="min-h-[42px] px-5 rounded-full text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  Gabungkan Bacaan
                </button>
              </div>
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
          <p className="text-xs sm:text-sm flex-1 min-w-[200px]" style={{ color: 'var(--nashira-text-muted)' }}>
            Susun urutan Tahlil sesuai kebiasaan majelis Anda dan simpan secara lokal.
          </p>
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
    <>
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
        onEditItem={(idx, item) => handleOpenReaderEdit(version, idx, item)}
        onDeleteItem={(idx, item) => handleReaderDeleteItem(version, idx, item)}
        majelisSession={majelisSession}
        onChangeMajelisStage={onChangeMajelisStage}
        onExitMajelisSession={onExitMajelisSession}
        tawassulMode={tawassulMode}
        onBack={() => {
          onToggleFullscreen(false);
          if (majelisSession && onExitMajelisSession) {
            onExitMajelisSession();
          } else {
            onBack();
          }
        }}
      />
      {readerEditModal}
    </>
  );
}
