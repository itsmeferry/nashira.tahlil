import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import type { AvatarFrameId } from '../components/profile/avatarFrames';
import type { AppLanguageCode } from '../data/languages';
import {
  OperationType,
  getFirebaseAuth,
  getFirebaseDb,
  handleFirestoreError,
} from './firebase';
import {
  COMMENT_GROUP_WINDOW_MS,
  MAX_VISIBLE_POST_REACTIONS,
  PRAYER_CATEGORY_META,
  PRAYER_COMMENT_MAX_LENGTH,
  PRAYER_DAILY_LIMIT,
  PRAYER_MAX_LENGTH,
  PRAYER_MIN_LENGTH,
  PRAYER_PAGE_SIZE,
  PRAYER_REACTION_META,
  buildPrayerShareText,
  buildPrayerTemplate,
  detectDeceasedHonorific,
  extractDeceasedNameFromPrayer,
  formatDeceasedWithHonorific,
  getPrayerCategoryLabel,
  groupConsecutiveComments,
  isDeveloperPrayerAccount,
  mergePrayersWithSeeds,
  selectTopPostReactions,
  validatePrayerContent,
  type GroupedCommentEntry,
  type PrayerCategoryId,
  type PrayerFilterCategory,
  type PrayerReactionCounts,
  type PrayerReactionType,
  type PrayerReportReason,
  type PrayerRequestItem,
  type PrayerValidationResult,
  type TopPostReactionsResult,
} from './prayerRoomUtils';

export {
  COMMENT_GROUP_WINDOW_MS,
  MAX_VISIBLE_POST_REACTIONS,
  PRAYER_CATEGORY_META,
  PRAYER_COMMENT_MAX_LENGTH,
  PRAYER_DAILY_LIMIT,
  PRAYER_MAX_LENGTH,
  PRAYER_MIN_LENGTH,
  PRAYER_PAGE_SIZE,
  PRAYER_REACTION_META,
  buildPrayerShareText,
  buildPrayerTemplate,
  detectDeceasedHonorific,
  extractDeceasedNameFromPrayer,
  formatDeceasedWithHonorific,
  getPrayerCategoryLabel,
  groupConsecutiveComments,
  isDeveloperPrayerAccount,
  mergePrayersWithSeeds,
  selectTopPostReactions,
  validatePrayerContent,
  type GroupedCommentEntry,
  type PrayerCategoryId,
  type PrayerFilterCategory,
  type PrayerReactionCounts,
  type PrayerReactionType,
  type PrayerReportReason,
  type PrayerRequestItem,
  type PrayerValidationResult,
  type TopPostReactionsResult,
};

export const PRAYER_CACHE_SLOT = 'nashira.ruangdoa.cache.v1';
export const PRAYER_AMENS_CACHE_SLOT = 'nashira.ruangdoa.amens.v1';
export const PRAYER_REACTIONS_SLOT = 'nashira.ruangdoa.reactions.v1';
export const PRAYER_SEED_COMMENTS_SLOT = 'nashira.ruangdoa.seed_comments.v1';
export const PRAYER_HIDDEN_SEEDS_SLOT = 'nashira.ruangdoa.hidden_seeds.v1';
export const PRAYER_DAILY_QUOTA_LOCAL_SLOT = 'nashira.ruangdoa.quota.v1';

export interface PrayerCommentItem {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoUrl?: string;
  authorFrameId: AvatarFrameId;
  isVerified: boolean;
  content: string;
  createdAtMs: number;
  isDummy?: boolean;
  seedSource?: string;
}

export interface PrayerAuthorContext {
  userId: string;
  displayName: string;
  username?: string;
  email?: string;
  emailVerified?: boolean;
  photoUrl?: string;
  frameId?: AvatarFrameId;
  isVerified: boolean;
  locationLabel?: string;
}

// Hari kuota mengikuti WIB (UTC+7): reset 00.00 WIB, sama dengan
// currentWibDayKey() di firestore.rules.
export function getWibDayKey(date: Date = new Date()): string {
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const y = wib.getUTCFullYear();
  const m = String(wib.getUTCMonth() + 1).padStart(2, '0');
  const d = String(wib.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export function formatRelativeTime(timestampMs: number, language: AppLanguageCode = 'ID'): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestampMs) / 1000));
  const isEn = language === 'EN';
  if (diffSec < 60) return isEn ? 'Just now' : 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return isEn ? `${diffMin}m ago` : `${diffMin} mnt lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return isEn ? `${diffHr}h ago` : `${diffHr} jam lalu`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return isEn ? `${diffDay}d ago` : `${diffDay} hr lalu`;
  return new Intl.DateTimeFormat(isEn ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(timestampMs));
}

function tsToMs(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as Timestamp).toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  return Date.now();
}

export function loadCachedPrayers(): PrayerRequestItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PRAYER_CACHE_SLOT);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as PrayerRequestItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCachedPrayers(items: PrayerRequestItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PRAYER_CACHE_SLOT, JSON.stringify(items.slice(0, 80)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalAmenIds(userId: string | null): Set<string> {
  if (typeof window === 'undefined' || !userId) return new Set();
  try {
    const raw = window.localStorage.getItem(`${PRAYER_AMENS_CACHE_SLOT}.${userId}`);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    return new Set(Array.isArray(parsed) ? (parsed as string[]) : []);
  } catch {
    return new Set();
  }
}

export function saveLocalAmenIds(userId: string | null, ids: Set<string>): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    window.localStorage.setItem(
      `${PRAYER_AMENS_CACHE_SLOT}.${userId}`,
      JSON.stringify(Array.from(ids))
    );
  } catch {
    // Ignore
  }
}

export function loadLocalReactionMap(userId: string | null): Record<string, PrayerReactionType> {
  if (typeof window === 'undefined' || !userId) return {};
  try {
    const raw = window.localStorage.getItem(`${PRAYER_REACTIONS_SLOT}.${userId}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, PrayerReactionType>) : {};
  } catch {
    return {};
  }
}

export function saveLocalReactionMap(
  userId: string | null,
  map: Record<string, PrayerReactionType>
): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    window.localStorage.setItem(`${PRAYER_REACTIONS_SLOT}.${userId}`, JSON.stringify(map));
  } catch {
    // Ignore
  }
}

export function loadLocalSeedComments(prayerId: string): PrayerCommentItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`${PRAYER_SEED_COMMENTS_SLOT}.${prayerId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as PrayerCommentItem[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalSeedComments(prayerId: string, items: PrayerCommentItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${PRAYER_SEED_COMMENTS_SLOT}.${prayerId}`, JSON.stringify(items));
  } catch {
    // Ignore
  }
}

export function loadHiddenSeedIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(PRAYER_HIDDEN_SEEDS_SLOT);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    return new Set(Array.isArray(parsed) ? (parsed as string[]) : []);
  } catch {
    return new Set();
  }
}

export function saveHiddenSeedIds(ids: Set<string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PRAYER_HIDDEN_SEEDS_SLOT, JSON.stringify(Array.from(ids)));
  } catch {
    // Ignore
  }
}

export function readLocalDailyCount(userId: string, dayKey: string = getWibDayKey()): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(`${PRAYER_DAILY_QUOTA_LOCAL_SLOT}.${userId}`);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { dayKey?: string; count?: number };
    return parsed?.dayKey === dayKey && typeof parsed.count === 'number' ? parsed.count : 0;
  } catch {
    return 0;
  }
}

export function writeLocalDailyCount(
  userId: string,
  count: number,
  dayKey: string = getWibDayKey()
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      `${PRAYER_DAILY_QUOTA_LOCAL_SLOT}.${userId}`,
      JSON.stringify({ dayKey, count })
    );
  } catch {
    // Ignore
  }
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function withTimeout<T>(promise: Promise<T>, ms = 12000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('REQUEST_TIMEOUT')), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function mapDocToPrayer(id: string, data: Record<string, unknown>): PrayerRequestItem {
  return {
    id,
    authorId: String(data.authorId ?? ''),
    authorName: String(data.authorName ?? 'Jamaah'),
    authorUsername: typeof data.authorUsername === 'string' && data.authorUsername ? data.authorUsername : undefined,
    authorPhotoUrl: typeof data.authorPhotoUrl === 'string' && data.authorPhotoUrl ? data.authorPhotoUrl : undefined,
    authorFrameId: (typeof data.authorFrameId === 'string' ? data.authorFrameId : 'none') as AvatarFrameId,
    isVerified: Boolean(data.isVerified),
    isAnonymous: Boolean(data.isAnonymous),
    locationLabel: typeof data.locationLabel === 'string' && data.locationLabel ? data.locationLabel : undefined,
    category: (typeof data.category === 'string' ? data.category : 'lainnya') as PrayerCategoryId,
    deceasedName: typeof data.deceasedName === 'string' && data.deceasedName.trim() ? data.deceasedName.trim() : undefined,
    content: String(data.content ?? ''),
    amenCount: typeof data.amenCount === 'number' && Number.isFinite(data.amenCount) ? Math.max(0, data.amenCount) : 0,
    commentCount:
      typeof data.commentCount === 'number' && Number.isFinite(data.commentCount)
        ? Math.max(0, data.commentCount)
        : 0,
    status: data.status === 'removed' ? 'removed' : 'active',
    dayKey: typeof data.dayKey === 'string' ? data.dayKey : getWibDayKey(),
    createdAtMs: tsToMs(data.createdAt),
    updatedAtMs: tsToMs(data.updatedAt),
  };
}

export function subscribePrayerRequests(
  onUpdate: (items: PrayerRequestItem[], fromCache: boolean) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onUpdate(loadCachedPrayers(), true);
    return () => undefined;
  }

  const colPath = 'prayer_requests';
  const q = query(
    collection(db, colPath),
    where('status', '==', 'active'),
    orderBy('createdAt', 'desc'),
    limit(60)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapDocToPrayer(d.id, d.data() as Record<string, unknown>));
      saveCachedPrayers(items);
      onUpdate(items, false);
    },
    (error) => {
      const cached = loadCachedPrayers();
      if (cached.length > 0) onUpdate(cached, true);
      onError?.(error);
    }
  );
}

export async function fetchUserDailyPrayerCount(userId: string): Promise<number> {
  const dayKey = getWibDayKey();
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser || auth.currentUser.uid !== userId) {
    return readLocalDailyCount(userId, dayKey);
  }
  const quotaId = `${userId}_${dayKey}`;
  try {
    const snap = await getDoc(doc(db, 'prayer_daily_quota', quotaId));
    if (!snap.exists()) return 0;
    const count = Number(snap.data()?.count ?? 0);
    writeLocalDailyCount(userId, count, dayKey);
    return Number.isFinite(count) ? count : 0;
  } catch {
    return readLocalDailyCount(userId, dayKey);
  }
}

export async function createPrayerRequest(params: {
  author: PrayerAuthorContext;
  category: PrayerCategoryId;
  content: string;
  deceasedName?: string;
  isAnonymous: boolean;
  language?: AppLanguageCode;
}): Promise<{ ok: boolean; id?: string; error?: string; nextDailyCount?: number }> {
  const language = params.language ?? 'ID';
  const isEn = language === 'EN';
  const validation = validatePrayerContent(params.content, language);
  if (!validation.valid) {
    return { ok: false, error: validation.message };
  }

  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser) {
    return {
      ok: false,
      error: isEn
        ? 'Please sign in first to share a prayer.'
        : 'Silakan masuk akun terlebih dahulu untuk menitipkan doa.',
    };
  }

  const uid = auth.currentUser.uid;
  const dayKey = getWibDayKey();
  const quotaId = `${uid}_${dayKey}`;
  const quotaRef = doc(db, 'prayer_daily_quota', quotaId);
  const prayerId = generateId('doa');
  const prayerRef = doc(db, 'prayer_requests', prayerId);

  const isDevUnlimited = isDeveloperPrayerAccount({
    username: params.author.username,
    email: auth.currentUser.email ?? params.author.email,
    emailVerified: auth.currentUser.emailVerified ?? params.author.emailVerified,
  });

  try {
    const quotaSnap = await withTimeout(getDoc(quotaRef), 8000);
    const currentCount = quotaSnap.exists() ? Number(quotaSnap.data()?.count ?? 0) : 0;
    if (!isDevUnlimited && currentCount >= PRAYER_DAILY_LIMIT) {
      return {
        ok: false,
        nextDailyCount: currentCount,
        error: isEn
          ? 'Daily limit reached (3 prayers per day). Quota resets at 00:00 WIB.'
          : 'Kuota 3 doa hari ini sudah terpakai. Kuota reset otomatis pukul 00.00 WIB.',
      };
    }

    const batch = writeBatch(db);
    const payload: Record<string, unknown> = {
      authorId: uid,
      authorName: (params.author.displayName || 'Jamaah').slice(0, 80),
      authorFrameId: params.author.frameId ?? 'none',
      isVerified: Boolean(params.author.isVerified && auth.currentUser.emailVerified),
      isAnonymous: Boolean(params.isAnonymous),
      category: params.category,
      content: params.content.trim().slice(0, PRAYER_MAX_LENGTH),
      amenCount: 0,
      commentCount: 0,
      status: 'active',
      dayKey,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (params.category === 'al-fatihah' && params.deceasedName?.trim()) {
      payload.deceasedName = params.deceasedName.trim().slice(0, 120);
    }
    if (params.author.username) {
      payload.authorUsername = params.author.username.replace(/^@+/, '').slice(0, 24);
    }
    if (params.author.photoUrl && params.author.photoUrl.startsWith('http')) {
      payload.authorPhotoUrl = params.author.photoUrl.slice(0, 600);
    }
    if (params.author.locationLabel) {
      payload.locationLabel = params.author.locationLabel.slice(0, 80);
    }

    batch.set(prayerRef, payload);

    if (!isDevUnlimited) {
      if (quotaSnap.exists()) {
        batch.update(quotaRef, {
          count: increment(1),
          lastPrayerId: prayerId,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(quotaRef, {
          userId: uid,
          dayKey,
          count: 1,
          lastPrayerId: prayerId,
          updatedAt: serverTimestamp(),
        });
      }
    }

    await withTimeout(batch.commit(), 12000);
    const nextCount = isDevUnlimited ? currentCount : currentCount + 1;
    writeLocalDailyCount(uid, nextCount, dayKey);
    return { ok: true, id: prayerId, nextDailyCount: nextCount };
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, `prayer_requests/${prayerId}`);
    } catch {
      // Friendly UI error returned below
    }
    const isTimeout = error instanceof Error && error.message === 'REQUEST_TIMEOUT';
    return {
      ok: false,
      error: isTimeout
        ? isEn
          ? 'Request timed out. Please check your connection and try again.'
          : 'Koneksi terlalu lama. Silakan periksa internet Anda lalu coba lagi.'
        : isEn
          ? 'Could not post prayer right now. Please check your connection.'
          : 'Gagal mengirim doa saat ini. Periksa koneksi internet Anda.',
    };
  }
}

export async function togglePrayerAmen(params: {
  prayerId: string;
  userId: string;
  currentlyAmened: boolean;
}): Promise<{ ok: boolean; amened: boolean }> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser || auth.currentUser.uid !== params.userId) {
    return { ok: false, amened: params.currentlyAmened };
  }

  const prayerRef = doc(db, 'prayer_requests', params.prayerId);
  const amenRef = doc(db, 'prayer_requests', params.prayerId, 'amens', params.userId);
  try {
    const batch = writeBatch(db);
    if (params.currentlyAmened) {
      batch.delete(amenRef);
      batch.update(prayerRef, {
        amenCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(amenRef, {
        userId: params.userId,
        createdAt: serverTimestamp(),
      });
      batch.update(prayerRef, {
        amenCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return { ok: true, amened: !params.currentlyAmened };
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, `prayer_requests/${params.prayerId}/amens/${params.userId}`);
    } catch {
      // Return safe fallback
    }
    return { ok: false, amened: params.currentlyAmened };
  }
}

export async function checkUserAmenStatuses(
  prayerIds: string[],
  userId: string
): Promise<Set<string>> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser || auth.currentUser.uid !== userId || prayerIds.length === 0) {
    return loadLocalAmenIds(userId);
  }
  const next = loadLocalAmenIds(userId);
  const subset = prayerIds.slice(0, 25);
  await Promise.all(
    subset.map(async (id) => {
      try {
        const snap = await getDoc(doc(db, 'prayer_requests', id, 'amens', userId));
        if (snap.exists()) next.add(id);
        else next.delete(id);
      } catch {
        // Keep local cache state on transient error
      }
    })
  );
  saveLocalAmenIds(userId, next);
  return next;
}

export function subscribePrayerComments(
  prayerId: string,
  onUpdate: (comments: PrayerCommentItem[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onUpdate([]);
    return () => undefined;
  }
  const colPath = `prayer_requests/${prayerId}/comments`;
  const q = query(collection(db, colPath), orderBy('createdAt', 'asc'), limit(80));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          authorId: String(data.authorId ?? ''),
          authorName: String(data.authorName ?? 'Jamaah'),
          authorPhotoUrl:
            typeof data.authorPhotoUrl === 'string' && data.authorPhotoUrl
              ? data.authorPhotoUrl
              : undefined,
          authorFrameId: (typeof data.authorFrameId === 'string'
            ? data.authorFrameId
            : 'none') as AvatarFrameId,
          isVerified: Boolean(data.isVerified),
          content: String(data.content ?? ''),
          createdAtMs: tsToMs(data.createdAt),
        };
      });
      onUpdate(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function postPrayerComment(params: {
  prayerId: string;
  author: PrayerAuthorContext;
  content: string;
  language?: AppLanguageCode;
}): Promise<{ ok: boolean; error?: string }> {
  const language = params.language ?? 'ID';
  const isEn = language === 'EN';
  const validation = validatePrayerContent(
    params.content,
    language,
    PRAYER_COMMENT_MAX_LENGTH,
    2
  );
  if (!validation.valid) {
    return { ok: false, error: validation.message };
  }

  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser) {
    return {
      ok: false,
      error: isEn ? 'Please sign in first to comment.' : 'Silakan masuk terlebih dahulu untuk berkomentar.',
    };
  }

  const commentId = generateId('cmt');
  const prayerRef = doc(db, 'prayer_requests', params.prayerId);
  const commentRef = doc(db, 'prayer_requests', params.prayerId, 'comments', commentId);
  try {
    const batch = writeBatch(db);
    const payload: Record<string, unknown> = {
      authorId: auth.currentUser.uid,
      authorName: (params.author.displayName || 'Jamaah').slice(0, 80),
      authorFrameId: params.author.frameId ?? 'none',
      isVerified: Boolean(params.author.isVerified && auth.currentUser.emailVerified),
      content: params.content.trim().slice(0, PRAYER_COMMENT_MAX_LENGTH),
      createdAt: serverTimestamp(),
    };
    if (params.author.photoUrl && params.author.photoUrl.startsWith('http')) {
      payload.authorPhotoUrl = params.author.photoUrl.slice(0, 600);
    }
    batch.set(commentRef, payload);
    batch.update(prayerRef, {
      commentCount: increment(1),
      lastCommentId: commentId,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return { ok: true };
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, `prayer_requests/${params.prayerId}/comments/${commentId}`);
    } catch {
      // Friendly error returned
    }
    return {
      ok: false,
      error: isEn ? 'Failed to send comment.' : 'Gagal mengirim komentar.',
    };
  }
}

export async function deletePrayerComment(params: {
  prayerId: string;
  commentId: string;
}): Promise<boolean> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser) return false;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'prayer_requests', params.prayerId, 'comments', params.commentId));
    batch.update(doc(db, 'prayer_requests', params.prayerId), {
      commentCount: increment(-1),
      lastCommentId: params.commentId,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return true;
  } catch {
    return false;
  }
}

export async function deletePrayerRequest(prayerId: string): Promise<boolean> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser) return false;
  try {
    await deleteDoc(doc(db, 'prayer_requests', prayerId));
    return true;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.DELETE, `prayer_requests/${prayerId}`);
    } catch {
      // Ignore
    }
    return false;
  }
}

export async function submitPrayerReport(params: {
  prayerId: string;
  reason: PrayerReportReason;
  note?: string;
}): Promise<{ ok: boolean }> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser) return { ok: false };
  const reportId = `${auth.currentUser.uid}_${params.prayerId}`;
  try {
    const batch = writeBatch(db);
    const payload: Record<string, unknown> = {
      prayerId: params.prayerId,
      reporterId: auth.currentUser.uid,
      reason: params.reason,
      createdAt: serverTimestamp(),
    };
    if (params.note?.trim()) {
      payload.note = params.note.trim().slice(0, 250);
    }
    batch.set(doc(db, 'prayer_reports', reportId), payload);
    await batch.commit();
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function fetchPrayerCommentsOnce(prayerId: string): Promise<PrayerCommentItem[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  try {
    const snap = await getDocs(
      query(collection(db, `prayer_requests/${prayerId}/comments`), orderBy('createdAt', 'asc'), limit(50))
    );
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        authorId: String(data.authorId ?? ''),
        authorName: String(data.authorName ?? 'Jamaah'),
        authorPhotoUrl:
          typeof data.authorPhotoUrl === 'string' ? data.authorPhotoUrl : undefined,
        authorFrameId: (typeof data.authorFrameId === 'string'
          ? data.authorFrameId
          : 'none') as AvatarFrameId,
        isVerified: Boolean(data.isVerified),
        content: String(data.content ?? ''),
        createdAtMs: tsToMs(data.createdAt),
      };
    });
  } catch {
    return [];
  }
}
