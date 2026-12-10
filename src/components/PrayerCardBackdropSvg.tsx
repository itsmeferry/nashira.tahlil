import type { SkyAtmospherePhase, SkyPeriod } from '../services/prayerWidgetService';
import type { RealtimeWeatherCondition } from '../services/weatherService';

interface PrayerCardBackdropSvgProps {
  skyPeriod: SkyPeriod;
  skyPhase: SkyAtmospherePhase;
  weatherCondition: RealtimeWeatherCondition;
  /** Unique prefix per DOM instance so SVG gradient IDs never collide across modals/cards. */
  idPrefix?: string;
}

export function PrayerCardBackdropSvg({
  skyPeriod,
  skyPhase,
  weatherCondition,
  idPrefix = 'card',
}: PrayerCardBackdropSvgProps) {
  const uid = `${idPrefix}-${skyPhase}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 420 220"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none select-none absolute inset-0 w-full h-full"
    >
      <defs>
        <radialGradient id={`nashiraHorizonGlow-${uid}`} cx="50%" cy="84%" r="58%">
          <stop
            offset="0%"
            stopColor={
              skyPhase === 'subuh-fajar'
                ? '#F9A8D4'
                : skyPhase === 'pagi-cerah'
                  ? weatherCondition === 'rain' || weatherCondition === 'storm'
                    ? '#93C5FD'
                    : '#FDE68A'
                  : skyPhase === 'siang-terik'
                    ? weatherCondition === 'rain' || weatherCondition === 'storm'
                      ? '#7DD3FC'
                      : '#BAE6FD'
                    : skyPhase === 'sore-ashar'
                      ? '#FDBA74'
                      : skyPhase === 'senja-maghrib'
                        ? '#FB923C'
                        : '#818CF8'
            }
            stopOpacity={weatherCondition === 'rain' || weatherCondition === 'storm' ? '0.24' : '0.36'}
          />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`nashiraDistantSkyline-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0F2942" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#070D19" stopOpacity="0.48" />
        </linearGradient>

        <linearGradient id={`nashiraMosqueSilhouette-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0A1930" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#040812" stopOpacity="0.86" />
        </linearGradient>

        <linearGradient id={`nashiraPortalWarm-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop
            offset="0%"
            stopColor="#FEF3C7"
            stopOpacity={skyPeriod === 'siang' ? '0.28' : '0.68'}
          />
          <stop
            offset="100%"
            stopColor="#F59E0B"
            stopOpacity={skyPeriod === 'siang' ? '0.18' : '0.42'}
          />
        </linearGradient>

        <linearGradient id={`nashiraTextScrim-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop
            offset="0%"
            stopColor="#040918"
            stopOpacity={skyPeriod === 'pagi' || skyPeriod === 'siang' ? '0.16' : '0.24'}
          />
          <stop
            offset="55%"
            stopColor="#040918"
            stopOpacity={skyPeriod === 'pagi' || skyPeriod === 'siang' ? '0.08' : '0.14'}
          />
          <stop offset="100%" stopColor="#040918" stopOpacity="0.30" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="420" height="220" fill={`url(#nashiraHorizonGlow-${uid})`} />

      {/* Sky Celestial Elements (Stars/Moon in Dawn/Dusk/Night when not Stormy) */}
      {(skyPhase === 'subuh-fajar' || skyPhase === 'senja-maghrib' || skyPhase === 'malam-berbintang') &&
        weatherCondition !== 'storm' && (
          <g opacity={weatherCondition === 'rain' || weatherCondition === 'cloudy' ? 0.35 : 0.95}>
            <path
              d="M356 18 C346 18 338 26 338 36 C338 46 346 54 356 54 C361 54 365 52 368 49 C359 49 352 43 352 34 C352 27 357 21 365 19 C362 18.4 359 18 356 18 Z"
              fill="#FDE68A"
              fillOpacity="0.72"
              className="nashira-cel-moon-float"
            />
            <circle cx="64" cy="28" r="1.2" fill="#FFFFFF" className="nashira-star-twinkle-slow" />
            <circle cx="148" cy="20" r="1.1" fill="#E2E8F0" className="nashira-star-twinkle" />
            <circle cx="228" cy="30" r="1.3" fill="#FDE68A" className="nashira-star-twinkle-slow" />
            <circle cx="312" cy="26" r="1.1" fill="#FFFFFF" className="nashira-star-twinkle" />
          </g>
        )}

      {/* Clear Daylight & Golden Hour Sunbeams */}
      {weatherCondition === 'clear' &&
        (skyPhase === 'pagi-cerah' || skyPhase === 'siang-terik' || skyPhase === 'sore-ashar') && (
          <g>
            <circle
              cx="362"
              cy="36"
              r={skyPhase === 'sore-ashar' ? '22' : '16'}
              fill={skyPhase === 'sore-ashar' ? '#FB923C' : '#FEF08A'}
              fillOpacity="0.34"
              className="nashira-cel-sun-pulse"
            />
            <circle
              cx="362"
              cy="36"
              r="9"
              fill={skyPhase === 'sore-ashar' ? '#FDBA74' : '#FEF9C3'}
              fillOpacity="0.65"
            />
            <polygon
              points="360,36 250,188 318,188"
              fill={skyPhase === 'sore-ashar' ? '#FDBA74' : '#FEF9C3'}
              fillOpacity="0.08"
            />
            <polygon
              points="360,36 188,188 238,188"
              fill={skyPhase === 'sore-ashar' ? '#FDBA74' : '#FEF9C3'}
              fillOpacity="0.05"
            />
          </g>
        )}

      {/* Drifting Real-Time Cloud Layer (Cloudy, Rain, Storm) */}
      {(weatherCondition === 'cloudy' || weatherCondition === 'rain' || weatherCondition === 'storm') && (
        <g className="nashira-cloud-drift">
          <path
            d="M24 54 C36 40 62 39 74 49 C88 42 110 47 115 59 C125 60 132 67 132 75 L16 75 C16 64 19 58 24 54 Z"
            fill={weatherCondition === 'storm' ? '#334155' : '#E2E8F0'}
            fillOpacity={weatherCondition === 'storm' ? '0.48' : '0.28'}
          />
          <path
            d="M236 44 C252 27 284 26 300 38 C318 30 344 37 350 51 C364 52 374 61 374 71 L226 71 C226 57 230 49 236 44 Z"
            fill={weatherCondition === 'storm' ? '#1E293B' : '#F8FAFC'}
            fillOpacity={weatherCondition === 'storm' ? '0.56' : '0.3'}
          />
          <path
            d="M128 74 C142 62 168 62 180 71 C194 65 212 70 216 80 L122 80 C122 77 124 75 128 74 Z"
            fill="#CBD5E1"
            fillOpacity="0.2"
          />
        </g>
      )}

      {/* Animated Storm Lightning Sheet Flash */}
      {weatherCondition === 'storm' && (
        <rect x="0" y="0" width="420" height="175" fill="#E0F2FE" className="nashira-lightning-flash" />
      )}

      {/* Animated Rain Streaks Across Sky & Mosque Horizon */}
      {(weatherCondition === 'rain' || weatherCondition === 'storm') && (
        <g stroke="#E0F2FE" strokeLinecap="round">
          {[
            { x: 38, y: 8, len: 18, delay: '0s', dur: '1.2s' },
            { x: 76, y: 18, len: 22, delay: '0.4s', dur: '1.35s' },
            { x: 118, y: 4, len: 16, delay: '0.8s', dur: '1.15s' },
            { x: 162, y: 20, len: 21, delay: '0.2s', dur: '1.4s' },
            { x: 206, y: 10, len: 19, delay: '0.6s', dur: '1.25s' },
            { x: 254, y: 14, len: 22, delay: '0.1s', dur: '1.3s' },
            { x: 298, y: 6, len: 17, delay: '0.5s', dur: '1.18s' },
            { x: 342, y: 22, len: 20, delay: '0.9s', dur: '1.38s' },
            { x: 386, y: 12, len: 18, delay: '0.3s', dur: '1.22s' },
          ].map((drop, i) => (
            <line
              key={i}
              x1={drop.x}
              y1={drop.y}
              x2={drop.x - 7}
              y2={drop.y + drop.len}
              strokeWidth={weatherCondition === 'storm' ? '1.8' : '1.45'}
              strokeOpacity={weatherCondition === 'storm' ? '0.68' : '0.58'}
              className="nashira-rain-streak"
              style={{ animationDelay: drop.delay, animationDuration: drop.dur }}
            />
          ))}
        </g>
      )}

      {/* Misty Floating Horizon Bands */}
      {weatherCondition === 'mist' && (
        <g className="nashira-mist-float">
          <rect x="-10" y="138" width="260" height="16" rx="8" fill="#E2E8F0" fillOpacity="0.2" />
          <rect x="160" y="158" width="270" height="18" rx="9" fill="#F1F5F9" fillOpacity="0.22" />
          <rect x="40" y="178" width="340" height="14" rx="7" fill="#E2E8F0" fillOpacity="0.18" />
        </g>
      )}

      {/* Distant Side Mosque Skyline Silhouettes */}
      <g fill={`url(#nashiraDistantSkyline-${uid})`}>
        <rect x="24" y="138" width="5" height="62" />
        <path d="M22 138 L26.5 124 L31 138 Z" />
        <path d="M40 200 L40 178 C40 164 68 164 68 178 L68 200 Z" />
        <path d="M348 200 L348 176 C348 162 376 162 376 176 L376 200 Z" />
        <rect x="386" y="136" width="5" height="64" />
        <path d="M384 136 L388.5 122 L393 136 Z" />
      </g>

      {/* Anchored Lower-Horizon Central Mosque Silhouette */}
      <g fill={`url(#nashiraMosqueSilhouette-${uid})`}>
        {/* Left Minaret */}
        <rect x="112" y="128" width="9" height="84" rx="1" />
        <rect x="109" y="144" width="15" height="3" rx="1.5" />
        <path d="M110.5 128 C110.5 119 116.5 113 116.5 108 C116.5 113 122.5 119 122.5 128 Z" />
        <rect x="115.9" y="100" width="1.2" height="8" />

        {/* Right Tall Minaret */}
        <rect x="299" y="112" width="11" height="100" rx="1" />
        <rect x="296" y="130" width="17" height="3.2" rx="1.5" />
        <rect x="297" y="162" width="15" height="2.8" rx="1.4" />
        <path d="M297.5 112 C297.5 102 304.5 94 304.5 88 C304.5 94 311.5 102 311.5 112 Z" />
        <rect x="303.9" y="79" width="1.2" height="9" />

        {/* Flanking Wing Domes */}
        <path d="M134 176 C132 162 143 152 150 147 C157 152 168 162 166 176 Z" />
        <rect x="130" y="176" width="40" height="40" />
        <path d="M254 176 C252 162 263 152 270 147 C277 152 288 162 286 176 Z" />
        <rect x="250" y="176" width="40" height="40" />

        {/* Grand Central Onion Dome */}
        <path d="M174 166 C168 142 192 126 210 112 C228 126 252 142 246 166 Z" />
        <rect x="209.3" y="100" width="1.4" height="13" />
        <path
          d="M209 95 A3.8 3.8 0 1 0 213 99 A2.8 2.8 0 1 1 209 95 Z"
          fill="#FDE68A"
          fillOpacity="0.65"
        />
        <rect x="171" y="166" width="78" height="54" />
        <rect x="169" y="164" width="82" height="3.5" rx="1" />
      </g>

      {/* Subtle Illuminated Mosque Arched Windows */}
      <g className="nashira-portal-glow">
        {[183, 195, 207, 219, 231].map((wx) => (
          <path
            key={wx}
            d={`M${wx} 184 L${wx} 177 C${wx} 174 ${wx + 5.5} 174 ${wx + 5.5} 177 L${wx + 5.5} 184 Z`}
            fill={`url(#nashiraPortalWarm-${uid})`}
          />
        ))}
        <path
          d="M201 214 L201 196 C201 189 210 184 210 184 C210 184 219 189 219 196 L219 214 Z"
          fill={`url(#nashiraPortalWarm-${uid})`}
        />
      </g>

      {/* Horizon Contour Silhouette */}
      <path
        d="M0 198 C80 188 156 196 220 202 C292 208 356 190 420 196 L420 220 L0 220 Z"
        fill="#040813"
        fillOpacity="0.72"
      />

      {/* Readability Scrim Ensuring Crisp Text & Tile Contrast */}
      <rect x="0" y="0" width="420" height="220" fill={`url(#nashiraTextScrim-${uid})`} />
    </svg>
  );
}
