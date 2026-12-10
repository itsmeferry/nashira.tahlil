import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RefreshCw, SkipForward, Square, Volume2, X } from 'lucide-react';
import type { ReadingPreferences } from '../../shared/domain/models';
import {
  getQariOption,
  resolveValidQariId,
  stopAllAudioPlayback,
  type MurottalAudioTrack,
  type QariId,
} from '../services/recitationPlayer';

const AUDIO_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5] as const;

export interface QariPlayableItem {
  id: string;
  label: string;
  tracks: (qariId: QariId) => MurottalAudioTrack[];
}

export function useQariQueuePlayer(
  items: QariPlayableItem[],
  prefs: ReadingPreferences,
  onUpdatePrefs?: (next: ReadingPreferences) => void
) {
  const activeQariId = resolveValidQariId(prefs.qariId);
  const activeQari = getQariOption(activeQariId);
  const rawRate = prefs.audioSpeed ?? 1;
  const audioRate = AUDIO_SPEEDS.includes(rawRate as (typeof AUDIO_SPEEDS)[number]) ? rawRate : 1;

  const [playingId, setPlayingId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sessionRef = useRef(0);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const rateRef = useRef(audioRate);
  rateRef.current = audioRate;
  const qariRef = useRef<QariId>(activeQariId);
  qariRef.current = activeQariId;

  const stop = useCallback(() => {
    sessionRef.current += 1;
    stopAllAudioPlayback(audioRef.current);
    audioRef.current = null;
    setPlayingId(null);
    setIsPaused(false);
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const playIndex = useCallback(
    (idx: number, qariOverride?: QariId) => {
      const list = itemsRef.current;
      const target = list[idx];
      if (!target) {
        stop();
        return;
      }

      const session = sessionRef.current + 1;
      sessionRef.current = session;
      stopAllAudioPlayback(audioRef.current);
      audioRef.current = null;
      setPlayingId(target.id);
      setIsPaused(false);
      setErrorMsg(null);

      const qari = qariOverride ?? qariRef.current;
      const qariName = getQariOption(qari).name;

      const failPlayback = () => {
        if (sessionRef.current !== session) return;
        stop();
        setErrorMsg(
          typeof navigator !== 'undefined' && navigator.onLine === false
            ? `Audio ${qariName} memerlukan internet. Aktifkan internet lalu ketuk Coba Lagi.`
            : `Audio ${qariName} gagal diputar. Periksa koneksi internet lalu coba lagi.`
        );
      };

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        failPlayback();
        return;
      }

      const tracks = target.tracks(qari);
      if (tracks.length === 0 || typeof Audio === 'undefined') {
        failPlayback();
        return;
      }

      const playTrackAt = (tIdx: number, useMirror = false) => {
        if (sessionRef.current !== session) return;
        if (tIdx >= tracks.length) {
          if (idx + 1 < itemsRef.current.length) {
            playIndex(idx + 1, qariOverride);
          } else {
            stop();
          }
          return;
        }
        const track = tracks[tIdx];
        const url = useMirror ? track.fallbackUrl : track.primaryUrl;

        try {
          const audio = new Audio(url);
          audioRef.current = audio;
          audio.playbackRate = rateRef.current;

          audio.onplay = () => {
            if (sessionRef.current !== session) return;
            setErrorMsg(null);
          };
          audio.onended = () => {
            if (sessionRef.current !== session) return;
            if (tIdx + 1 < tracks.length) {
              playTrackAt(tIdx + 1, false);
            } else if (idx + 1 < itemsRef.current.length) {
              playIndex(idx + 1, qariOverride);
            } else {
              stop();
            }
          };
          audio.onerror = () => {
            if (sessionRef.current !== session) return;
            if (!useMirror && track.fallbackUrl && track.fallbackUrl !== track.primaryUrl) {
              playTrackAt(tIdx, true);
              return;
            }
            failPlayback();
          };

          const p = audio.play();
          if (p) {
            p.catch(() => {
              if (sessionRef.current !== session) return;
              if (!useMirror && track.fallbackUrl && track.fallbackUrl !== track.primaryUrl) {
                playTrackAt(tIdx, true);
                return;
              }
              failPlayback();
            });
          }
        } catch {
          if (!useMirror && track.fallbackUrl && track.fallbackUrl !== track.primaryUrl) {
            playTrackAt(tIdx, true);
            return;
          }
          failPlayback();
        }
      };

      playTrackAt(0, false);
    },
    [stop]
  );

  // Sync Qari changes live while playing
  const prevQariRef = useRef<QariId>(activeQariId);
  useEffect(() => {
    if (prevQariRef.current !== activeQariId) {
      prevQariRef.current = activeQariId;
      if (playingId) {
        const curIdx = itemsRef.current.findIndex((i) => i.id === playingId);
        if (curIdx >= 0) {
          playIndex(curIdx, activeQariId);
        }
      }
    }
  }, [activeQariId, playIndex, playingId]);

  const togglePlayItem = useCallback(
    (itemId: string) => {
      if (playingId === itemId) {
        if (isPaused) {
          setIsPaused(false);
          try {
            if (audioRef.current) {
              audioRef.current.playbackRate = rateRef.current;
              void audioRef.current.play();
            }
          } catch {
            // Ignore resume error
          }
        } else {
          setIsPaused(true);
          try {
            audioRef.current?.pause();
          } catch {
            // Ignore pause error
          }
        }
        return;
      }
      const idx = itemsRef.current.findIndex((i) => i.id === itemId);
      if (idx >= 0) playIndex(idx);
    },
    [isPaused, playIndex, playingId]
  );

  const playAll = useCallback(() => {
    if (playingId) {
      togglePlayItem(playingId);
      return;
    }
    if (itemsRef.current.length > 0) {
      playIndex(0);
    }
  }, [playIndex, playingId, togglePlayItem]);

  const playNext = useCallback(() => {
    if (!playingId) {
      if (itemsRef.current.length > 0) playIndex(0);
      return;
    }
    const curIdx = itemsRef.current.findIndex((i) => i.id === playingId);
    if (curIdx >= 0 && curIdx + 1 < itemsRef.current.length) {
      playIndex(curIdx + 1);
    } else {
      stop();
    }
  }, [playIndex, playingId, stop]);

  const cycleSpeed = useCallback(() => {
    const idx = AUDIO_SPEEDS.indexOf(audioRate as (typeof AUDIO_SPEEDS)[number]);
    const nextRate = AUDIO_SPEEDS[(idx + 1) % AUDIO_SPEEDS.length];
    rateRef.current = nextRate;
    if (audioRef.current) {
      try {
        audioRef.current.playbackRate = nextRate;
      } catch {
        // Ignore unsupported playbackRate adjustment
      }
    }
    onUpdatePrefs?.({ ...prefs, audioSpeed: nextRate });
  }, [audioRate, onUpdatePrefs, prefs]);

  return {
    activeQari,
    audioRate,
    playingId,
    isPaused,
    errorMsg,
    clearError: () => setErrorMsg(null),
    togglePlayItem,
    playAll,
    playNext,
    stop,
    cycleSpeed,
  };
}

interface QariAudioBarProps {
  player: ReturnType<typeof useQariQueuePlayer>;
  activeLabel?: string | null;
  playButtonLabel?: string;
}

export function QariAudioBar({
  player,
  activeLabel,
  playButtonLabel = 'Putar Audio Qari',
}: QariAudioBarProps) {
  const isPlaying = Boolean(player.playingId) && !player.isPaused;

  return (
    <div
      className="rounded-3xl border p-3.5 sm:px-4 flex flex-col gap-2"
      style={{
        backgroundColor: player.playingId
          ? 'color-mix(in srgb, var(--nashira-primary-container) 45%, var(--nashira-surface))'
          : 'var(--nashira-surface)',
        borderColor: player.playingId ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
        boxShadow: 'var(--nashira-elevation-1)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            <Volume2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">
              {activeLabel || player.activeQari.name}
            </div>
            <div className="text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
              Qari Terpilih: {player.activeQari.name.replace('Syekh ', '')}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={player.playAll}
            className="nashira-tap min-h-[36px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Jeda' : player.isPaused ? 'Lanjut' : playButtonLabel}</span>
          </button>

          <button
            type="button"
            onClick={player.cycleSpeed}
            title="Kecepatan audio qari"
            aria-label={`Kecepatan audio ${player.audioRate}x`}
            className="nashira-tap min-h-[36px] px-2.5 rounded-full border text-[11px] font-bold tabular-nums cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            {player.audioRate}x
          </button>

          {player.playingId && (
            <>
              <button
                type="button"
                onClick={player.playNext}
                aria-label="Berikutnya"
                className="nashira-tap w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={player.stop}
                aria-label="Hentikan audio"
                className="nashira-tap w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <Square className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
      </div>

      {player.errorMsg && (
        <div
          role="status"
          className="rounded-2xl border px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
          style={{
            backgroundColor: 'var(--nashira-surface-container-low)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <span className="flex-1">{player.errorMsg}</span>
          <button
            type="button"
            onClick={player.playAll}
            className="px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            <RefreshCw className="w-3 h-3" />
            <span>Coba Lagi</span>
          </button>
          <button
            type="button"
            onClick={player.clearError}
            aria-label="Tutup pesan"
            className="w-6 h-6 rounded-full flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
