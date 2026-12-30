import { NASHIRA_VERSION } from '../../shared/domain/models';

export const GITHUB_RELEASES_LATEST_URL =
  'https://api.github.com/repos/itsmeferry/nashira.tahlil/releases/latest';

export const GITHUB_RELEASES_LIST_URL =
  'https://api.github.com/repos/itsmeferry/nashira.tahlil/releases?per_page=15';

export interface GitHubReleaseAssetPayload {
  name?: string;
  browser_download_url?: string;
  size?: number;
}

export interface GitHubReleasePayload {
  tag_name?: string;
  name?: string;
  body?: string;
  draft?: boolean;
  prerelease?: boolean;
  published_at?: string;
  html_url?: string;
  assets?: GitHubReleaseAssetPayload[];
}

export const APK_UPDATE_CACHE_KEY = 'nashira_apk_update_check_v1';

export interface ApkUpdateHighlight {
  title: string;
  description: string;
}

export interface ApkUpdateManifest {
  appName?: string;
  version?: string;
  versionCode?: number;
  tagName?: string;
  targetPackageId?: string;
  apkDownloadUrl?: string;
  releaseNotesUrl?: string;
  publishedAt?: string;
  releaseNotes?: string | string[];
  highlights?: ApkUpdateHighlight[];
}

export interface ApkReleaseInfo {
  version: string;
  versionCode?: number;
  tagName: string;
  title: string;
  releaseNotes: string;
  highlights?: ApkUpdateHighlight[];
  publishedAt: string;
  htmlUrl: string;
  apkName: string;
  apkDownloadUrl: string;
  apkSizeBytes: number;
  targetPackageId?: string;
}

export function extractReleaseMetadataFromBody(
  rawBody: string
): Pick<ApkUpdateManifest, 'targetPackageId' | 'versionCode'> {
  if (!rawBody) return {};
  const commentMatch = rawBody.match(/<!--\s*nashira-migration:\s*(\{[\s\S]*?\})\s*-->/i);
  if (commentMatch?.[1]) {
    try {
      const parsed = JSON.parse(commentMatch[1]) as Partial<ApkUpdateManifest>;
      return {
        targetPackageId:
          typeof parsed.targetPackageId === 'string'
            ? parsed.targetPackageId.trim()
            : undefined,
        versionCode:
          typeof parsed.versionCode === 'number' && Number.isFinite(parsed.versionCode)
            ? parsed.versionCode
            : undefined,
      };
    } catch {
      // Ignore malformed embedded JSON metadata
    }
  }
  return {};
}

export type ApkUpdateStatus =
  | 'idle'
  | 'update-available'
  | 'up-to-date'
  | 'no-release'
  | 'offline'
  | 'error';

export interface ApkCheckResult {
  status: ApkUpdateStatus;
  release: ApkReleaseInfo | null;
  checkedAt: string;
  errorMessage?: string;
}

export interface ApkDownloadProgress {
  phase: 'idle' | 'downloading' | 'ready' | 'installing' | 'error';
  percent: number;
  downloadedBytes: number;
  totalBytes: number;
  speedBps: number;
  installMode?: 'native-bridge' | 'browser-download';
  downloadedObjectUrl?: string;
  filename?: string;
  errorMessage?: string;
}

interface ParsedVersion {
  major: number;
  minor: number;
  patch: number;
  isPrerelease: boolean;
  prereleaseRank: number;
  prereleaseNum: number;
}

export function normalizeVersionTag(raw: string): string {
  return raw.trim().replace(/^v/i, '');
}

export const LOCAL_RELEASE_HIGHLIGHTS: ApkUpdateHighlight[] = [
  {
    title: 'Palet Burgundy',
    description: 'Tambahan tema ke-10 (grid 2×5) dengan badge BARU yang rapi.',
  },
  {
    title: 'Global No-Border',
    description: 'Seluruh kartu, menu, dan ikon kini bersih tanpa garis border.',
  },
  {
    title: 'Title Pill Rapi',
    description: 'Header Menu Profil & sub-menu tanpa titik di ujung teks.',
  },
  {
    title: 'Widget 4×2 Halus',
    description: 'Sudut jadwal sholat lebih membulat dan proporsional tanpa border.',
  },
];

const DEFAULT_RELEASE_HIGHLIGHTS = LOCAL_RELEASE_HIGHLIGHTS.map(
  (h) => `${h.title}: ${h.description}`
);

/**
 * Parses any bullet string ("Judul: Deskripsi" or plain sentence) into a clean title + description pair.
 */
export function splitHighlightBullet(raw: string): ApkUpdateHighlight {
  const clean = raw.replace(/^[-*•\d.)]+\s*/, '').trim();
  const colonIdx = clean.indexOf(':');
  if (colonIdx > 1 && colonIdx <= 36) {
    return {
      title: clean.slice(0, colonIdx).trim(),
      description: clean.slice(colonIdx + 1).trim(),
    };
  }
  return { title: '', description: clean };
}

/**
 * Resolves structured numbered highlights for the "Apa yang Baru" card, preferring
 * manifest `highlights`, then parsed release notes, and always falling back to local highlights
 * so the list stays visible offline or when already on the latest version.
 */
export function resolveReleaseHighlights(
  release?: Partial<ApkReleaseInfo> | null,
  manifestHighlights?: ApkUpdateHighlight[] | null
): ApkUpdateHighlight[] {
  if (Array.isArray(release?.highlights) && release.highlights.length > 0) {
    return release.highlights.slice(0, 4);
  }
  if (Array.isArray(manifestHighlights) && manifestHighlights.length > 0) {
    return manifestHighlights.slice(0, 4);
  }
  if (release?.releaseNotes && release.releaseNotes.trim().length > 0) {
    const bullets = extractReleaseFeatureBullets(release.releaseNotes, release.version);
    if (bullets.length > 0) {
      return bullets.slice(0, 4).map(splitHighlightBullet);
    }
  }
  return LOCAL_RELEASE_HIGHLIGHTS;
}

/**
 * Extracts crisp, human-friendly feature bullet points from raw GitHub release notes
 * while stripping PR boilerplate, code filenames, author handles, and raw GitHub links.
 */
export function extractReleaseFeatureBullets(rawBody: string, version?: string): string[] {
  const cleanedLines: string[] = [];
  const rawLines = rawBody
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\r\n/g, '\n')
    .split('\n');

  for (const originalLine of rawLines) {
    let line = originalLine.trim();
    if (!line) continue;

    // Skip raw GitHub auto-generated headers, markdown sub-headers & compare footers
    if (/^#{1,6}\s*(what['’]?s changed|full changelog|changelog|verifikasi|pengujian)/i.test(line)) {
      continue;
    }
    if (/^\*{0,2}full changelog\*{0,2}\s*:/i.test(line)) continue;
    if (/^[-*•]\s*release\s+v?\d+\.\d+\.\d+.*\bby\s+@\S+/i.test(line)) continue;
    if (/^https?:\/\/\S+$/i.test(line)) continue;

    // Clean leading bullet symbols & headings
    line = line.replace(/^#{1,6}\s*/, '');
    line = line.replace(/^[-*•]+\s*/, '');

    // Remove inline PR/commit URLs, markdown link wrappers [text](url), and parenthesized code filenames
    line = line.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/gi, '$1');
    line = line.replace(/\s*\(?\bin\s+https?:\/\/github\.com\/\S+\)?/gi, '');
    line = line.replace(/https?:\/\/github\.com\/\S+/gi, '');
    line = line.replace(/https?:\/\/\S+/gi, '');
    line = line.replace(/\s*\bby\s+@[a-z0-9_-]+/gi, '');
    line = line.replace(
      /\s*\([^)]*(?:\.(?:tsx?|jsx?|java|xml|ya?ml|json|css|md|png|webp|svg)|\/)[^)]*\)/gi,
      ''
    );
    line = line.replace(/\*\*([^*]+)\*\*/g, '$1');
    line = line.replace(/`([^`]+)`/g, '$1');
    line = line.replace(/\s{2,}/g, ' ').trim();

    if (line.length < 8) continue;
    if (/^apa yang baru/i.test(line)) continue;

    if (line.length > 112) {
      const cut = line.slice(0, 109);
      const lastSpace = cut.lastIndexOf(' ');
      line = `${(lastSpace > 48 ? cut.slice(0, lastSpace) : cut).trim()}…`;
    }

    if (!cleanedLines.includes(line)) {
      cleanedLines.push(line);
    }
    if (cleanedLines.length >= 4) break;
  }

  if (cleanedLines.length > 0) {
    return cleanedLines;
  }

  if (version) {
    return [
      `Pembaruan fitur & stabilitas pada NASHIRA v${normalizeVersionTag(version)}.`,
      ...DEFAULT_RELEASE_HIGHLIGHTS.slice(0, 2),
    ];
  }
  return [...DEFAULT_RELEASE_HIGHLIGHTS];
}

export function formatCleanReleaseNotes(rawBody: string, version?: string): string {
  return extractReleaseFeatureBullets(rawBody, version)
    .map((bullet) => `• ${bullet}`)
    .join('\n');
}

function resolvePrereleaseRank(prePart?: string): number {
  if (!prePart) return 99;
  const lower = prePart.toLowerCase();
  if (lower.includes('stable')) return 99;
  if (lower.includes('alpha')) return 1;
  if (lower.includes('beta')) return 2;
  if (lower.includes('rc')) return 3;
  return 2;
}

export function parseAppVersion(raw: string): ParsedVersion {
  const clean = normalizeVersionTag(raw);
  const [corePart, prePart] = clean.split('-', 2);
  const [maj = '0', min = '0', pat = '0'] = corePart.split('.');
  const preDigits = prePart?.match(/\d+/)?.[0];
  // "-stable" adalah tahap stable, sama seperti versi polos tanpa akhiran —
  // bukan prerelease. Hanya alpha/beta/rc (dan akhiran lain) yang prerelease.
  const isStableSuffix = Boolean(prePart && prePart.toLowerCase().includes('stable'));
  return {
    major: Number.parseInt(maj, 10) || 0,
    minor: Number.parseInt(min, 10) || 0,
    patch: Number.parseInt(pat, 10) || 0,
    isPrerelease: Boolean(prePart) && !isStableSuffix,
    prereleaseRank: resolvePrereleaseRank(prePart),
    prereleaseNum: preDigits ? Number.parseInt(preDigits, 10) : prePart ? 1 : 0,
  };
}

export function isPrereleaseVersion(raw: string): boolean {
  return parseAppVersion(raw).isPrerelease;
}

/**
 * Returns 1 if `candidateVersion` is newer than `installedVersion`,
 * 0 if equal, and -1 if older.
 */
export function compareAppVersions(installedVersion: string, candidateVersion: string): -1 | 0 | 1 {
  const a = parseAppVersion(installedVersion);
  const b = parseAppVersion(candidateVersion);

  if (b.major !== a.major) return b.major > a.major ? 1 : -1;
  if (b.minor !== a.minor) return b.minor > a.minor ? 1 : -1;

  // Dalam satu siklus major.minor yang sama, tahap stable (polos atau
  // "-stable") menutup siklus: ia di atas alpha/beta/rc berapa pun patch-nya,
  // mis. 1.4.7-stable lebih baru dari 1.4.9-rc.
  if (a.isPrerelease && !b.isPrerelease) return 1;
  if (!a.isPrerelease && b.isPrerelease) return -1;

  if (b.patch !== a.patch) return b.patch > a.patch ? 1 : -1;

  if (a.isPrerelease && b.isPrerelease) {
    if (b.prereleaseRank !== a.prereleaseRank) return b.prereleaseRank > a.prereleaseRank ? 1 : -1;
    if (b.prereleaseNum !== a.prereleaseNum) return b.prereleaseNum > a.prereleaseNum ? 1 : -1;
    const normA = normalizeVersionTag(installedVersion).toLowerCase();
    const normB = normalizeVersionTag(candidateVersion).toLowerCase();
    if (normA === normB) return 0;
    return normB > normA ? 1 : -1;
  }

  // Sesama stable dengan core sama adalah versi yang sama, termasuk
  // "1.4.7" vs "1.4.7-stable" — jangan sampai updater berputar menawarkan
  // versi yang sudah terpasang.
  return 0;
}

export function formatBytesMb(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0.0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 0.1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatTransferSpeed(bytesPerSecond: number): string {
  if (!Number.isFinite(bytesPerSecond) || bytesPerSecond <= 0) return '—';
  if (bytesPerSecond >= 1024 * 1024) {
    return `${(bytesPerSecond / (1024 * 1024)).toFixed(1)} MB/s`;
  }
  return `${Math.max(1, Math.round(bytesPerSecond / 1024))} KB/s`;
}

export function getEffectiveInstalledVersion(): string {
  const bridge = getAndroidUpdaterBridge();
  if (bridge?.getInstalledVersionName) {
    try {
      const nativeVer = bridge.getInstalledVersionName();
      if (nativeVer && /\d+\.\d+\.\d+/.test(nativeVer)) {
        return normalizeVersionTag(nativeVer);
      }
    } catch {
      // Fallback to compiled web constant
    }
  }
  return normalizeVersionTag(NASHIRA_VERSION);
}

export function getEffectiveInstalledVersionCode(): number | null {
  const bridge = getAndroidUpdaterBridge();
  if (bridge?.getInstalledVersionCode) {
    try {
      const code = Number(bridge.getInstalledVersionCode());
      if (Number.isFinite(code) && code > 0) return code;
    } catch {
      // Ignore bridge error
    }
  }
  return null;
}

export function loadCachedApkCheck(
  installedVersion: string = getEffectiveInstalledVersion()
): ApkCheckResult | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(APK_UPDATE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ApkCheckResult;
    if (parsed.release) {
      parsed.release = {
        ...parsed.release,
        releaseNotes: formatCleanReleaseNotes(
          parsed.release.releaseNotes || '',
          parsed.release.version
        ),
      };
      const isNewer = compareAppVersions(installedVersion, parsed.release.version) === 1;
      // Kandidat cache dari cek lama tidak boleh menawarkan prerelease ke
      // instalasi stable, walau waktu itu tersimpan sebagai update-available.
      const cachedPrereleaseForStable =
        !isPrereleaseVersion(installedVersion) && isPrereleaseVersion(parsed.release.version);
      if ((!isNewer || cachedPrereleaseForStable) && parsed.status === 'update-available') {
        const reconciled: ApkCheckResult = {
          status: 'up-to-date',
          release: parsed.release,
          checkedAt: parsed.checkedAt,
        };
        saveCachedApkCheck(reconciled);
        return reconciled;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveCachedApkCheck(result: ApkCheckResult): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(APK_UPDATE_CACHE_KEY, JSON.stringify(result));
  } catch {
    // Ignore storage quota
  }
}

export function selectLatestReleaseFromList(
  releases: GitHubReleasePayload[],
  fallbackCheckedAt: string = new Date().toISOString(),
  installedVersion?: string
): ApkReleaseInfo | null {
  let best: ApkReleaseInfo | null = null;
  // Instalasi stable hanya ditawari rilis stable. Instalasi prerelease
  // (alpha/beta/rc) tetap boleh melihat prerelease berikutnya. Tanpa
  // installedVersion (pemanggil lama/test), perilaku lama dipertahankan.
  const installedIsStable =
    installedVersion !== undefined && !isPrereleaseVersion(installedVersion);

  for (const item of releases) {
    if (!item || item.draft) continue;
    const tagName = item.tag_name ?? '';
    const version = normalizeVersionTag(tagName);
    if (!version) continue;
    if (installedIsStable && (item.prerelease || isPrereleaseVersion(version))) continue;

    const apkAsset = (item.assets ?? []).find((a) =>
      (a.name ?? '').toLowerCase().endsWith('.apk')
    );
    if (!apkAsset?.browser_download_url) continue;

    const releaseMeta = extractReleaseMetadataFromBody(item.body ?? '');

    const candidate: ApkReleaseInfo = {
      version,
      versionCode: releaseMeta.versionCode,
      tagName,
      title: item.name || `NASHIRA ${tagName}`,
      releaseNotes: formatCleanReleaseNotes(item.body ?? '', version),
      publishedAt: item.published_at ?? fallbackCheckedAt,
      htmlUrl: item.html_url ?? 'https://github.com/itsmeferry/nashira.tahlil/releases',
      apkName: apkAsset.name || `nashira-${version}.apk`,
      apkDownloadUrl: apkAsset.browser_download_url,
      apkSizeBytes: apkAsset.size ?? 0,
      targetPackageId: releaseMeta.targetPackageId,
    };

    if (!best || compareAppVersions(best.version, candidate.version) === 1) {
      best = candidate;
    }
  }

  return best;
}

async function fetchLocalMigrationManifest(): Promise<ApkUpdateManifest | null> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return null;
  try {
    const res = await fetch('/version.json', { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as ApkUpdateManifest;
    return data && typeof data === 'object' ? data : null;
  } catch {
    return null;
  }
}

export function mergeReleaseWithManifest(
  release: ApkReleaseInfo,
  manifest: ApkUpdateManifest | null
): ApkReleaseInfo {
  if (!manifest) return release;
  const manifestHighlights =
    Array.isArray(manifest.highlights) && manifest.highlights.length > 0
      ? manifest.highlights.slice(0, 4)
      : undefined;
  return {
    ...release,
    versionCode: release.versionCode ?? manifest.versionCode,
    targetPackageId: release.targetPackageId ?? manifest.targetPackageId,
    highlights:
      manifestHighlights && normalizeVersionTag(manifest.version ?? '') === normalizeVersionTag(release.version)
        ? manifestHighlights
        : release.highlights,
  };
}

export async function checkForLatestApkRelease(
  installedVersion: string = getEffectiveInstalledVersion()
): Promise<ApkCheckResult> {
  const checkedAt = new Date().toISOString();

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const res: ApkCheckResult = {
      status: 'offline',
      release: null,
      checkedAt,
      errorMessage: 'Perangkat sedang luring. Cek pembaruan membutuhkan koneksi internet.',
    };
    saveCachedApkCheck(res);
    return res;
  }

  try {
    const response = await fetch(GITHUB_RELEASES_LIST_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
      cache: 'no-store',
    });

    if (response.status === 404) {
      const res: ApkCheckResult = {
        status: 'no-release',
        release: null,
        checkedAt,
      };
      saveCachedApkCheck(res);
      return res;
    }

    if (!response.ok) {
      const res: ApkCheckResult = {
        status: 'error',
        release: null,
        checkedAt,
        errorMessage: `GitHub Releases mengembalikan status ${response.status}.`,
      };
      saveCachedApkCheck(res);
      return res;
    }

    const payload = (await response.json()) as GitHubReleasePayload | GitHubReleasePayload[];
    const list = Array.isArray(payload) ? payload : [payload];
    const release = selectLatestReleaseFromList(list, checkedAt, installedVersion);

    if (!release) {
      const res: ApkCheckResult = {
        status: 'no-release',
        release: null,
        checkedAt,
      };
      saveCachedApkCheck(res);
      return res;
    }

    const manifest = await fetchLocalMigrationManifest();
    const enrichedRelease = mergeReleaseWithManifest(release, manifest);
    const installedVersionCode = getEffectiveInstalledVersionCode();
    const isNewerVersion = compareAppVersions(installedVersion, enrichedRelease.version) === 1;
    const isNewerCode =
      compareAppVersions(installedVersion, enrichedRelease.version) >= 0 &&
      installedVersionCode !== null &&
      typeof enrichedRelease.versionCode === 'number' &&
      enrichedRelease.versionCode > installedVersionCode;
    const isNewer = isNewerVersion || isNewerCode;
    const res: ApkCheckResult = {
      status: isNewer ? 'update-available' : 'up-to-date',
      release: enrichedRelease,
      checkedAt,
    };
    saveCachedApkCheck(res);
    return res;
  } catch (err) {
    const res: ApkCheckResult = {
      status: 'error',
      release: null,
      checkedAt,
      errorMessage:
        err instanceof Error
          ? err.message
          : 'Tidak dapat terhubung ke GitHub Releases saat ini.',
    };
    saveCachedApkCheck(res);
    return res;
  }
}

export async function downloadApkWithProgress(
  downloadUrl: string,
  fallbackTotalBytes: number,
  filename: string,
  onProgress: (progress: ApkDownloadProgress) => void,
  signal?: AbortSignal
): Promise<{ blob: Blob; objectUrl: string; filename: string }> {
  const response = await fetch(downloadUrl, { signal });
  if (!response.ok) {
    throw new Error(`Gagal mengunduh berkas APK (HTTP ${response.status}).`);
  }

  const headerLen = Number(response.headers.get('Content-Length') ?? 0);
  const totalBytes = headerLen > 0 ? headerLen : Math.max(0, fallbackTotalBytes);

  if (!response.body) {
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    onProgress({
      phase: 'ready',
      percent: 100,
      downloadedBytes: blob.size,
      totalBytes: blob.size,
      speedBps: 0,
      downloadedObjectUrl: objectUrl,
      filename,
    });
    return { blob, objectUrl, filename };
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let downloadedBytes = 0;
  const startedAt = performance.now();
  let lastReportAt = startedAt;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      downloadedBytes += value.byteLength;
      const now = performance.now();
      if (now - lastReportAt >= 120) {
        const elapsedSec = Math.max(0.1, (now - startedAt) / 1000);
        const speedBps = downloadedBytes / elapsedSec;
        const percent =
          totalBytes > 0 ? Math.min(99, Math.round((downloadedBytes / totalBytes) * 100)) : 50;
        onProgress({
          phase: 'downloading',
          percent,
          downloadedBytes,
          totalBytes: totalBytes || downloadedBytes,
          speedBps,
          filename,
        });
        lastReportAt = now;
      }
    }
  }

  const blob = new Blob(chunks as BlobPart[], {
    type: 'application/vnd.android.package-archive',
  });
  const objectUrl = URL.createObjectURL(blob);
  const elapsedSec = Math.max(0.1, (performance.now() - startedAt) / 1000);

  onProgress({
    phase: 'ready',
    percent: 100,
    downloadedBytes: blob.size,
    totalBytes: totalBytes || blob.size,
    speedBps: blob.size / elapsedSec,
    downloadedObjectUrl: objectUrl,
    filename,
  });

  return { blob, objectUrl, filename };
}

export interface NativeAndroidApkProgressDetail {
  phase: 'downloading' | 'ready' | 'installing' | 'error';
  percent?: number;
  downloadedBytes?: number;
  totalBytes?: number;
  speedBps?: number;
  filename?: string;
  errorMessage?: string;
}

export interface ApkProgressDisplayState {
  statusText: string;
  percent: number;
  indeterminate: boolean;
  sizeLabel: string;
  speedLabel: string;
}

export function getApkProgressDisplayState(
  progress: ApkDownloadProgress,
  fallbackTotalBytes = 0
): ApkProgressDisplayState {
  const effectiveTotal = Math.max(0, progress.totalBytes || fallbackTotalBytes);
  const downloaded = Math.max(0, progress.downloadedBytes || 0);
  const clampedPct = Math.min(100, Math.max(0, Math.round(progress.percent || 0)));

  if (progress.phase === 'installing') {
    return {
      statusText: 'Membuka pemasang…',
      percent: 100,
      indeterminate: false,
      sizeLabel:
        effectiveTotal > 0
          ? `${formatBytesMb(effectiveTotal)} · Memulai instalasi APK`
          : 'Memulai instalasi APK',
      speedLabel: '',
    };
  }

  if (progress.phase === 'ready') {
    return {
      statusText: 'Unduhan selesai · Siap dipasang',
      percent: 100,
      indeterminate: false,
      sizeLabel:
        effectiveTotal > 0
          ? `${formatBytesMb(effectiveTotal)} / ${formatBytesMb(effectiveTotal)}`
          : 'Berkas APK siap dipasang',
      speedLabel: '',
    };
  }

  if (progress.phase === 'downloading') {
    const isPreparingStream = downloaded === 0 && clampedPct === 0;
    const isKnownTotal = effectiveTotal > 0;
    const sizeLabel = isKnownTotal
      ? `${formatBytesMb(downloaded)} / ${formatBytesMb(effectiveTotal)}`
      : downloaded > 0
        ? formatBytesMb(downloaded)
        : 'Menghubungkan ke server rilis…';
    return {
      statusText: isPreparingStream ? 'Menyiapkan pembaruan…' : 'Mengunduh APK…',
      percent: isPreparingStream ? 0 : clampedPct,
      indeterminate: isPreparingStream || (!isKnownTotal && downloaded > 0),
      sizeLabel,
      speedLabel: progress.speedBps > 0 ? formatTransferSpeed(progress.speedBps) : '',
    };
  }

  if (progress.phase === 'error') {
    return {
      statusText: 'Unduhan terhenti',
      percent: clampedPct,
      indeterminate: false,
      sizeLabel: progress.errorMessage || 'Periksa koneksi internet lalu coba lagi.',
      speedLabel: '',
    };
  }

  return {
    statusText: 'Menyiapkan pembaruan…',
    percent: 0,
    indeterminate: true,
    sizeLabel:
      effectiveTotal > 0
        ? `0.0 MB / ${formatBytesMb(effectiveTotal)}`
        : 'Menghubungkan ke server rilis…',
    speedLabel: '',
  };
}

export interface NashiraAndroidUpdaterBridge {
  getInstalledVersionName?: () => string;
  getInstalledVersionCode?: () => number;
  downloadApkInBackground?: (url: string, filename: string) => void;
  downloadAndInstallApk?: (url: string, filename: string) => void;
  installLastDownloadedApk?: () => void;
  installApk?: (url: string, filename: string) => void;
}

function getAndroidUpdaterBridge(): NashiraAndroidUpdaterBridge | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    NashiraAndroidUpdater?: NashiraAndroidUpdaterBridge;
    AndroidBridge?: NashiraAndroidUpdaterBridge;
  };
  return win.NashiraAndroidUpdater ?? win.AndroidBridge ?? null;
}

export function hasNativeAndroidApkUpdater(): boolean {
  const bridge = getAndroidUpdaterBridge();
  return (
    typeof bridge?.downloadApkInBackground === 'function' ||
    typeof bridge?.downloadAndInstallApk === 'function'
  );
}

export function startNativeAndroidApkBackgroundDownload(
  downloadUrl: string,
  filename: string
): boolean {
  const bridge = getAndroidUpdaterBridge();
  if (bridge?.downloadApkInBackground) {
    try {
      bridge.downloadApkInBackground(downloadUrl, filename);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function startNativeAndroidApkUpdate(downloadUrl: string, filename: string): boolean {
  const bridge = getAndroidUpdaterBridge();
  if (bridge?.downloadAndInstallApk) {
    try {
      bridge.downloadAndInstallApk(downloadUrl, filename);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function triggerApkInstall(
  objectUrlOrDirectUrl: string,
  filename: string
): 'native-bridge' | 'browser-download' {
  const bridge = getAndroidUpdaterBridge();
  if (bridge?.installLastDownloadedApk) {
    try {
      bridge.installLastDownloadedApk();
      return 'native-bridge';
    } catch {
      // Fall through
    }
  }
  if (bridge?.installApk) {
    try {
      bridge.installApk(objectUrlOrDirectUrl, filename);
      return 'native-bridge';
    } catch {
      // Fallback to browser APK download below
    }
  }

  if (typeof document !== 'undefined') {
    const a = document.createElement('a');
    a.href = objectUrlOrDirectUrl;
    a.download = filename;
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return 'browser-download';
}
