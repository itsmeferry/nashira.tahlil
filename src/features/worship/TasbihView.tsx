import { useEffect, useRef, useState } from 'react';
import {
  RotateCcw,
  Undo2,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HorizontalScrollMenu } from '../../components/HorizontalScrollMenu';
import {
  loadTasbihState,
  saveTasbihState,
  type TasbihState,
} from '../../services/onlineContentService';
import { recordDzikirActivityDay } from '../../services/frameProgressService';

const TASBIH_PHRASES = [
  { id: 'subhanallah', label: 'Subhanallah', arabic: 'سُبْحَانَ اللّٰهِ', meaning: 'Mahasuci Allah' },
  { id: 'alhamdulillah', label: 'Alhamdulillah', arabic: 'اَلْحَمْدُ لِلّٰهِ', meaning: 'Segala puji bagi Allah' },
  { id: 'allahuakbar', label: 'Allahu Akbar', arabic: 'اَللّٰهُ أَكْبَرُ', meaning: 'Allah Mahabesar' },
  {
    id: 'tahlil',
    label: 'La ilaha illallah',
    arabic: 'لَا إِلٰهَ إِلَّا اللّٰهُ',
    meaning: 'Tiada Tuhan selain Allah',
  },
  {
    id: 'istighfar',
    label: 'Astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللّٰهَ الْعَظِيمَ',
    meaning: 'Aku memohon ampun kepada Allah Yang Mahaagung',
  },
  {
    id: 'shalawat',
    label: 'Shalawat Nabi',
    arabic: 'اَللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    meaning: 'Ya Allah, limpahkan rahmat atas Nabi Muhammad',
  },
] as const;

const TARGET_OPTIONS: Array<{ value: number | null; label: string }> = [
  { value: 33, label: '33' },
  { value: 99, label: '99' },
  { value: 100, label: '100' },
  { value: null, label: '∞' },
];

export function TasbihView() {
  const [state, setState] = useState<TasbihState>(loadTasbihState);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [pulseScale, setPulseScale] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    saveTasbihState(state);
  }, [state]);

  useEffect(() => {
    if (!confirmResetOpen || typeof window === 'undefined') return;
    const onBack = (ev: Event) => {
      if (ev.defaultPrevented) return;
      ev.preventDefault();
      setConfirmResetOpen(false);
    };
    window.addEventListener('nashira-handle-back', onBack);
    return () => window.removeEventListener('nashira-handle-back', onBack);
  }, [confirmResetOpen]);

  const playGentleClickSound = (isComplete: boolean) => {
    if (!state.soundEnabled || typeof window === 'undefined') return;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isComplete ? 1046.5 : 740, ctx.currentTime);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (isComplete ? 0.16 : 0.055));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (isComplete ? 0.17 : 0.06));
    } catch {
      // Ignore AudioContext restriction
    }
  };

  const handleTap = () => {
    setPulseScale(true);
    window.setTimeout(() => setPulseScale(false), 110);

    const nextRaw = state.count + 1;
    const reachedTarget = state.target !== null && nextRaw >= state.target;

    if (state.vibrateEnabled && typeof window !== 'undefined') {
      const hapticBridge = (
        window as unknown as {
          NashiraAndroidHaptic?: { vibrateTick?: (isTargetComplete: boolean) => void };
        }
      ).NashiraAndroidHaptic;
      try {
        hapticBridge?.vibrateTick?.(reachedTarget);
      } catch {
        // Ignore bridge failure
      }
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(reachedTarget ? [40, 60, 65] : 22);
        } catch {
          // Ignore browser vibrate restriction
        }
      }
    }

    playGentleClickSound(reachedTarget);
    recordDzikirActivityDay();

    setState((prev) => {
      const prevNext = prev.count + 1;
      const prevReached = prev.target !== null && prevNext >= prev.target;

      if (prevReached) {
        return {
          ...prev,
          count: 0,
          rounds: prev.rounds + 1,
          totalCount: prev.totalCount + 1,
          updatedAt: new Date().toISOString(),
        };
      }
      return {
        ...prev,
        count: prevNext,
        totalCount: prev.totalCount + 1,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleDecrement = () => {
    setState((prev) => {
      if (prev.count <= 0) return prev;
      return {
        ...prev,
        count: prev.count - 1,
        totalCount: Math.max(0, prev.totalCount - 1),
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleResetConfirm = (resetAllRounds: boolean) => {
    setState((prev) => ({
      ...prev,
      count: 0,
      rounds: resetAllRounds ? 0 : prev.rounds,
      totalCount: resetAllRounds ? 0 : prev.totalCount,
      updatedAt: new Date().toISOString(),
    }));
    setConfirmResetOpen(false);
  };

  const activePhrase =
    TASBIH_PHRASES.find((p) => p.id === state.phraseId) ?? TASBIH_PHRASES[0];

  const targetProgress =
    state.target !== null && state.target > 0
      ? Math.min(1, state.count / state.target)
      : 0;
  const ringRadius = 96;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - targetProgress);

  return (
    <div className="space-y-5">
      {/* Phrase Selector Strip */}
      <div
        className="rounded-3xl border p-4 space-y-2.5"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-1)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold" style={{ color: 'var(--nashira-text-muted)' }}>
            Bacaan Dzikir
          </span>
          <span className="text-xs font-medium tabular-nums" style={{ color: 'var(--nashira-primary)' }}>
            {state.rounds} putaran · {state.totalCount.toLocaleString('id-ID')} total ketukan
          </span>
        </div>

        <HorizontalScrollMenu ariaLabel="Pilih bacaan dzikir" scrollStepPx={200}>
          {TASBIH_PHRASES.map((phrase) => {
            const active = phrase.id === state.phraseId;
            return (
              <button
                key={phrase.id}
                type="button"
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    phraseId: phrase.id,
                    phraseLabel: phrase.label,
                    phraseArabic: phrase.arabic,
                    updatedAt: new Date().toISOString(),
                  }))
                }
                className="nashira-tap min-h-[40px] px-3.5 py-2 rounded-full border text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0 transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--nashira-primary)'
                    : 'var(--nashira-surface-container-low)',
                  borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                  color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                }}
              >
                {phrase.label}
              </button>
            );
          })}
        </HorizontalScrollMenu>
      </div>

      {/* Main Tactile Counter Surface */}
      <div
        className="rounded-3xl border p-5 sm:p-7 flex flex-col items-center gap-5 text-center"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-1)',
        }}
      >
        <div className="space-y-1 max-w-md">
          <div
            dir="rtl"
            lang="ar"
            className="font-arabic text-2xl sm:text-3xl leading-relaxed"
            style={{ color: 'var(--nashira-primary)' }}
          >
            {activePhrase.arabic}
          </div>
          <div className="text-sm font-bold">{activePhrase.label}</div>
          <div className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
            {activePhrase.meaning}
          </div>
        </div>

        {/* Circular Interactive Tap Ring */}
        <button
          type="button"
          onClick={handleTap}
          aria-label={`Ketuk tasbih ${activePhrase.label}, hitungan saat ini ${state.count}`}
          className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full flex items-center justify-center cursor-pointer select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--nashira-primary)]"
          style={{
            transform: pulseScale ? 'scale(0.97)' : 'scale(1)',
            transition: 'transform 110ms ease-out',
            backgroundColor: 'var(--nashira-surface-container-low)',
            boxShadow: 'var(--nashira-elevation-2)',
          }}
        >
          <svg
            viewBox="0 0 220 220"
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
          >
            <circle
              cx="110"
              cy="110"
              r={ringRadius}
              fill="none"
              stroke="var(--nashira-outline)"
              strokeWidth="8"
              opacity="0.35"
            />
            {state.target !== null && (
              <circle
                cx="110"
                cy="110"
                r={ringRadius}
                fill="none"
                stroke="var(--nashira-primary)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 180ms ease-out' }}
              />
            )}
          </svg>

          <div className="relative z-10 flex flex-col items-center justify-center">
            <span className="font-display-clock text-5xl sm:text-6xl font-extrabold tabular-nums leading-none">
              {state.count}
            </span>
            <span className="text-xs sm:text-sm font-semibold mt-1.5 tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
              {state.target !== null ? `Target ${state.target}` : 'Hitungan Bebas'}
            </span>
            <span
              className="text-[11px] font-semibold mt-2 px-3 py-0.5 rounded-full"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              Ketuk untuk Dzikir
            </span>
          </div>
        </button>

        {/* Target Presets + Action Controls */}
        <div className="w-full max-w-md space-y-3">
          <div className="grid grid-cols-4 gap-2">
            {TARGET_OPTIONS.map((opt) => {
              const selected = state.target === opt.value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      target: opt.value,
                      updatedAt: new Date().toISOString(),
                    }))
                  }
                  className="nashira-tap min-h-[44px] rounded-2xl border text-xs sm:text-sm font-bold cursor-pointer transition-colors"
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
                  {opt.value === null ? '∞ Bebas' : `Target ${opt.label}`}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={handleDecrement}
              disabled={state.count === 0}
              className="nashira-tap min-h-[44px] px-2 rounded-2xl border text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-45"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>-1</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  vibrateEnabled: !prev.vibrateEnabled,
                }))
              }
              aria-pressed={state.vibrateEnabled}
              className="nashira-tap min-h-[44px] px-2 rounded-2xl border text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              style={{
                backgroundColor: state.vibrateEnabled
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface-container)',
                borderColor: state.vibrateEnabled
                  ? 'var(--nashira-primary)'
                  : 'var(--nashira-outline)',
                color: state.vibrateEnabled
                  ? 'var(--nashira-on-primary-container)'
                  : 'var(--nashira-text-muted)',
              }}
            >
              <Vibrate className="w-3.5 h-3.5" />
              <span>Getar</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  soundEnabled: !prev.soundEnabled,
                }))
              }
              aria-pressed={state.soundEnabled}
              className="nashira-tap min-h-[44px] px-2 rounded-2xl border text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              style={{
                backgroundColor: state.soundEnabled
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface-container)',
                borderColor: state.soundEnabled
                  ? 'var(--nashira-primary)'
                  : 'var(--nashira-outline)',
                color: state.soundEnabled
                  ? 'var(--nashira-on-primary-container)'
                  : 'var(--nashira-text-muted)',
              }}
            >
              {state.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span>Suara</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="nashira-tap min-h-[44px] px-2 rounded-2xl border text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Reset Tasbih"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-3)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <h3 className="text-base font-bold">Reset Hitungan Tasbih?</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                Pilih apakah hanya mengulang hitungan putaran aktif ({state.count}) atau mengatur ulang seluruh sesi ({state.totalCount} total ketukan).
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleResetConfirm(false)}
                className="nashira-tap w-full min-h-[44px] rounded-full text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                Reset Putaran Saat Ini Saja
              </button>
              <button
                type="button"
                onClick={() => handleResetConfirm(true)}
                className="nashira-tap w-full min-h-[44px] rounded-full border text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                Reset Semua (Hitungan &amp; Total Sesi)
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="w-full min-h-[40px] rounded-full text-xs font-medium cursor-pointer"
                style={{ color: 'var(--nashira-text-muted)' }}
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
