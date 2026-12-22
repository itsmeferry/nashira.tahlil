import { useEffect, useState } from 'react';
import {
  getGlobalPlaybackSnapshot,
  subscribeGlobalPlayback,
  triggerGlobalPlaybackJump,
  triggerGlobalPlaybackStop,
  triggerGlobalPlaybackToggle,
  type GlobalPlaybackSnapshot,
} from '../services/recitationPlayer';
import { DynamicAudioMiniCapsule } from './DynamicAudioMiniCapsule';

interface GlobalMiniAudioBarProps {
  /** Hidden while user is already in reading view or full-screen mode where the reader pill is active */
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

  return (
    <DynamicAudioMiniCapsule
      title={snap.title || 'Murottal Al-Qur’an'}
      qariName={snap.qariName || 'Qari Terpilih'}
      progressRatio={snap.progressRatio || 0}
      isPlaying={snap.isPlaying}
      fullscreenOffset={false}
      ariaLabel="Pemutar audio aktif"
      onJumpToPlayer={() => {
        triggerGlobalPlaybackJump();
        onNavigateToPlayer?.(snap.routeTarget);
      }}
      onTogglePlay={() => {
        triggerGlobalPlaybackToggle();
      }}
      onClose={() => {
        triggerGlobalPlaybackStop();
      }}
    />
  );
}
