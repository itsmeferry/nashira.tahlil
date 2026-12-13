import { ChevronDown, ChevronUp, ChevronsDown, Minus, Pause, Play, Plus, Type } from 'lucide-react';
import { useState } from 'react';

export type AutoScrollSpeed = 0.5 | 1 | 1.5 | 2;

export interface FloatingTypographyPillProps {
  showArab: boolean;
  showLatin: boolean;
  showTranslation: boolean;
  elderMode: boolean;
  arabicFontSize?: number;
  onToggleArab: () => void;
  onToggleLatin: () => void;
  onToggleTranslation: () => void;
  onToggleElderly: () => void;
  onDecreaseFont: () => void;
  onIncreaseFont: () => void;
  onOpenFullPrefs?: () => void;
  showAutoScrollControls?: boolean;
  autoScrollEnabled?: boolean;
  autoScrollSpeed?: AutoScrollSpeed;
  onToggleAutoScroll?: () => void;
  onCycleAutoScrollSpeed?: () => void;
  bottomOffsetClass?: string;
}

const SPEED_LABEL: Record<AutoScrollSpeed, string> = {
  0.5: '0.5x',
  1: '1x',
  1.5: '1.5x',
  2: '2x',
};

/**
 * Material You Floating Capsule Quick-Bar for Typography, Layers, Elderly Mode, and Al-Qur'an Auto-Scroll.
 * Ensures key display settings stay reachable even after scrolling far down reading/settings views.
 */
export function FloatingTypographyPill({
  showArab,
  showLatin,
  showTranslation,
  elderMode,
  arabicFontSize,
  onToggleArab,
  onToggleLatin,
  onToggleTranslation,
  onToggleElderly,
  onDecreaseFont,
  onIncreaseFont,
  onOpenFullPrefs,
  showAutoScrollControls = false,
  autoScrollEnabled = false,
  autoScrollSpeed = 1,
  onToggleAutoScroll,
  onCycleAutoScrollSpeed,
  bottomOffsetClass = 'bottom-[88px] md:bottom-5',
}: FloatingTypographyPillProps) {
  const [expanded, setExpanded] = useState(true);

  if (!expanded) {
    return (
      <div
        className={`fixed left-1/2 -translate-x-1/2 z-20 px-3 pointer-events-none transition-all duration-200 ${bottomOffsetClass}`}
      >
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-label="Buka pill pengaturan huruf"
          className="nashira-tap pointer-events-auto h-10 px-3.5 rounded-full border backdrop-blur-xl flex items-center gap-2 text-xs font-semibold cursor-pointer shadow-lg whitespace-nowrap"
          style={{
            backgroundColor:
              'color-mix(in srgb, var(--nashira-surface-container) 94%, var(--nashira-surface))',
            borderColor: 'color-mix(in srgb, var(--nashira-primary) 26%, var(--nashira-outline))',
            color: 'var(--nashira-text)',
            boxShadow: 'var(--nashira-elevation-3)',
          }}
        >
          <Type className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
          <span>Huruf &amp; Lapisan</span>
          {typeof arabicFontSize === 'number' && (
            <span className="tabular-nums text-[11px]" style={{ color: 'var(--nashira-primary)' }}>
              {arabicFontSize}px
            </span>
          )}
          <ChevronUp className="w-3.5 h-3.5" style={{ color: 'var(--nashira-text-muted)' }} />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-x-0 z-20 flex justify-center px-3 pointer-events-none transition-all duration-200 ${bottomOffsetClass}`}
    >
      <div
        role="toolbar"
        aria-label="Pengaturan cepat huruf dan tampilan bacaan"
        className="pointer-events-auto max-w-full rounded-full border backdrop-blur-xl px-2 py-1.5 flex items-center gap-1 overflow-x-auto nashira-horizontal-strip shadow-lg"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--nashira-surface-container) 94%, var(--nashira-surface))',
          borderColor: 'color-mix(in srgb, var(--nashira-primary) 24%, var(--nashira-outline))',
          boxShadow: 'var(--nashira-elevation-3)',
        }}
      >
        {/* Text Layers */}
        <button
          type="button"
          onClick={onToggleArab}
          aria-pressed={showArab}
          className="nashira-tap h-8 px-2.5 rounded-full text-[11.5px] font-semibold cursor-pointer shrink-0 whitespace-nowrap"
          style={{
            backgroundColor: showArab
              ? 'var(--nashira-primary)'
              : 'var(--nashira-surface-high)',
            color: showArab ? 'var(--nashira-on-primary)' : 'var(--nashira-text-muted)',
          }}
        >
          Arab
        </button>

        <button
          type="button"
          onClick={onToggleLatin}
          aria-pressed={showLatin}
          className="nashira-tap h-8 px-2.5 rounded-full text-[11.5px] font-semibold cursor-pointer shrink-0 whitespace-nowrap"
          style={{
            backgroundColor: showLatin
              ? 'var(--nashira-primary)'
              : 'var(--nashira-surface-high)',
            color: showLatin ? 'var(--nashira-on-primary)' : 'var(--nashira-text-muted)',
          }}
        >
          Latin
        </button>

        <button
          type="button"
          onClick={onToggleTranslation}
          aria-pressed={showTranslation}
          className="nashira-tap h-8 px-2.5 rounded-full text-[11.5px] font-semibold cursor-pointer shrink-0 whitespace-nowrap"
          style={{
            backgroundColor: showTranslation
              ? 'var(--nashira-primary)'
              : 'var(--nashira-surface-high)',
            color: showTranslation ? 'var(--nashira-on-primary)' : 'var(--nashira-text-muted)',
          }}
        >
          Arti
        </button>

        <span
          aria-hidden="true"
          className="w-px h-4 shrink-0 mx-0.5"
          style={{ backgroundColor: 'var(--nashira-outline)' }}
        />

        {/* Quick Font Step */}
        <div
          className="flex items-center rounded-full p-0.5 shrink-0"
          style={{ backgroundColor: 'var(--nashira-surface-high)' }}
        >
          <button
            type="button"
            onClick={onDecreaseFont}
            aria-label="Perkecil ukuran huruf"
            className="nashira-tap w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
            style={{ color: 'var(--nashira-text)' }}
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span
            className="px-1.5 text-[11px] font-bold tabular-nums whitespace-nowrap"
            style={{ color: 'var(--nashira-primary)' }}
          >
            {typeof arabicFontSize === 'number' ? `${arabicFontSize}` : 'Aa'}
          </span>
          <button
            type="button"
            onClick={onIncreaseFont}
            aria-label="Perbesar ukuran huruf"
            className="nashira-tap w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
            style={{ color: 'var(--nashira-text)' }}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Elderly Quick Toggle */}
        <button
          type="button"
          onClick={onToggleElderly}
          aria-pressed={elderMode}
          className="nashira-tap h-8 px-2.5 rounded-full text-[11.5px] font-semibold cursor-pointer shrink-0 whitespace-nowrap"
          style={{
            backgroundColor: elderMode
              ? 'var(--nashira-secondary-container)'
              : 'var(--nashira-surface-high)',
            color: elderMode
              ? 'var(--nashira-on-secondary-container)'
              : 'var(--nashira-text-muted)',
          }}
        >
          Lansia
        </button>

        {/* Al-Qur'an Only Auto-Scroll Controls */}
        {showAutoScrollControls && onToggleAutoScroll && (
          <>
            <span
              aria-hidden="true"
              className="w-px h-4 shrink-0 mx-0.5"
              style={{ backgroundColor: 'var(--nashira-outline)' }}
            />
            <button
              type="button"
              onClick={onToggleAutoScroll}
              aria-pressed={autoScrollEnabled}
              aria-label={autoScrollEnabled ? 'Jeda auto-scroll Al-Quran' : 'Mulai auto-scroll Al-Quran'}
              className="nashira-tap h-8 px-2.5 rounded-full text-[11.5px] font-semibold flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
              style={{
                backgroundColor: autoScrollEnabled
                  ? 'var(--nashira-primary)'
                  : 'var(--nashira-primary-container)',
                color: autoScrollEnabled
                  ? 'var(--nashira-on-primary)'
                  : 'var(--nashira-on-primary-container)',
              }}
            >
              {autoScrollEnabled ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              <span>Scroll</span>
            </button>

            {onCycleAutoScrollSpeed && (
              <button
                type="button"
                onClick={onCycleAutoScrollSpeed}
                aria-label="Ubah kecepatan auto-scroll"
                className="nashira-tap h-8 px-2 rounded-full text-[11px] font-bold tabular-nums flex items-center gap-0.5 cursor-pointer shrink-0 whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--nashira-surface-high)',
                  color: 'var(--nashira-text)',
                }}
              >
                <ChevronsDown className="w-3 h-3" style={{ color: 'var(--nashira-primary)' }} />
                <span>{SPEED_LABEL[autoScrollSpeed]}</span>
              </button>
            )}
          </>
        )}

        {onOpenFullPrefs && (
          <button
            type="button"
            onClick={onOpenFullPrefs}
            aria-label="Buka pengaturan lengkap"
            className="nashira-tap h-8 px-2.5 rounded-full text-[11.5px] font-semibold cursor-pointer shrink-0 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            Semua
          </button>
        )}

        <button
          type="button"
          onClick={() => setExpanded(false)}
          aria-label="Ciutkan pill pengaturan huruf"
          className="nashira-tap w-7 h-8 rounded-full flex items-center justify-center cursor-pointer shrink-0"
          style={{ color: 'var(--nashira-text-muted)' }}
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
