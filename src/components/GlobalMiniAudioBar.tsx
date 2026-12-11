import { useEffect, useState } from 'react';
import { Headphones, Pause, Play, Square } from 'lucide-react';
import { triggerHaptic } from '../services/hapticService';
import {
  getGlobalPlaybackSnapshot,
  subscribeGlobalPlayback,
  triggerGlobalPlaybackJump,
  triggerGlobalPlaybackStop,
  triggerGlobalPlaybackToggle,
  type GlobalPlaybackSnapshot,
} from '../services/recitationPlayer';

interface GlobalMiniAudioBarProps {
  /** Hidden while user is already in full-screen reading mode or when bottom bar already houses primary player controls */
  hidden?: boolean;
  onNavigateToPlayer?: (routeTarget: string) => void;
}

export function GlobalMiniAudioBar({
  hidden = false,
  onNavigateToPlayer,
}: GlobalMiniAudioBarProps) {
  const [snap, setSnap] = useState<GlobalPlaybackSnapshot>(() => getGlobalPlaybackSnapshot());

  useEffect(() => {
    setSnap(getGlobalPlaybackSnapshot());
    return subscribeGlobalPlayback(setSnap);
  }, []);

  if (hidden || !snap.active) {
    return null;
  }

  const pct = Math.max(4, Math.min(100, Math.round((snap.progressRatio || 0) * 100)));

  return (
    <div
      role="region"
      aria-label="Pemutar audio aktif"
      className="fixed left-3 right-3 sm:left-auto sm:right-6 sm:w-[370px] z-40 bottom-[calc(80px+env(safe-area-inset-bottom))] lg:bottom-6 rounded-2xl border overflow-hidden nashira-sheet-enter"
      style={{
        backgroundColor: 'var(--nashira-surface)',
        borderColor: 'color-mix(in srgb, var(--nashira-primary) 42%, var(--nashira-outline))',
        boxShadow: 'var(--nashira-elevation-3)',
      }}
    >
      <div className="h-[2.5px] w-full" style={{ backgroundColor: 'var(--nashira-surface-container)' }}>
        <div
          className="h-full transition-all duration-200"
          style={{
            width: `${pct}%`,
            backgroundColor: 'var(--nashira-primary)',
          }}
        />
      </div>

      <div className="px-3 py-2 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            triggerGlobalPlaybackJump();
            onNavigateToPlayer?.(snap.routeTarget);
          }}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            <Headphones className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold truncate" style={{ color: 'var(--nashira-text)' }}>
              {snap.title || 'Murottal Al-Qur’an'}
            </div>
            <div className="text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
              {snap.subtitle ? `${snap.subtitle} · ` : ''}
              {snap.qariName || 'Qari Terpilih'}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              triggerGlobalPlaybackToggle();
            }}
            aria-label={snap.isPlaying ? 'Jeda audio' : 'Lanjutkan audio'}
            className="nashira-tap w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            {snap.isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              triggerGlobalPlaybackStop();
            }}
            aria-label="Hentikan audio"
            className="nashira-tap w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text-muted)',
            }}
          >
            <Square className="w-3.5 h-3.5 fill-current" />
          </button>
        </div>
      </div>
    </div>
  );
}
