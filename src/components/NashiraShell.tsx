import type { ReactNode } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Home,
  Settings,
  Users,
} from 'lucide-react';
import { NASHIRA_VERSION } from '../../shared/domain/models';
import { useAppStrings } from '../data/i18n';
import type { AppLanguageCode } from '../data/languages';
import { HeaderActionPill, HeaderScrimLayer } from './shell/HeaderChrome';

export type NavTab = 'beranda' | 'jadwal' | 'bacaan' | 'petugas' | 'lainnya';

export const NAV_ITEMS: Array<{ id: NavTab; icon: typeof Home }> = [
  { id: 'beranda', icon: Home },
  { id: 'jadwal', icon: Calendar },
  { id: 'bacaan', icon: BookOpen },
  { id: 'petugas', icon: Users },
  { id: 'lainnya', icon: Settings },
];

interface NashiraShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  topBarTitle: string;
  canGoBack?: boolean;
  onBack?: () => void;
  topBarAction?: ReactNode;
  hideChrome?: boolean;
  hideTopBar?: boolean;
  language: AppLanguageCode;
  children: ReactNode;
}

export function NashiraShell({
  activeTab,
  onSelectTab,
  topBarTitle,
  canGoBack = false,
  onBack,
  topBarAction,
  hideChrome = false,
  hideTopBar = false,
  language,
  children,
}: NashiraShellProps) {
  const t = useAppStrings(language);

  const navLabels: Record<NavTab, string> = {
    beranda: t.nav.beranda,
    jadwal: t.nav.jadwal,
    bacaan: t.nav.bacaan,
    petugas: t.nav.petugas,
    lainnya: t.nav.settings,
  };

  if (hideChrome) {
    return (
      <div
        className="min-h-screen w-full flex flex-col"
        style={{
          backgroundColor: 'var(--nashira-bg)',
          color: 'var(--nashira-text)',
        }}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col md:flex-row"
      style={{
        backgroundColor: 'var(--nashira-bg)',
        color: 'var(--nashira-text)',
      }}
    >
      {/* Tablet & Desktop Navigation Rail (Material 3) */}
      <aside
        className="hidden md:flex md:flex-col md:w-64 md:shrink-0 md:sticky md:top-0 md:h-screen border-r p-5 justify-between"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <img
              src="/nashira-icon-transparent.png"
              alt="Logo NASHIRA"
              className="w-11 h-11 shrink-0 object-contain scale-125 drop-shadow-sm"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <div className="font-bold text-lg tracking-tight leading-tight">NASHIRA</div>
              <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                Your Tahlil Companion
              </div>
            </div>
          </div>

          <nav className="space-y-1.5" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className="w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium text-left cursor-pointer whitespace-nowrap nashira-tap"
                  style={{
                    backgroundColor: isActive
                      ? 'var(--nashira-primary-container)'
                      : 'transparent',
                    color: isActive
                      ? 'var(--nashira-on-primary-container)'
                      : 'var(--nashira-text-muted)',
                  }}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{navLabels[item.id]}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div
          className="px-2 pt-4 border-t text-xs space-y-0.5"
          style={{ borderColor: 'var(--nashira-outline)', color: 'var(--nashira-text-muted)' }}
        >
          <div className="font-medium" style={{ color: 'var(--nashira-text)' }}>
            {t.nav.communityFooter}
          </div>
          <div>{t.nav.offlineFooter} · v{NASHIRA_VERSION}</div>
        </div>
      </aside>

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 md:pb-8">
        {/* Sticky Top App Bar - hidden cleanly when reader owns its minimalist header */}
        {!hideTopBar && (
          <header className="nashira-sticky-bar sticky top-0 z-30 pt-[max(env(safe-area-inset-top),var(--nashira-safe-top,0px))] pb-2">
            <HeaderScrimLayer />
            <div className="relative z-10 px-4 md:px-8 min-h-[58px] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {canGoBack && onBack ? (
                  <button
                    type="button"
                    onClick={onBack}
                    aria-label={t.nav.back}
                    className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full cursor-pointer nashira-tap shrink-0 transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)]"
                    style={{ color: 'var(--nashira-text)' }}
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                ) : (
                  <img
                    src="/nashira-icon-transparent.png"
                    alt="NASHIRA"
                    className="w-10 h-10 md:hidden shrink-0 object-contain scale-125 drop-shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="min-w-0">
                  <span className="font-semibold text-base truncate whitespace-nowrap block leading-tight">
                    {topBarTitle}
                  </span>
                  {activeTab === 'beranda' && !canGoBack && (
                    <span
                      className="text-[11px] leading-none block md:hidden truncate"
                      style={{ color: 'var(--nashira-text-muted)' }}
                    >
                      Your Tahlil Companion
                    </span>
                  )}
                </div>
              </div>

              {topBarAction ? <HeaderActionPill>{topBarAction}</HeaderActionPill> : null}
            </div>
          </header>
        )}

        <main className={hideTopBar ? 'w-full max-w-4xl mx-auto px-4 md:px-8 pb-8' : 'w-full max-w-6xl mx-auto px-4 md:px-8 pt-4 pb-6 md:py-7'}>
          {children}
        </main>
      </div>

      {/* Android 17 Floating Pill Dock (Mobile Bottom Navigation) */}
      <nav
        aria-label="Navigasi bawah"
        className="md:hidden fixed bottom-3 inset-x-3 z-30 mx-auto max-w-md rounded-full border h-16 px-2 grid grid-cols-5 items-center backdrop-blur-xl"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--nashira-surface-high) 92%, transparent)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-3)',
        }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className="relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] cursor-pointer whitespace-nowrap px-1 rounded-full nashira-tap"
              style={{
                color: isActive
                  ? 'var(--nashira-primary)'
                  : 'var(--nashira-text-muted)',
              }}
            >
              <span
                className="px-3.5 py-1 rounded-full flex items-center justify-center transition-all duration-200"
                style={{
                  backgroundColor: isActive
                    ? 'var(--nashira-primary-container)'
                    : 'transparent',
                  color: isActive
                    ? 'var(--nashira-on-primary-container)'
                    : 'inherit',
                }}
              >
                <Icon className="w-4.5 h-4.5" />
              </span>
              <span
                className={`text-[10px] leading-none mt-0.5 truncate max-w-full transition-all ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {navLabels[item.id]}
              </span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="w-5 h-0.5 rounded-full mt-0.5"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    boxShadow: '0 0 8px var(--nashira-primary)',
                  }}
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
