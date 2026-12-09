import { memo, type ComponentType } from 'react';
import { getToken } from '@chicken-saga/shared';
import {
  useSharedSpriteDefs,
  useSpriteUid,
  type SpriteProps,
  type TokenSpriteProps,
} from './types.js';

function makeTokenSprite(
  tokenKey: string,
  Defs: ComponentType<{ prefix: string }>,
  Shapes: ComponentType<{ prefix: string }>,
) {
  return memo(function TokenSvg({ size = 36, className, style }: SpriteProps) {
    const shared = useSharedSpriteDefs();
    const uid = useSpriteUid(tokenKey);
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        className={className}
        style={style}
        aria-hidden="true"
      >
        {shared ? (
          <use href={`#cs-tok-${tokenKey}`} width="64" height="64" />
        ) : (
          <>
            <defs>
              <Defs prefix={uid} />
            </defs>
            <Shapes prefix={uid} />
          </>
        )}
      </svg>
    );
  });
}

function TelurDefs({ prefix }: { prefix: string }) {
  return (
    <>
      <radialGradient id={`${prefix}-shell`} cx="36%" cy="30%" r="68%" fx="32%" fy="25%">
        <stop offset="0%" stopColor="#fffaf2" />
        <stop offset="24%" stopColor="#f4d2b2" />
        <stop offset="58%" stopColor="#d59157" />
        <stop offset="86%" stopColor="#a9622e" />
        <stop offset="100%" stopColor="#773d17" />
      </radialGradient>
      <linearGradient id={`${prefix}-rim`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f8cfa8" stopOpacity="0" />
        <stop offset="100%" stopColor="#fde0bc" stopOpacity="0.65" />
      </linearGradient>
      <linearGradient id={`${prefix}-hi`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.94" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
      </linearGradient>
    </>
  );
}

function TelurShapes({ prefix }: { prefix: string }) {
  return (
    <>
      <ellipse cx="32" cy="57" rx="15" ry="3.8" fill="#2b1205" opacity="0.28" />
      <g>
        <path
          d="M32 7 C43 7, 51.5 23.5, 51.5 38 C51.5 49.5, 43.2 56.5, 32 56.5 C20.8 56.5, 12.5 49.5, 12.5 38 C12.5 23.5, 21 7, 32 7 Z"
          fill={`url(#${prefix}-shell)`}
          stroke="#4b250e"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M17.5 44.5 C21.5 52.8, 42.5 52.8, 46.5 44.5 C41.5 50.2, 22.5 50.2, 17.5 44.5 Z"
          fill={`url(#${prefix}-rim)`}
        />
        <circle cx="41" cy="25" r="1.1" fill="#7c3e18" opacity="0.24" />
        <circle cx="44" cy="39" r="0.9" fill="#7c3e18" opacity="0.22" />
        <circle cx="23" cy="43" r="1" fill="#7c3e18" opacity="0.2" />
        <ellipse
          cx="23.5"
          cy="22.5"
          rx="4.2"
          ry="8.6"
          transform="rotate(-22 23.5 22.5)"
          fill={`url(#${prefix}-hi)`}
        />
        <circle cx="28.6" cy="13.8" r="1.7" fill="#ffffff" opacity="0.88" />
      </g>
    </>
  );
}

/**
 * Telur: glossy cream-to-caramel chicken egg with warm bottom bounce light and crisp shine.
 */
export const TelurSprite = makeTokenSprite('telur', TelurDefs, TelurShapes);

function BuluDefs({ prefix }: { prefix: string }) {
  return (
    <>
      <linearGradient id={`${prefix}-vane`} x1="15%" y1="15%" x2="88%" y2="85%">
        <stop offset="0%" stopColor="#bae6fd" />
        <stop offset="32%" stopColor="#38bdf8" />
        <stop offset="70%" stopColor="#1d6ce0" />
        <stop offset="100%" stopColor="#1e3a8a" />
      </linearGradient>
      <linearGradient id={`${prefix}-upper`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f0f9ff" stopOpacity="0.82" />
        <stop offset="55%" stopColor="#7dd3fc" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${prefix}-lower`} x1="20%" y1="20%" x2="90%" y2="90%">
        <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.05" />
        <stop offset="100%" stopColor="#172554" stopOpacity="0.42" />
      </linearGradient>
      <linearGradient id={`${prefix}-quill`} x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#e0f2fe" />
        <stop offset="100%" stopColor="#7dd3fc" />
      </linearGradient>
    </>
  );
}

function BuluShapes({ prefix }: { prefix: string }) {
  return (
    <>
      <ellipse cx="32" cy="56" rx="16" ry="3.4" fill="#172554" opacity="0.24" />
      <g>
        <path
          d="M17 41 C16 31, 21 22, 28 17 L30.5 21.5 L32 15 C38.5 10.5, 46.5 8, 54 9 C55 17, 52 25.5, 47 32 L42 30.8 L46 34 C41 42, 31 48, 21 47 C19 45.2, 18 43.2, 17 41 Z"
          fill={`url(#${prefix}-vane)`}
          stroke="#172d52"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M19 44 Q36 27 53 10 C54 17, 51 25, 46.5 31.5 L42 30.8 L45.5 34 C40.5 41.5, 31 47.2, 21 46.5 Z"
          fill={`url(#${prefix}-lower)`}
        />
        <path
          d="M18.5 40 C17.5 31.5, 22 23.2, 28.2 18.5 L30.2 21.8 L32.2 16.2 C38 12, 45.2 9.6, 52.5 10.3 C41 21.5, 30 31.5, 18.5 40 Z"
          fill={`url(#${prefix}-upper)`}
        />
        <path
          d="M23 36 L22 26 M28 31 L27.5 21 M34 26 L35 16 M40 21 L42 12 M27 39 L36 42 M33 34 L42 36 M39 28 L47 28"
          fill="none"
          stroke="#e0f2fe"
          strokeWidth="1.05"
          strokeLinecap="round"
          opacity="0.45"
        />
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
          stroke={`url(#${prefix}-quill)`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="10.2" cy="53.8" r="1.1" fill="#ffffff" opacity="0.9" />
      </g>
    </>
  );
}

/**
 * Bulu: bright sky-blue graduated chicken feather with fine quill shaft and silky barbs.
 */
export const BuluSprite = makeTokenSprite('bulu', BuluDefs, BuluShapes);

function JenggerDefs({ prefix }: { prefix: string }) {
  return (
    <>
      <radialGradient id={`${prefix}-comb`} cx="38%" cy="32%" r="68%" fx="34%" fy="26%">
        <stop offset="0%" stopColor="#ffb3c1" />
        <stop offset="28%" stopColor="#f43f5e" />
        <stop offset="65%" stopColor="#dc2626" />
        <stop offset="100%" stopColor="#881337" />
      </radialGradient>
      <linearGradient id={`${prefix}-hi`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.86" />
        <stop offset="100%" stopColor="#fda4af" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${prefix}-bounce`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fb7185" stopOpacity="0" />
        <stop offset="100%" stopColor="#fda4af" stopOpacity="0.52" />
      </linearGradient>
    </>
  );
}

function JenggerShapes({ prefix }: { prefix: string }) {
  return (
    <>
      <ellipse cx="32" cy="54.5" rx="17.5" ry="3.8" fill="#3b0712" opacity="0.28" />
      <g>
        <path
          d="M14 45 C9 39, 10 29, 16 25 C14 18, 20 12, 27 16 C30 9, 39 9, 42 16 C48 11, 56 16, 53 25 C57 31, 54 41, 46 46 C37 51, 22 50, 14 45 Z"
          fill={`url(#${prefix}-comb)`}
          stroke="#4a0b15"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M17 26 Q22 30 23 35 M27 16.5 Q28.5 24 27.5 31 M41.5 16.5 Q40.5 24 38.5 31 M52 25.5 Q47 30 44.5 34.5"
          fill="none"
          stroke="#7f1d1d"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d="M18.5 44 C25.5 49.5, 38.5 49.5, 45.5 44 C39 46.8, 25 46.8, 18.5 44 Z"
          fill={`url(#${prefix}-bounce)`}
        />
        <ellipse
          cx="22"
          cy="20.5"
          rx="3.2"
          ry="4.5"
          transform="rotate(-24 22 20.5)"
          fill={`url(#${prefix}-hi)`}
        />
        <ellipse
          cx="35"
          cy="15.5"
          rx="3.6"
          ry="4.8"
          transform="rotate(-8 35 15.5)"
          fill={`url(#${prefix}-hi)`}
        />
        <ellipse
          cx="47.5"
          cy="19"
          rx="2.6"
          ry="3.6"
          transform="rotate(20 47.5 19)"
          fill={`url(#${prefix}-hi)`}
        />
        <circle cx="15" cy="32" r="2.2" fill="#ffffff" opacity="0.45" />
      </g>
    </>
  );
}

/**
 * Jengger: fiery glossy sculpted red chicken comb with lush rounded lobes.
 */
export const JenggerSprite = makeTokenSprite('jengger', JenggerDefs, JenggerShapes);

const JAGUNG_ROWS = [9, 14.5, 20, 25.5, 31, 36.5];
const JAGUNG_COLS = [24.5, 29.5, 34.5, 39.5];
const JAGUNG_KERNELS: { x: number; y: number }[] = [];
const JAGUNG_SHINE_PATH = JAGUNG_ROWS.flatMap((ry, rIdx) =>
  JAGUNG_COLS.map((cx, cIdx) => {
    const offsetX = rIdx % 2 === 1 ? (cIdx === 0 ? -0.4 : 0.4) : 0;
    const x = Number((cx + offsetX - 2.3).toFixed(2));
    JAGUNG_KERNELS.push({ x, y: ry });
    const hx = (x + 0.5).toFixed(2);
    const hy = (ry + 1.5).toFixed(2);
    return `M${hx} ${hy}a1.1 0.8 0 1 0 2.2 0a1.1 0.8 0 1 0 -2.2 0`;
  }),
).join('');

function JagungDefs({ prefix }: { prefix: string }) {
  return (
    <>
      <linearGradient id={`${prefix}-cob`} x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="55%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id={`${prefix}-kernel`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fef9c3" />
        <stop offset="48%" stopColor="#facc15" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <linearGradient id={`${prefix}-cobShade`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#fef08a" stopOpacity="0.24" />
        <stop offset="55%" stopColor="#f59e0b" stopOpacity="0" />
        <stop offset="100%" stopColor="#78350f" stopOpacity="0.42" />
      </linearGradient>
      <linearGradient id={`${prefix}-leafL`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#bef264" />
        <stop offset="45%" stopColor="#22c55e" />
        <stop offset="100%" stopColor="#15803d" />
      </linearGradient>
      <linearGradient id={`${prefix}-leafR`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#86efac" />
        <stop offset="45%" stopColor="#16a34a" />
        <stop offset="100%" stopColor="#14532d" />
      </linearGradient>
      <clipPath id={`${prefix}-cobClip`}>
        <path d="M22.5 46 L23.5 17 C24 8.5, 40 8.5, 40.5 17 L41.5 46 Z" />
      </clipPath>
    </>
  );
}

function JagungShapes({ prefix }: { prefix: string }) {
  return (
    <>
      <ellipse cx="32" cy="56.5" rx="16" ry="3.8" fill="#1c2a09" opacity="0.28" />
      <g>
        <g transform="rotate(22 33 34)">
          <path
            d="M19 42 C21 31, 25 27, 32 27 C39 27, 43 31, 45 42 L41 51 L23 51 Z"
            fill="#14532d"
            stroke="#103618"
            strokeWidth="1.5"
          />

          <path
            d="M22.5 46 L23.5 17 C24 8.5, 40 8.5, 40.5 17 L41.5 46 Z"
            fill={`url(#${prefix}-cob)`}
          />
          <g clipPath={`url(#${prefix}-cobClip)`}>
            {JAGUNG_KERNELS.map((k, idx) => (
              <rect
                key={idx}
                x={k.x}
                y={k.y}
                width="4.6"
                height="4.8"
                rx="2"
                fill={`url(#${prefix}-kernel)`}
                stroke="#b45309"
                strokeWidth="0.65"
              />
            ))}
            <path d={JAGUNG_SHINE_PATH} fill="#ffffff" opacity="0.72" />
            <rect x="20" y="8" width="24" height="40" fill={`url(#${prefix}-cobShade)`} />
          </g>
          <path
            d="M22.5 46 L23.5 17 C24 8.5, 40 8.5, 40.5 17 L41.5 46 Z"
            fill="none"
            stroke="#5c3508"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />

          <path
            d="M31 53.5 C19 51, 9 37, 11.5 22.5 C16.5 27.5, 22 36, 29 44 Z"
            fill={`url(#${prefix}-leafL)`}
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

          <path
            d="M24 53.5 C35 55.5, 49.5 47.5, 51.5 31.5 C46.5 35.5, 41 40, 34 43.5 C29.5 45.8, 26 49.5, 24 53.5 Z"
            fill={`url(#${prefix}-leafR)`}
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

          <path
            d="M28.5 53 L35.5 53 L34.5 57.5 Q32 58.8 29.5 57.5 Z"
            fill="#15803d"
            stroke="#144019"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </>
  );
}

/**
 * Jagung: golden corn cob with neat glossy kernels cradled by fresh green husk leaves.
 */
export const JagungSprite = makeTokenSprite('jagung', JagungDefs, JagungShapes);

function CacingDefs({ prefix }: { prefix: string }) {
  return (
    <>
      <linearGradient id={`${prefix}-body`} x1="0.15" y1="0" x2="0.65" y2="1">
        <stop offset="0%" stopColor="#ffe4ec" />
        <stop offset="30%" stopColor="#fb7185" />
        <stop offset="68%" stopColor="#ec4899" />
        <stop offset="100%" stopColor="#9d174d" />
      </linearGradient>
      <linearGradient id={`${prefix}-saddle`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fff1f5" />
        <stop offset="50%" stopColor="#fbcfe8" />
        <stop offset="100%" stopColor="#f472b6" />
      </linearGradient>
      <linearGradient id={`${prefix}-hi`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
      <clipPath id={`${prefix}-clip`}>
        <path d="M9 39 C8 35, 13 33, 16.5 36.5 C22.5 42, 28.5 40.5, 33.5 30.5 C37.5 22, 42.5 14, 49.5 15 C56.5 16, 58.5 24, 53.5 30 C49.5 34.5, 45.5 41.5, 38.5 49 C30.5 57, 17 55, 10 44.5 C8.5 42, 8.5 40.5, 9 39 Z" />
      </clipPath>
    </>
  );
}

function CacingShapes({ prefix }: { prefix: string }) {
  return (
    <>
      <ellipse cx="30" cy="56" rx="18" ry="3.8" fill="#42091d" opacity="0.26" />
      <g>
        <path
          d="M9 39 C8 35, 13 33, 16.5 36.5 C22.5 42, 28.5 40.5, 33.5 30.5 C37.5 22, 42.5 14, 49.5 15 C56.5 16, 58.5 24, 53.5 30 C49.5 34.5, 45.5 41.5, 38.5 49 C30.5 57, 17 55, 10 44.5 C8.5 42, 8.5 40.5, 9 39 Z"
          fill={`url(#${prefix}-body)`}
        />

        <g clipPath={`url(#${prefix}-clip)`}>
          <path
            d="M27.5 37.5 C30 42.5, 31 49, 29.5 55 L36.5 52 C38 46.5, 37 39.5, 33.5 32 Z"
            fill={`url(#${prefix}-saddle)`}
            opacity="0.88"
          />
          <path
            d="M14.5 36 Q13 42 15.5 48 M20.5 39 Q19 46 21.5 53 M26.5 39.5 Q27.5 47 26.5 54 M34.5 30.5 Q39 36 42.5 43 M38.5 23.5 Q43.5 29 47.5 36"
            fill="none"
            stroke="#9d174d"
            strokeWidth="1.45"
            strokeLinecap="round"
            opacity="0.45"
          />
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

        <ellipse
          cx="46.5"
          cy="18.2"
          rx="4.2"
          ry="2.2"
          transform="rotate(-14 46.5 18.2)"
          fill={`url(#${prefix}-hi)`}
        />
        <ellipse
          cx="38"
          cy="28"
          rx="1.8"
          ry="4.2"
          transform="rotate(28 38 28)"
          fill={`url(#${prefix}-hi)`}
          opacity="0.7"
        />
        <circle cx="12.5" cy="37.2" r="1.4" fill="#ffffff" opacity="0.72" />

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
    </>
  );
}

/**
 * Cacing: cute glossy curving pink earthworm with soft segments and joyful eyes.
 */
export const CacingSprite = makeTokenSprite('cacing', CacingDefs, CacingShapes);

interface GrainPos {
  x: number;
  y: number;
  rot: number;
  scale?: number;
}

const ALL_PANICLE_GRAINS: GrainPos[] = [
  // Left panicle
  { x: 25, y: 31, rot: -32 },
  { x: 22, y: 27, rot: -45 },
  { x: 25, y: 24, rot: -20 },
  { x: 19, y: 23, rot: -55 },
  { x: 22, y: 19, rot: -34 },
  { x: 15, y: 19, rot: -66 },
  { x: 18, y: 15, rot: -46 },
  { x: 12, y: 16, rot: -78, scale: 0.9 },
  // Center panicle
  { x: 31.5, y: 27, rot: -12 },
  { x: 34.5, y: 24, rot: 22 },
  { x: 31, y: 20, rot: -8 },
  { x: 35.5, y: 17, rot: 28 },
  { x: 32, y: 13.5, rot: 8 },
  { x: 37.5, y: 12.5, rot: 40 },
  { x: 35, y: 9.5, rot: 22 },
  { x: 40, y: 9.8, rot: 54, scale: 0.9 },
  // Right panicle
  { x: 37.5, y: 32, rot: 24 },
  { x: 41.5, y: 29, rot: 46 },
  { x: 39.5, y: 25, rot: 24 },
  { x: 45, y: 25.5, rot: 58 },
  { x: 43, y: 21, rot: 38 },
  { x: 49, y: 22, rot: 68 },
  { x: 47, y: 18, rot: 52 },
  { x: 52, y: 19, rot: 78, scale: 0.9 },
];

const PADI_GRAINS = ALL_PANICLE_GRAINS.map((g) => ({
  ...g,
  transform: `translate(${g.x} ${g.y}) rotate(${g.rot})${g.scale ? ` scale(${g.scale})` : ''}`,
}));

const PADI_SHINE_PATH = ALL_PANICLE_GRAINS.map((g) => {
  const s = g.scale ?? 1;
  const rad = (g.rot * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const p1x = (g.x + s * (-1.4 * cos - -1.2 * sin)).toFixed(2);
  const p1y = (g.y + s * (-1.4 * sin + -1.2 * cos)).toFixed(2);
  const dx = (1.4 * s * cos).toFixed(2);
  const dy = (1.4 * s * sin).toFixed(2);
  const rx = (0.7 * s).toFixed(2);
  const ry = (1.8 * s).toFixed(2);
  return `M${p1x} ${p1y}a${rx} ${ry} ${g.rot} 1 0 ${dx} ${dy}a${rx} ${ry} ${g.rot} 1 0 ${-Number(dx)} ${-Number(dy)}`;
}).join('');

function PadiDefs({ prefix }: { prefix: string }) {
  return (
    <>
      <linearGradient id={`${prefix}-grain`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="45%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <linearGradient id={`${prefix}-stalk`} x1="0" y1="1" x2="0.6" y2="0">
        <stop offset="0%" stopColor="#a16207" />
        <stop offset="55%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#fef08a" />
      </linearGradient>
      <linearGradient id={`${prefix}-leaf`} x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#3f6212" />
        <stop offset="55%" stopColor="#84cc16" />
        <stop offset="100%" stopColor="#d9f99d" />
      </linearGradient>
      <linearGradient id={`${prefix}-tie`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#7c2d12" />
        <stop offset="45%" stopColor="#ea580c" />
        <stop offset="75%" stopColor="#fdba74" />
        <stop offset="100%" stopColor="#7c2d12" />
      </linearGradient>
    </>
  );
}

function PadiShapes({ prefix }: { prefix: string }) {
  return (
    <>
      <ellipse cx="30" cy="57" rx="15" ry="3.6" fill="#3b2005" opacity="0.28" />
      <g>
        <path
          d="M27 46 C20 39, 13 33, 9.5 25 C15 28, 21.5 34, 28.5 42 Z"
          fill={`url(#${prefix}-leaf)`}
          stroke="#2c3e08"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M32 47 C40 43, 47 38, 52.5 32.5 C46 34.5, 39 38, 31 43 Z"
          fill={`url(#${prefix}-leaf)`}
          stroke="#2c3e08"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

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
          stroke={`url(#${prefix}-stalk)`}
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {PADI_GRAINS.map((g, idx) => (
          <ellipse
            key={idx}
            cx="0"
            cy="0"
            rx="2.4"
            ry="4.5"
            transform={g.transform}
            fill={`url(#${prefix}-grain)`}
            stroke="#6b3d08"
            strokeWidth="1.15"
          />
        ))}
        <path d={PADI_SHINE_PATH} fill="#ffffff" opacity="0.75" />

        <rect
          x="22.5"
          y="43.5"
          width="13"
          height="5.2"
          rx="2.6"
          fill={`url(#${prefix}-tie)`}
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
    </>
  );
}

/**
 * Padi: tied golden sheaf of arching rice stalks with sculpted detailed grains.
 */
export const PadiSprite = makeTokenSprite('padi', PadiDefs, PadiShapes);

export const SHARED_TOKEN_SPRITE_SPECS = [
  { key: 'telur', Defs: TelurDefs, Shapes: TelurShapes },
  { key: 'bulu', Defs: BuluDefs, Shapes: BuluShapes },
  { key: 'jengger', Defs: JenggerDefs, Shapes: JenggerShapes },
  { key: 'jagung', Defs: JagungDefs, Shapes: JagungShapes },
  { key: 'cacing', Defs: CacingDefs, Shapes: CacingShapes },
  { key: 'padi', Defs: PadiDefs, Shapes: PadiShapes },
] as const;

const TOKEN_SPRITE_MAP = new Map<string, ComponentType<SpriteProps>>([
  ['telur', TelurSprite],
  ['bulu', BuluSprite],
  ['jengger', JenggerSprite],
  ['jagung', JagungSprite],
  ['cacing', CacingSprite],
  ['padi', PadiSprite],
]);

/**
 * Renders the semi-3D SVG sprite for a token ID, safely falling back to emoji
 * when an unknown token ID is passed.
 */
export const TokenSprite = memo(function TokenSprite({
  id,
  emoji,
  label,
  size = 32,
  className,
  style,
}: TokenSpriteProps) {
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
});
