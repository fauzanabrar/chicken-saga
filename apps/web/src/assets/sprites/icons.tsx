import { memo } from 'react';
import type { Difficulty } from '@chicken-saga/shared';
import { BuluSprite, JenggerSprite, TelurSprite } from './tokens.js';
import { useSpriteUid, type SpriteProps } from './types.js';

/**
 * Crisp 3D lime-green puzzle icon for HUD mode badge.
 */
export const PuzzleIconSvg = memo(function PuzzleIconSvg({
  size = 16,
  className,
  style,
}: SpriteProps) {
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
});

/**
 * Warm wooden-capped golden-sand hourglass icon for attempts counter.
 */
export const HourglassIconSvg = memo(function HourglassIconSvg({
  size = 16,
  className,
  style,
}: SpriteProps) {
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
      <path
        d="M6 5 H18 C18 9.8, 13.8 12.6, 12 14 C13.8 15.4, 18 18.2, 18 23 H6 C6 18.2, 10.2 15.4, 12 14 C10.2 12.6, 6 9.8, 6 5 Z"
        fill={`url(#${uid}-glass)`}
        stroke="#2a1608"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M7.6 8.2 H16.4 C15.4 10.6, 13.4 12.2, 12 13.2 C10.6 12.2, 8.6 10.6, 7.6 8.2 Z"
        fill={`url(#${uid}-sand)`}
      />
      <path
        d="M7.2 22.2 C8.4 19.6, 10.2 18.5, 12 18.5 C13.8 18.5, 15.6 19.6, 16.8 22.2 Z"
        fill={`url(#${uid}-sand)`}
      />
      <line x1="12" y1="14" x2="12" y2="19" stroke="#fde047" strokeWidth="1.2" strokeLinecap="round" />
      <path
        d="M8.3 7.2 C8.5 9.2, 9.4 10.8, 10.5 11.8"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.82"
      />
      <rect
        x="4"
        y="2.5"
        width="16"
        height="3.2"
        rx="1.5"
        fill={`url(#${uid}-wood)`}
        stroke="#2a1608"
        strokeWidth="1.3"
      />
      <rect
        x="4"
        y="22.3"
        width="16"
        height="3.2"
        rx="1.5"
        fill={`url(#${uid}-wood)`}
        stroke="#2a1608"
        strokeWidth="1.3"
      />
    </svg>
  );
});

/**
 * Fiery semi-3D flame sprite used for extreme difficulty badges.
 */
export const FlameSprite = memo(function FlameSprite({
  size = 36,
  className,
  style,
}: SpriteProps) {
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
      </defs>

      <ellipse cx="32" cy="56" rx="15" ry="3.6" fill="#450a0a" opacity="0.28" />

      <g>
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
        <ellipse cx="29" cy="43.5" rx="4.2" ry="6.5" fill="#fffbeb" opacity="0.88" />
        <circle cx="43.5" cy="18" r="2.1" fill="#fde047" opacity="0.9" />
        <circle cx="19" cy="17" r="1.6" fill="#fb923c" opacity="0.85" />
      </g>
    </svg>
  );
});

/**
 * Renders the chicken-coop difficulty badge sprite:
 * easy -> Telur, medium -> Bulu, hard -> Jengger, extreme -> Api.
 */
export const DiffBadgeSprite = memo(function DiffBadgeSprite({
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
});

/**
 * Crisp 3D crossed blades icon for Duel button & Adu Silang HUD badge.
 */
export const SwordsIconSvg = memo(function SwordsIconSvg({
  size = 18,
  className,
  style,
}: SpriteProps) {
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
});

/**
 * Crisp 3D checkered race pennant icon for Balapan Segel HUD badge.
 */
export const FlagIconSvg = memo(function FlagIconSvg({
  size = 16,
  className,
  style,
}: SpriteProps) {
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
      <rect
        x="4.5"
        y="3.2"
        width="2.5"
        height="17.8"
        rx="1.2"
        fill={`url(#${uid}-pole)`}
        stroke="#271408"
        strokeWidth="1.1"
      />
    </svg>
  );
});
