import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Flag,
  Heart,
  Keyboard,
  MapPin,
  MessageCircle,
  MoreVertical,
  PenLine,
  Plus,
  Send,
  Share2,
  Smile,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { FramedAvatar } from '../../components/profile/FramedAvatar';
import { PaginationPillNo3 } from '../../components/ui/PaginationPillNo3';
import { UsernamePill } from '../../components/profile/UsernamePill';
import { VerifiedSealIcon } from '../../components/profile/VerifiedSealIcon';
import { SlidingSegmentedPill } from '../../components/ui/SlidingSegmentedPill';
import { showGlobalToast } from '../../components/GlobalToast';
import type { AppLanguageCode } from '../../data/languages';
import { getLocaleExt } from '../../data/localeExtensions';
import {
  NASHIRA_EMOTICON_PACK,
  encodeEmoticonComment,
  parseEmoticonComment,
  type NashiraEmoticon,
} from '../../data/emoticons';
import {
  SANTRI_STICKER_PACK,
  encodeStickerComment,
  parseStickerComment,
  type SantriSticker,
} from '../../data/stickers';
import { SEED_PRAYER_COMMENTS, SEED_PRAYERS, isSeedPrayerId, seedPrayerBaseId, withSeedThreadCommentCounts } from '../../data/seedPrayers';
import {
  formatKhususonNama,
  loadAhliKuburList,
  type AhliKuburEntry,
} from '../islamic/AhliKuburView';
import {
  PRAYER_CATEGORY_META,
  PRAYER_COMMENT_MAX_LENGTH,
  PRAYER_DAILY_LIMIT,
  PRAYER_MAX_LENGTH,
  PRAYER_PAGE_SIZE,
  PRAYER_REACTION_META,
  buildPrayerShareText,
  buildPrayerTemplate,
  checkUserAmenStatuses,
  createPrayerRequest,
  deletePrayerComment,
  deletePrayerRequest,
  extractDeceasedNameFromPrayer,
  fetchUserDailyPrayerCount,
  formatDeceasedWithHonorific,
  formatRelativeTime,
  groupConsecutiveComments,
  isDeveloperPrayerAccount,
  loadCachedPrayers,
  loadHiddenSeedIds,
  loadLocalAmenIds,
  loadLocalReactionMap,
  loadLocalSeedComments,
  mergePrayersWithSeeds,
  postPrayerComment,
  saveHiddenSeedIds,
  saveLocalAmenIds,
  saveLocalReactionMap,
  saveLocalSeedComments,
  selectTopPostReactions,
  submitPrayerReport,
  subscribePrayerComments,
  subscribePrayerRequests,
  togglePrayerAmen,
  validatePrayerContent,
  type PrayerAuthorContext,
  type PrayerCategoryId,
  type PrayerCommentItem,
  type PrayerFilterCategory,
  type PrayerReactionCounts,
  type PrayerReactionType,
  type PrayerReportReason,
  type PrayerRequestItem,
} from '../../services/prayerRoomService';
import {
  fetchSupporters,
  type SupporterRecord,
} from '../../services/donationSupportService';

interface PrayerRoomViewProps {
  language: AppLanguageCode;
  isVisible: boolean;
  currentUser: PrayerAuthorContext | null;
  onRequireSignIn: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export function PrayerRoomView({
  language,
  isVisible,
  currentUser,
  onRequireSignIn,
}: PrayerRoomViewProps) {
  const isEn = language === 'EN';
  const ext = useMemo(() => getLocaleExt(language), [language]);
  const isDevUnlimited = isDeveloperPrayerAccount(currentUser);
  const canModerateAll = isDevUnlimited;
  const [feedScope, setFeedScope] = useState<'all' | 'mine'>('all');
  const [categoryFilter, setCategoryFilter] = useState<PrayerFilterCategory>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [hiddenSeedIds, setHiddenSeedIds] = useState<Set<string>>(() => loadHiddenSeedIds());
  const [supporterByUid, setSupporterByUid] = useState<Record<string, SupporterRecord>>({});
  useEffect(() => {
    void fetchSupporters().then((list) =>
      setSupporterByUid(Object.fromEntries(list.map((item) => [item.uid, item])))
    );
  }, []);
  const [prayers, setPrayers] = useState<PrayerRequestItem[]>(() =>
    withSeedThreadCommentCounts(mergePrayersWithSeeds(loadCachedPrayers(), SEED_PRAYERS), (id) => loadLocalSeedComments(id).length)
  );
  const [isOfflineCache, setIsOfflineCache] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [amenedIds, setAmenedIds] = useState<Set<string>>(() =>
    loadLocalAmenIds(currentUser?.userId ?? 'guest')
  );
  const [reactionMap, setReactionMap] = useState<Record<string, PrayerReactionType>>(() =>
    loadLocalReactionMap(currentUser?.userId ?? 'guest')
  );
  const [reactionPickerAnchor, setReactionPickerAnchor] = useState<{
    prayer: PrayerRequestItem;
    top: number;
    left: number;
    reactionCounts: PrayerReactionCounts;
  } | null>(null);
  const [reactionPickerClosing, setReactionPickerClosing] = useState(false);
  const [reactionBarExpanded, setReactionBarExpanded] = useState(false);
  const [poppedReactionId, setPoppedReactionId] = useState<string | null>(null);
  const [dailyUsedCount, setDailyUsedCount] = useState(0);

  // Composer modal state ("Titip Doa")
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerCategory, setComposerCategory] = useState<PrayerCategoryId>('al-fatihah');
  const [composerText, setComposerText] = useState('');
  const [composerAnonymous, setComposerAnonymous] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [composerSubmitting, setComposerSubmitting] = useState(false);
  const [ahliKuburList, setAhliKuburList] = useState<AhliKuburEntry[]>(() => loadAhliKuburList());
  const [selectedAhliId, setSelectedAhliId] = useState<string | null>(null);
  const [selectedDeceasedName, setSelectedDeceasedName] = useState<string>('');

  // Comment sheet state
  const [activeCommentPrayer, setActiveCommentPrayer] = useState<PrayerRequestItem | null>(null);
  const [comments, setComments] = useState<PrayerCommentItem[]>([]);
  const [commentDraft, setCommentDraft] = useState('');
  const [stickerPickerOpen, setStickerPickerOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<'stickers' | 'emoticons'>('stickers');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [hiddenSeedCommentIds, setHiddenSeedCommentIds] = useState<Set<string>>(new Set());

  // Menu & Report modal state
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [reportTarget, setReportTarget] = useState<PrayerRequestItem | null>(null);
  const [reportReason, setReportReason] = useState<PrayerReportReason>('spam');
  const [reportNote, setReportNote] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const commentInputRef = useRef<HTMLInputElement | null>(null);
  const listTopRef = useRef<HTMLDivElement | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const pickerCloseTimerRef = useRef<number | null>(null);

  const dismissReactionPicker = useCallback(() => {
    setReactionPickerClosing(true);
    if (pickerCloseTimerRef.current !== null) {
      window.clearTimeout(pickerCloseTimerRef.current);
    }
    pickerCloseTimerRef.current = window.setTimeout(() => {
      setReactionPickerAnchor(null);
      setReactionBarExpanded(false);
      setReactionPickerClosing(false);
      pickerCloseTimerRef.current = null;
    }, 130);
  }, []);

  // Subscribe to real-time prayer feed (one timeline, latest entry on top)
  useEffect(() => {
    const unsub = subscribePrayerRequests(
      (items, fromCache) => {
        setPrayers(withSeedThreadCommentCounts(mergePrayersWithSeeds(items, SEED_PRAYERS), (id) => loadLocalSeedComments(id).length));
        setIsOfflineCache(fromCache);
        setIsLoading(false);
      },
      () => {
        setPrayers((prev) => withSeedThreadCommentCounts(mergePrayersWithSeeds(prev.filter((p) => !p.isSeed), SEED_PRAYERS), (id) => loadLocalSeedComments(id).length));
        setIsOfflineCache(true);
        setIsLoading(false);
      }
    );
    return unsub;
  }, []);

  // Sync Ahli Kubur names live
  useEffect(() => {
    const syncAhli = () => setAhliKuburList(loadAhliKuburList());
    window.addEventListener('nashira-ahli-kubur-updated', syncAhli);
    return () => window.removeEventListener('nashira-ahli-kubur-updated', syncAhli);
  }, []);

  // Sync user's daily quota, Aamiin states & emoji reaction map
  useEffect(() => {
    const storageOwner = currentUser?.userId ?? 'guest';
    setAmenedIds(loadLocalAmenIds(storageOwner));
    setReactionMap(loadLocalReactionMap(storageOwner));
    if (!currentUser?.userId) {
      setDailyUsedCount(0);
      return;
    }
    void fetchUserDailyPrayerCount(currentUser.userId).then(setDailyUsedCount);
  }, [currentUser?.userId]);

  useEffect(() => {
    if (!currentUser?.userId) return;
    const realIds = prayers.filter((p) => !isSeedPrayerId(p.id)).map((p) => p.id);
    if (realIds.length === 0) return;
    let active = true;
    void checkUserAmenStatuses(realIds, currentUser.userId).then((nextSet) => {
      if (active) {
        const localSeeds = Array.from(loadLocalAmenIds(currentUser.userId)).filter(isSeedPrayerId);
        const merged = new Set([...nextSet, ...localSeeds]);
        setAmenedIds(merged);
      }
    });
    return () => {
      active = false;
    };
  }, [currentUser?.userId, prayers.length]);

  // Subscribe to active prayer comments thread (or load synced seed comments + local replies)
  useEffect(() => {
    if (!activeCommentPrayer) {
      setComments([]);
      return;
    }
    if (isSeedPrayerId(activeCommentPrayer.id)) {
      const base = (SEED_PRAYER_COMMENTS[seedPrayerBaseId(activeCommentPrayer.id)] ?? []).map((c) => ({ ...c }));
      const local = loadLocalSeedComments(activeCommentPrayer.id);
      const merged = [...base, ...local].filter((c) => !hiddenSeedCommentIds.has(c.id));
      setComments(merged);
      return;
    }
    const unsub = subscribePrayerComments(activeCommentPrayer.id, setComments);
    return unsub;
  }, [activeCommentPrayer?.id, hiddenSeedCommentIds]);

  // Close overflow menu & emoji picker when clicking outside, scrolling, resizing, or pressing Escape
  useEffect(() => {
    if (!openMenuId && !reactionPickerAnchor) return;
    const onDismiss = () => {
      setOpenMenuId(null);
      if (reactionPickerAnchor && !reactionPickerClosing) {
        dismissReactionPicker();
      }
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        onDismiss();
      }
    };
    window.addEventListener('click', onDismiss);
    window.addEventListener('scroll', onDismiss, { passive: true, capture: true });
    window.addEventListener('resize', onDismiss);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('click', onDismiss);
      window.removeEventListener('scroll', onDismiss, { capture: true });
      window.removeEventListener('resize', onDismiss);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [dismissReactionPicker, openMenuId, reactionPickerAnchor, reactionPickerClosing]);

  // Intercept Android hardware / gesture back in LIFO visual order so modals & Balasan & Doa close before navigating behind them
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hasOpenOverlay = Boolean(
      reactionPickerAnchor ||
        openMenuId ||
        reportTarget ||
        stickerPickerOpen ||
        activeCommentPrayer ||
        composerOpen
    );
    if (!hasOpenOverlay) return;

    const onHandleBack = (ev: Event) => {
      if (ev.defaultPrevented) return;
      if (reactionPickerAnchor) {
        ev.preventDefault();
        dismissReactionPicker();
        return;
      }
      if (openMenuId) {
        ev.preventDefault();
        setOpenMenuId(null);
        return;
      }
      if (reportTarget) {
        ev.preventDefault();
        setReportTarget(null);
        return;
      }
      if (stickerPickerOpen) {
        ev.preventDefault();
        setStickerPickerOpen(false);
        return;
      }
      if (activeCommentPrayer) {
        ev.preventDefault();
        setStickerPickerOpen(false);
        setActiveCommentPrayer(null);
        return;
      }
      if (composerOpen && !composerSubmitting) {
        ev.preventDefault();
        setComposerOpen(false);
      }
    };

    window.addEventListener('nashira-handle-back', onHandleBack);
    return () => window.removeEventListener('nashira-handle-back', onHandleBack);
  }, [
    reactionPickerAnchor,
    openMenuId,
    reportTarget,
    stickerPickerOpen,
    activeCommentPrayer,
    composerOpen,
    composerSubmitting,
    dismissReactionPicker,
  ]);

  // Clear pending timers on unmount
  useEffect(() => {
    return () => {
      if (longPressTimerRef.current !== null) {
        window.clearTimeout(longPressTimerRef.current);
      }
      if (pickerCloseTimerRef.current !== null) {
        window.clearTimeout(pickerCloseTimerRef.current);
      }
    };
  }, []);

  // Reset pagination to page 1 when switching scope or category filter
  useEffect(() => {
    setCurrentPage(1);
  }, [feedScope, categoryFilter]);

  const filteredPrayers = useMemo(() => {
    const visible = prayers.filter((item) => {
      if (isSeedPrayerId(item.id) && hiddenSeedIds.has(item.id)) return false;
      if (feedScope === 'mine') {
        if (!currentUser || item.authorId !== currentUser.userId) return false;
      }
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      return true;
    });
    // One timeline, latest entry on top, whatever its source.
    return [...visible].sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [categoryFilter, currentUser, feedScope, hiddenSeedIds, prayers]);

  const totalPages = Math.max(1, Math.ceil(filteredPrayers.length / PRAYER_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPrayers = useMemo(() => {
    const start = (safePage - 1) * PRAYER_PAGE_SIZE;
    return filteredPrayers.slice(start, start + PRAYER_PAGE_SIZE);
  }, [filteredPrayers, safePage]);

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    startTransition(() => {
      setCurrentPage(clamped);
    });

    window.requestAnimationFrame(() => {
      const el = listTopRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Scroll halus hanya jika posisi atas daftar sudah terlewati header
      if (rect.top < 72) {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
  };

  // Auto-grow composer textarea height so no line is ever clipped
  useEffect(() => {
    if (!composerOpen) return;
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(116, el.scrollHeight)}px`;
  }, [composerOpen, composerText]);

  const openComposerModal = useCallback(() => {
    if (!currentUser) {
      showGlobalToast(ext.prayerRoom.signInToPost);
      onRequireSignIn();
      return;
    }
    const freshAhli = loadAhliKuburList();
    setAhliKuburList(freshAhli);
    const defaultCat: PrayerCategoryId =
      categoryFilter !== 'all' ? categoryFilter : 'al-fatihah';
    setComposerCategory(defaultCat);
    if (defaultCat === 'al-fatihah' && freshAhli.length > 0) {
      const firstChecked = freshAhli.find((a) => a.checked) ?? freshAhli[0];
      const rawFormatted = formatKhususonNama(firstChecked);
      const honorificName = formatDeceasedWithHonorific(rawFormatted, {
        relasiBin: firstChecked.relasiBin,
        language,
      });
      setSelectedAhliId(firstChecked.id);
      setSelectedDeceasedName(honorificName);
      setComposerText(
        buildPrayerTemplate('al-fatihah', language, rawFormatted, {
          relasiBin: firstChecked.relasiBin,
        })
      );
    } else {
      setSelectedAhliId(null);
      setSelectedDeceasedName('');
      setComposerText(buildPrayerTemplate(defaultCat, language));
    }
    setComposerAnonymous(false);
    setComposerError(null);
    setComposerSubmitting(false);
    setComposerOpen(true);
    window.setTimeout(() => {
      const el = textareaRef.current;
      if (el) {
        el.style.height = 'auto';
        el.style.height = `${Math.max(116, el.scrollHeight)}px`;
        el.focus();
      }
    }, 180);
  }, [categoryFilter, currentUser, ext.prayerRoom.signInToPost, language, onRequireSignIn]);

  const handleSelectComposerCategory = (nextCat: PrayerCategoryId) => {
    setComposerCategory(nextCat);
    if (nextCat === 'al-fatihah' && ahliKuburList.length > 0) {
      const firstChecked = ahliKuburList.find((a) => a.checked) ?? ahliKuburList[0];
      const rawFormatted = formatKhususonNama(firstChecked);
      const honorificName = formatDeceasedWithHonorific(rawFormatted, {
        relasiBin: firstChecked.relasiBin,
        language,
      });
      setSelectedAhliId(firstChecked.id);
      setSelectedDeceasedName(honorificName);
      setComposerText(
        buildPrayerTemplate('al-fatihah', language, rawFormatted, {
          relasiBin: firstChecked.relasiBin,
        })
      );
    } else {
      setSelectedAhliId(null);
      setSelectedDeceasedName('');
      setComposerText(buildPrayerTemplate(nextCat, language));
    }
    setComposerError(null);
  };

  const handlePickAhliKubur = (entry: AhliKuburEntry) => {
    const rawFormatted = formatKhususonNama(entry);
    const honorificName = formatDeceasedWithHonorific(rawFormatted, {
      relasiBin: entry.relasiBin,
      language,
    });
    setSelectedAhliId(entry.id);
    setSelectedDeceasedName(honorificName);
    setComposerText(
      buildPrayerTemplate('al-fatihah', language, rawFormatted, {
        relasiBin: entry.relasiBin,
      })
    );
    setComposerError(null);
  };

  const handleSubmitPrayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    if (!isDevUnlimited && PRAYER_DAILY_LIMIT - dailyUsedCount <= 0) {
      setComposerError(ext.prayerRoom.quotaExhaustedBanner);
      return;
    }
    const check = validatePrayerContent(composerText, language);
    if (!check.valid) {
      setComposerError(check.message ?? null);
      return;
    }
    setComposerSubmitting(true);
    setComposerError(null);
    try {
      const computedDeceased =
        composerCategory === 'al-fatihah'
          ? selectedDeceasedName ||
            extractDeceasedNameFromPrayer({
              category: 'al-fatihah',
              content: composerText,
            }) ||
            undefined
          : undefined;
      const res = await createPrayerRequest({
        author: currentUser,
        category: composerCategory,
        content: composerText,
        deceasedName: computedDeceased,
        isAnonymous: composerAnonymous,
        language,
      });
      if (!res.ok) {
        if (typeof res.nextDailyCount === 'number') {
          setDailyUsedCount(res.nextDailyCount);
        }
        setComposerError(res.error ?? (isEn ? 'Failed to post prayer.' : 'Gagal mengirim doa.'));
        return;
      }
      setComposerOpen(false);
      if (typeof res.nextDailyCount === 'number') {
        setDailyUsedCount(res.nextDailyCount);
      } else if (!isDevUnlimited) {
        setDailyUsedCount((prev) => Math.min(PRAYER_DAILY_LIMIT, prev + 1));
      }
      showGlobalToast(isEn ? 'Prayer posted' : 'Doa terkirim', { tone: 'success' });
    } finally {
      setComposerSubmitting(false);
    }
  };

  const triggerReactionPop = (id: string) => {
    setPoppedReactionId(id);
    window.setTimeout(() => {
      setPoppedReactionId((prev) => (prev === id ? null : prev));
    }, 320);
  };

  const handleToggleAmen = async (
    item: PrayerRequestItem,
    chosenReaction?: PrayerReactionType
  ) => {
    const isSeed = isSeedPrayerId(item.id);
    if (!isSeed && !currentUser) {
      showGlobalToast(ext.prayerRoom.signInToAmen);
      onRequireSignIn();
      return;
    }
    const storageOwner = currentUser?.userId ?? 'guest';
    const wasAmened = amenedIds.has(item.id);
    const prevReaction = reactionMap[item.id] ?? 'aamiin';
    const switchingReaction = Boolean(chosenReaction && wasAmened && chosenReaction !== prevReaction);

    if (switchingReaction && chosenReaction) {
      const nextReactions = { ...reactionMap, [item.id]: chosenReaction };
      setReactionMap(nextReactions);
      saveLocalReactionMap(storageOwner, nextReactions);
      setReactionPickerAnchor(null);
      triggerReactionPop(item.id);
      return;
    }

    const nextSet = new Set(amenedIds);
    const nextReactions = { ...reactionMap };
    if (wasAmened && !chosenReaction) {
      nextSet.delete(item.id);
      delete nextReactions[item.id];
    } else if (wasAmened && chosenReaction === prevReaction) {
      nextSet.delete(item.id);
      delete nextReactions[item.id];
    } else {
      nextSet.add(item.id);
      nextReactions[item.id] = chosenReaction ?? 'aamiin';
      triggerReactionPop(item.id);
    }

    const addedNow = nextSet.has(item.id) && !wasAmened;
    const removedNow = !nextSet.has(item.id) && wasAmened;
    setAmenedIds(nextSet);
    setReactionMap(nextReactions);
    saveLocalAmenIds(storageOwner, nextSet);
    saveLocalReactionMap(storageOwner, nextReactions);
    setReactionPickerAnchor(null);

    if (addedNow || removedNow) {
      setPrayers((prev) =>
        prev.map((p) =>
          p.id === item.id
            ? { ...p, amenCount: Math.max(0, p.amenCount + (addedNow ? 1 : -1)) }
            : p
        )
      );
    }

    if (isSeed || (!addedNow && !removedNow)) return;

    const res = await togglePrayerAmen({
      prayerId: item.id,
      userId: currentUser!.userId,
      currentlyAmened: wasAmened,
    });
    if (!res.ok) {
      const rollback = new Set(nextSet);
      if (wasAmened) rollback.add(item.id);
      else rollback.delete(item.id);
      const rbReactions = { ...reactionMap };
      if (!wasAmened) delete rbReactions[item.id];
      setAmenedIds(rollback);
      setReactionMap(rbReactions);
      saveLocalAmenIds(storageOwner, rollback);
      saveLocalReactionMap(storageOwner, rbReactions);
      setPrayers((prev) =>
        prev.map((p) =>
          p.id === item.id
            ? { ...p, amenCount: Math.max(0, p.amenCount + (wasAmened ? 1 : -1)) }
            : p
        )
      );
      showGlobalToast(
        isEn ? 'Connection interrupted' : 'Koneksi terputus',
        { tone: 'error', icon: 'offline' }
      );
    }
  };

  const handleSharePrayer = async (item: PrayerRequestItem) => {
    const shareText = buildPrayerShareText(item, language);
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: ext.prayerRoom.tabPrayerRoom,
          text: shareText,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        showGlobalToast(isEn ? 'Copied' : 'Teks disalin', { tone: 'success' });
      }
    } catch {
      // User dismissed share sheet
    }
  };

  const handleDeletePrayer = async (item: PrayerRequestItem) => {
    setOpenMenuId(null);
    if (isSeedPrayerId(item.id)) {
      const prevHidden = new Set(hiddenSeedIds);
      const nextHidden = new Set(hiddenSeedIds);
      nextHidden.add(item.id);
      setHiddenSeedIds(nextHidden);
      saveHiddenSeedIds(nextHidden);
      showGlobalToast(isEn ? 'Prayer hidden' : 'Doa disembunyikan', {
        icon: 'none',
        action: {
          label: isEn ? 'Undo' : 'Urungkan',
          onClick: () => {
            setHiddenSeedIds(prevHidden);
            saveHiddenSeedIds(prevHidden);
          },
        },
      });
      return;
    }
    const ok = await deletePrayerRequest(item.id);
    if (ok) {
      setPrayers((prev) => prev.filter((p) => p.id !== item.id));
      showGlobalToast(isEn ? 'Prayer deleted' : 'Doa dihapus', { tone: 'success' });
    } else {
      showGlobalToast(
        isEn ? 'Failed to delete' : 'Gagal menghapus',
        { tone: 'error' }
      );
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommentPrayer) return;
    const check = validatePrayerContent(
      commentDraft,
      language,
      PRAYER_COMMENT_MAX_LENGTH,
      2
    );
    if (!check.valid) {
      setCommentError(check.message ?? null);
      return;
    }
    if (isSeedPrayerId(activeCommentPrayer.id)) {
      const newLocal: PrayerCommentItem = {
        id: `local_cmt_${Date.now().toString(36)}`,
        authorId: currentUser?.userId ?? 'guest_local',
        authorName: currentUser?.displayName || (isEn ? 'Guest Reader' : 'Jamaah NASHIRA'),
        authorPhotoUrl: currentUser?.photoUrl,
        authorFrameId: currentUser?.frameId ?? 'none',
        isVerified: Boolean(currentUser?.isVerified),
        content: commentDraft.trim().slice(0, PRAYER_COMMENT_MAX_LENGTH),
        createdAtMs: Date.now(),
      };
      const prevLocal = loadLocalSeedComments(activeCommentPrayer.id);
      const nextLocal = [...prevLocal, newLocal];
      saveLocalSeedComments(activeCommentPrayer.id, nextLocal);
      setComments((prev) => [...prev, newLocal]);
      setCommentDraft('');
      setPrayers((prev) =>
        prev.map((p) =>
          p.id === activeCommentPrayer.id ? { ...p, commentCount: p.commentCount + 1 } : p
        )
      );
      return;
    }
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    setCommentSubmitting(true);
    setCommentError(null);
    try {
      const res = await postPrayerComment({
        prayerId: activeCommentPrayer.id,
        author: currentUser,
        content: commentDraft,
        language,
      });
      if (!res.ok) {
        setCommentError(res.error ?? null);
        return;
      }
      setCommentDraft('');
      setPrayers((prev) =>
        prev.map((p) =>
          p.id === activeCommentPrayer.id ? { ...p, commentCount: p.commentCount + 1 } : p
        )
      );
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleSendSticker = async (sticker: SantriSticker) => {
    if (!activeCommentPrayer || commentSubmitting) return;
    const token = encodeStickerComment(sticker.id);
    setCommentError(null);
    if (isSeedPrayerId(activeCommentPrayer.id)) {
      const newLocal: PrayerCommentItem = {
        id: `local_cmt_${Date.now().toString(36)}`,
        authorId: currentUser?.userId ?? 'guest_local',
        authorName: currentUser?.displayName || (isEn ? 'Guest Reader' : 'Jamaah NASHIRA'),
        authorPhotoUrl: currentUser?.photoUrl,
        authorFrameId: currentUser?.frameId ?? 'none',
        isVerified: Boolean(currentUser?.isVerified),
        content: token,
        createdAtMs: Date.now(),
      };
      const prevLocal = loadLocalSeedComments(activeCommentPrayer.id);
      const nextLocal = [...prevLocal, newLocal];
      saveLocalSeedComments(activeCommentPrayer.id, nextLocal);
      setComments((prev) => [...prev, newLocal]);
      setStickerPickerOpen(false);
      setPrayers((prev) =>
        prev.map((p) =>
          p.id === activeCommentPrayer.id ? { ...p, commentCount: p.commentCount + 1 } : p
        )
      );
      return;
    }
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    setCommentSubmitting(true);
    try {
      const res = await postPrayerComment({
        prayerId: activeCommentPrayer.id,
        author: currentUser,
        content: token,
        language,
      });
      if (!res.ok) {
        setCommentError(res.error ?? null);
        return;
      }
      setStickerPickerOpen(false);
      setPrayers((prev) =>
        prev.map((p) =>
          p.id === activeCommentPrayer.id ? { ...p, commentCount: p.commentCount + 1 } : p
        )
      );
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleSendEmoticon = async (emoticon: NashiraEmoticon) => {
    if (!activeCommentPrayer || commentSubmitting) return;
    const token = encodeEmoticonComment(emoticon.id);
    setCommentError(null);
    if (isSeedPrayerId(activeCommentPrayer.id)) {
      const newLocal: PrayerCommentItem = {
        id: `local_cmt_${Date.now().toString(36)}`,
        authorId: currentUser?.userId ?? 'guest_local',
        authorName: currentUser?.displayName || (isEn ? 'Guest Reader' : 'Jamaah NASHIRA'),
        authorPhotoUrl: currentUser?.photoUrl,
        authorFrameId: currentUser?.frameId ?? 'none',
        isVerified: Boolean(currentUser?.isVerified),
        content: token,
        createdAtMs: Date.now(),
      };
      const prevLocal = loadLocalSeedComments(activeCommentPrayer.id);
      const nextLocal = [...prevLocal, newLocal];
      saveLocalSeedComments(activeCommentPrayer.id, nextLocal);
      setComments((prev) => [...prev, newLocal]);
      setStickerPickerOpen(false);
      setPrayers((prev) =>
        prev.map((p) =>
          p.id === activeCommentPrayer.id ? { ...p, commentCount: p.commentCount + 1 } : p
        )
      );
      return;
    }
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    setCommentSubmitting(true);
    try {
      const res = await postPrayerComment({
        prayerId: activeCommentPrayer.id,
        author: currentUser,
        content: token,
        language,
      });
      if (!res.ok) {
        setCommentError(res.error ?? null);
        return;
      }
      setStickerPickerOpen(false);
      setPrayers((prev) =>
        prev.map((p) =>
          p.id === activeCommentPrayer.id ? { ...p, commentCount: p.commentCount + 1 } : p
        )
      );
    } finally {
      setCommentSubmitting(false);
    }
  };

  const openFloatingReactionBar = (
    prayer: PrayerRequestItem,
    el: HTMLElement | null,
    countsSnapshot: PrayerReactionCounts,
    startExpanded = false
  ) => {
    if (!el || typeof window === 'undefined') return;
    if (pickerCloseTimerRef.current !== null) {
      window.clearTimeout(pickerCloseTimerRef.current);
      pickerCloseTimerRef.current = null;
    }
    const rect = el.getBoundingClientRect();
    const barWidth = startExpanded ? Math.min(238, window.innerWidth - 24) : 178;
    const clampedLeft = Math.max(
      12,
      Math.min(window.innerWidth - barWidth - 12, rect.left)
    );
    const barHeight = startExpanded ? 98 : 50;
    const preferredTop = rect.top - barHeight - 8;
    const clampedTop = preferredTop < 16 ? Math.min(window.innerHeight - barHeight - 16, rect.bottom + 8) : preferredTop;
    setReactionPickerClosing(false);
    setReactionBarExpanded(startExpanded);
    setReactionPickerAnchor({
      prayer,
      top: clampedTop,
      left: clampedLeft,
      reactionCounts: countsSnapshot,
    });
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    if (isSeedPrayerId(reportTarget.id)) {
      setReportTarget(null);
      showGlobalToast(isEn ? 'Cannot report sample' : 'Tidak bisa dilaporkan');
      return;
    }
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    setReportSubmitting(true);
    try {
      const res = await submitPrayerReport({
        prayerId: reportTarget.id,
        reason: reportReason,
        note: reportNote,
      });
      setReportTarget(null);
      setReportNote('');
      showGlobalToast(
        res.ok
          ? isEn
            ? 'Report sent for review'
            : 'Laporan dikirim untuk ditinjau'
          : isEn
            ? 'Failed to send report'
            : 'Gagal mengirim laporan',
        res.ok ? undefined : { tone: 'error' }
      );
    } finally {
      setReportSubmitting(false);
    }
  };

  const identityName = currentUser?.displayName || (isEn ? 'Guest Reader' : 'Jamaah NASHIRA');
  const identityHandle = currentUser?.username
    ? `@${currentUser.username.replace(/^@+/, '')}`
    : currentUser
      ? isEn
        ? 'Member'
        : 'Anggota'
      : isEn
        ? 'Offline Mode'
        : 'Mode Offline';

  const remainingQuota = isDevUnlimited
    ? PRAYER_DAILY_LIMIT
    : Math.max(0, PRAYER_DAILY_LIMIT - dailyUsedCount);
  const isQuotaExhausted = !isDevUnlimited && remainingQuota <= 0;

  return (
    <div className="space-y-4">
      {/* Compact User Identity Card + Unified Sliding Segmented Pill (All | My Prayers) */}
      <section
        className="rounded-3xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{
          background:
            'linear-gradient(135deg, rgb(calc(var(--nashira-primary-container-r)*0.55 + var(--nashira-surface-r)*0.45), calc(var(--nashira-primary-container-g)*0.55 + var(--nashira-surface-g)*0.45), calc(var(--nashira-primary-container-b)*0.55 + var(--nashira-surface-b)*0.45)), var(--nashira-surface))',
          borderColor: 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.22)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <FramedAvatar
            frameId={currentUser?.frameId ?? 'none'}
            src={currentUser?.photoUrl}
            alt={identityName}
            initials={getInitials(identityName)}
            size={48}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-sm font-bold truncate">{identityName}</span>
              {currentUser?.isVerified && <VerifiedSealIcon size={16} />}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 min-w-0">
              <UsernamePill
                label={identityHandle}
                isPlaceholder={!currentUser?.username}
                size="xs"
              />
              <span
                className="text-[11px] font-medium truncate"
                style={{ color: 'var(--nashira-text-muted)' }}
              >
                {currentUser
                  ? isDevUnlimited
                    ? '· ∞'
                    : `· ${ext.prayerRoom.quotaRemaining(remainingQuota, PRAYER_DAILY_LIMIT).split(' · ')[0]}`
                  : isEn
                    ? '· Sign in to post'
                    : '· Masuk untuk titip doa'}
              </span>
            </div>
          </div>
        </div>

        <SlidingSegmentedPill
          size="sm"
          ariaLabel={ext.prayerRoom.tabPrayerRoom}
          value={feedScope}
          onChange={setFeedScope}
          className="shrink-0 sm:min-w-[200px]"
          options={[
            { value: 'all', label: ext.prayerRoom.filterAll },
            { value: 'mine', label: ext.prayerRoom.filterMine },
          ]}
        />
      </section>

      {/* Category Chips */}
      <div
        className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        role="tablist"
        aria-label={isEn ? 'Prayer categories' : 'Kategori doa'}
      >
        <button
          type="button"
          role="tab"
          aria-selected={categoryFilter === 'all'}
          onClick={() => setCategoryFilter('all')}
          className="nashira-tap min-h-[34px] px-3.5 rounded-full border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
          style={{
            backgroundColor:
              categoryFilter === 'all' ? 'var(--nashira-primary)' : 'var(--nashira-surface)',
            borderColor:
              categoryFilter === 'all' ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
            color:
              categoryFilter === 'all' ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
          }}
        >
          {ext.prayerRoom.filterAll}
        </button>
        {PRAYER_CATEGORY_META.map((cat) => {
          const active = categoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategoryFilter(cat.id)}
              className="nashira-tap min-h-[34px] px-3.5 rounded-full border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
              style={{
                backgroundColor: active ? 'var(--nashira-primary)' : 'var(--nashira-surface)',
                borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
              }}
            >
              {ext.prayerRoom.catLabels[cat.id]}
            </button>
          );
        })}
      </div>

      {isOfflineCache && prayers.length > 0 && (
        <div
          className="rounded-2xl border px-3.5 py-2 text-[11px] font-medium"
          style={{
            backgroundColor: 'var(--nashira-surface-container-low)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text-muted)',
          }}
        >
          {isEn
            ? 'Showing locally cached prayers while offline.'
            : 'Menampilkan doa tersimpan di perangkat (mode luring / koneksi terbatas).'}
        </div>
      )}

      {/* Feed List or Friendly Empty State */}
      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-36 rounded-3xl animate-pulse"
              style={{ backgroundColor: 'var(--nashira-surface-container)' }}
            />
          ))}
        </div>
      ) : filteredPrayers.length === 0 ? (
        <div
          className="rounded-3xl border p-8 text-center space-y-3"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div
            className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              color: 'var(--nashira-primary)',
            }}
          >
            <PenLine className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold">
              {feedScope === 'mine' ? ext.prayerRoom.emptyMineTitle : ext.prayerRoom.emptyTitle}
            </h3>
            <p
              className="text-xs sm:text-sm max-w-sm mx-auto leading-relaxed"
              style={{ color: 'var(--nashira-text-muted)' }}
            >
              {ext.prayerRoom.emptyDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={openComposerModal}
            className="nashira-tap min-h-[42px] px-5 rounded-full text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            <PenLine className="w-4 h-4" />
            <span>{ext.prayerRoom.fabLabel}</span>
          </button>
        </div>
      ) : (
        <div ref={listTopRef} className="komunitas-list-top komunitas-feed-list">
          <div key={safePage} className="space-y-3 page-feed-enter">
          {paginatedPrayers.map((item) => {
            const isMine = Boolean(currentUser && item.authorId === currentUser.userId);
            const canDeletePost = isMine || canModerateAll;
            const hasAmened = amenedIds.has(item.id);
            const chosenReaction: PrayerReactionType = reactionMap[item.id] ?? 'aamiin';
            const displayAuthor = item.isAnonymous
              ? ext.homeCards.hambaAllah
              : item.authorName;
            const deceasedBadge = extractDeceasedNameFromPrayer(item);

            const isSeedCard = isSeedPrayerId(item.id);
            const reactionCounts: PrayerReactionCounts = item.reactionCounts
              ? {
                  ...item.reactionCounts,
                  aamiin: Math.max(0, item.reactionCounts.aamiin ?? 0),
                  doa: Math.max(0, item.reactionCounts.doa ?? 0),
                  berkah: Math.max(0, item.reactionCounts.berkah ?? 0),
                }
              : {
                  aamiin: Math.max(0, item.amenCount),
                  doa: 0,
                  berkah: 0,
                };
            if (hasAmened) {
              const prevCount = reactionCounts[chosenReaction] ?? 0;
              if (isSeedCard) {
                reactionCounts[chosenReaction] = Math.max(1, prevCount + 1);
              } else if (chosenReaction !== 'aamiin') {
                reactionCounts.aamiin = Math.max(0, reactionCounts.aamiin - 1);
                reactionCounts[chosenReaction] = prevCount + 1;
              }
            }
            const {
              visible: topReactionEntries,
              overflowCount: reactionOverflowCount,
            } = selectTopPostReactions(
              reactionCounts,
              hasAmened ? chosenReaction : null
            );

            return (
              <article
                key={item.id}
                className="rounded-3xl border p-4 sm:p-5 space-y-3 relative"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    {item.isAnonymous ? (
                      <div
                        data-prayer-avatar="anonymous"
                        className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--nashira-primary-container)',
                          color: 'var(--nashira-primary)',
                        }}
                      >
                        <UserRound className="w-5 h-5" />
                      </div>
                    ) : (
                      <FramedAvatar
                        frameId={item.authorFrameId}
                        src={item.authorPhotoUrl}
                        alt={displayAuthor}
                        initials={getInitials(displayAuthor)}
                        size={48}
                        uniformFrameSlot
                      />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-sm font-bold truncate">{displayAuthor}</span>
                        {!item.isAnonymous && item.isVerified && <VerifiedSealIcon size={15} />}
                        {!item.isAnonymous && supporterByUid[item.authorId] && (
                          <span
                            data-supporter-badge={supporterByUid[item.authorId].status}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0"
                            style={{
                              backgroundColor: 'var(--nashira-primary-container)',
                              color: 'var(--nashira-on-primary-container)',
                            }}
                          >
                            <Heart className="w-2.5 h-2.5" aria-hidden="true" />
                            {isEn ? 'Supporter' : 'Pendukung'}
                          </span>
                        )}

                      </div>
                      <div
                        className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px]"
                        style={{ color: 'var(--nashira-text-muted)' }}
                      >
                        {item.locationLabel && (
                          <span className="inline-flex items-center gap-0.5 truncate max-w-[140px]">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span>{item.locationLabel}</span>
                          </span>
                        )}
                        {item.locationLabel && <span>·</span>}
                        <span>{formatRelativeTime(item.createdAtMs, language)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold"
                      style={{
                        backgroundColor: 'var(--nashira-primary-container)',
                        color: 'var(--nashira-on-primary-container)',
                      }}
                    >
                      {ext.prayerRoom.catLabels[item.category]}
                    </span>
                    <div className="relative">
                      <button
                        type="button"
                        aria-label={isEn ? 'Prayer actions' : 'Menu aksi doa'}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId((prev) => (prev === item.id ? null : item.id));
                        }}
                        className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:opacity-80"
                        style={{ color: 'var(--nashira-text-muted)' }}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {openMenuId === item.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 top-9 z-30 min-w-[148px] rounded-2xl border p-1.5 shadow-lg space-y-0.5"
                          style={{
                            backgroundColor: 'var(--nashira-surface)',
                            borderColor: 'var(--nashira-outline)',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              if (!currentUser) {
                                showGlobalToast(
                                  isEn ? 'Sign in to report' : 'Masuk dulu untuk lapor'
                                );
                                onRequireSignIn();
                                return;
                              }
                              setReportReason('spam');
                              setReportNote('');
                              setReportTarget(item);
                            }}
                            className="w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer text-left"
                            style={{ color: 'var(--nashira-text)' }}
                          >
                            <Flag className="w-3.5 h-3.5 text-amber-500" />
                            <span>{isEn ? 'Report' : 'Laporkan'}</span>
                          </button>
                          {canDeletePost && (
                            <button
                              type="button"
                              data-prayer-delete-btn="true"
                              onClick={() => void handleDeletePrayer(item)}
                              className="w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer text-left text-rose-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{ext.prayerRoom.deleteBtn}</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Deceased Name Soft Dynamic-Theme Pill for Al-Fatihah */}
                {deceasedBadge && (
                  <div className="flex flex-wrap items-center">
                    <span
                      data-deceased-pill="true"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold max-w-full border-0"
                      style={{
                        backgroundColor: 'var(--primary-soft)',
                        color: 'var(--primary)',
                        border: 'none',
                        boxShadow: 'none',
                      }}
                    >
                      <span className="truncate">{deceasedBadge}</span>
                    </span>
                  </div>
                )}

                {/* Prayer Content */}
                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {item.content}
                </p>

                {/* Action Bar — clean, no horizontal border-t divider, Telegram-style per-emoji counters */}
                <div className="pt-1 flex items-center justify-between gap-2">
                  <div className="flex items-center flex-wrap gap-1.5 min-w-0">
                    {/* Quick Aamiin pill when no Aamiin count exists yet */}
                    {reactionCounts.aamiin === 0 && (
                      <button
                        type="button"
                        aria-pressed={hasAmened && chosenReaction === 'aamiin'}
                        onPointerDown={(e) => {
                          const targetEl = e.currentTarget;
                          longPressTriggeredRef.current = false;
                          longPressTimerRef.current = window.setTimeout(() => {
                            longPressTriggeredRef.current = true;
                            openFloatingReactionBar(item, targetEl, reactionCounts, false);
                          }, 400);
                        }}
                        onPointerUp={() => {
                          if (longPressTimerRef.current !== null) {
                            window.clearTimeout(longPressTimerRef.current);
                            longPressTimerRef.current = null;
                          }
                        }}
                        onPointerLeave={() => {
                          if (longPressTimerRef.current !== null) {
                            window.clearTimeout(longPressTimerRef.current);
                            longPressTimerRef.current = null;
                          }
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          openFloatingReactionBar(item, e.currentTarget, reactionCounts, false);
                        }}
                        onClick={() => {
                          if (longPressTriggeredRef.current) {
                            longPressTriggeredRef.current = false;
                            return;
                          }
                          void handleToggleAmen(item, 'aamiin');
                        }}
                        className="nashira-tap h-8 px-2.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        style={{
                          backgroundColor: 'var(--nashira-surface-container-low)',
                          borderColor: 'var(--nashira-outline)',
                          color: 'var(--nashira-text)',
                        }}
                      >
                        <img
                          src="/assets/emoticons/webp_96/01-aamiin.webp"
                          alt={ext.prayerRoom.aamiinBtn}
                          loading="eager"
                          className="w-5 h-5 object-contain select-none pointer-events-none"
                        />
                        <span>{ext.prayerRoom.aamiinBtn}</span>
                      </button>
                    )}

                    {/* Up to 3 top reactions with 3D icon, short label, and accurate count */}
                    {topReactionEntries.map(({ meta: rx, count }) => {
                      const isActiveChip = hasAmened && chosenReaction === rx.id;
                      const shortLabel = ext.prayerRoom.reactionLabels[rx.id];
                      return (
                        <button
                          key={rx.id}
                          type="button"
                          data-reaction-chip={rx.id}
                          aria-pressed={isActiveChip}
                          aria-label={`${shortLabel} ${count}`}
                          onPointerDown={(e) => {
                            const targetEl = e.currentTarget;
                            longPressTriggeredRef.current = false;
                            longPressTimerRef.current = window.setTimeout(() => {
                              longPressTriggeredRef.current = true;
                              openFloatingReactionBar(item, targetEl, reactionCounts, false);
                            }, 400);
                          }}
                          onPointerUp={() => {
                            if (longPressTimerRef.current !== null) {
                              window.clearTimeout(longPressTimerRef.current);
                              longPressTimerRef.current = null;
                            }
                          }}
                          onPointerLeave={() => {
                            if (longPressTimerRef.current !== null) {
                              window.clearTimeout(longPressTimerRef.current);
                              longPressTimerRef.current = null;
                            }
                          }}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            openFloatingReactionBar(item, e.currentTarget, reactionCounts, false);
                          }}
                          onClick={() => {
                            if (longPressTriggeredRef.current) {
                              longPressTriggeredRef.current = false;
                              return;
                            }
                            void handleToggleAmen(item, rx.id);
                          }}
                          className="nashira-tap h-8 px-2.5 rounded-full border text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                          style={{
                            backgroundColor: isActiveChip
                              ? 'var(--nashira-primary)'
                              : 'var(--nashira-surface-container-low)',
                            borderColor: isActiveChip
                              ? 'var(--nashira-primary)'
                              : 'var(--nashira-outline)',
                            color: isActiveChip
                              ? 'var(--nashira-on-primary)'
                              : 'var(--nashira-text)',
                          }}
                        >
                          <img
                            src={rx.webp96}
                            alt={shortLabel}
                            loading={rx.isCore ? 'eager' : 'lazy'}
                            className={`w-5 h-5 object-contain select-none pointer-events-none ${
                              poppedReactionId === item.id && isActiveChip ? 'nashira-emoji-pop' : ''
                            }`}
                          />
                          <span className="max-w-[72px] truncate leading-none">{shortLabel}</span>
                          <span className="tabular-nums opacity-90">{count}</span>
                        </button>
                      );
                    })}

                    {/* Overflow trigger preserving full access & total counts for extra reaction types */}
                    {reactionOverflowCount > 0 && (
                      <button
                        type="button"
                        data-reaction-overflow-btn="true"
                        aria-label={
                          isEn
                            ? `View ${reactionOverflowCount} more reactions`
                            : `Lihat ${reactionOverflowCount} reaksi lainnya`
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          openFloatingReactionBar(item, e.currentTarget, reactionCounts, true);
                        }}
                        className="nashira-tap h-8 px-2 rounded-full border text-[11px] font-bold tabular-nums inline-flex items-center cursor-pointer transition-colors"
                        style={{
                          backgroundColor: 'var(--nashira-surface-container-low)',
                          borderColor: 'var(--nashira-outline)',
                          color: 'var(--nashira-text-muted)',
                        }}
                      >
                        +{reactionOverflowCount}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setActiveCommentPrayer(item)}
                      className="nashira-tap h-8 px-2.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--nashira-surface-container-low)',
                        borderColor: 'var(--nashira-outline)',
                        color: 'var(--nashira-text)',
                      }}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span className="tabular-nums">{item.commentCount}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleSharePrayer(item)}
                    aria-label={ext.prayerRoom.shareBtn}
                    className="nashira-tap h-8 px-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{ext.prayerRoom.shareBtn}</span>
                  </button>
                </div>
              </article>
            );
          })}

          </div>

          {totalPages > 1 && (
            <div data-prayer-pagination="true">
              <PaginationPillNo3
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                navAriaLabel={isEn ? 'Prayer feed pagination' : 'Navigasi halaman Ruang Doa'}
                prevAriaLabel={isEn ? 'Previous page' : 'Halaman sebelumnya'}
                nextAriaLabel={isEn ? 'Next page' : 'Halaman selanjutnya'}
                pageAriaLabel={(page) => (isEn ? `Page ${page}` : `Halaman ${page}`)}
              />
            </div>
          )}
        </div>
      )}

      {/* Hanya FAB Titip Doa yang tetap fixed di pojok kanan bawah */}
      {isVisible &&
        typeof document !== 'undefined' &&
        createPortal(
          <button
            type="button"
            onClick={openComposerModal}
            data-prayer-room-fab="true"
            className="fab-titip-doa font-bold text-xs sm:text-[13px]"
          >
            <PenLine className="w-3.5 h-3.5 shrink-0" />
            <span>{ext.prayerRoom.fabLabel}</span>
          </button>,
          document.body
        )}

      {/* Bottom Sheet: Titip Doa */}
      {composerOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
            onClick={() => !composerSubmitting && setComposerOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={isEn ? 'Share a Prayer' : 'Titip Doa'}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-t-[28px] border-t border-x p-5 space-y-4 max-h-[90vh] overflow-y-auto"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                paddingBottom: 'max(32px, calc(env(safe-area-inset-bottom) + 24px))',
              }}
            >
              <div className="w-10 h-1 rounded-full mx-auto opacity-30 bg-current" />
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold">{ext.prayerRoom.modalTitle}</h3>
                  <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                    {isDevUnlimited
                      ? ext.prayerRoom.quotaUnlimited
                      : ext.prayerRoom.quotaRemaining(remainingQuota, PRAYER_DAILY_LIMIT)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  aria-label={isEn ? 'Close' : 'Tutup'}
                  className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: 'var(--nashira-surface-container)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={(e) => void handleSubmitPrayer(e)} className="space-y-4">
                {/* Category Selector (auto-fills template on every tap) */}
                <div className="space-y-2">
                  <div className="text-xs font-bold">{ext.prayerRoom.chooseCategory}</div>
                  <div className="flex flex-wrap gap-2">
                    {PRAYER_CATEGORY_META.map((cat) => {
                      const active = composerCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleSelectComposerCategory(cat.id)}
                          className="nashira-tap min-h-[34px] px-3.5 rounded-full border text-xs font-semibold cursor-pointer transition-colors"
                          style={{
                            backgroundColor: active
                              ? 'var(--nashira-primary)'
                              : 'var(--nashira-surface-container-low)',
                            borderColor: active
                              ? 'var(--nashira-primary)'
                              : 'var(--nashira-outline)',
                            color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                          }}
                        >
                          {ext.prayerRoom.catLabels[cat.id]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Ahli Kubur Quick Sync Chips (only for Al-Fatihah category) */}
                {composerCategory === 'al-fatihah' && (
                  <div
                    className="rounded-2xl border p-3 space-y-2"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container-low)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    <div className="text-[11px] font-bold" style={{ color: 'var(--nashira-primary)' }}>
                      {ext.prayerRoom.ahliKuburSyncTitle}
                    </div>
                    {ahliKuburList.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {ahliKuburList.map((entry) => {
                          const label = formatKhususonNama(entry);
                          const active = selectedAhliId === entry.id;
                          return (
                            <button
                              key={entry.id}
                              type="button"
                              onClick={() => handlePickAhliKubur(entry)}
                              className="nashira-tap min-h-[32px] px-3 rounded-full border text-[11px] font-semibold cursor-pointer"
                              style={{
                                backgroundColor: active
                                  ? 'var(--nashira-primary-container)'
                                  : 'var(--nashira-surface)',
                                borderColor: active
                                  ? 'var(--nashira-primary)'
                                  : 'var(--nashira-outline)',
                                color: active
                                  ? 'var(--nashira-on-primary-container)'
                                  : 'var(--nashira-text)',
                              }}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                        {ext.prayerRoom.ahliKuburEmpty}
                      </p>
                    )}
                  </div>
                )}

                {/* Prayer Textarea (auto-grow, generous bottom padding, comfortable line-height) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">{ext.prayerRoom.prayerMessageLabel}</span>
                    <span
                      className="tabular-nums font-medium"
                      style={{
                        color:
                          composerText.length > PRAYER_MAX_LENGTH
                            ? '#DC2626'
                            : 'var(--nashira-text-muted)',
                      }}
                    >
                      {composerText.length}/{PRAYER_MAX_LENGTH}
                    </span>
                  </div>
                  <textarea
                    ref={textareaRef}
                    rows={4}
                    maxLength={PRAYER_MAX_LENGTH}
                    value={composerText}
                    onChange={(e) => {
                      const el = e.currentTarget;
                      el.style.height = 'auto';
                      el.style.height = `${Math.max(116, el.scrollHeight)}px`;
                      setComposerText(el.value);
                      if (composerError) setComposerError(null);
                    }}
                    className="w-full rounded-2xl px-3.5 pt-3.5 pb-3 text-sm leading-[1.6] resize-none overflow-hidden"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container-low)',
                      borderColor: composerError ? '#DC2626' : 'var(--nashira-outline)',
                      color: 'var(--nashira-text)',
                      minHeight: '116px',
                    }}
                  />
                  {composerError && (
                    <p className="text-xs font-semibold text-rose-500">{composerError}</p>
                  )}
                </div>

                {/* Material 3 Expressive Anonymous Toggle Switch */}
                <div
                  role="switch"
                  tabIndex={0}
                  aria-checked={composerAnonymous}
                  onClick={() => setComposerAnonymous((prev) => !prev)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      setComposerAnonymous((prev) => !prev);
                    }
                  }}
                  className="flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 cursor-pointer select-none"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container-low)',
                    borderColor: composerAnonymous
                      ? 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.5)'
                      : 'var(--nashira-outline)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold">{ext.prayerRoom.anonymousTitle}</div>
                    <div className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                      {ext.prayerRoom.anonymousDesc}
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className="relative inline-flex items-center w-12 h-7 rounded-full shrink-0 transition-colors duration-200"
                    style={{
                      backgroundColor: composerAnonymous
                        ? 'var(--nashira-primary)'
                        : 'rgba(0, 0, 0, 0)',
                    }}
                  >
                    <span
                      className="w-5 h-5 rounded-full shadow-sm transition-transform duration-200"
                      style={{
                        backgroundColor: composerAnonymous ? 'var(--nashira-on-primary)' : 'var(--nashira-surface)',
                        transform: composerAnonymous ? 'translateX(24px)' : 'translateX(4px)',
                      }}
                    />
                  </span>
                </div>

                {/* Clear Quota Exhausted Banner when 0/3 */}
                {isQuotaExhausted && (
                  <div
                    role="status"
                    data-quota-exhausted-banner="true"
                    className="rounded-2xl border px-3.5 py-2.5 text-xs font-semibold leading-relaxed"
                    style={{
                      backgroundColor: 'rgb(calc(29.4 + var(--nashira-surface-r)*0.88), calc(18.96 + var(--nashira-surface-g)*0.88), calc(1.32 + var(--nashira-surface-b)*0.88))',
                      borderColor: 'rgba(245, 158, 11, 0.4)',
                      color: 'var(--nashira-text)',
                    }}
                  >
                    {ext.prayerRoom.quotaExhaustedBanner}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={composerSubmitting || isQuotaExhausted}
                  className="nashira-tap w-full min-h-[48px] rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: isQuotaExhausted
                      ? 'var(--nashira-surface-container-high, var(--nashira-surface-container))'
                      : 'var(--nashira-primary)',
                    color: isQuotaExhausted
                      ? 'var(--nashira-text-muted)'
                      : 'var(--nashira-on-primary)',
                  }}
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {isQuotaExhausted
                      ? ext.prayerRoom.quotaExhaustedBtn
                      : composerSubmitting
                        ? ext.prayerRoom.submittingBtn
                        : ext.prayerRoom.submitBtn}
                  </span>
                </button>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Bottom Sheet: Balasan & Doa (Material 3 Expressive + Auto-Hide Quick Pills + WhatsApp-style Stickers) */}
      {activeCommentPrayer &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
            onClick={() => {
              setActiveCommentPrayer(null);
              setStickerPickerOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={ext.prayerRoom.repliesTitle}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-t-[28px] border-t border-x p-5 space-y-3 max-h-[86vh] flex flex-col"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                paddingBottom: 'max(24px, calc(env(safe-area-inset-bottom) + 18px))',
              }}
            >
              <div className="w-10 h-1 rounded-full mx-auto opacity-30 bg-current shrink-0" />
              <div className="flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <h3 className="text-base font-bold truncate">
                    {ext.prayerRoom.repliesTitle}
                  </h3>
                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums shrink-0"
                    style={{
                      backgroundColor: 'var(--nashira-primary-container)',
                      color: 'var(--nashira-on-primary-container)',
                    }}
                  >
                    {comments.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCommentPrayer(null);
                    setStickerPickerOpen(false);
                  }}
                  aria-label={isEn ? 'Close' : 'Tutup'}
                  className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: 'var(--nashira-surface-container)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-y-auto flex-1 min-h-[120px] pr-1 pb-1">
                {comments.length === 0 ? (
                  <div
                    className="rounded-2xl border border-dashed py-8 px-4 text-center space-y-1.5"
                    style={{
                      borderColor: 'var(--nashira-outline)',
                      color: 'var(--nashira-text-muted)',
                    }}
                  >
                    <MessageCircle className="w-6 h-6 mx-auto opacity-50" />
                    <p className="text-xs leading-relaxed">{ext.prayerRoom.repliesEmpty}</p>
                  </div>
                ) : (
                  groupConsecutiveComments(comments).map(
                    ({ comment: c, isGroupStart, isGroupEnd, isSingleInGroup, startsNewDay }, idx) => {
                      const isLocalComment = c.id.startsWith('local_cmt_');
                      const canDel = Boolean(
                        canModerateAll ||
                          isLocalComment ||
                          (currentUser &&
                            (c.authorId === currentUser.userId ||
                              activeCommentPrayer.authorId === currentUser.userId))
                      );
                      const stickerComment = parseStickerComment(c.content);
                      const emoticonComment = parseEmoticonComment(c.content);
                      const handleDeleteThisComment = async () => {
                        if (isSeedPrayerId(activeCommentPrayer.id)) {
                          if (isLocalComment) {
                            const nextLocal = loadLocalSeedComments(activeCommentPrayer.id).filter(
                              (x) => x.id !== c.id
                            );
                            saveLocalSeedComments(activeCommentPrayer.id, nextLocal);
                          } else {
                            const nextHidden = new Set(hiddenSeedCommentIds);
                            nextHidden.add(c.id);
                            setHiddenSeedCommentIds(nextHidden);
                          }
                          setComments((prev) => prev.filter((x) => x.id !== c.id));
                          setPrayers((prev) =>
                            prev.map((p) =>
                              p.id === activeCommentPrayer.id
                                ? { ...p, commentCount: Math.max(0, p.commentCount - 1) }
                                : p
                            )
                          );
                          return;
                        }
                        const ok = await deletePrayerComment({
                          prayerId: activeCommentPrayer.id,
                          commentId: c.id,
                        });
                        if (ok) {
                          setPrayers((prev) =>
                            prev.map((p) =>
                              p.id === activeCommentPrayer.id
                                ? { ...p, commentCount: Math.max(0, p.commentCount - 1) }
                                : p
                            )
                          );
                        }
                      };

                      const rowSpacing = idx === 0 ? '' : isGroupStart ? 'mt-3' : 'mt-1';
                      const dayLabel = startsNewDay
                        ? new Date(c.createdAtMs).toLocaleDateString(isEn ? 'en-US' : 'id-ID', {
                            day: 'numeric',
                            month: 'short',
                          })
                        : null;

                      const renderAvatarOrSpacer = () =>
                        isGroupStart ? (
                          <FramedAvatar
                            frameId={c.authorFrameId}
                            src={c.authorPhotoUrl}
                            alt={c.authorName}
                            initials={getInitials(c.authorName)}
                            size={36}
                            uniformFrameSlot
                          />
                        ) : (
                          <span
                            className="w-9 shrink-0"
                            aria-hidden="true"
                            data-comment-group-spacer="true"
                          />
                        );

                      const renderGroupHeader = () =>
                        isGroupStart ? (
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-xs font-bold truncate">{c.authorName}</span>
                            {c.isVerified && <VerifiedSealIcon size={13} />}
                            {supporterByUid[c.authorId] && (
                              <span
                                data-supporter-badge={supporterByUid[c.authorId].status}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0"
                                style={{
                                  backgroundColor: 'var(--nashira-primary-container)',
                                  color: 'var(--nashira-on-primary-container)',
                                }}
                              >
                                <Heart className="w-2.5 h-2.5" aria-hidden="true" />
                                {isEn ? 'Supporter' : 'Pendukung'}
                              </span>
                            )}

                            <span
                              className="text-[10px] font-medium tabular-nums ml-auto shrink-0"
                              style={{ color: 'var(--nashira-text-muted)' }}
                            >
                              {formatRelativeTime(c.createdAtMs, language)}
                            </span>
                          </div>
                        ) : null;

                      const bubbleRadius = isSingleInGroup
                        ? 'rounded-[20px]'
                        : isGroupStart
                          ? 'rounded-[20px] rounded-bl-md'
                          : isGroupEnd
                            ? 'rounded-[20px] rounded-tl-md'
                            : 'rounded-[20px] rounded-tl-md rounded-bl-md';

                      return (
                        <div key={c.id} className={rowSpacing}>
                          {dayLabel && (
                            <div
                              data-comment-day-divider="true"
                              className="flex items-center justify-center py-1.5"
                            >
                              <span
                                className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full"
                                style={{
                                  backgroundColor: 'var(--nashira-surface-container-low)',
                                  color: 'var(--nashira-text-muted)',
                                }}
                              >
                                {dayLabel}
                              </span>
                            </div>
                          )}

                          {stickerComment ? (
                            <div
                              data-sticker-comment="true"
                              data-comment-group-start={isGroupStart ? 'true' : 'false'}
                              className="flex items-start gap-2.5 py-0.5"
                            >
                              {renderAvatarOrSpacer()}
                              <div className="min-w-0 flex-1 space-y-1">
                                {renderGroupHeader()}
                                <img
                                  src={stickerComment.webp256}
                                  alt={stickerComment.label}
                                  className="w-28 h-28 object-contain select-none pointer-events-none"
                                  loading="lazy"
                                />
                                {!isGroupStart && isGroupEnd && (
                                  <div
                                    className="text-[10px] font-medium tabular-nums"
                                    style={{ color: 'var(--nashira-text-muted)' }}
                                  >
                                    {formatRelativeTime(c.createdAtMs, language)}
                                  </div>
                                )}
                              </div>
                              {canDel && (
                                <button
                                  type="button"
                                  data-comment-delete-btn="true"
                                  aria-label={ext.prayerRoom.deleteBtn}
                                  onClick={() => void handleDeleteThisComment()}
                                  className="w-7 h-7 rounded-full flex items-center justify-center text-rose-500 cursor-pointer shrink-0 hover:bg-rose-500/10"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ) : emoticonComment ? (
                            <div
                              data-emoticon-comment="true"
                              data-comment-group-start={isGroupStart ? 'true' : 'false'}
                              className="flex items-start gap-2.5 py-0.5"
                            >
                              {renderAvatarOrSpacer()}
                              <div className="min-w-0 flex-1 space-y-1">
                                {renderGroupHeader()}
                                <img
                                  src={emoticonComment.webp256}
                                  alt={isEn ? emoticonComment.labelEn : emoticonComment.label}
                                  loading={emoticonComment.isCore ? 'eager' : 'lazy'}
                                  className="w-20 h-20 object-contain select-none pointer-events-none"
                                />
                                {!isGroupStart && isGroupEnd && (
                                  <div
                                    className="text-[10px] font-medium tabular-nums"
                                    style={{ color: 'var(--nashira-text-muted)' }}
                                  >
                                    {formatRelativeTime(c.createdAtMs, language)}
                                  </div>
                                )}
                              </div>
                              {canDel && (
                                <button
                                  type="button"
                                  data-comment-delete-btn="true"
                                  aria-label={ext.prayerRoom.deleteBtn}
                                  onClick={() => void handleDeleteThisComment()}
                                  className="w-7 h-7 rounded-full flex items-center justify-center text-rose-500 cursor-pointer shrink-0 hover:bg-rose-500/10"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ) : (
                            <div
                              data-comment-group-start={isGroupStart ? 'true' : 'false'}
                              className="flex items-start gap-2.5"
                            >
                              {renderAvatarOrSpacer()}
                              <div
                                className={`${bubbleRadius} border px-3.5 py-2.5 min-w-0 flex-1 space-y-1 transition-colors`}
                                style={{
                                  backgroundColor:
                                    'rgb(calc(var(--nashira-primary-container-r)*0.22 + var(--nashira-surface-container-low-r)*0.78), calc(var(--nashira-primary-container-g)*0.22 + var(--nashira-surface-container-low-g)*0.78), calc(var(--nashira-primary-container-b)*0.22 + var(--nashira-surface-container-low-b)*0.78))',
                                  borderColor:
                                    'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.16)',
                                }}
                              >
                                {renderGroupHeader()}
                                <p
                                  className="text-xs sm:text-[13px] leading-relaxed break-words"
                                  style={{ color: 'var(--nashira-text)' }}
                                >
                                  {c.content}
                                </p>
                                {!isGroupStart && isGroupEnd && (
                                  <div
                                    className="text-[10px] font-medium tabular-nums text-right"
                                    style={{ color: 'var(--nashira-text-muted)' }}
                                  >
                                    {formatRelativeTime(c.createdAtMs, language)}
                                  </div>
                                )}
                              </div>
                              {canDel && (
                                <button
                                  type="button"
                                  data-comment-delete-btn="true"
                                  aria-label={ext.prayerRoom.deleteBtn}
                                  onClick={() => void handleDeleteThisComment()}
                                  className="w-7 h-7 rounded-full flex items-center justify-center text-rose-500 cursor-pointer shrink-0 hover:bg-rose-500/10 mt-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    }
                  )
                )}
              </div>

              {/* Quick Reply Suggestion Pills — auto-hide while typing */}
              <div
                data-quick-reply-bar="true"
                aria-hidden={commentDraft.trim().length > 0 || stickerPickerOpen}
                className={`flex items-center gap-1.5 overflow-x-auto nashira-no-scrollbar shrink-0 transition-all duration-200 ${
                  commentDraft.trim().length > 0 || stickerPickerOpen
                    ? 'max-h-0 opacity-0 pointer-events-none py-0 overflow-hidden'
                    : 'max-h-12 opacity-100 py-0.5'
                }`}
              >
                {ext.prayerRoom.quickReplies.map((pillText) => (
                  <button
                    key={pillText}
                    type="button"
                    tabIndex={commentDraft.trim().length > 0 || stickerPickerOpen ? -1 : 0}
                    onClick={() => {
                      setCommentDraft(pillText);
                      setStickerPickerOpen(false);
                      setCommentError(null);
                      commentInputRef.current?.focus();
                    }}
                    className="nashira-tap shrink-0 px-3 py-1.5 rounded-full border text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors"
                    style={{
                      backgroundColor:
                        'rgb(calc(var(--nashira-primary-container-r)*0.55 + var(--nashira-surface-r)*0.45), calc(var(--nashira-primary-container-g)*0.55 + var(--nashira-surface-g)*0.45), calc(var(--nashira-primary-container-b)*0.55 + var(--nashira-surface-b)*0.45))',
                      borderColor:
                        'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.26)',
                      color: 'var(--nashira-on-primary-container)',
                    }}
                  >
                    {pillText}
                  </button>
                ))}
              </div>

              <form onSubmit={(e) => void handleSubmitComment(e)} className="space-y-1.5 shrink-0">
                {commentError && (
                  <p className="text-[11px] font-semibold text-rose-500">{commentError}</p>
                )}
                <div className="flex items-center gap-2">
                  <div
                    data-comment-chatbox="true"
                    className="nashira-chatbox-pill flex-1 min-h-[44px] flex items-center gap-1 pl-1.5 pr-3"
                    style={{ color: 'var(--nashira-text)' }}
                  >
                    <button
                      type="button"
                      data-sticker-toggle-btn="true"
                      aria-label={
                        stickerPickerOpen
                          ? isEn
                            ? 'Switch to keyboard'
                            : 'Kembali ke papan ketik'
                          : isEn
                            ? 'Open stickers'
                            : 'Pilih stiker Santri'
                      }
                      aria-pressed={stickerPickerOpen}
                      onClick={() => {
                        setStickerPickerOpen((prev) => {
                          const next = !prev;
                          if (!next) {
                            window.setTimeout(() => commentInputRef.current?.focus(), 60);
                          } else {
                            commentInputRef.current?.blur();
                          }
                          return next;
                        });
                      }}
                      className="nashira-tap w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                      style={{
                        backgroundColor: stickerPickerOpen
                          ? 'var(--nashira-primary-container)'
                          : 'transparent',
                        color: stickerPickerOpen
                          ? 'var(--nashira-on-primary-container)'
                          : 'var(--nashira-text-muted)',
                      }}
                    >
                      {stickerPickerOpen ? (
                        <Keyboard className="w-[18px] h-[18px]" />
                      ) : (
                        <Smile className="w-[18px] h-[18px]" />
                      )}
                    </button>
                    <input
                      ref={commentInputRef}
                      type="text"
                      maxLength={PRAYER_COMMENT_MAX_LENGTH}
                      value={commentDraft}
                      onFocus={() => {
                        if (stickerPickerOpen) setStickerPickerOpen(false);
                      }}
                      onChange={(e) => {
                        setCommentDraft(e.target.value);
                        if (commentError) setCommentError(null);
                      }}
                      placeholder={ext.prayerRoom.replyPlaceholder}
                      className="nashira-chatbox-input flex-1 min-w-0 py-2 text-xs sm:text-sm"
                      style={{ color: 'var(--nashira-text)' }}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={commentSubmitting || !commentDraft.trim()}
                    aria-label={isEn ? 'Send reply' : 'Kirim balasan'}
                    className="nashira-tap w-11 h-11 rounded-full flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>

              {/* WhatsApp-style 2-Tab Picker: Stiker (19, 4-col) & Emoticon (10, 5-col) */}
              {stickerPickerOpen && (
                <div
                  data-sticker-picker-grid="true"
                  className="nashira-picker-panel-enter shrink-0 pt-2 border-t space-y-2.5"
                  style={{ borderColor: 'rgba(0, 0, 0, 0)' }}
                >
                  <div className="flex items-center gap-1.5 p-1 rounded-full border"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container-low)',
                      borderColor: 'rgba(0, 0, 0, 0)',
                    }}
                  >
                    <button
                      type="button"
                      data-picker-tab="stickers"
                      aria-pressed={pickerTab === 'stickers'}
                      onClick={() => setPickerTab('stickers')}
                      className="nashira-tap flex-1 h-8 rounded-full text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      style={{
                        backgroundColor:
                          pickerTab === 'stickers' ? 'var(--nashira-primary)' : 'transparent',
                        color:
                          pickerTab === 'stickers'
                            ? 'var(--nashira-on-primary)'
                            : 'var(--nashira-text-muted)',
                      }}
                    >
                      <span>{isEn ? 'Stickers' : 'Stiker'}</span>
                      <span className="opacity-80 tabular-nums">{SANTRI_STICKER_PACK.length}</span>
                    </button>
                    <button
                      type="button"
                      data-picker-tab="emoticons"
                      aria-pressed={pickerTab === 'emoticons'}
                      onClick={() => setPickerTab('emoticons')}
                      className="nashira-tap flex-1 h-8 rounded-full text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      style={{
                        backgroundColor:
                          pickerTab === 'emoticons' ? 'var(--nashira-primary)' : 'transparent',
                        color:
                          pickerTab === 'emoticons'
                            ? 'var(--nashira-on-primary)'
                            : 'var(--nashira-text-muted)',
                      }}
                    >
                      <span>{isEn ? 'Emoticons' : 'Emoticon'}</span>
                      <span className="opacity-80 tabular-nums">{NASHIRA_EMOTICON_PACK.length}</span>
                    </button>
                  </div>

                  {pickerTab === 'stickers' ? (
                    <div className="grid grid-cols-4 gap-2 max-h-[212px] overflow-y-auto pr-0.5 pb-1">
                      {SANTRI_STICKER_PACK.map((sticker) => (
                        <button
                          key={sticker.id}
                          type="button"
                          data-sticker-item={sticker.id}
                          disabled={commentSubmitting}
                          onClick={() => void handleSendSticker(sticker)}
                          title={sticker.label}
                          className="nashira-tap rounded-2xl p-1.5 flex flex-col items-center gap-1 cursor-pointer hover:opacity-90 active:scale-95 transition-transform disabled:opacity-50"
                          style={{
                            backgroundColor:
                              'rgba(var(--nashira-surface-container-low-r), var(--nashira-surface-container-low-g), var(--nashira-surface-container-low-b), 0.8)',
                          }}
                        >
                          <img
                            src={sticker.webp256}
                            alt={sticker.label}
                            loading="lazy"
                            className="w-14 h-14 object-contain pointer-events-none select-none"
                          />
                          <span
                            className="text-[9.5px] font-semibold truncate w-full text-center leading-tight"
                            style={{ color: 'var(--nashira-text-muted)' }}
                          >
                            {sticker.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div
                      data-emoticon-picker-grid="true"
                      className="grid grid-cols-5 gap-2 max-h-[212px] overflow-y-auto pr-0.5 pb-1"
                    >
                      {NASHIRA_EMOTICON_PACK.map((emo) => (
                        <button
                          key={emo.id}
                          type="button"
                          data-emoticon-item={emo.id}
                          disabled={commentSubmitting}
                          onClick={() => void handleSendEmoticon(emo)}
                          title={isEn ? emo.labelEn : emo.label}
                          className="nashira-tap rounded-2xl p-1.5 flex flex-col items-center gap-1 cursor-pointer hover:scale-105 active:scale-95 transition-transform disabled:opacity-50"
                          style={{
                            backgroundColor:
                              'rgba(var(--nashira-surface-container-low-r), var(--nashira-surface-container-low-g), var(--nashira-surface-container-low-b), 0.8)',
                          }}
                        >
                          <img
                            src={emo.webp256}
                            alt={isEn ? emo.labelEn : emo.label}
                            loading={emo.isCore ? 'eager' : 'lazy'}
                            className="w-11 h-11 object-contain pointer-events-none select-none"
                          />
                          <span
                            className="text-[9px] font-semibold truncate w-full text-center leading-tight"
                            style={{ color: 'var(--nashira-text-muted)' }}
                          >
                            {isEn ? emo.labelEn : emo.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Portal Floating Android 17 Material You Reaction Picker (compact 3-icon pill or 5x2 clean tray, NO X close button) */}
      {reactionPickerAnchor &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              aria-hidden="true"
              className="fixed inset-0 z-[65]"
              onClick={(e) => {
                e.stopPropagation();
                dismissReactionPicker();
              }}
            />
            <div
              data-reaction-picker="true"
              role="toolbar"
              aria-label={isEn ? 'Choose a reaction' : 'Pilih reaksi'}
              onClick={(e) => e.stopPropagation()}
              className={`${
                reactionPickerClosing ? 'nashira-reaction-bar-exit' : 'nashira-reaction-bar-enter'
              } fixed z-[70] border backdrop-blur-xl ${
                reactionBarExpanded
                  ? 'grid grid-cols-5 gap-1 p-2 rounded-[22px]'
                  : 'flex items-center gap-0.5 px-1.5 py-1 rounded-full'
              }`}
              style={{
                top: reactionPickerAnchor.top,
                left: reactionBarExpanded
                  ? Math.max(12, Math.min(window.innerWidth - 246, reactionPickerAnchor.left))
                  : reactionPickerAnchor.left,
                backgroundColor:
                  'rgb(calc(var(--nashira-surface-container-low-r)*0.94 + var(--nashira-surface-r)*0.06), calc(var(--nashira-surface-container-low-g)*0.94 + var(--nashira-surface-g)*0.06), calc(var(--nashira-surface-container-low-b)*0.94 + var(--nashira-surface-b)*0.06))',
                borderColor: 'rgba(0, 0, 0, 0)',
                boxShadow:
                  '0 10px 28px -8px rgba(0, 0, 0, 0.28), 0 2px 8px rgba(0, 0, 0, 0.12), var(--nashira-elevation-3)',
              }}
            >
              {(reactionBarExpanded
                ? PRAYER_REACTION_META
                : PRAYER_REACTION_META.filter((r) => r.isCore)
              ).map((rx, idx) => {
                const target = reactionPickerAnchor.prayer;
                const selected =
                  amenedIds.has(target.id) && (reactionMap[target.id] ?? 'aamiin') === rx.id;
                const rxCount = Math.max(0, reactionPickerAnchor.reactionCounts[rx.id] ?? 0);
                return (
                  <button
                    key={rx.id}
                    type="button"
                    title={
                      rxCount > 0
                        ? `${ext.prayerRoom.reactionLabels[rx.id]} (${rxCount})`
                        : ext.prayerRoom.reactionLabels[rx.id]
                    }
                    aria-label={ext.prayerRoom.reactionLabels[rx.id]}
                    aria-pressed={selected}
                    data-picker-reaction={rx.id}
                    onClick={() => {
                      dismissReactionPicker();
                      void handleToggleAmen(target, rx.id);
                    }}
                    className={`${
                      reactionBarExpanded ? 'nashira-reaction-item-pop w-10 h-10 rounded-2xl' : 'w-10 h-10 rounded-full'
                    } nashira-tap relative flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-115 active:scale-90`}
                    style={{
                      animationDelay: reactionBarExpanded ? `${Math.min(idx, 9) * 16}ms` : undefined,
                      backgroundColor: selected
                        ? 'var(--nashira-primary-container)'
                        : 'transparent',
                      boxShadow: selected
                        ? 'inset 0 0 0 1.5px var(--nashira-primary)'
                        : undefined,
                    }}
                  >
                    <img
                      src={rx.webp256}
                      alt={ext.prayerRoom.reactionLabels[rx.id]}
                      loading={rx.isCore ? 'eager' : 'lazy'}
                      className={
                        reactionBarExpanded
                          ? 'w-7 h-7 object-contain select-none pointer-events-none'
                          : 'w-9 h-9 object-contain select-none pointer-events-none'
                      }
                    />
                    {reactionBarExpanded && rxCount > 0 && (
                      <span
                        className="absolute -bottom-0.5 right-0 min-w-[14px] h-[14px] px-0.5 rounded-full text-[8.5px] font-bold tabular-nums leading-[14px] text-center"
                        style={{
                          backgroundColor: selected
                            ? 'var(--nashira-primary)'
                            : 'var(--nashira-surface-container-highest, var(--nashira-surface-container))',
                          color: selected
                            ? 'var(--nashira-on-primary)'
                            : 'var(--nashira-text)',
                        }}
                      >
                        {rxCount}
                      </span>
                    )}
                  </button>
                );
              })}
              {!reactionBarExpanded && (
                <button
                  type="button"
                  data-reaction-expand-btn="true"
                  aria-label={isEn ? 'More reactions' : 'Reaksi lainnya'}
                  aria-expanded={false}
                  onClick={() => setReactionBarExpanded(true)}
                  className="nashira-tap w-8 h-8 ml-0.5 rounded-full flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-110 active:scale-95 shrink-0"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    color: 'var(--nashira-text-muted)',
                  }}
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </div>
          </>,
          document.body
        )}

      {/* Bottom Sheet: Report Prayer */}
      {reportTarget &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
            onClick={() => setReportTarget(null)}
          >
            <form
              onSubmit={(e) => void handleSubmitReport(e)}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-[28px] border-t border-x p-5 space-y-4"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                paddingBottom: 'max(28px, calc(env(safe-area-inset-bottom) + 20px))',
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">
                  {ext.prayerRoom.reportTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setReportTarget(null)}
                  className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: 'var(--nashira-surface-container)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'spam', label: ext.prayerRoom.reportReasons.spam },
                    { id: 'promosi', label: ext.prayerRoom.reportReasons.promosi },
                    { id: 'tidak-pantas', label: ext.prayerRoom.reportReasons['tidak-pantas'] },
                    { id: 'lainnya', label: ext.prayerRoom.reportReasons.lainnya },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setReportReason(opt.id)}
                    className="min-h-[38px] px-3 rounded-xl border text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor:
                        reportReason === opt.id
                          ? 'var(--nashira-primary-container)'
                          : 'var(--nashira-surface-container-low)',
                      borderColor:
                        reportReason === opt.id
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-outline)',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                maxLength={250}
                value={reportNote}
                onChange={(e) => setReportNote(e.target.value)}
                placeholder={ext.prayerRoom.reportNotePlaceholder}
                className="w-full rounded-2xl border p-3 text-xs resize-none"
                style={{
                  backgroundColor: 'var(--nashira-surface-container-low)',
                  borderColor: 'var(--nashira-outline)',
                }}
              />
              <button
                type="submit"
                disabled={reportSubmitting}
                className="w-full min-h-[44px] rounded-full text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                {reportSubmitting ? ext.prayerRoom.submittingBtn : ext.prayerRoom.reportSubmit}
              </button>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}
