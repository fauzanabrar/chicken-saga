import { memo } from 'react';
import {
  useSharedSpriteDefs,
  useSpriteUid,
  type EggPipKind,
  type EggPipSpriteProps,
  type NinjaChickSvgProps,
  type SpriteProps,
  type StrawNestSvgProps,
} from './types.js';

export function EggPipDefs({ kind, prefix }: { kind: EggPipKind; prefix: string }) {
  const isGreen = kind === 'green';
  const isYellow = kind === 'yellow';
  const auraColor = isGreen ? '#34d399' : isYellow ? '#fde047' : 'transparent';

  return (
    <>
      {(isGreen || isYellow) && (
        <radialGradient id={`${prefix}-aura`} cx="50%" cy="52%" r="50%">
          <stop offset="20%" stopColor={auraColor} stopOpacity="0.65" />
          <stop offset="100%" stopColor={auraColor} stopOpacity="0" />
        </radialGradient>
      )}

      {isGreen && (
        <radialGradient id={`${prefix}-egg`} cx="36%" cy="30%" r="68%" fx="32%" fy="25%">
          <stop offset="0%" stopColor="#ecfdf5" />
          <stop offset="28%" stopColor="#6ee7b7" />
          <stop offset="65%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#047857" />
        </radialGradient>
      )}

      {isYellow && (
        <radialGradient id={`${prefix}-egg`} cx="36%" cy="30%" r="68%" fx="32%" fy="25%">
          <stop offset="0%" stopColor="#fefce8" />
          <stop offset="28%" stopColor="#fef08a" />
          <stop offset="65%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </radialGradient>
      )}

      {!isGreen && !isYellow && (
        <radialGradient id={`${prefix}-egg`} cx="36%" cy="30%" r="68%" fx="32%" fy="25%">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="30%" stopColor="#64748b" />
          <stop offset="70%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1e293b" />
        </radialGradient>
      )}
    </>
  );
}

export function EggPipShapes({ kind, prefix }: { kind: EggPipKind; prefix: string }) {
  const isGreen = kind === 'green';
  const isYellow = kind === 'yellow';
  const strokeColor = isGreen ? '#064e3b' : isYellow ? '#78350f' : '#0f172a';

  return (
    <>
      {(isGreen || isYellow) && <circle cx="16" cy="19.5" r="15" fill={`url(#${prefix}-aura)`} />}
      <g>
        <path
          d="M16 4.5 C22.5 4.5, 27 14, 27 22.5 C27 29.5, 22.2 34, 16 34 C9.8 34, 5 29.5, 5 22.5 C5 14, 9.5 4.5, 16 4.5 Z"
          fill={`url(#${prefix}-egg)`}
          stroke={strokeColor}
          strokeWidth="1.6"
        />

        {kind === 'none' ? (
          <>
            <ellipse
              cx="11.5"
              cy="14"
              rx="2.1"
              ry="4.2"
              transform="rotate(-20 11.5 14)"
              fill="#e2e8f0"
              opacity="0.24"
            />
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
            <path
              d="M9 27 C11.5 31.5, 20.5 31.5, 23 27 C20 30, 12 30, 9 27 Z"
              fill={isGreen ? '#a7f3d0' : '#fef08a'}
              opacity="0.5"
            />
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
    </>
  );
}

/**
 * Feedback indicator egg sprite (lightweight without heavy per-pip SVG filters):
 * - `green` (Tepat): glossy glowing emerald egg
 * - `yellow` (Salah slot): glossy golden-yellow egg
 * - `none` (Meleset): dark stone-gray egg with fine cracks
 */
export const EggPipSprite = memo(function EggPipSprite({
  kind,
  size = 18,
  className,
  style,
}: EggPipSpriteProps) {
  const shared = useSharedSpriteDefs();
  const uid = useSpriteUid(`pip-${kind}`);
  const aspectH = typeof size === 'number' ? Math.round(size * 1.18) : size;

  return (
    <svg
      viewBox="0 0 32 38"
      width={size}
      height={aspectH}
      className={className}
      style={style}
      aria-hidden="true"
    >
      {shared ? (
        <use href={`#cs-pip-${kind}`} width="32" height="38" />
      ) : (
        <>
          <defs>
            <EggPipDefs kind={kind} prefix={uid} />
          </defs>
          <EggPipShapes kind={kind} prefix={uid} />
        </>
      )}
    </svg>
  );
});

export function StrawNestDefs({ prefix }: { prefix: string }) {
  return (
    <>
      <linearGradient id={`${prefix}-wood`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#6e3e1f" />
        <stop offset="28%" stopColor="#9a5c2e" />
        <stop offset="68%" stopColor="#7a4522" />
        <stop offset="100%" stopColor="#4c2913" />
      </linearGradient>
      <linearGradient id={`${prefix}-straw`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fae28a" />
        <stop offset="52%" stopColor="#f4c553" />
        <stop offset="100%" stopColor="#b97718" />
      </linearGradient>
      <radialGradient id={`${prefix}-hollow`} cx="50%" cy="46%" r="54%">
        <stop offset="0%" stopColor="#583112" />
        <stop offset="68%" stopColor="#351b09" />
        <stop offset="100%" stopColor="#1b0c03" />
      </radialGradient>
      <radialGradient id={`${prefix}-aura`} cx="50%" cy="48%" r="50%">
        <stop offset="28%" stopColor="#fde047" stopOpacity="0.65" />
        <stop offset="68%" stopColor="#facc15" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
      </radialGradient>
    </>
  );
}

export function StrawNestAuraShape({ prefix }: { prefix: string }) {
  return <ellipse cx="60" cy="48" rx="58" ry="38" fill={`url(#${prefix}-aura)`} />;
}

export function StrawNestBaseShapes({ prefix }: { prefix: string }) {
  return (
    <>
      <ellipse cx="60" cy="80" rx="44" ry="8" fill="#1e0d04" opacity="0.34" />
      <g>
        <path
          d="M15 52 L105 52 L98 76 Q60 85 22 76 Z"
          fill={`url(#${prefix}-wood)`}
          stroke="#2c1507"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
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

        <path
          d="M12 48 L4 41 L14 39 L8 31 L20 33 L18 23 L30 28 L34 19 L45 26 L53 18 L60 25 L67 18 L75 26 L86 19 L90 28 L102 23 L100 33 L112 31 L106 39 L116 41 L108 48 Z"
          fill={`url(#${prefix}-straw)`}
          stroke="#4b290b"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        <ellipse
          cx="60"
          cy="45"
          rx="36"
          ry="13.5"
          fill={`url(#${prefix}-hollow)`}
          stroke="#5e3610"
          strokeWidth="1.6"
        />

        <path
          d="M10 47 L2 52 L15 53 L11 60 L25 57 L27 65 L40 60 L48 67 L60 61 L72 67 L80 60 L93 65 L95 57 L109 60 L105 53 L118 52 L110 47 Q96 58 60 59 Q24 58 10 47 Z"
          fill={`url(#${prefix}-straw)`}
          stroke="#4b290b"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        <path
          d="M20 38 L29 33 M39 27 L47 23 M73 23 L81 27 M91 33 L100 38 M26 55 L37 59 M51 60 L69 60 M83 59 L94 55"
          fill="none"
          stroke="#fef2b6"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.88"
        />
      </g>
    </>
  );
}

export function StrawNestRingShape() {
  return (
    <rect
      x="9"
      y="14"
      width="102"
      height="68"
      rx="18"
      fill="none"
      stroke="#fde047"
      strokeWidth="2.4"
      opacity="0.86"
    />
  );
}

/**
 * Wooden-rimmed golden straw nest slot in normal or active (warm yellow glow) state.
 * Uses static `<defs>` so cursor changes never regenerate gradients.
 */
export const StrawNestSvg = memo(function StrawNestSvg({
  active = false,
  className,
  width = 108,
  height = 82,
}: StrawNestSvgProps) {
  const shared = useSharedSpriteDefs();
  const uid = useSpriteUid('nest');

  if (shared) {
    return (
      <svg
        viewBox="0 0 120 92"
        width={width}
        height={height}
        className={className}
        aria-hidden="true"
      >
        {active && <use href="#cs-nest-aura" width="120" height="92" />}
        <use href="#cs-nest-base" width="120" height="92" />
        {active && <use href="#cs-nest-ring" width="120" height="92" />}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 92"
      width={width}
      height={height}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <StrawNestDefs prefix={uid} />
      </defs>
      {active && <StrawNestAuraShape prefix={uid} />}
      <StrawNestBaseShapes prefix={uid} />
      {active && <StrawNestRingShape />}
    </svg>
  );
});

export function NinjaChickDefs({ prefix }: { prefix: string }) {
  return (
    <>
      <radialGradient id={`${prefix}-comb`} cx="40%" cy="32%" r="65%">
        <stop offset="0%" stopColor="#fda4af" />
        <stop offset="35%" stopColor="#f43f5e" />
        <stop offset="72%" stopColor="#e11d48" />
        <stop offset="100%" stopColor="#881337" />
      </radialGradient>
      <radialGradient id={`${prefix}-face`} cx="44%" cy="34%" r="66%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#fff7ea" />
        <stop offset="100%" stopColor="#e8cda6" />
      </radialGradient>
      <linearGradient id={`${prefix}-cloth`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#475569" />
        <stop offset="38%" stopColor="#1e2430" />
        <stop offset="100%" stopColor="#0b0e14" />
      </linearGradient>
      <radialGradient id={`${prefix}-body`} cx="42%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#3b4254" />
        <stop offset="55%" stopColor="#1f2430" />
        <stop offset="100%" stopColor="#0d1017" />
      </radialGradient>
      <linearGradient id={`${prefix}-beak`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="45%" stopColor="#fb923c" />
        <stop offset="100%" stopColor="#c2410c" />
      </linearGradient>
      <radialGradient id={`${prefix}-cheek`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fb7185" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${prefix}-clasp`} cx="35%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#fef9c3" />
        <stop offset="55%" stopColor="#f4c553" />
        <stop offset="100%" stopColor="#b45309" />
      </radialGradient>
    </>
  );
}

export function NinjaChickShapes({
  variant,
  prefix,
}: {
  variant: 'head' | 'peeking';
  prefix: string;
}) {
  return (
    <>
      <path
        d="M41 24 C39 12, 48 9.5, 50.5 18 C52.5 8.5, 62 11, 59.5 20.5 C66 15.5, 71 21, 63.5 27 Z"
        fill={`url(#${prefix}-comb)`}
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

      <path
        d="M71 34 C83 29.5, 91.5 32.5, 95.5 39 C88 41.2, 81 40.2, 72.5 41.2 Z"
        fill={`url(#${prefix}-cloth)`}
        stroke="#090c12"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M71 39.5 C81 42.2, 88 46.5, 91.5 52.5 C83 51.5, 77 48.5, 69.5 44.5 Z"
        fill={`url(#${prefix}-cloth)`}
        stroke="#090c12"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />

      {variant === 'peeking' && (
        <g>
          <path
            d="M20 89 C20 65.5, 32.5 57, 50 57 C67.5 57, 80 65.5, 80 89 Z"
            fill={`url(#${prefix}-body)`}
            stroke="#0c0f15"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M24 76 C26 65, 34 61, 41 60"
            fill="none"
            stroke="#64748b"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.55"
          />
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
            fill={`url(#${prefix}-clasp)`}
            stroke="#3b2010"
            strokeWidth="1.3"
          />
          <circle cx="49" cy="74.4" r="1.1" fill="#ffffff" opacity="0.85" />
        </g>
      )}

      <ellipse
        cx="49"
        cy={variant === 'head' ? 54 : 46}
        rx="26"
        ry="24"
        fill={`url(#${prefix}-face)`}
        stroke="#3b2010"
        strokeWidth="2.5"
      />
      <path
        d={
          variant === 'head'
            ? 'M26 58 C30 71, 68 71, 72 58 C65 65.5, 33 65.5, 26 58 Z'
            : 'M26 50 C30 63, 68 63, 72 50 C65 57.5, 33 57.5, 26 50 Z'
        }
        fill="#e7c99d"
        opacity="0.55"
      />

      <path
        d={
          variant === 'head'
            ? 'M23.5 44 Q49 33.5 74.5 44 L73.2 33.5 Q49 22.5 24.8 33.5 Z'
            : 'M23.5 36 Q49 25.5 74.5 36 L73.2 25.5 Q49 14.5 24.8 25.5 Z'
        }
        fill={`url(#${prefix}-cloth)`}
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

      <g transform={variant === 'head' ? 'translate(0, 8)' : undefined}>
        <ellipse cx="33.5" cy="48" rx="5.5" ry="3.4" fill={`url(#${prefix}-cheek)`} />
        <ellipse cx="64.5" cy="48" rx="5.5" ry="3.4" fill={`url(#${prefix}-cheek)`} />

        <circle cx="38" cy="42" r="3.7" fill="#1a1008" />
        <circle cx="39.2" cy="40.6" r="1.4" fill="#ffffff" />
        <circle cx="37.2" cy="43.3" r="0.6" fill="#ffffff" opacity="0.65" />

        <circle cx="60" cy="42" r="3.7" fill="#1a1008" />
        <circle cx="61.2" cy="40.6" r="1.4" fill="#ffffff" />
        <circle cx="59.2" cy="43.3" r="0.6" fill="#ffffff" opacity="0.65" />

        <path
          d="M44 45.2 Q49 43.8 54 45.2 L49 53.2 Z"
          fill={`url(#${prefix}-beak)`}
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
    </>
  );
}

/**
 * Rich semi-3D round ninja chicken sprite used in CoopStage baskets/haystack and Crest medallion.
 */
export const NinjaChickSvg = memo(function NinjaChickSvg({
  variant = 'peeking',
  flip = false,
  className,
  size = 100,
}: NinjaChickSvgProps) {
  const shared = useSharedSpriteDefs();
  const uid = useSpriteUid('chick');

  if (shared) {
    return (
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className={className}
        aria-hidden="true"
      >
        <use
          href={`#cs-chick-${variant}`}
          width="100"
          height="100"
          transform={flip ? 'translate(100 0) scale(-1 1)' : undefined}
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <NinjaChickDefs prefix={uid} />
      </defs>
      <g transform={flip ? 'translate(100 0) scale(-1 1)' : undefined}>
        <NinjaChickShapes variant={variant} prefix={uid} />
      </g>
    </svg>
  );
});

export const PeekingNinjaChickSvg = NinjaChickSvg;

/**
 * Wobbling cracking egg in a golden straw nest used for the 3-2-1 match countdown.
 */
export const CountdownEggSvg = memo(function CountdownEggSvg({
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
      </defs>

      <circle cx="60" cy="58" r="52" fill={`url(#${uid}-aura)`} />
      <ellipse cx="60" cy="112" rx="40" ry="7.5" fill="#2b1205" opacity="0.28" />

      <path
        d="M20 96 L11 89 L22 87 L17 79 L30 82 L37 74 L48 80 L60 76 L72 80 L83 74 L90 82 L103 79 L98 87 L109 89 L100 96 Z"
        fill={`url(#${uid}-straw)`}
        stroke="#4b290b"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      <g>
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

        <path
          d="M52 22 L58 31 L53 38 L61 45"
          fill="none"
          stroke="#3b1d0b"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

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
});
