import type {
  ActivityHistoryRecord,
  BackupArchive,
  Officer,
  OfficerRoleKey,
  RoleRotationQueue,
  TahlilSchedule,
} from '../../shared/domain/models.ts';
import { NASHIRA_APP_ID, NASHIRA_VERSION } from '../../shared/domain/models.ts';

export const ENCRYPTED_BACKUP_ITERATIONS = 120_000 as const;

export type EncryptedEnvelopeFormat = 'encrypted-backup' | 'encrypted-schedule-bundle';

export interface EncryptedBackupEnvelope {
  nashiraFormat: EncryptedEnvelopeFormat;
  version: 1;
  cipher: 'AES-GCM';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
  createdAt: string;
}

export interface ScheduleShareBundle {
  nashiraFormat: 'schedule-bundle';
  appId: typeof NASHIRA_APP_ID;
  appVersion: string;
  schemaVersion: 1;
  exportedAt: string;
  workspaceName: string;
  workspaceDescription?: string;
  officers: Officer[];
  schedules: TahlilSchedule[];
  history?: ActivityHistoryRecord[];
  queues?: Partial<Record<OfficerRoleKey, RoleRotationQueue>>;
}

function getWebCrypto(): Crypto {
  const c = globalThis.crypto;
  if (!c || !c.subtle) {
    throw new Error('Enkripsi AES-GCM tidak tersedia pada lingkungan perangkat ini.');
  }
  return c;
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  if (typeof Buffer !== 'undefined') {
    const buf = Buffer.from(base64, 'base64');
    const out = new Uint8Array(buf.byteLength);
    out.set(buf);
    return out;
  }
  const binary = atob(base64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function deriveAesKey(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
  usage: 'encrypt' | 'decrypt'
): Promise<CryptoKey> {
  const cryptoApi = getWebCrypto();
  const enc = new TextEncoder();
  const baseKey = await cryptoApi.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return cryptoApi.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    [usage]
  );
}

export function detectEncryptedEnvelope(rawJson: string): EncryptedBackupEnvelope | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<EncryptedBackupEnvelope>;
    if (
      parsed &&
      (parsed.nashiraFormat === 'encrypted-backup' ||
        parsed.nashiraFormat === 'encrypted-schedule-bundle') &&
      parsed.version === 1 &&
      parsed.cipher === 'AES-GCM' &&
      parsed.kdf === 'PBKDF2-SHA256' &&
      typeof parsed.iterations === 'number' &&
      parsed.iterations >= 10_000 &&
      typeof parsed.salt === 'string' &&
      typeof parsed.iv === 'string' &&
      typeof parsed.ciphertext === 'string'
    ) {
      return parsed as EncryptedBackupEnvelope;
    }
    return null;
  } catch {
    return null;
  }
}

export async function encryptJsonPayload(
  plainJson: string,
  passphrase: string,
  format: EncryptedEnvelopeFormat
): Promise<EncryptedBackupEnvelope> {
  const cleanPass = passphrase.trim();
  if (cleanPass.length < 4) {
    throw new Error('Kata sandi enkripsi minimal 4 karakter.');
  }
  const cryptoApi = getWebCrypto();
  const salt = new Uint8Array(16);
  const iv = new Uint8Array(12);
  cryptoApi.getRandomValues(salt);
  cryptoApi.getRandomValues(iv);

  const key = await deriveAesKey(cleanPass, salt, ENCRYPTED_BACKUP_ITERATIONS, 'encrypt');
  const encoded = new TextEncoder().encode(plainJson);
  const encryptedBuffer = await cryptoApi.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);

  return {
    nashiraFormat: format,
    version: 1,
    cipher: 'AES-GCM',
    kdf: 'PBKDF2-SHA256',
    iterations: ENCRYPTED_BACKUP_ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuffer)),
    createdAt: new Date().toISOString(),
  };
}

export async function decryptJsonPayload(
  envelope: EncryptedBackupEnvelope,
  passphrase: string
): Promise<{ ok: true; plainJson: string } | { ok: false; error: string }> {
  const cleanPass = passphrase.trim();
  if (!cleanPass) {
    return { ok: false, error: 'Masukkan kata sandi untuk membuka berkas terenkripsi.' };
  }
  try {
    const cryptoApi = getWebCrypto();
    const salt = base64ToBytes(envelope.salt);
    const iv = base64ToBytes(envelope.iv);
    const cipherBytes = base64ToBytes(envelope.ciphertext);
    const key = await deriveAesKey(cleanPass, salt, envelope.iterations, 'decrypt');
    const decrypted = await cryptoApi.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipherBytes);
    const plainJson = new TextDecoder().decode(decrypted);
    return { ok: true, plainJson };
  } catch {
    return {
      ok: false,
      error: 'Kata sandi salah atau berkas cadangan terenkripsi telah rusak.',
    };
  }
}

export async function serializeBackupWithOptionalEncryption(
  archive: BackupArchive,
  passphrase: string
): Promise<{ content: string; encrypted: boolean; filename: string }> {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const plainJson = JSON.stringify(archive, null, 2);
  if (passphrase.trim().length > 0) {
    const envelope = await encryptJsonPayload(plainJson, passphrase, 'encrypted-backup');
    return {
      content: JSON.stringify(envelope, null, 2),
      encrypted: true,
      filename: `nashira-backup-${dateStamp}.enc.json`,
    };
  }
  return {
    content: plainJson,
    encrypted: false,
    filename: `nashira-backup-${dateStamp}.json`,
  };
}

export function buildScheduleShareBundle(params: {
  workspaceName: string;
  workspaceDescription?: string;
  officers: Officer[];
  schedules: TahlilSchedule[];
  history?: ActivityHistoryRecord[];
  queues?: Record<OfficerRoleKey, RoleRotationQueue>;
}): ScheduleShareBundle {
  return {
    nashiraFormat: 'schedule-bundle',
    appId: NASHIRA_APP_ID,
    appVersion: NASHIRA_VERSION,
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    workspaceName: params.workspaceName.trim() || 'Majelis Tahlil',
    workspaceDescription: params.workspaceDescription?.trim() || '',
    officers: params.officers,
    schedules: params.schedules,
    history: params.history ?? [],
    queues: params.queues,
  };
}

export function parseScheduleShareBundle(
  rawJson: string
): { ok: true; bundle: ScheduleShareBundle } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<ScheduleShareBundle>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Format paket jadwal tidak valid.' };
    }
    if (parsed.nashiraFormat !== 'schedule-bundle' || parsed.schemaVersion !== 1) {
      return { ok: false, error: 'Berkas ini bukan paket jadwal majelis NASHIRA v1.' };
    }
    if (!Array.isArray(parsed.schedules) || !Array.isArray(parsed.officers)) {
      return { ok: false, error: 'Data jadwal atau petugas di dalam paket tidak lengkap.' };
    }
    return { ok: true, bundle: parsed as ScheduleShareBundle };
  } catch {
    return { ok: false, error: 'Berkas paket jadwal tidak dapat dibaca (JSON rusak).' };
  }
}

export async function serializeScheduleBundleWithOptionalEncryption(
  bundle: ScheduleShareBundle,
  passphrase: string
): Promise<{ content: string; encrypted: boolean; filename: string }> {
  const safeSlug = bundle.workspaceName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28) || 'majelis';
  const dateStamp = new Date().toISOString().slice(0, 10);
  const plainJson = JSON.stringify(bundle, null, 2);

  if (passphrase.trim().length > 0) {
    const envelope = await encryptJsonPayload(
      plainJson,
      passphrase,
      'encrypted-schedule-bundle'
    );
    return {
      content: JSON.stringify(envelope, null, 2),
      encrypted: true,
      filename: `nashira-jadwal-${safeSlug}-${dateStamp}.enc.json`,
    };
  }
  return {
    content: plainJson,
    encrypted: false,
    filename: `nashira-jadwal-${safeSlug}-${dateStamp}.json`,
  };
}

/**
 * Merges incoming community schedules and officers cleanly by ID and schedule fingerprint
 * (date + time + title) so importing shared packets never creates duplicate entries.
 */
export function mergeScheduleShareBundle(
  existing: {
    officers: Officer[];
    schedules: TahlilSchedule[];
  },
  incoming: ScheduleShareBundle
): {
  officers: Officer[];
  schedules: TahlilSchedule[];
  addedOfficersCount: number;
  addedSchedulesCount: number;
  updatedSchedulesCount: number;
} {
  const officerById = new Map<string, Officer>();
  const officerByName = new Map<string, Officer>();
  for (const off of existing.officers) {
    officerById.set(off.id, off);
    officerByName.set(off.displayName.trim().toLowerCase(), off);
  }

  let addedOfficersCount = 0;
  for (const off of incoming.officers) {
    if (!off || !off.id || !off.displayName) continue;
    const normName = off.displayName.trim().toLowerCase();
    if (!officerById.has(off.id) && !officerByName.has(normName)) {
      officerById.set(off.id, off);
      officerByName.set(normName, off);
      addedOfficersCount += 1;
    }
  }

  const scheduleKey = (s: TahlilSchedule) =>
    `${s.dateISO}::${s.timeLocal}::${s.title.trim().toLowerCase()}`;
  const scheduleMap = new Map<string, TahlilSchedule>();
  const keyToId = new Map<string, string>();
  for (const s of existing.schedules) {
    scheduleMap.set(s.id, s);
    keyToId.set(scheduleKey(s), s.id);
  }

  const hasScheduleDiff = (a: TahlilSchedule, b: TahlilSchedule) =>
    a.title !== b.title ||
    a.dateISO !== b.dateISO ||
    a.timeLocal !== b.timeLocal ||
    a.location !== b.location ||
    a.notes !== b.notes ||
    a.status !== b.status ||
    a.tahlilVersionLabel !== b.tahlilVersionLabel ||
    JSON.stringify(a.assignments) !== JSON.stringify(b.assignments);

  let addedSchedulesCount = 0;
  let updatedSchedulesCount = 0;
  for (const inc of incoming.schedules) {
    if (!inc || !inc.id || !inc.title) continue;
    const existingById = scheduleMap.get(inc.id);
    const matchByKeyId = keyToId.get(scheduleKey(inc));
    if (existingById) {
      if (hasScheduleDiff(existingById, inc)) {
        scheduleMap.set(inc.id, inc);
        updatedSchedulesCount += 1;
      }
      continue;
    }
    if (matchByKeyId) {
      const target = scheduleMap.get(matchByKeyId);
      if (target && hasScheduleDiff(target, inc)) {
        scheduleMap.set(matchByKeyId, { ...inc, id: matchByKeyId });
        updatedSchedulesCount += 1;
      }
      continue;
    }
    scheduleMap.set(inc.id, inc);
    keyToId.set(scheduleKey(inc), inc.id);
    addedSchedulesCount += 1;
  }

  const mergedSchedules = Array.from(scheduleMap.values()).sort((a, b) =>
    `${a.dateISO} ${a.timeLocal}`.localeCompare(`${b.dateISO} ${b.timeLocal}`)
  );

  return {
    officers: Array.from(officerById.values()),
    schedules: mergedSchedules,
    addedOfficersCount,
    addedSchedulesCount,
    updatedSchedulesCount,
  };
}

export function formatScheduleBundleShareSummary(
  bundle: ScheduleShareBundle,
  encrypted: boolean
): string {
  const upcoming = bundle.schedules
    .filter((s) => s.status === 'scheduled')
    .sort((a, b) => `${a.dateISO} ${a.timeLocal}`.localeCompare(`${b.dateISO} ${b.timeLocal}`))
    .slice(0, 5);
  const lines = [
    `*Paket Jadwal Majelis NASHIRA*`,
    `Ruang: ${bundle.workspaceName}`,
    `Total: ${bundle.schedules.length} jadwal · ${bundle.officers.length} petugas`,
    encrypted
      ? 'Keamanan: Terenkripsi AES-GCM (gunakan kata sandi yang disepakati pengurus).'
      : 'Format: Paket JSON standar NASHIRA.',
  ];
  if (upcoming.length > 0) {
    lines.push('', 'Jadwal terdekat:');
    for (const s of upcoming) {
      lines.push(`• ${s.dateISO} ${s.timeLocal} — ${s.title}${s.location ? ` (${s.location})` : ''}`);
    }
  }
  lines.push('', 'Buka tab Komunitas → Sinkronisasi Offline untuk mengimpor berkas ini.');
  return lines.join('\n');
}
