/**
 * Real-time Web Audio API waveform analyser for NASHIRA floating audio pills.
 * Safely binds HTMLAudioElement -> MediaElementAudioSourceNode -> AnalyserNode
 * with automatic CORS fallback detection so playback is never broken by remote CDNs.
 */

export interface AudioWaveformSample {
  levels: number[];
  hasLiveEnergy: boolean;
}

type WaveformSubscriber = {
  barCount: number;
  cb: (sample: AudioWaveformSample) => void;
};

let audioCtx: AudioContext | null = null;
let analyserNode: AnalyserNode | null = null;
let activeElement: HTMLAudioElement | null = null;
let activeSourceNode: MediaElementAudioSourceNode | null = null;
let rafId: number | null = null;
let lastEnergyTimestamp = 0;
let freqBuffer: Uint8Array<ArrayBuffer> | null = null;

const elementSourceMap = new WeakMap<HTMLAudioElement, MediaElementAudioSourceNode>();
const nonCorsOrigins = new Set<string>();
const subscribers = new Set<WaveformSubscriber>();

export function getOriginKey(url: string): string | null {
  if (!url || url.startsWith('blob:') || url.startsWith('data:')) return null;
  try {
    const parsed = new URL(url, typeof window !== 'undefined' ? window.location.origin : 'https://localhost');
    return parsed.origin;
  } catch {
    return null;
  }
}

export function shouldUseCorsAnonymous(url: string, isBlob = false): boolean {
  if (isBlob || !url) return false;
  if (url.startsWith('blob:') || url.startsWith('data:')) return false;
  const origin = getOriginKey(url);
  if (!origin) return false;
  if (typeof window !== 'undefined' && origin === window.location.origin) {
    return false;
  }
  return !nonCorsOrigins.has(origin);
}

export function markOriginNonCors(url: string): void {
  const origin = getOriginKey(url);
  if (origin) {
    nonCorsOrigins.add(origin);
  }
}

/**
 * Pure helper mapping FFT frequency bins into normalized bar heights [0.16, 1.0].
 * Returns flat settled bars when paused or completely silent.
 */
export function computeWaveformBars(
  freqData: ArrayLike<number>,
  barCount: number,
  isPlaying: boolean
): AudioWaveformSample {
  const safeCount = Math.max(1, Math.floor(barCount));
  if (!isPlaying || freqData.length === 0) {
    return {
      levels: Array.from({ length: safeCount }, () => 0.2),
      hasLiveEnergy: false,
    };
  }

  // Focus on speech/recitation frequency region (low-to-mid bins)
  const usableBins = Math.min(freqData.length, 24);
  const startBin = Math.min(1, usableBins - 1);
  const span = Math.max(1, usableBins - startBin);
  const levels: number[] = [];
  let maxRaw = 0;

  for (let i = 0; i < safeCount; i += 1) {
    const segStart = startBin + Math.floor((i * span) / safeCount);
    const segEnd = Math.max(segStart + 1, startBin + Math.floor(((i + 1) * span) / safeCount));
    let sum = 0;
    let count = 0;
    for (let b = segStart; b < segEnd && b < freqData.length; b += 1) {
      const val = Number(freqData[b] ?? 0);
      sum += val;
      if (val > maxRaw) maxRaw = val;
      count += 1;
    }
    const avg = count > 0 ? sum / count : 0;
    const normalized = Math.min(1, Math.max(0, avg / 215));
    // Apply gentle perceptual curve so quiet recitation syllables remain legible
    const shaped = Math.pow(normalized, 0.78);
    levels.push(Number((0.18 + shaped * 0.82).toFixed(3)));
  }

  return {
    levels,
    hasLiveEnergy: maxRaw > 3,
  };
}

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (audioCtx) return audioCtx;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  try {
    audioCtx = new Ctx();
    analyserNode = audioCtx.createAnalyser();
    analyserNode.fftSize = 64;
    analyserNode.smoothingTimeConstant = 0.72;
    analyserNode.minDecibels = -85;
    analyserNode.maxDecibels = -18;
    analyserNode.connect(audioCtx.destination);
    freqBuffer = new Uint8Array(new ArrayBuffer(analyserNode.frequencyBinCount));
    return audioCtx;
  } catch {
    audioCtx = null;
    analyserNode = null;
    freqBuffer = null;
    return null;
  }
}

function emitIdleToAll(): void {
  for (const sub of subscribers) {
    try {
      sub.cb(computeWaveformBars([], sub.barCount, false));
    } catch {
      // Ignore subscriber error
    }
  }
}

function stopLoop(): void {
  if (rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function startLoop(): void {
  if (rafId !== null || typeof requestAnimationFrame === 'undefined') return;
  const tick = (now: number) => {
    if (subscribers.size === 0 || !activeElement || !analyserNode || !freqBuffer) {
      rafId = null;
      return;
    }

    const playing = !activeElement.paused && !activeElement.ended;
    if (!playing) {
      emitIdleToAll();
      rafId = requestAnimationFrame(tick);
      return;
    }

    try {
      analyserNode.getByteFrequencyData(freqBuffer);
    } catch {
      emitIdleToAll();
      rafId = requestAnimationFrame(tick);
      return;
    }

    let rawMax = 0;
    for (let i = 0; i < freqBuffer.length; i += 1) {
      if (freqBuffer[i] > rawMax) rawMax = freqBuffer[i];
    }
    if (rawMax > 3) {
      lastEnergyTimestamp = now;
    }
    const recentlyActive = now - lastEnergyTimestamp < 1200;

    for (const sub of subscribers) {
      const sample = computeWaveformBars(freqBuffer, sub.barCount, true);
      try {
        sub.cb({
          levels: sample.levels,
          hasLiveEnergy: sample.hasLiveEnergy || recentlyActive,
        });
      } catch {
        // Ignore subscriber error
      }
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
}

/**
 * Safely attaches the active HTMLAudioElement to the shared AnalyserNode.
 * Only call when the element is same-origin, a blob URL, or loaded with crossOrigin='anonymous'.
 */
export function bindActiveAudioElement(
  el: HTMLAudioElement | null,
  options?: { corsReadable?: boolean }
): void {
  if (activeElement === el) {
    if (el && audioCtx && audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {});
    }
    return;
  }

  if (activeSourceNode && analyserNode) {
    try {
      activeSourceNode.disconnect(analyserNode);
    } catch {
      // Ignore disconnect errors
    }
    activeSourceNode = null;
  }
  activeElement = el;
  lastEnergyTimestamp = 0;

  if (!el) {
    emitIdleToAll();
    stopLoop();
    return;
  }

  if (options?.corsReadable === false) {
    // Stream cannot be inspected by Web Audio due to CORS — keep fallback mode smoothly.
    emitIdleToAll();
    stopLoop();
    return;
  }

  const ctx = ensureAudioContext();
  if (!ctx || !analyserNode) {
    return;
  }

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  try {
    let source = elementSourceMap.get(el);
    if (!source) {
      source = ctx.createMediaElementSource(el);
      elementSourceMap.set(el, source);
    }
    source.connect(analyserNode);
    activeSourceNode = source;
    if (subscribers.size > 0) {
      startLoop();
    }
  } catch {
    // Some browsers disallow re-routing tainted or cross-origin elements
    activeSourceNode = null;
  }
}

export function clearActiveAudioElement(el?: HTMLAudioElement | null): void {
  if (el && activeElement && activeElement !== el) return;
  bindActiveAudioElement(null);
}

export function subscribeAudioWaveform(
  barCount: number,
  cb: (sample: AudioWaveformSample) => void
): () => void {
  const sub: WaveformSubscriber = { barCount, cb };
  subscribers.add(sub);
  if (activeElement && analyserNode && activeSourceNode) {
    startLoop();
  } else {
    cb(computeWaveformBars([], barCount, false));
  }
  return () => {
    subscribers.delete(sub);
    if (subscribers.size === 0) {
      stopLoop();
    }
  };
}
