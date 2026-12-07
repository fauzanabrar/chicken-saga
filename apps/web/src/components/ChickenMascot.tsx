import { memo, useId } from 'react';

export type MascotMood = 'idle' | 'thinking' | 'happy' | 'nervous' | 'win' | 'lose';
export type MascotSize = 'sm' | 'md' | 'lg';

export interface ChickenMascotProps {
  mood: MascotMood;
  size?: MascotSize;
  className?: string;
  label?: string;
}

const SIZE_PX: Record<MascotSize, number> = {
  sm: 72,
  md: 108,
  lg: 148,
};

function SpiralEye({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g className="mascot__spiral">
      <circle cx={cx} cy={cy} r="5" fill="#fffaf2" stroke="#2d180a" strokeWidth="1.2" />
      <path
        d={`M ${cx} ${cy}
            c 0.7 -1.1, 2.2 -0.4, 1.8 1.0
            c -0.4 1.6, -2.7 1.6, -3.4 0
            c -0.8 -2.0, 1.1 -3.9, 3.2 -3.5
            c 2.2 0.4, 3.1 2.7, 2.1 4.4`}
        fill="none"
        stroke="#1e1109"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </g>
  );
}

function FourPointStar({
  x,
  y,
  r,
  fill,
  stroke,
  className,
}: {
  x: number;
  y: number;
  r: number;
  fill: string;
  stroke: string;
  className?: string;
}) {
  const inner = r * 0.34;
  const d = `M ${x} ${y - r}
    L ${x + inner} ${y - inner}
    L ${x + r} ${y}
    L ${x + inner} ${y + inner}
    L ${x} ${y + r}
    L ${x - inner} ${y + inner}
    L ${x - r} ${y}
    L ${x - inner} ${y - inner} Z`;
  return (
    <path
      d={d}
      fill={fill}
      stroke={stroke}
      strokeWidth="0.9"
      strokeLinejoin="round"
      className={className}
    />
  );
}

/**
 * Reactive round ninja chicken mascot sitting inside a golden straw nest cradling a glowing egg.
 * Adapts facial expression, aura, particles, and CSS animations to the current game `mood`.
 */
export const ChickenMascot = memo(function ChickenMascot({
  mood,
  size = 'md',
  className,
  label,
}: ChickenMascotProps) {
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `mascot-${rawUid}`;
  const px = SIZE_PX[size];

  const isCheering = mood === 'win' || mood === 'happy';
  const isLose = mood === 'lose';
  const isNervous = mood === 'nervous';
  const isThinking = mood === 'thinking';

  const auraStops = (() => {
    switch (mood) {
      case 'win':
        return { inner: '#fffbeb', mid: '#fde047', outer: '#f59e0b', opacity: 0.92 };
      case 'happy':
        return { inner: '#ecfdf5', mid: '#fde047', outer: '#34d399', opacity: 0.78 };
      case 'nervous':
        return { inner: '#fef3c7', mid: '#fb923c', outer: '#f43f5e', opacity: 0.64 };
      case 'lose':
        return { inner: '#cbd5e1', mid: '#94a3b8', outer: '#64748b', opacity: 0.32 };
      default:
        return { inner: '#fffbeb', mid: '#fde047', outer: '#f59e0b', opacity: 0.68 };
    }
  })();

  const rootCls = [
    'mascot',
    `mascot--${mood}`,
    `mascot--${size}`,
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={rootCls}
      data-mood={mood}
      data-size={size}
      style={{ width: px, height: px }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg
        viewBox="0 0 140 136"
        width="100%"
        height="100%"
        className="mascot__svg"
      >
        <defs>
          <radialGradient id={`${uid}-aura`} cx="50%" cy="54%" r="50%">
            <stop offset="0%" stopColor={auraStops.inner} stopOpacity={auraStops.opacity} />
            <stop offset="48%" stopColor={auraStops.mid} stopOpacity={auraStops.opacity * 0.52} />
            <stop offset="100%" stopColor={auraStops.outer} stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`${uid}-comb`} cx="40%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#fda4af" />
            <stop offset="36%" stopColor="#f43f5e" />
            <stop offset="72%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#881337" />
          </radialGradient>

          <radialGradient id={`${uid}-cloak`} cx="45%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#434b5e" />
            <stop offset="48%" stopColor="#222734" />
            <stop offset="86%" stopColor="#12151d" />
            <stop offset="100%" stopColor="#090b10" />
          </radialGradient>

          <radialGradient id={`${uid}-bellyGlow`} cx="50%" cy="82%" r="55%">
            <stop offset="0%" stopColor={isLose ? '#94a3b8' : '#fde047'} stopOpacity={isLose ? '0.18' : '0.52'} />
            <stop offset="65%" stopColor={isLose ? '#64748b' : '#f59e0b'} stopOpacity={isLose ? '0.06' : '0.18'} />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`${uid}-face`} cx="44%" cy="34%" r="66%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="62%" stopColor="#fff7ea" />
            <stop offset="100%" stopColor="#e8cda7" />
          </radialGradient>

          <linearGradient id={`${uid}-band`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="40%" stopColor="#1e2430" />
            <stop offset="100%" stopColor="#090c12" />
          </linearGradient>

          <linearGradient id={`${uid}-beak`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="48%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#c2410c" />
          </linearGradient>

          <radialGradient id={`${uid}-cheek`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fb7185" stopOpacity={isCheering ? '0.82' : isLose ? '0.32' : '0.62'} />
            <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`${uid}-egg`} cx="44%" cy="36%" r="64%" fx="40%" fy="30%">
            {isLose ? (
              <>
                <stop offset="0%" stopColor="#f1f5f9" />
                <stop offset="42%" stopColor="#cbd5e1" />
                <stop offset="80%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#64748b" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="28%" stopColor="#fff9d6" />
                <stop offset="62%" stopColor="#fde047" />
                <stop offset="88%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </>
            )}
          </radialGradient>

          <linearGradient id={`${uid}-straw`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fae494" />
            <stop offset="52%" stopColor="#f4c553" />
            <stop offset="100%" stopColor="#b97718" />
          </linearGradient>

          <radialGradient id={`${uid}-hollow`} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#633613" />
            <stop offset="72%" stopColor="#351b09" />
            <stop offset="100%" stopColor="#1b0c03" />
          </radialGradient>

          <linearGradient id={`${uid}-sweat`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="45%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>

          <linearGradient id={`${uid}-star`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="48%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>

          <filter id={`${uid}-shadow`} x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" floodColor="#1c0d04" floodOpacity="0.42" />
          </filter>
        </defs>

        {/* Ground shadow beneath nest */}
        <ellipse cx="70" cy="126" rx="46" ry="7" fill="#210f05" opacity="0.34" />

        {/* Mood-reactive radiant aura behind egg & mascot */}
        <circle
          cx="70"
          cy="78"
          r="50"
          fill={`url(#${uid}-aura)`}
          className="mascot__aura"
        />

        {/* Back straw nest rim */}
        <g filter={`url(#${uid}-shadow)`}>
          <path
            d="M27 104 L18 96 L29 94 L23 86 L36 90 L42 82 L54 88 L70 84 L86 88 L98 82 L104 90 L117 86 L111 94 L122 96 L113 104 Z"
            fill={`url(#${uid}-straw)`}
            stroke="#4b290b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse
            cx="70"
            cy="101"
            rx="36"
            ry="11.5"
            fill={`url(#${uid}-hollow)`}
            stroke="#5c3510"
            strokeWidth="1.5"
          />
        </g>

        {/* Main animated ninja chick + held glowing egg */}
        <g className="mascot__chick" filter={`url(#${uid}-shadow)`}>
          {/* Headband ribbon tails fluttering left */}
          <g className="mascot__tails">
            <path
              d="M44 38 C31 32, 20 35, 16 42 C24 44, 34 43, 43 44 Z"
              fill={`url(#${uid}-band)`}
              stroke="#090c12"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M44 43 C32 46, 24 51, 20 57 C29 56, 37 52, 44 47 Z"
              fill={`url(#${uid}-band)`}
              stroke="#090c12"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>

          {/* Red 3-lobed glossy comb */}
          <path
            d="M60 25 C57 12, 66 9.5, 69.5 18 C72 8, 82 10.5, 79.5 21 C86 15.5, 91 21.5, 83 28 Z"
            fill={`url(#${uid}-comb)`}
            stroke="#3b160d"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M64 19 C67 14, 72 14, 75 18"
            fill="none"
            stroke="#ffe4e6"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Round dark ninja cloak body */}
          <path
            d="M38 97 C36 66, 47 52, 70 52 C93 52, 104 66, 102 97 C93 108, 47 108, 38 97 Z"
            fill={`url(#${uid}-cloak)`}
            stroke="#0b0d13"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Warm golden bounce illumination on belly from egg */}
          <ellipse cx="70" cy="88" rx="24" ry="18" fill={`url(#${uid}-bellyGlow)`} />
          {/* Subtle shoulder shine */}
          <path
            d="M42 74 C44 63, 50 58, 56 57"
            fill="none"
            stroke="#64748b"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.52"
          />

          {/* Left & Right stubby dark ninja wings */}
          <g
            transform={
              isCheering
                ? 'translate(-3 -6) rotate(-26 44 74)'
                : isLose
                  ? 'translate(0 3) rotate(6 44 74)'
                  : undefined
            }
          >
            <path
              d="M42 66 C33 73, 33 88, 47 93 C52 94, 55 88, 51 81 C49 76, 47 70, 42 66 Z"
              fill={`url(#${uid}-cloak)`}
              stroke="#0b0d13"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
          <g
            transform={
              isCheering
                ? 'translate(3 -6) rotate(26 96 74)'
                : isLose
                  ? 'translate(0 3) rotate(-6 96 74)'
                  : undefined
            }
          >
            <path
              d="M98 66 C107 73, 107 88, 93 93 C88 94, 85 88, 89 81 C91 76, 93 70, 98 66 Z"
              fill={`url(#${uid}-cloak)`}
              stroke="#0b0d13"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>

          {/* Dark ninja cowl framing the face */}
          <ellipse
            cx="70"
            cy="46"
            rx="28"
            ry="23"
            fill={`url(#${uid}-cloak)`}
            stroke="#0b0d13"
            strokeWidth="2.2"
          />

          {/* Round cream-white face window */}
          <ellipse
            cx="70"
            cy="49"
            rx="22.5"
            ry="18"
            fill={`url(#${uid}-face)`}
            stroke="#2f180b"
            strokeWidth="2"
          />

          {/* Black shinobi headband across brow */}
          <path
            d="M43.5 41.5 Q70 31.5 96.5 41.5 L95.2 31 Q70 20.5 44.8 31 Z"
            fill={`url(#${uid}-band)`}
            stroke="#090c12"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M51 32 Q70 25.5 88 31.5"
            fill="none"
            stroke="#64748b"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Headband side knot */}
          <circle cx="43.5" cy="39" r="3.4" fill="#1e2430" stroke="#090c12" strokeWidth="1.6" />

          {/* Rosy cheeks */}
          <ellipse cx="53.5" cy="54.5" rx="4.8" ry="2.8" fill={`url(#${uid}-cheek)`} />
          <ellipse cx="86.5" cy="54.5" rx="4.8" ry="2.8" fill={`url(#${uid}-cheek)`} />

          {/* Mood-specific eyes & brows */}
          {mood === 'idle' && (
            <g className="mascot__eyes mascot__eyes--blink">
              <circle cx="59" cy="48.5" r="3.5" fill="#1a1008" />
              <circle cx="60.1" cy="47.2" r="1.3" fill="#ffffff" />
              <circle cx="58.2" cy="49.7" r="0.6" fill="#ffffff" opacity="0.65" />

              <circle cx="81" cy="48.5" r="3.5" fill="#1a1008" />
              <circle cx="82.1" cy="47.2" r="1.3" fill="#ffffff" />
              <circle cx="80.2" cy="49.7" r="0.6" fill="#ffffff" opacity="0.65" />
            </g>
          )}

          {isThinking && (
            <g className="mascot__eyes">
              {/* Thoughtful eyes gazing downward at guess slots */}
              <circle cx="59" cy="49" r="4.1" fill="#ffffff" stroke="#2f180b" strokeWidth="1.2" />
              <circle cx="59" cy="50.7" r="2.5" fill="#1a1008" />
              <circle cx="59.8" cy="49.9" r="0.9" fill="#ffffff" />
              <path
                d="M54.5 46.5 Q59 44.8 63.5 46.5"
                fill="none"
                stroke="#2f180b"
                strokeWidth="1.6"
                strokeLinecap="round"
              />

              <circle cx="81" cy="49" r="4.1" fill="#ffffff" stroke="#2f180b" strokeWidth="1.2" />
              <circle cx="81" cy="50.7" r="2.5" fill="#1a1008" />
              <circle cx="81.8" cy="49.9" r="0.9" fill="#ffffff" />
              <path
                d="M76.5 46.2 Q81 44.5 85.5 46.2"
                fill="none"
                stroke="#2f180b"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              {/* Slight raised inquisitive brow */}
              <path
                d="M76 42.2 Q81 40.2 86 42.5"
                fill="none"
                stroke="#3b2010"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </g>
          )}

          {isCheering && (
            <g className="mascot__eyes">
              {/* Happy curved smiling eyes */}
              <path
                d="M54.5 49.8 Q59 43.5 63.5 49.8"
                fill="none"
                stroke="#1a1008"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d="M76.5 49.8 Q81 43.5 85.5 49.8"
                fill="none"
                stroke="#1a1008"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </g>
          )}

          {isNervous && (
            <g className="mascot__eyes">
              {/* Wide worried eyes + slanted furrowed brows */}
              <circle cx="59" cy="49" r="4.3" fill="#ffffff" stroke="#2f180b" strokeWidth="1.3" />
              <circle cx="59.4" cy="49.3" r="2.2" fill="#1a1008" />
              <circle cx="60.1" cy="48.4" r="0.85" fill="#ffffff" />

              <circle cx="81" cy="49" r="4.3" fill="#ffffff" stroke="#2f180b" strokeWidth="1.3" />
              <circle cx="80.6" cy="49.3" r="2.2" fill="#1a1008" />
              <circle cx="81.3" cy="48.4" r="0.85" fill="#ffffff" />

              <path
                d="M53.5 44.5 L63 42.5 M86.5 44.5 L77 42.5"
                fill="none"
                stroke="#3b2010"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </g>
          )}

          {isLose && (
            <g className="mascot__eyes">
              <SpiralEye cx={59} cy={49} />
              <SpiralEye cx={81} cy={49} />
              <path
                d="M54 43.2 L62.5 42 M86 43.2 L77.5 42"
                fill="none"
                stroke="#3b2010"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.85"
              />
            </g>
          )}

          {/* Expressive orange beak */}
          {isCheering ? (
            <g>
              <path
                d="M65.5 52 Q70 50.2 74.5 52 L70 59.5 Z"
                fill={`url(#${uid}-beak)`}
                stroke="#3b2010"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M67.2 53.5 L72.8 53.5 L70 57.8 Z"
                fill="#9f1239"
              />
              <ellipse cx="70" cy="56.3" rx="1.6" ry="1" fill="#fda4af" />
            </g>
          ) : isNervous || isLose ? (
            <g>
              <path
                d="M66 53.5 Q70 52 74 53.5 L70 58.2 Z"
                fill={`url(#${uid}-beak)`}
                stroke="#3b2010"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M67 54.4 Q70 53.2 73 54.4"
                fill="none"
                stroke="#431407"
                strokeWidth="1"
                strokeLinecap="round"
              />
            </g>
          ) : (
            <g>
              <path
                d="M65.5 52.2 Q70 50.6 74.5 52.2 L70 59.2 Z"
                fill={`url(#${uid}-beak)`}
                stroke="#3b2010"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M67.3 53.1 L72.7 53.1"
                stroke="#fef08a"
                strokeWidth="1.1"
                strokeLinecap="round"
                opacity="0.85"
              />
            </g>
          )}

          {/* Blue nervous sweat drop on right temple */}
          {isNervous && (
            <g className="mascot__sweat">
              <path
                d="M97 34 C100 39, 102 42.5, 102 45 C102 47.8, 99.8 50, 97 50 C94.2 50, 92 47.8, 92 45 C92 42.5, 94 39, 97 34 Z"
                fill={`url(#${uid}-sweat)`}
                stroke="#0c4a6e"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <ellipse
                cx="95.4"
                cy="43.8"
                rx="1.2"
                ry="2.2"
                transform="rotate(-14 95.4 43.8)"
                fill="#ffffff"
                opacity="0.88"
              />
            </g>
          )}

          {/* Glowing golden egg cradled in front of belly */}
          <g className="mascot__egg">
            <ellipse
              cx="70"
              cy="86"
              rx="22"
              ry="24"
              fill={`url(#${uid}-aura)`}
              className="mascot__egg-halo"
            />
            <path
              d="M70 67 C78.5 67, 84.5 78, 84.5 88.5 C84.5 97, 78.2 102, 70 102 C61.8 102, 55.5 97, 55.5 88.5 C55.5 78, 61.5 67, 70 67 Z"
              fill={`url(#${uid}-egg)`}
              stroke={isLose ? '#475569' : '#92400e'}
              strokeWidth="1.6"
            />
            <ellipse
              cx="64.5"
              cy="77.5"
              rx="2.9"
              ry="5.6"
              transform="rotate(-22 64.5 77.5)"
              fill="#ffffff"
              opacity={isLose ? '0.45' : '0.9'}
            />
            <circle cx="68.5" cy="71.5" r="1.3" fill="#ffffff" opacity={isLose ? '0.4' : '0.9'} />
          </g>
        </g>

        {/* Front woven straw nest cushion wrapping the lower egg & body */}
        <g filter={`url(#${uid}-shadow)`}>
          <path
            d="M25 100 L17 107 L30 108 L26 116 L41 112 L46 121 L59 115 L70 122 L81 115 L94 121 L99 112 L114 116 L110 108 L123 107 L115 100 Q96 113 70 114 Q44 113 25 100 Z"
            fill={`url(#${uid}-straw)`}
            stroke="#4b290b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M34 108 L46 113 M58 114 L82 114 M94 113 L106 108"
            fill="none"
            stroke="#fef6c8"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.88"
          />
        </g>

        {/* Win mood: twinkling golden stars around the egg & mascot */}
        {mood === 'win' && (
          <g>
            <FourPointStar
              x={27}
              y={63}
              r={7.5}
              fill={`url(#${uid}-star)`}
              stroke="#92400e"
              className="mascot__star mascot__star--1"
            />
            <FourPointStar
              x={113}
              y={59}
              r={8}
              fill={`url(#${uid}-star)`}
              stroke="#92400e"
              className="mascot__star mascot__star--2"
            />
            <FourPointStar
              x={38}
              y={88}
              r={5.8}
              fill={`url(#${uid}-star)`}
              stroke="#92400e"
              className="mascot__star mascot__star--3"
            />
            <FourPointStar
              x={104}
              y={87}
              r={6.2}
              fill={`url(#${uid}-star)`}
              stroke="#92400e"
              className="mascot__star mascot__star--4"
            />
            <circle cx="70" cy="12" r="2.2" fill="#fef08a" className="mascot__star mascot__star--2" />
            <circle cx="48" cy="18" r="1.7" fill="#fde047" className="mascot__star mascot__star--1" />
            <circle cx="94" cy="19" r="1.7" fill="#fde047" className="mascot__star mascot__star--3" />
          </g>
        )}

        {/* Lose mood: small falling loose feathers */}
        {isLose && (
          <g>
            <g className="mascot__loose-feather mascot__loose-feather--1">
              <path
                d="M24 72 C29 66, 36 64, 41 66 C38 71, 32 74, 24 72 Z"
                fill="#fffaf0"
                stroke="#94a3b8"
                strokeWidth="1"
              />
              <path d="M23 72.5 Q31 69 39 66.5" stroke="#cbd5e1" strokeWidth="1" fill="none" />
            </g>
            <g className="mascot__loose-feather mascot__loose-feather--2">
              <path
                d="M115 76 C109 71, 103 70, 98 73 C101 77, 108 79, 115 76 Z"
                fill="#fffaf0"
                stroke="#94a3b8"
                strokeWidth="1"
              />
              <path d="M116 76.2 Q108 74 100 73.2" stroke="#cbd5e1" strokeWidth="1" fill="none" />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
});
