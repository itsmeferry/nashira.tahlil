import { useEffect, useRef, useState } from 'react';
import { NASHIRA_VERSION, type ThemePaletteId } from '../../shared/domain/models';
import { OFFICIAL_TAGLINE } from '../data/languages';
import { getBrandIconUrl } from '../design-system/brandIcons';

interface DynamicLaunchSplashProps {
  palette: ThemePaletteId;
  onFinished: () => void;
}

/**
 * Dynamic Splash Screen v5 (LOCKED) — dedicated cold-start launch overlay.
 * Solid single-color canvas, pure logo (no circle/pill), Stage 1 -> Stage 2
 * rack-focus blur settle (1.05s cubic-bezier(0.2, 0, 0, 1)), and 3 slow
 * Logo Echo Pulse silhouette layers (6.0s cycle, delays 1s / 3s / 5s).
 */
export function DynamicLaunchSplash({ palette, onFinished }: DynamicLaunchSplashProps) {
  const [settled, setSettled] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const finishedRef = useRef(false);
  const logoSrc = getBrandIconUrl(palette, 'transparent');

  const triggerFinish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setLeaving(true);
    window.setTimeout(onFinished, 360);
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setSettled(true);
      const tShort = window.setTimeout(triggerFinish, 450);
      return () => window.clearTimeout(tShort);
    }

    let settleTimer: number | null = null;
    const raf = window.requestAnimationFrame(() => {
      settleTimer = window.setTimeout(() => setSettled(true), 60);
    });
    const autoDismiss = window.setTimeout(triggerFinish, 2450);

    return () => {
      window.cancelAnimationFrame(raf);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      window.clearTimeout(autoDismiss);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat NASHIRA"
      onClick={triggerFinish}
      className={`nashira-launch-splash-v5 ${leaving ? 'nashira-launch-splash-v5--leaving' : ''}`}
      data-launch-splash="v5"
      data-splash-stage={settled ? '2' : '1'}
    >
      <div className="nashira-splash-v5-stage">
        <div className="nashira-splash-v5-logo-wrap">
          {/* Soft rack-focus atmospheric blur behind pure logo */}
          <img
            src={logoSrc}
            onError={(ev) => {
              ev.currentTarget.src = '/nashira-icon-transparent.png';
            }}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`nashira-splash-v5-blur ${settled ? 'nashira-splash-v5-blur--settled' : ''}`}
          />
          {/* 3 slow Logo Echo Pulse silhouette layers (6.0s cycle, delays 1.0s / 3.0s / 5.0s) */}
          <img
            src={logoSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="nashira-splash-v5-echo nashira-splash-v5-echo--1"
          />
          <img
            src={logoSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="nashira-splash-v5-echo nashira-splash-v5-echo--2"
          />
          <img
            src={logoSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="nashira-splash-v5-echo nashira-splash-v5-echo--3"
          />
          {/* Pure logo without circle/pill container */}
          <img
            src={logoSrc}
            onError={(ev) => {
              ev.currentTarget.src = '/nashira-icon-transparent.png';
            }}
            alt="Logo Resmi NASHIRA"
            className={`nashira-splash-v5-logo ${settled ? 'nashira-splash-v5-logo--settled' : ''}`}
            draggable={false}
          />
        </div>

        <div className={`nashira-splash-v5-copy ${settled ? 'nashira-splash-v5-copy--visible' : ''}`}>
          <h1 className="nashira-onb-brand-title">NASHIRA</h1>
          <div className="nashira-onb-brand-line" />
          <div className="nashira-onb-meta-row">
            <span className="nashira-onb-tagline-pill">{OFFICIAL_TAGLINE}</span>
            <span className="nashira-onb-ver-pill">v{NASHIRA_VERSION}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
