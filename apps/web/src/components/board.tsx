import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { getToken, type Difficulty, type Token } from '@chicken-saga/shared';
import {
  EggPipSprite,
  StrawNestSvg,
  TokenSprite,
  type EggPipKind,
} from '../assets/sprites.js';
import { isReducedMotion, sfx } from '../utils/prefs.js';
import { ChickenMascot, type MascotMood } from './ChickenMascot.js';
import { ParticleBurst } from './ParticleBurst.js';

export const DIFF_LABEL: Record<Difficulty, string> = {
  easy: 'Mudah',
  medium: 'Sedang',
  hard: 'Sulit',
  extreme: 'Ekstrem',
};

const SEAL_PX: Record<'sm' | 'md' | 'lg', number> = {
  sm: 24,
  md: 32,
  lg: 38,
};

function CornerRopeLashing({ corner }: { corner: 'tl' | 'tr' | 'bl' | 'br' }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const rotation =
    corner === 'tl' ? 0 : corner === 'tr' ? 90 : corner === 'br' ? 180 : 270;

  return (
    <svg
      viewBox="0 0 32 32"
      width={26}
      height={26}
      className={`stage-frame__corner stage-frame__corner--${corner}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`rope-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ecd09b" />
          <stop offset="50%" stopColor="#b78545" />
          <stop offset="100%" stopColor="#6b441b" />
        </linearGradient>
      </defs>
      <g transform={`rotate(${rotation} 16 16)`}>
        <path
          d="M2 15 L15 2 M2 21 L21 2 M5 26 L26 5"
          fill="none"
          stroke="#2b160b"
          strokeWidth="5.4"
          strokeLinecap="round"
        />
        <path
          d="M2 15 L15 2 M2 21 L21 2 M5 26 L26 5"
          fill="none"
          stroke={`url(#rope-${uid})`}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M4 13 L13 4 M4 19 L19 4 M7 24 L24 7"
          fill="none"
          stroke="#fae7bd"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>
    </svg>
  );
}

/**
 * Framed chicken-wire wooden coop board wrapping the parchment stage.
 */
export function StageBoard({ children }: { children: ReactNode }) {
  return (
    <div className="stage-frame">
      <CornerRopeLashing corner="tl" />
      <CornerRopeLashing corner="tr" />
      <CornerRopeLashing corner="bl" />
      <CornerRopeLashing corner="br" />
      <div className="stage-wire coop-wire">{children}</div>
    </div>
  );
}

export function Seal({
  token,
  size = 'sm',
}: {
  token: Token;
  size?: 'sm' | 'md' | 'lg';
}) {
  return (
    <span
      className={`seal seal--stamp seal--${size}`}
      data-token={token.id}
      title={token.label}
      aria-label={token.label}
    >
      <TokenSprite
        id={token.id}
        emoji={token.emoji}
        label={token.label}
        size={SEAL_PX[size]}
        className="seal__sprite"
      />
    </span>
  );
}

export function Pips({
  slots,
  green,
  yellow,
  animate = false,
}: {
  slots: number;
  green: number;
  yellow: number;
  animate?: boolean;
}) {
  const pips: EggPipKind[] = [];
  for (let i = 0; i < green; i++) pips.push('green');
  for (let i = 0; i < yellow; i++) pips.push('yellow');
  while (pips.length < slots) pips.push('none');

  const pipSize = slots >= 5 ? 12 : 14;

  return (
    <div
      className={`pips ${slots === 4 ? 'pips--4' : ''} ${slots >= 5 ? 'pips--5' : ''}`}
      aria-label={`${green} hijau, ${yellow} kuning`}
    >
      {pips.map((k, i) => (
        <EggPipSprite
          key={i}
          kind={k}
          size={pipSize}
          className={animate ? 'pip-egg pip-egg--pop' : 'pip-egg'}
          style={animate ? { animationDelay: `${i * 90}ms` } : undefined}
        />
      ))}
    </div>
  );
}

export function GuessRow({
  index,
  seals,
  slots,
  green,
  yellow,
  isLatest = false,
}: {
  index: number;
  seals: string[];
  slots: number;
  green: number;
  yellow: number;
  isLatest?: boolean;
}) {
  const isZeroHit = isLatest && green === 0 && yellow === 0;
  const isGreenHit = isLatest && green > 0;
  const cls = [
    'tablet',
    'tablet--done',
    isLatest ? 'tablet--latest' : '',
    isZeroHit ? 'tablet--shake' : '',
    isGreenHit ? 'tablet--gold-glow' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cls} data-slots={slots}>
      {isGreenHit && (
        <ParticleBurst variant="sparkle" count={8} className="particle-burst--row" />
      )}
      <span className="tablet__num">{index + 1}</span>
      <div className="row__seals">
        {seals.map((id, i) => (
          <Seal key={i} token={getToken(id)!} size="sm" />
        ))}
      </div>
      <Pips slots={slots} green={green} yellow={yellow} animate={isLatest} />
    </div>
  );
}

export function ActiveGuessRow({
  current,
  cursor,
  rowFull,
  hasAny,
  actionLabel,
  onSelectSlot,
  onBackspace,
  onClearAll,
  onSubmit,
}: {
  current: (string | null)[];
  cursor: number;
  rowFull: boolean;
  hasAny: boolean;
  actionLabel: string;
  onSelectSlot: (index: number) => void;
  onBackspace: () => void;
  onClearAll: () => void;
  onSubmit: () => void;
}) {
  return (
    <div className="tablet tablet--active" data-slots={current.length}>
      <div className="rack__ledge" aria-hidden="true" />
      <div className="rack__body">
        <div className="rack__slots">
          <div className="row__seals row__seals--nests">
            {current.map((id, i) => {
              const isFocused = cursor === i;
              const token = id ? getToken(id) : undefined;
              return (
                <button
                  key={i}
                  type="button"
                  className={[
                    'nest-slot',
                    token ? 'nest-slot--filled' : 'socket',
                    isFocused ? 'nest-slot--focus socket--focus' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  title={token ? `${token.label} (Klik untuk hapus)` : `Slot ${i + 1}`}
                  aria-label={token ? `Slot ${i + 1}: ${token.label}` : `Slot ${i + 1}`}
                  onClick={() => onSelectSlot(i)}
                >
                  <StrawNestSvg active={isFocused} className="nest-slot__nest" />
                  {token && (
                    <>
                      <ParticleBurst
                        key={`burst-${i}-${token.id}`}
                        variant="straw"
                        count={4}
                        className="particle-burst--nest"
                      />
                      <span key={`${i}-${token.id}`} className="nest-slot__token seal--placed">
                        <TokenSprite
                          id={token.id}
                          emoji={token.emoji}
                          label={token.label}
                          className="nest-slot__sprite"
                        />
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="rack__divider" aria-hidden="true" />
        <div className="row__controls">
          <button
            type="button"
            className="iconbtn"
            title="Hapus satu (Backspace)"
            aria-label="Hapus satu"
            disabled={!hasAny}
            onClick={onBackspace}
          >
            ⌫
          </button>
          {hasAny && (
            <button
              type="button"
              className="iconbtn iconbtn--clear"
              title="Kosongkan baris (Esc)"
              aria-label="Kosongkan baris"
              onClick={() => {
                sfx.clear();
                onClearAll();
              }}
            >
              ✕
            </button>
          )}
          <button type="button" className="submit" disabled={!rowFull} onClick={onSubmit}>
            <span className="submit__rope submit__rope--left" aria-hidden="true" />
            <span className="submit__label">{actionLabel}</span>
            <span className="submit__rope submit__rope--right" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function SealPalette({
  tokens,
  usedIds,
  onPick,
}: {
  tokens: Token[];
  usedIds?: (string | null)[];
  onPick: (tokenId: string) => void;
}) {
  const [pressedId, setPressedId] = useState<string | null>(null);
  const pressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pressTimerRef.current !== null) {
        window.clearTimeout(pressTimerRef.current);
      }
    };
  }, []);

  function handlePick(tokenId: string) {
    if (!isReducedMotion()) {
      if (pressTimerRef.current !== null) {
        window.clearTimeout(pressTimerRef.current);
      }
      if (pressedId === tokenId) {
        setPressedId(null);
        window.requestAnimationFrame(() => setPressedId(tokenId));
      } else {
        setPressedId(tokenId);
      }
      pressTimerRef.current = window.setTimeout(() => {
        setPressedId(null);
        pressTimerRef.current = null;
      }, 220);
    }
    onPick(tokenId);
  }

  return (
    <div className="tray-wrap">
      <div className="tray" data-count={tokens.length}>
        <div className="tray__straw" aria-hidden="true" />
        <div className="tray__grid">
          {tokens.map((t) => {
            const used = usedIds ? usedIds.includes(t.id) : false;
            const pressed = !used && pressedId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                className={[
                  'tray__item',
                  used ? 'tray__item--dim' : '',
                  pressed ? 'tray__item--pressed' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                title={t.label}
                aria-label={t.label}
                disabled={used}
                onClick={used ? undefined : () => handlePick(t.id)}
              >
                <span className="tray__bowl" aria-hidden="true">
                  <span className="tray__bowl-straw" />
                </span>
                <span className="tray__sprite">
                  <TokenSprite id={t.id} emoji={t.emoji} label={t.label} size={40} />
                </span>
                <span className="tray__name">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="tray__lip" aria-hidden="true" />
      <div className="tray__legs" aria-hidden="true">
        <span className="tray__leg" />
        <span className="tray__leg" />
      </div>
    </div>
  );
}

export function Legend() {
  return (
    <div className="legend" role="note" aria-label="Keterangan petunjuk telur">
      <span className="legend__item legend__item--green">
        <EggPipSprite kind="green" size={14} />
        <span>Tepat</span>
      </span>
      <span className="legend__item legend__item--yellow">
        <EggPipSprite kind="yellow" size={14} />
        <span>Salah slot</span>
      </span>
      <span className="legend__item legend__item--none">
        <EggPipSprite kind="none" size={14} />
        <span>Meleset</span>
      </span>
    </div>
  );
}

export function SecretAltar({
  label = 'KODE RAHASIA',
  seals,
}: {
  label?: string;
  seals: string[];
}) {
  if (seals.length === 0) return null;
  return (
    <div className="resultcard__altar">
      <span className="resultcard__label">{label}</span>
      <div className="resultcard__nests" data-slots={seals.length}>
        {seals.map((id, i) => {
          const token = getToken(id);
          return (
            <div key={i} className="resultcard__nest-slot" title={token?.label ?? id}>
              <StrawNestSvg className="resultcard__nest-svg" />
              {token && (
                <span className="resultcard__nest-token">
                  <TokenSprite
                    id={token.id}
                    emoji={token.emoji}
                    label={token.label}
                    className="resultcard__nest-sprite"
                  />
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ResultOverlay({
  badge: _badge,
  title,
  subtitle,
  variant = 'win',
  answerLabel = 'KODE RAHASIA',
  answer,
  actions,
}: {
  badge?: string;
  title: string;
  subtitle?: string;
  variant?: 'win' | 'lose' | 'draw';
  answerLabel?: string;
  answer: string[];
  actions: ReactNode;
}) {
  const mascotMood: MascotMood =
    variant === 'win' ? 'win' : variant === 'draw' ? 'idle' : 'lose';

  return (
    <div
      className={`overlay overlay--${variant}`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {variant === 'win' && (
        <ParticleBurst variant="win" count={12} className="particle-burst--overlay" />
      )}
      <div className={`resultcard resultcard--${variant} coop-wood`}>
        <div className="resultcard__mascot">
          <ChickenMascot mood={mascotMood} size="lg" />
        </div>
        <div className="resultcard__scroll coop-parchment">
          <h2>{title}</h2>
          {subtitle && <p className="resultcard__sub">{subtitle}</p>}
          <SecretAltar label={answerLabel} seals={answer} />
        </div>
        <div className="resultcard__actions">{actions}</div>
      </div>
    </div>
  );
}
