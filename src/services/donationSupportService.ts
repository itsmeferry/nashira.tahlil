import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb } from './firebase';

export type SupporterStatus = 'provisional' | 'verified';
export type DonationProofStatus = SupporterStatus | 'revoked';

export interface SupporterRecord {
  uid: string;
  displayName: string;
  isAnonymous: boolean;
  status: SupporterStatus;
  proofId: string;
  updatedAtMs: number;
}

export interface DonationProofRecord {
  id: string;
  ownerId: string;
  displayName: string;
  isAnonymous: boolean;
  amountLabel: string;
  method: string;
  frequency: 'once' | 'monthly';
  imageDataUrl: string;
  status: DonationProofStatus;
  createdAtMs: number;
}

export const DEVELOPER_EMAIL = 'fsurya1992@gmail.com';

function tsToMs(value: unknown): number {
  if (value && typeof value === 'object' && 'toMillis' in value) {
    const fn = (value as { toMillis?: unknown }).toMillis;
    if (typeof fn === 'function') return Number(fn.call(value)) || 0;
  }
  return 0;
}

export function isDeveloperSupportAccount(email?: string | null, emailVerified?: boolean): boolean {
  return email === DEVELOPER_EMAIL && emailVerified === true;
}

/** Compress a proof photo so it fits safely in one private Firestore document. */
export async function compressProofImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('NOT_IMAGE');
  const bitmap = await createImageBitmap(file);
  const maxSide = 1000;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('CANVAS_UNAVAILABLE');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (const quality of [0.78, 0.68, 0.58, 0.48]) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (dataUrl.length <= 700_000) return dataUrl;
  }
  throw new Error('IMAGE_TOO_LARGE');
}

export async function submitDonationProof(params: {
  displayName: string;
  isAnonymous: boolean;
  amountLabel: string;
  method: string;
  frequency: 'once' | 'monthly';
  imageDataUrl: string;
}): Promise<{ ok: boolean; status?: SupporterStatus; error?: string }> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  const user = auth?.currentUser;
  if (!db || !user) return { ok: false, error: 'NOT_SIGNED_IN' };
  if (!user.emailVerified) return { ok: false, error: 'EMAIL_NOT_VERIFIED' };
  if (!params.imageDataUrl.startsWith('data:image/jpeg;base64,') || params.imageDataUrl.length > 700_000) {
    return { ok: false, error: 'IMAGE_TOO_LARGE' };
  }
  const proofId = `bukti_${user.uid.slice(0, 12)}_${Date.now().toString(36)}`;
  const proofRef = doc(db, 'donation_proofs', proofId);
  const supporterRef = doc(db, 'supporters', user.uid);
  try {
    const existing = await getDoc(supporterRef);
    const existingStatus = existing.exists() ? String(existing.data()?.status ?? '') : '';
    const batch = writeBatch(db);
    batch.set(proofRef, {
      ownerId: user.uid,
      displayName: params.displayName.slice(0, 80),
      isAnonymous: params.isAnonymous,
      amountLabel: params.amountLabel.slice(0, 40),
      method: params.method.slice(0, 40),
      frequency: params.frequency,
      imageDataUrl: params.imageDataUrl,
      status: 'provisional',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    // A verified supporter stays verified; everyone else becomes provisional
    // immediately, pending the developer's later check of the proof.
    if (existingStatus !== 'verified') {
      batch.set(supporterRef, {
        ownerId: user.uid,
        displayName: params.isAnonymous ? 'Hamba Allah' : params.displayName.slice(0, 80),
        isAnonymous: params.isAnonymous,
        status: 'provisional',
        proofId,
        createdAt: existing.exists() ? existing.data()?.createdAt ?? serverTimestamp() : serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return { ok: true, status: existingStatus === 'verified' ? 'verified' : 'provisional' };
  } catch {
    return { ok: false, error: 'SUBMIT_FAILED' };
  }
}

export async function fetchOwnSupporter(uid: string): Promise<SupporterRecord | null> {
  const db = getFirebaseDb();
  if (!db || !uid) return null;
  try {
    const snap = await getDoc(doc(db, 'supporters', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (data.status !== 'provisional' && data.status !== 'verified') return null;
    return {
      uid,
      displayName: String(data.displayName ?? 'Hamba Allah'),
      isAnonymous: Boolean(data.isAnonymous),
      status: data.status,
      proofId: String(data.proofId ?? ''),
      updatedAtMs: tsToMs(data.updatedAt),
    };
  } catch {
    return null;
  }
}

export async function fetchSupporters(): Promise<SupporterRecord[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  try {
    const snap = await getDocs(
      query(collection(db, 'supporters'), orderBy('updatedAt', 'desc'), limit(100))
    );
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          uid: d.id,
          displayName: String(data.displayName ?? 'Hamba Allah'),
          isAnonymous: Boolean(data.isAnonymous),
          status: data.status as SupporterStatus,
          proofId: String(data.proofId ?? ''),
          updatedAtMs: tsToMs(data.updatedAt),
        };
      })
      .filter((s) => s.status === 'provisional' || s.status === 'verified');
  } catch {
    return [];
  }
}

export async function fetchDonationProofsForDeveloper(): Promise<DonationProofRecord[]> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  const user = auth?.currentUser;
  if (!db || !user || !isDeveloperSupportAccount(user.email, user.emailVerified)) return [];
  try {
    const snap = await getDocs(
      query(collection(db, 'donation_proofs'), orderBy('createdAt', 'desc'), limit(50))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? ''),
        displayName: String(data.displayName ?? ''),
        isAnonymous: Boolean(data.isAnonymous),
        amountLabel: String(data.amountLabel ?? ''),
        method: String(data.method ?? ''),
        frequency: data.frequency === 'monthly' ? 'monthly' : 'once',
        imageDataUrl: String(data.imageDataUrl ?? ''),
        status: (['provisional', 'verified', 'revoked'].includes(String(data.status))
          ? data.status
          : 'provisional') as DonationProofStatus,
        createdAtMs: tsToMs(data.createdAt),
      };
    });
  } catch {
    return [];
  }
}

export async function reviewDonationProof(
  proof: DonationProofRecord,
  decision: 'verified' | 'revoked'
): Promise<boolean> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  const user = auth?.currentUser;
  if (!db || !user || !isDeveloperSupportAccount(user.email, user.emailVerified)) return false;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'donation_proofs', proof.id), {
      status: decision,
      reviewedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
    if (decision === 'verified') {
      batch.set(
        doc(db, 'supporters', proof.ownerId),
        {
          ownerId: proof.ownerId,
          displayName: proof.isAnonymous ? 'Hamba Allah' : proof.displayName.slice(0, 80),
          isAnonymous: proof.isAnonymous,
          status: 'verified',
          proofId: proof.id,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } else {
      batch.delete(doc(db, 'supporters', proof.ownerId));
    }
    await batch.commit();
    return true;
  } catch {
    return false;
  }
}

export async function deleteOwnSupporter(uid: string): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db || !uid) return false;
  try {
    await deleteDoc(doc(db, 'supporters', uid));
    return true;
  } catch {
    return false;
  }
}
