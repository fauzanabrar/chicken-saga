import { useId, type CSSProperties, type ReactElement } from 'react';
import { getToken, type Difficulty } from '@chicken-saga/shared';

export type EggPipKind = 'green' | 'yellow' | 'none';

export interface SpriteProps {
  size?: number | string;
  className?: string;
  style?: CSSProperties;
}

export interface TokenSpriteProps extends SpriteProps {
  id: string;
  emoji?: string;
  label?: string;
}

export interface EggPipSpriteProps extends SpriteProps {
  kind: EggPipKind;
}

export interface StrawNestSvgProps {
  active?: boolean;
  className?: string;
  width?: number | string;
  height?: number | string;
}

export interface NinjaChickSvgProps {
  variant?: 'head' | 'peeking';
  flip?: boolean;
  className?: string;
  size?: number | string;
}

function useSpriteUid(prefix: string): string {
  const clean = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return `${prefix}-${clean}`;
}

/**
 * Telur: glossy cream-to-caramel chicken egg with warm bottom bounce light and crisp shine.
 */
export function TelurSprite({ size = 36, className, style }: SpriteProps) {
  const uid = useSpriteUid('telur');
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-shell`} cx="36%" cy="30%" r="68%" fx="32%" fy="25%">
          <stop offset="0%" stopColor="#fffaf2" />
          <stop offset="24%" stopColor="#f4d2b2" />
          <stop offset="58%" stopColor="#d59157" />
          <stop offset="86%" stopColor="#a9622e" />
          <stop offset="100%" stopColor="#773d17" />
        </radialGradient>
        <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8cfa8" stopOpacity="0" />
          <stop offset="100%" stopColor="#fde0bc" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id={`${uid}-hi`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-20%" y="-15%" width="140%" height="145%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.1" floodColor="#2b1205" floodOpacity="0.4" />
        </filter>
      </defs>

      <ellipse cx="32" cy="57" rx="15" ry="3.8" fill="#2b1205" opacity="0.28" />

      <g filter={`url(#${uid}-shadow)`}>
        <path
          d="M32 7 C43 7, 51.5 23.5, 51.5 38 C51.5 49.5, 43.2 56.5, 32 56.5 C20.8 56.5, 12.5 49.5, 12.5 38 C12.5 23.5, 21 7, 32 7 Z"
          fill={`url(#${uid}-shell)`}
          stroke="#4b250e"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Warm bounce light on bottom curve */}
        <path
          d="M17.5 44.5 C21.5 52.8, 42.5 52.8, 46.5 44.5 C41.5 50.2, 22.5 50.2, 17.5 44.5 Z"
          fill={`url(#${uid}-rim)`}
        />
        {/* Subtle organic eggshell freckles */}
        <circle cx="41" cy="25" r="1.1" fill="#7c3e18" opacity="0.24" />
        <circle cx="44" cy="39" r="0.9" fill="#7c3e18" opacity="0.22" />
        <circle cx="23" cy="43" r="1" fill="#7c3e18" opacity="0.2" />
        {/* Glossy reflection */}
        <ellipse
          cx="23.5"
          cy="22.5"
          rx="4.2"
          ry="8.6"
          transform="rotate(-22 23.5 22.5)"
          fill={`url(#${uid}-hi)`}
        />
        <circle cx="28.6" cy="13.8" r="1.7" fill="#ffffff" opacity="0.88" />
      </g>
    </svg>
  );
}

/**
 * Bulu: bright sky-blue graduated chicken feather with fine quill shaft and silky barbs.
 */
export function BuluSprite({ size = 36, className, style }: SpriteProps) {
  const uid = useSpriteUid('bulu');
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-vane`} x1="15%" y1="15%" x2="88%" y2="85%">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="32%" stopColor="#38bdf8" />
          <stop offset="70%" stopColor="#1d6ce0" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id={`${uid}-upper`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f0f9ff" stopOpacity="0.82" />
          <stop offset="55%" stopColor="#7dd3fc" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-lower`} x1="20%" y1="20%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#172554" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id={`${uid}-quill`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-20%" y="-20%" width="145%" height="145%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.1" floodColor="#0f1d38" floodOpacity="0.4" />
        </filter>
      </defs>

      <ellipse cx="32" cy="56" rx="16" ry="3.4" fill="#172554" opacity="0.24" />

      <g filter={`url(#${uid}-shadow)`}>
        {/* Feather barbs silhouette */}
        <path
          d="M17 41 C16 31, 21 22, 28 17 L30.5 21.5 L32 15 C38.5 10.5, 46.5 8, 54 9 C55 17, 52 25.5, 47 32 L42 30.8 L46 34 C41 42, 31 48, 21 47 C19 45.2, 18 43.2, 17 41 Z"
          fill={`url(#${uid}-vane)`}
          stroke="#172d52"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Shaded lower half along rachis */}
        <path
          d="M19 44 Q36 27 53 10 C54 17, 51 25, 46.5 31.5 L42 30.8 L45.5 34 C40.5 41.5, 31 47.2, 21 46.5 Z"
          fill={`url(#${uid}-lower)`}
        />
        {/* Silky sunlit upper barbs highlight */}
        <path
          d="M18.5 40 C17.5 31.5, 22 23.2, 28.2 18.5 L30.2 21.8 L32.2 16.2 C38 12, 45.2 9.6, 52.5 10.3 C41 21.5, 30 31.5, 18.5 40 Z"
          fill={`url(#${uid}-upper)`}
        />
        {/* Delicate feather barb lines */}
        <path
          d="M23 36 L22 26 M28 31 L27.5 21 M34 26 L35 16 M40 21 L42 12 M27 39 L36 42 M33 34 L42 36 M39 28 L47 28"
          fill="none"
          stroke="#e0f2fe"
          strokeWidth="1.05"
          strokeLinecap="round"
          opacity="0.45"
        />
        {/* Central rachis & quill stem */}
        <path
          d="M9.5 54.5 Q29.5 34 50.5 12.5"
          fill="none"
          stroke="#172d52"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <path
          d="M9.5 54.5 Q29.5 34 50.5 12.5"
          fill="none"
          stroke={`url(#${uid}-quill)`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Quill base shine */}
        <circle cx="10.2" cy="53.8" r="1.1" fill="#ffffff" opacity="0.9" />
      </g>
    </svg>
  );
}

/**
 * Jengger: fiery glossy sculpted red chicken comb with lush rounded lobes.
 */
export function JenggerSprite({ size = 36, className, style }: SpriteProps) {
  const uid = useSpriteUid('jengger');
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-comb`} cx="38%" cy="32%" r="68%" fx="34%" fy="26%">
          <stop offset="0%" stopColor="#ffb3c1" />
          <stop offset="28%" stopColor="#f43f5e" />
          <stop offset="65%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#881337" />
        </radialGradient>
        <linearGradient id={`${uid}-hi`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#fda4af" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-bounce`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fb7185" stopOpacity="0" />
          <stop offset="100%" stopColor="#fda4af" stopOpacity="0.52" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="145%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.1" floodColor="#3b0712" floodOpacity="0.42" />
        </filter>
      </defs>

      <ellipse cx="32" cy="54.5" rx="17.5" ry="3.8" fill="#3b0712" opacity="0.28" />

      <g filter={`url(#${uid}-shadow)`}>
        <path
          d="M14 45 C9 39, 10 29, 16 25 C14 18, 20 12, 27 16 C30 9, 39 9, 42 16 C48 11, 56 16, 53 25 C57 31, 54 41, 46 46 C37 51, 22 50, 14 45 Z"
          fill={`url(#${uid}-comb)`}
          stroke="#4a0b15"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Fleshy crease shadows between lobes */}
        <path
          d="M17 26 Q22 30 23 35 M27 16.5 Q28.5 24 27.5 31 M41.5 16.5 Q40.5 24 38.5 31 M52 25.5 Q47 30 44.5 34.5"
          fill="none"
          stroke="#7f1d1d"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.45"
        />
        {/* Warm bottom rim reflection */}
        <path
          d="M18.5 44 C25.5 49.5, 38.5 49.5, 45.5 44 C39 46.8, 25 46.8, 18.5 44 Z"
          fill={`url(#${uid}-bounce)`}
        />
        {/* Glossy lobe highlights */}
        <ellipse
          cx="22"
          cy="20.5"
          rx="3.2"
          ry="4.5"
          transform="rotate(-24 22 20.5)"
          fill={`url(#${uid}-hi)`}
        />
        <ellipse
          cx="35"
          cy="15.5"
          rx="3.6"
          ry="4.8"
          transform="rotate(-8 35 15.5)"
          fill={`url(#${uid}-hi)`}
        />
        <ellipse
          cx="47.5"
          cy="19"
          rx="2.6"
          ry="3.6"
          transform="rotate(20 47.5 19)"
          fill={`url(#${uid}-hi)`}
        />
        <circle cx="15" cy="32" r="2.2" fill="#ffffff" opacity="0.45" />
      </g>
    </svg>
  );
}

/**
 * Jagung: golden corn cob with neat glossy kernels cradled by fresh green husk leaves.
 */
export function JagungSprite({ size = 36, className, style }: SpriteProps) {
  const uid = useSpriteUid('jagung');
  const rows = [9, 14.5, 20, 25.5, 31, 36.5];
  const cols = [24.5, 29.5, 34.5, 39.5];

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-cob`} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id={`${uid}-kernel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="48%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={`${uid}-cobShade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.24" />
          <stop offset="55%" stopColor="#f59e0b" stopOpacity="0" />
          <stop offset="100%" stopColor="#78350f" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id={`${uid}-leafL`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#bef264" />
          <stop offset="45%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
        <linearGradient id={`${uid}-leafR`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="45%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
        <clipPath id={`${uid}-cobClip`}>
          <path d="M22.5 46 L23.5 17 C24 8.5, 40 8.5, 40.5 17 L41.5 46 Z" />
        </clipPath>
        <filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="145%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.1" floodColor="#1c2a09" floodOpacity="0.4" />
        </filter>
      </defs>

      <ellipse cx="32" cy="56.5" rx="16" ry="3.8" fill="#1c2a09" opacity="0.28" />

      <g filter={`url(#${uid}-shadow)`}>
        <g transform="rotate(22 33 34)">
          {/* Back husk lining behind base of cob */}
          <path
            d="M19 42 C21 31, 25 27, 32 27 C39 27, 43 31, 45 42 L41 51 L23 51 Z"
            fill="#14532d"
            stroke="#103618"
            strokeWidth="1.5"
          />

          {/* Golden corn cob with clipped neat kernel rows */}
          <path
            d="M22.5 46 L23.5 17 C24 8.5, 40 8.5, 40.5 17 L41.5 46 Z"
            fill={`url(#${uid}-cob)`}
          />
          <g clipPath={`url(#${uid}-cobClip)`}>
            {rows.map((ry, rIdx) =>
              cols.map((cx, cIdx) => {
                const offsetX = rIdx % 2 === 1 ? (cIdx === 0 ? -0.4 : 0.4) : 0;
                const kx = cx + offsetX - 2.3;
                return (
                  <g key={`${rIdx}-${cIdx}`}>
                    <rect
                      x={kx}
                      y={ry}
                      width="4.6"
                      height="4.8"
                      rx="2"
                      fill={`url(#${uid}-kernel)`}
                      stroke="#b45309"
                      strokeWidth="0.65"
                    />
                    <ellipse
                      cx={kx + 1.6}
                      cy={ry + 1.5}
                      rx="1.1"
                      ry="0.8"
                      fill="#ffffff"
                      opacity="0.72"
                    />
                  </g>
                );
              }),
            )}
            <rect x="20" y="8" width="24" height="40" fill={`url(#${uid}-cobShade)`} />
          </g>
          <path
            d="M22.5 46 L23.5 17 C24 8.5, 40 8.5, 40.5 17 L41.5 46 Z"
            fill="none"
            stroke="#5c3508"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />

          {/* Left curling fresh green husk leaf */}
          <path
            d="M31 53.5 C19 51, 9 37, 11.5 22.5 C16.5 27.5, 22 36, 29 44 Z"
            fill={`url(#${uid}-leafL)`}
            stroke="#144019"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M13 26.5 C17 34.5, 22 41.5, 28 48"
            fill="none"
            stroke="#d9f99d"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.75"
          />

          {/* Right wrapping fresh green husk leaf */}
          <path
            d="M24 53.5 C35 55.5, 49.5 47.5, 51.5 31.5 C46.5 35.5, 41 40, 34 43.5 C29.5 45.8, 26 49.5, 24 53.5 Z"
            fill={`url(#${uid}-leafR)`}
            stroke="#144019"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M28.5 51.5 C36.5 49, 43.5 44, 48.5 36.5"
            fill="none"
            stroke="#86efac"
            strokeWidth="1.25"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Short green stalk stub */}
          <path
            d="M28.5 53 L35.5 53 L34.5 57.5 Q32 58.8 29.5 57.5 Z"
            fill="#15803d"
            stroke="#144019"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
}

/**
 * Cacing: cute glossy curving pink earthworm with soft segments and joyful eyes.
 */
export function CacingSprite({ size = 36, className, style }: SpriteProps) {
  const uid = useSpriteUid('cacing');
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-body`} x1="0.15" y1="0" x2="0.65" y2="1">
          <stop offset="0%" stopColor="#ffe4ec" />
          <stop offset="30%" stopColor="#fb7185" />
          <stop offset="68%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#9d174d" />
        </linearGradient>
        <linearGradient id={`${uid}-saddle`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff1f5" />
          <stop offset="50%" stopColor="#fbcfe8" />
          <stop offset="100%" stopColor="#f472b6" />
        </linearGradient>
        <linearGradient id={`${uid}-hi`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <path d="M9 39 C8 35, 13 33, 16.5 36.5 C22.5 42, 28.5 40.5, 33.5 30.5 C37.5 22, 42.5 14, 49.5 15 C56.5 16, 58.5 24, 53.5 30 C49.5 34.5, 45.5 41.5, 38.5 49 C30.5 57, 17 55, 10 44.5 C8.5 42, 8.5 40.5, 9 39 Z" />
        </clipPath>
        <filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="145%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.1" floodColor="#42091d" floodOpacity="0.38" />
        </filter>
      </defs>

      <ellipse cx="30" cy="56" rx="18" ry="3.8" fill="#42091d" opacity="0.26" />

      <g filter={`url(#${uid}-shadow)`}>
        <path
          d="M9 39 C8 35, 13 33, 16.5 36.5 C22.5 42, 28.5 40.5, 33.5 30.5 C37.5 22, 42.5 14, 49.5 15 C56.5 16, 58.5 24, 53.5 30 C49.5 34.5, 45.5 41.5, 38.5 49 C30.5 57, 17 55, 10 44.5 C8.5 42, 8.5 40.5, 9 39 Z"
          fill={`url(#${uid}-body)`}
        />

        <g clipPath={`url(#${uid}-clip)`}>
          {/* Classic smooth clitellum saddle band */}
          <path
            d="M27.5 37.5 C30 42.5, 31 49, 29.5 55 L36.5 52 C38 46.5, 37 39.5, 33.5 32 Z"
            fill={`url(#${uid}-saddle)`}
            opacity="0.88"
          />
          {/* Contoured segment grooves */}
          <path
            d="M14.5 36 Q13 42 15.5 48 M20.5 39 Q19 46 21.5 53 M26.5 39.5 Q27.5 47 26.5 54 M34.5 30.5 Q39 36 42.5 43 M38.5 23.5 Q43.5 29 47.5 36"
            fill="none"
            stroke="#9d174d"
            strokeWidth="1.45"
            strokeLinecap="round"
            opacity="0.45"
          />
          {/* Warm bottom belly bounce light */}
          <path
            d="M15 48.5 C22 54.2, 31 53.5, 38 46.5 C32 51, 22 52, 15 48.5 Z"
            fill="#fbcfe8"
            opacity="0.52"
          />
        </g>

        <path
          d="M9 39 C8 35, 13 33, 16.5 36.5 C22.5 42, 28.5 40.5, 33.5 30.5 C37.5 22, 42.5 14, 49.5 15 C56.5 16, 58.5 24, 53.5 30 C49.5 34.5, 45.5 41.5, 38.5 49 C30.5 57, 17 55, 10 44.5 C8.5 42, 8.5 40.5, 9 39 Z"
          fill="none"
          stroke="#521226"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Glossy specular shine spots along head & back */}
        <ellipse
          cx="46.5"
          cy="18.2"
          rx="4.2"
          ry="2.2"
          transform="rotate(-14 46.5 18.2)"
          fill={`url(#${uid}-hi)`}
        />
        <ellipse
          cx="38"
          cy="28"
          rx="1.8"
          ry="4.2"
          transform="rotate(28 38 28)"
          fill={`url(#${uid}-hi)`}
          opacity="0.7"
        />
        <circle cx="12.5" cy="37.2" r="1.4" fill="#ffffff" opacity="0.72" />

        {/* Adorable worm face */}
        <circle cx="45" cy="22.4" r="2.1" fill="#2a0a14" />
        <circle cx="45.6" cy="21.7" r="0.75" fill="#ffffff" />
        <circle cx="51.6" cy="22.8" r="2.1" fill="#2a0a14" />
        <circle cx="52.2" cy="22.1" r="0.75" fill="#ffffff" />
        <ellipse cx="52.6" cy="26.5" rx="2.1" ry="1.2" fill="#fb7185" opacity="0.65" />
        <path
          d="M46.6 26.6 Q48.5 28.5 50.4 26.7"
          fill="none"
          stroke="#4c0d1f"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

interface GrainPos {
  x: number;
  y: number;
  rot: number;
  scale?: number;
}

const LEFT_PANICLE_GRAINS: GrainPos[] = [
  { x: 25, y: 31, rot: -32 },
  { x: 22, y: 27, rot: -45 },
  { x: 25, y: 24, rot: -20 },
  { x: 19, y: 23, rot: -55 },
  { x: 22, y: 19, rot: -34 },
  { x: 15, y: 19, rot: -66 },
  { x: 18, y: 15, rot: -46 },
  { x: 12, y: 16, rot: -78, scale: 0.9 },
];

const CENTER_PANICLE_GRAINS: GrainPos[] = [
  { x: 31.5, y: 27, rot: -12 },
  { x: 34.5, y: 24, rot: 22 },
  { x: 31, y: 20, rot: -8 },
  { x: 35.5, y: 17, rot: 28 },
  { x: 32, y: 13.5, rot: 8 },
  { x: 37.5, y: 12.5, rot: 40 },
  { x: 35, y: 9.5, rot: 22 },
  { x: 40, y: 9.8, rot: 54, scale: 0.9 },
];

const RIGHT_PANICLE_GRAINS: GrainPos[] = [
  { x: 37.5, y: 32, rot: 24 },
  { x: 41.5, y: 29, rot: 46 },
  { x: 39.5, y: 25, rot: 24 },
  { x: 45, y: 25.5, rot: 58 },
  { x: 43, y: 21, rot: 38 },
  { x: 49, y: 22, rot: 68 },
  { x: 47, y: 18, rot: 52 },
  { x: 52, y: 19, rot: 78, scale: 0.9 },
];

/**
 * Padi: tied golden sheaf of arching rice stalks with sculpted detailed grains.
 */
export function PadiSprite({ size = 36, className, style }: SpriteProps) {
  const uid = useSpriteUid('padi');
  const allGrains = [...LEFT_PANICLE_GRAINS, ...CENTER_PANICLE_GRAINS, ...RIGHT_PANICLE_GRAINS];

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-grain`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="45%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={`${uid}-stalk`} x1="0" y1="1" x2="0.6" y2="0">
          <stop offset="0%" stopColor="#a16207" />
          <stop offset="55%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>
        <linearGradient id={`${uid}-leaf`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#3f6212" />
          <stop offset="55%" stopColor="#84cc16" />
          <stop offset="100%" stopColor="#d9f99d" />
        </linearGradient>
        <linearGradient id={`${uid}-tie`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7c2d12" />
          <stop offset="45%" stopColor="#ea580c" />
          <stop offset="75%" stopColor="#fdba74" />
          <stop offset="100%" stopColor="#7c2d12" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="145%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.1" floodColor="#3b2005" floodOpacity="0.4" />
        </filter>
      </defs>

      <ellipse cx="30" cy="57" rx="15" ry="3.6" fill="#3b2005" opacity="0.28" />

      <g filter={`url(#${uid}-shadow)`}>
        {/* Slender rice leaves flanking the lower bundle */}
        <path
          d="M27 46 C20 39, 13 33, 9.5 25 C15 28, 21.5 34, 28.5 42 Z"
          fill={`url(#${uid}-leaf)`}
          stroke="#2c3e08"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M32 47 C40 43, 47 38, 52.5 32.5 C46 34.5, 39 38, 31 43 Z"
          fill={`url(#${uid}-leaf)`}
          stroke="#2c3e08"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Three arching golden stalks */}
        <path
          d="M24 55.5 Q28 40 24 27 Q20 18 12 16
             M29 56 Q31 35 32.5 19 Q34 11 40 10
             M34 55.5 Q34 40 39 28 Q44 20 52 19"
          fill="none"
          stroke="#5c3508"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M24 55.5 Q28 40 24 27 Q20 18 12 16
             M29 56 Q31 35 32.5 19 Q34 11 40 10
             M34 55.5 Q34 40 39 28 Q44 20 52 19"
          fill="none"
          stroke={`url(#${uid}-stalk)`}
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Detailed golden rice grains */}
        {allGrains.map((g, idx) => {
          const s = g.scale ?? 1;
          return (
            <g key={idx} transform={`translate(${g.x} ${g.y}) rotate(${g.rot}) scale(${s})`}>
              <ellipse
                cx="0"
                cy="0"
                rx="2.4"
                ry="4.5"
                fill={`url(#${uid}-grain)`}
                stroke="#6b3d08"
                strokeWidth="1.15"
              />
              <ellipse cx="-0.7" cy="-1.2" rx="0.7" ry="1.8" fill="#ffffff" opacity="0.75" />
            </g>
          );
        })}

        {/* Bound tie band holding stalks near the base */}
        <rect
          x="22.5"
          y="43.5"
          width="13"
          height="5.2"
          rx="2.6"
          fill={`url(#${uid}-tie)`}
          stroke="#431407"
          strokeWidth="1.45"
        />
        <path
          d="M24.5 45 L33.5 45"
          stroke="#fed7aa"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>
    </svg>
  );
}

const TOKEN_SPRITE_MAP = new Map<string, (props: SpriteProps) => ReactElement>([
  ['telur', TelurSprite],
  ['bulu', BuluSprite],
  ['jengger', JenggerSprite],
  ['jagung', JagungSprite],
  ['cacing', CacingSprite],
  ['padi', PadiSprite],
]);

/**
 * Renders the rich semi-3D SVG sprite for a token ID, safely falling back to emoji
 * when an unknown token ID is passed.
 */
export function TokenSprite({ id, emoji, label, size = 32, className, style }: TokenSpriteProps) {
  const Sprite = TOKEN_SPRITE_MAP.get(id);
  if (Sprite) {
    return <Sprite size={size} className={className} style={style} />;
  }

  const token = getToken(id);
  const fallbackEmoji = emoji ?? token?.emoji ?? '❓';
  const ariaLabel = label ?? token?.label ?? id;
  const fontSize = typeof size === 'number' ? Math.max(14, Math.round(size * 0.72)) : '1.15em';

  return (
    <span
      className={className}
      role="img"
      aria-label={ariaLabel}
      style={{
        display: 'inline-grid',
        placeItems: 'center',
        width: size,
        height: size,
        fontSize,
        lineHeight: 1,
        ...style,
      }}
    >
      {fallbackEmoji}
    </span>
  );
}

/**
 * Feedback indicator egg sprite:
 * - `green` (Tepat): glossy glowing emerald egg
 * - `yellow` (Salah slot): glossy golden-yellow egg
 * - `none` (Meleset): dark stone-gray egg with fine cracks
 */
export function EggPipSprite({ kind, size = 18, className, style }: EggPipSpriteProps) {
  const uid = useSpriteUid(`pip-${kind}`);
  const aspectH = typeof size === 'number' ? Math.round(size * 1.18) : size;

  const isGreen = kind === 'green';
  const isYellow = kind === 'yellow';

  const auraColor = isGreen ? '#34d399' : isYellow ? '#fde047' : 'transparent';
  const strokeColor = isGreen ? '#064e3b' : isYellow ? '#78350f' : '#0f172a';

  return (
    <svg
      viewBox="0 0 32 38"
      width={size}
      height={aspectH}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-aura`} cx="50%" cy="52%" r="50%">
          <stop offset="20%" stopColor={auraColor} stopOpacity="0.65" />
          <stop offset="100%" stopColor={auraColor} stopOpacity="0" />
        </radialGradient>

        {isGreen && (
          <radialGradient id={`${uid}-egg`} cx="36%" cy="30%" r="68%" fx="32%" fy="25%">
            <stop offset="0%" stopColor="#ecfdf5" />
            <stop offset="28%" stopColor="#6ee7b7" />
            <stop offset="65%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#047857" />
          </radialGradient>
        )}

        {isYellow && (
          <radialGradient id={`${uid}-egg`} cx="36%" cy="30%" r="68%" fx="32%" fy="25%">
            <stop offset="0%" stopColor="#fefce8" />
            <stop offset="28%" stopColor="#fef08a" />
            <stop offset="65%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>
        )}

        {!isGreen && !isYellow && (
          <radialGradient id={`${uid}-egg`} cx="36%" cy="30%" r="68%" fx="32%" fy="25%">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="30%" stopColor="#64748b" />
            <stop offset="70%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </radialGradient>
        )}

        <filter id={`${uid}-shadow`} x="-25%" y="-20%" width="150%" height="150%">
          <feDropShadow
            dx="0"
            dy="1.5"
            stdDeviation="1.4"
            floodColor={isGreen ? '#065f46' : isYellow ? '#78350f' : '#020617'}
            floodOpacity="0.5"
          />
        </filter>
      </defs>

      {(isGreen || isYellow) && <circle cx="16" cy="19.5" r="15" fill={`url(#${uid}-aura)`} />}

      <g filter={`url(#${uid}-shadow)`}>
        <path
          d="M16 4.5 C22.5 4.5, 27 14, 27 22.5 C27 29.5, 22.2 34, 16 34 C9.8 34, 5 29.5, 5 22.5 C5 14, 9.5 4.5, 16 4.5 Z"
          fill={`url(#${uid}-egg)`}
          stroke={strokeColor}
          strokeWidth="1.6"
        />

        {kind === 'none' ? (
          <>
            {/* Subtle dull stone sheen */}
            <ellipse
              cx="11.5"
              cy="14"
              rx="2.1"
              ry="4.2"
              transform="rotate(-20 11.5 14)"
              fill="#e2e8f0"
              opacity="0.24"
            />
            {/* Fine crack lines */}
            <path
              d="M10.5 15 L15.5 18.5 L13.5 23 L18 26.8"
              fill="none"
              stroke="#94a3b8"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.55"
            />
            <path
              d="M10 14.5 L15 18 L13 22.5 L17.5 26.2 M15 18 L20.5 16.2 M13 22.5 L9.2 24.4"
              fill="none"
              stroke="#0f172a"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            {/* Warm inner bounce rim */}
            <path
              d="M9 27 C11.5 31.5, 20.5 31.5, 23 27 C20 30, 12 30, 9 27 Z"
              fill={isGreen ? '#a7f3d0' : '#fef08a'}
              opacity="0.5"
            />
            {/* Crisp glossy shine */}
            <ellipse
              cx="11.4"
              cy="13.5"
              rx="2.3"
              ry="4.8"
              transform="rotate(-22 11.4 13.5)"
              fill="#ffffff"
              opacity="0.88"
            />
            <circle cx="14.2" cy="8.8" r="1" fill="#ffffff" opacity="0.88" />
          </>
        )}
      </g>
    </svg>
  );
}

/**
 * Wooden-rimmed golden straw nest slot in normal or active (warm yellow glow) state.
 */
export function StrawNestSvg({
  active = false,
  className,
  width = 108,
  height = 82,
}: StrawNestSvgProps) {
  const uid = useSpriteUid('nest');
  return (
    <svg
      viewBox="0 0 120 92"
      width={width}
      height={height}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6e3e1f" />
          <stop offset="28%" stopColor="#9a5c2e" />
          <stop offset="68%" stopColor="#7a4522" />
          <stop offset="100%" stopColor="#4c2913" />
        </linearGradient>
        <linearGradient id={`${uid}-straw`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={active ? '#fff7bd' : '#fae28a'} />
          <stop offset="52%" stopColor="#f4c553" />
          <stop offset="100%" stopColor="#b97718" />
        </linearGradient>
        <radialGradient id={`${uid}-hollow`} cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor={active ? '#7a4716' : '#583112'} />
          <stop offset="68%" stopColor="#351b09" />
          <stop offset="100%" stopColor="#1b0c03" />
        </radialGradient>
        <radialGradient id={`${uid}-aura`} cx="50%" cy="48%" r="50%">
          <stop offset="28%" stopColor="#fde047" stopOpacity="0.65" />
          <stop offset="68%" stopColor="#facc15" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-shadow`} x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation={active ? '3.4' : '2.2'}
            floodColor={active ? '#facc15' : '#241005'}
            floodOpacity={active ? '0.68' : '0.45'}
          />
        </filter>
      </defs>

      {active && <ellipse cx="60" cy="48" rx="58" ry="38" fill={`url(#${uid}-aura)`} />}

      <ellipse cx="60" cy="80" rx="44" ry="8" fill="#1e0d04" opacity="0.34" />

      <g filter={`url(#${uid}-shadow)`}>
        {/* Wooden base tray */}
        <path
          d="M15 52 L105 52 L98 76 Q60 85 22 76 Z"
          fill={`url(#${uid}-wood)`}
          stroke="#2c1507"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Vertical wooden plank grooves */}
        <path
          d="M36 56 L38 78 M60 57 L60 80 M84 56 L82 78"
          fill="none"
          stroke="#2c1507"
          strokeWidth="1.8"
          opacity="0.65"
        />
        <path
          d="M21 73 Q60 81 99 73"
          fill="none"
          stroke="#b87640"
          strokeWidth="1.4"
          opacity="0.5"
        />

        {/* Back bristly straw crown */}
        <path
          d="M12 48 L4 41 L14 39 L8 31 L20 33 L18 23 L30 28 L34 19 L45 26 L53 18 L60 25 L67 18 L75 26 L86 19 L90 28 L102 23 L100 33 L112 31 L106 39 L116 41 L108 48 Z"
          fill={`url(#${uid}-straw)`}
          stroke="#4b290b"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Cozy dark recessed hollow */}
        <ellipse
          cx="60"
          cy="45"
          rx="36"
          ry="13.5"
          fill={`url(#${uid}-hollow)`}
          stroke="#5e3610"
          strokeWidth="1.6"
        />

        {/* Front woven straw rim with protruding wisps */}
        <path
          d="M10 47 L2 52 L15 53 L11 60 L25 57 L27 65 L40 60 L48 67 L60 61 L72 67 L80 60 L93 65 L95 57 L109 60 L105 53 L118 52 L110 47 Q96 58 60 59 Q24 58 10 47 Z"
          fill={`url(#${uid}-straw)`}
          stroke="#4b290b"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Warm straw sheen strokes */}
        <path
          d="M20 38 L29 33 M39 27 L47 23 M73 23 L81 27 M91 33 L100 38 M26 55 L37 59 M51 60 L69 60 M83 59 L94 55"
          fill="none"
          stroke={active ? '#fffde0' : '#fef2b6'}
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.88"
        />

        {active && (
          <rect
            x="9"
            y="14"
            width="102"
            height="68"
            rx="18"
            fill="none"
            stroke="#fde047"
            strokeWidth="2.4"
            opacity="0.82"
          />
        )}
      </g>
    </svg>
  );
}

/**
 * Rich semi-3D round ninja chicken sprite used in CoopStage baskets/haystack and Crest medallion.
 */
export function NinjaChickSvg({
  variant = 'peeking',
  flip = false,
  className,
  size = 100,
}: NinjaChickSvgProps) {
  const uid = useSpriteUid('chick');
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-comb`} cx="40%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="35%" stopColor="#f43f5e" />
          <stop offset="72%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#881337" />
        </radialGradient>
        <radialGradient id={`${uid}-face`} cx="44%" cy="34%" r="66%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#fff7ea" />
          <stop offset="100%" stopColor="#e8cda6" />
        </radialGradient>
        <linearGradient id={`${uid}-cloth`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="38%" stopColor="#1e2430" />
          <stop offset="100%" stopColor="#0b0e14" />
        </linearGradient>
        <radialGradient id={`${uid}-body`} cx="42%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#3b4254" />
          <stop offset="55%" stopColor="#1f2430" />
          <stop offset="100%" stopColor="#0d1017" />
        </radialGradient>
        <linearGradient id={`${uid}-beak`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="45%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#c2410c" />
        </linearGradient>
        <radialGradient id={`${uid}-cheek`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fb7185" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-clasp`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="55%" stopColor="#f4c553" />
          <stop offset="100%" stopColor="#b45309" />
        </radialGradient>
        <filter id={`${uid}-shadow`} x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.8" floodColor="#180b04" floodOpacity="0.4" />
        </filter>
      </defs>

      <g
        transform={flip ? 'translate(100 0) scale(-1 1)' : undefined}
        filter={`url(#${uid}-shadow)`}
      >
        {/* Glossy 3-lobed red chicken comb */}
        <path
          d="M41 24 C39 12, 48 9.5, 50.5 18 C52.5 8.5, 62 11, 59.5 20.5 C66 15.5, 71 21, 63.5 27 Z"
          fill={`url(#${uid}-comb)`}
          stroke="#3b160d"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path
          d="M45 18.5 C47.5 14, 52.5 14, 55.5 17.5"
          fill="none"
          stroke="#ffe4e6"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Fluttering shinobi headband ribbon tails */}
        <path
          d="M71 34 C83 29.5, 91.5 32.5, 95.5 39 C88 41.2, 81 40.2, 72.5 41.2 Z"
          fill={`url(#${uid}-cloth)`}
          stroke="#090c12"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M71 39.5 C81 42.2, 88 46.5, 91.5 52.5 C83 51.5, 77 48.5, 69.5 44.5 Z"
          fill={`url(#${uid}-cloth)`}
          stroke="#090c12"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />

        {/* Peeking ninja cloak & chest wrap */}
        {variant === 'peeking' && (
          <g>
            <path
              d="M20 89 C20 65.5, 32.5 57, 50 57 C67.5 57, 80 65.5, 80 89 Z"
              fill={`url(#${uid}-body)`}
              stroke="#0c0f15"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Shoulder rim shine */}
            <path
              d="M24 76 C26 65, 34 61, 41 60"
              fill="none"
              stroke="#64748b"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.55"
            />
            {/* Overlapping shinobi tunic lapel */}
            <path
              d="M32 64 Q50 75 68 64"
              fill="none"
              stroke="#475569"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle
              cx="50"
              cy="75.5"
              r="3.8"
              fill={`url(#${uid}-clasp)`}
              stroke="#3b2010"
              strokeWidth="1.3"
            />
            <circle cx="49" cy="74.4" r="1.1" fill="#ffffff" opacity="0.85" />
          </g>
        )}

        {/* Chubby cream-white head */}
        <ellipse
          cx="49"
          cy={variant === 'head' ? 54 : 46}
          rx="26"
          ry="24"
          fill={`url(#${uid}-face)`}
          stroke="#3b2010"
          strokeWidth="2.5"
        />
        {/* Soft lower cheek bounce warmth */}
        <path
          d={
            variant === 'head'
              ? 'M26 58 C30 71, 68 71, 72 58 C65 65.5, 33 65.5, 26 58 Z'
              : 'M26 50 C30 63, 68 63, 72 50 C65 57.5, 33 57.5, 26 50 Z'
          }
          fill="#e7c99d"
          opacity="0.55"
        />

        {/* Black shinobi headband */}
        <path
          d={
            variant === 'head'
              ? 'M23.5 44 Q49 33.5 74.5 44 L73.2 33.5 Q49 22.5 24.8 33.5 Z'
              : 'M23.5 36 Q49 25.5 74.5 36 L73.2 25.5 Q49 14.5 24.8 25.5 Z'
          }
          fill={`url(#${uid}-cloth)`}
          stroke="#0a0d13"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d={variant === 'head' ? 'M30 34.5 Q49 27.5 67 34' : 'M30 26.5 Q49 19.5 67 26'}
          fill="none"
          stroke="#64748b"
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Face features */}
        <g transform={variant === 'head' ? 'translate(0, 8)' : undefined}>
          <ellipse cx="33.5" cy="48" rx="5.5" ry="3.4" fill={`url(#${uid}-cheek)`} />
          <ellipse cx="64.5" cy="48" rx="5.5" ry="3.4" fill={`url(#${uid}-cheek)`} />

          {/* Shiny dark eyes with catchlights */}
          <circle cx="38" cy="42" r="3.7" fill="#1a1008" />
          <circle cx="39.2" cy="40.6" r="1.4" fill="#ffffff" />
          <circle cx="37.2" cy="43.3" r="0.6" fill="#ffffff" opacity="0.65" />

          <circle cx="60" cy="42" r="3.7" fill="#1a1008" />
          <circle cx="61.2" cy="40.6" r="1.4" fill="#ffffff" />
          <circle cx="59.2" cy="43.3" r="0.6" fill="#ffffff" opacity="0.65" />

          {/* Sculpted 3D orange beak */}
          <path
            d="M44 45.2 Q49 43.8 54 45.2 L49 53.2 Z"
            fill={`url(#${uid}-beak)`}
            stroke="#3b2010"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M46 46 L52 46"
            stroke="#fef08a"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>
      </g>
    </svg>
  );
}

export const PeekingNinjaChickSvg = NinjaChickSvg;

/**
 * Crisp 3D lime-green puzzle icon for HUD mode badge.
 */
export function PuzzleIconSvg({ size = 16, className, style }: SpriteProps) {
  const uid = useSpriteUid('puzzle');
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-piece`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#d9f99d" />
          <stop offset="45%" stopColor="#84cc16" />
          <stop offset="100%" stopColor="#4d7c0f" />
        </linearGradient>
      </defs>
      <path
        d="M5 7 H9.2 C9.2 5.3, 10.4 4, 12 4 C13.6 4, 14.8 5.3, 14.8 7 H19 V11.2 C20.7 11.2, 22 12.4, 22 14 C22 15.6, 20.7 16.8, 19 16.8 V20 H14.8 C14.8 18.4, 13.6 17.2, 12 17.2 C10.4 17.2, 9.2 18.4, 9.2 20 H5 V15.8 C6.7 15.8, 8 14.6, 8 13 C8 11.4, 6.7 10.2, 5 10.2 Z"
        fill={`url(#${uid}-piece)`}
        stroke="#274007"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 8.5 H10.2 M13.8 8.5 H17.5"
        stroke="#ecfccb"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

/**
 * Warm wooden-capped golden-sand hourglass icon for attempts counter.
 */
export function HourglassIconSvg({ size = 16, className, style }: SpriteProps) {
  const uid = useSpriteUid('hourglass');
  const h = typeof size === 'number' ? Math.round(size * 1.15) : size;
  return (
    <svg
      viewBox="0 0 24 28"
      width={size}
      height={h}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#93c5fd" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id={`${uid}-sand`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ba7843" />
          <stop offset="100%" stopColor="#6e3e1f" />
        </linearGradient>
      </defs>
      {/* Glass bulbs */}
      <path
        d="M6 5 H18 C18 9.8, 13.8 12.6, 12 14 C13.8 15.4, 18 18.2, 18 23 H6 C6 18.2, 10.2 15.4, 12 14 C10.2 12.6, 6 9.8, 6 5 Z"
        fill={`url(#${uid}-glass)`}
        stroke="#2a1608"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Top sand & bottom sand */}
      <path d="M7.6 8.2 H16.4 C15.4 10.6, 13.4 12.2, 12 13.2 C10.6 12.2, 8.6 10.6, 7.6 8.2 Z" fill={`url(#${uid}-sand)`} />
      <path d="M7.2 22.2 C8.4 19.6, 10.2 18.5, 12 18.5 C13.8 18.5, 15.6 19.6, 16.8 22.2 Z" fill={`url(#${uid}-sand)`} />
      <line x1="12" y1="14" x2="12" y2="19" stroke="#fde047" strokeWidth="1.2" strokeLinecap="round" />
      {/* Glossy highlight */}
      <path d="M8.3 7.2 C8.5 9.2, 9.4 10.8, 10.5 11.8" fill="none" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" opacity="0.82" />
      {/* Top & bottom wood caps */}
      <rect x="4" y="2.5" width="16" height="3.2" rx="1.5" fill={`url(#${uid}-wood)`} stroke="#2a1608" strokeWidth="1.3" />
      <rect x="4" y="22.3" width="16" height="3.2" rx="1.5" fill={`url(#${uid}-wood)`} stroke="#2a1608" strokeWidth="1.3" />
    </svg>
  );
}

/**
 * Fiery semi-3D flame sprite used for extreme difficulty badges.
 */
export function FlameSprite({ size = 36, className, style }: SpriteProps) {
  const uid = useSpriteUid('flame');
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-outer`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="38%" stopColor="#f97316" />
          <stop offset="78%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <radialGradient id={`${uid}-core`} cx="50%" cy="62%" r="48%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="45%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="145%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.1" floodColor="#450a0a" floodOpacity="0.42" />
        </filter>
      </defs>

      <ellipse cx="32" cy="56" rx="15" ry="3.6" fill="#450a0a" opacity="0.28" />

      <g filter={`url(#${uid}-shadow)`}>
        <path
          d="M34 7 C38 17, 48 23, 50 36 C51.5 47, 43.5 55.5, 32 55.5 C20.5 55.5, 13 47.5, 14.5 36.5 C15.5 29.5, 19.5 24.5, 22 21 C22 26.5, 24.5 29.5, 26.5 30 C25 20.5, 28.5 13, 34 7 Z"
          fill={`url(#${uid}-outer)`}
          stroke="#450a0a"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M33 22 C37.5 28.5, 42 34, 41.5 41.5 C41 48, 37 52, 32 52 C26.5 52, 22.5 48, 22.5 41.5 C22.5 35.5, 27.5 30.5, 33 22 Z"
          fill={`url(#${uid}-core)`}
        />
        <ellipse
          cx="29"
          cy="43.5"
          rx="4.2"
          ry="6.5"
          fill="#fffbeb"
          opacity="0.88"
        />
        <circle cx="43.5" cy="18" r="2.1" fill="#fde047" opacity="0.9" />
        <circle cx="19" cy="17" r="1.6" fill="#fb923c" opacity="0.85" />
      </g>
    </svg>
  );
}

/**
 * Renders the chicken-coop difficulty badge sprite:
 * easy -> Telur, medium -> Bulu, hard -> Jengger, extreme -> Api.
 */
export function DiffBadgeSprite({
  difficulty,
  size = 28,
  className,
  style,
}: SpriteProps & { difficulty: Difficulty }) {
  switch (difficulty) {
    case 'easy':
      return <TelurSprite size={size} className={className} style={style} />;
    case 'medium':
      return <BuluSprite size={size} className={className} style={style} />;
    case 'hard':
      return <JenggerSprite size={size} className={className} style={style} />;
    case 'extreme':
      return <FlameSprite size={size} className={className} style={style} />;
  }
}

/**
 * Crisp 3D crossed blades icon for Duel button & Adu Silang HUD badge.
 */
export function SwordsIconSvg({ size = 18, className, style }: SpriteProps) {
  const uid = useSpriteUid('swords');
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-blade`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#f4c553" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      {/* Left-to-right sword */}
      <path
        d="M4 4 L8.5 5.2 L16.8 13.5 L14.5 15.8 L6.2 7.5 Z"
        fill={`url(#${uid}-blade)`}
        stroke="#1e293b"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M13.6 17 L17.6 13" stroke={`url(#${uid}-gold)`} strokeWidth="2.8" strokeLinecap="round" />
      <path d="M16.2 16.2 L19.2 19.2" stroke="#451a03" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="19.5" cy="19.5" r="1.5" fill={`url(#${uid}-gold)`} stroke="#451a03" strokeWidth="0.9" />

      {/* Right-to-left sword */}
      <path
        d="M20 4 L15.5 5.2 L7.2 13.5 L9.5 15.8 L17.8 7.5 Z"
        fill={`url(#${uid}-blade)`}
        stroke="#1e293b"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M10.4 17 L6.4 13" stroke={`url(#${uid}-gold)`} strokeWidth="2.8" strokeLinecap="round" />
      <path d="M7.8 16.2 L4.8 19.2" stroke="#451a03" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="4.5" cy="19.5" r="1.5" fill={`url(#${uid}-gold)`} stroke="#451a03" strokeWidth="0.9" />
    </svg>
  );
}

/**
 * Crisp 3D checkered race pennant icon for Balapan Segel HUD badge.
 */
export function FlagIconSvg({ size = 16, className, style }: SpriteProps) {
  const uid = useSpriteUid('flag');
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-pole`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <path
        d="M6.5 4.5 C10 3.2, 13.5 6.2, 19.5 4.5 L18.2 13.5 C13 15, 9.8 12.2, 6.5 13.5 Z"
        fill="#fffaf0"
        stroke="#271408"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M6.8 5 H10.5 V9 H6.8 Z M14 5 H18.8 L18.4 9 H14 Z M10.5 9 H14 V13 H10.5 Z" fill="#1e293b" />
      <rect x="4.5" y="3.2" width="2.5" height="17.8" rx="1.2" fill={`url(#${uid}-pole)`} stroke="#271408" strokeWidth="1.1" />
    </svg>
  );
}

/**
 * Wobbling cracking egg in a golden straw nest used for the 3-2-1 match countdown.
 */
export function CountdownEggSvg({
  count,
  size = 128,
  className,
  style,
}: SpriteProps & { count: number }) {
  const uid = useSpriteUid('cegg');
  const stage = count >= 3 ? 3 : count === 2 ? 2 : 1;

  return (
    <svg
      viewBox="0 0 120 128"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-aura`} cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#fffbeb" stopOpacity={stage === 1 ? '0.95' : '0.72'} />
          <stop offset="55%" stopColor="#fde047" stopOpacity={stage === 1 ? '0.52' : '0.3'} />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-shell`} cx="36%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#fffdf7" />
          <stop offset="28%" stopColor="#f7ddb8" />
          <stop offset="68%" stopColor="#e2a55e" />
          <stop offset="100%" stopColor="#9f5a26" />
        </radialGradient>
        <linearGradient id={`${uid}-straw`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fae494" />
          <stop offset="55%" stopColor="#f4c553" />
          <stop offset="100%" stopColor="#b97718" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-18%" y="-15%" width="136%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.4" floodColor="#2b1205" floodOpacity="0.4" />
        </filter>
      </defs>

      <circle cx="60" cy="58" r="52" fill={`url(#${uid}-aura)`} />
      <ellipse cx="60" cy="112" rx="40" ry="7.5" fill="#2b1205" opacity="0.28" />

      {/* Back straw cushion */}
      <path
        d="M20 96 L11 89 L22 87 L17 79 L30 82 L37 74 L48 80 L60 76 L72 80 L83 74 L90 82 L103 79 L98 87 L109 89 L100 96 Z"
        fill={`url(#${uid}-straw)`}
        stroke="#4b290b"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Cracking golden egg */}
      <g filter={`url(#${uid}-shadow)`}>
        <path
          d="M60 14 C79 14, 94 42, 94 67 C94 87, 79.5 98, 60 98 C40.5 98, 26 87, 26 67 C26 42, 41 14, 60 14 Z"
          fill={`url(#${uid}-shell)`}
          stroke="#4b250e"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <ellipse
          cx="45.5"
          cy="39"
          rx="6.5"
          ry="14"
          transform="rotate(-22 45.5 39)"
          fill="#ffffff"
          opacity="0.78"
        />

        {/* Stage 3+ initial top hairline crack */}
        <path
          d="M52 22 L58 31 L53 38 L61 45"
          fill="none"
          stroke="#3b1d0b"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Stage 2+ branching middle cracks + warm glow */}
        {stage <= 2 && (
          <g>
            <path
              d="M58 31 L67 34 L63 42 L74 49 L68 58"
              fill="none"
              stroke="#fef08a"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.7"
            />
            <path
              d="M58 31 L67 34 L63 42 L74 49 L68 58 M53 38 L42 46 L46 54"
              fill="none"
              stroke="#3b1d0b"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Stage 1 dramatic hatching glow & deep cracks */}
        {stage === 1 && (
          <g>
            <path
              d="M34 62 L46 54 L56 64 L68 58 L81 66 L88 57"
              fill="none"
              stroke="#fde047"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.88"
            />
            <path
              d="M34 62 L46 54 L56 64 L68 58 L81 66 L88 57 M61 45 L58 63 L64 75"
              fill="none"
              stroke="#2b1205"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
      </g>

      {/* Front straw nest rim */}
      <path
        d="M17 92 L9 99 L23 101 L19 109 L34 105 L40 113 L51 107 L60 114 L69 107 L80 113 L86 105 L101 109 L97 101 L111 99 L103 92 Q84 104 60 105 Q36 104 17 92 Z"
        fill={`url(#${uid}-straw)`}
        stroke="#4b290b"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M27 100 L40 105 M50 106 L70 106 M80 105 L93 100"
        fill="none"
        stroke="#fff6cc"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.88"
      />
    </svg>
  );
}
