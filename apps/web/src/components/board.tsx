import { memo, useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { getToken, type Difficulty, type Token } from '@chicken-saga/shared';
import {
  EggPipSprite,
  HourglassIconSvg,
  StrawNestSvg,
  TokenSprite,
  type EggPipKind,
} from '../assets/sprites.js';
import { isReducedMotion, sfx, type IndicatorStyle } from '../utils/prefs.js';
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

/** Safe token lookup so an unexpected or unknown seal ID never crashes the UI. */
export function resolveToken(id: string): Token {
  return (
    getToken(id) ?? {
      id,
      label: id || 'Segel',
      emoji: '❓',
      color: '#cbd5e1',
    }
  );
}

const CornerRopeLashing = memo(function CornerRopeLashing({
  corner,
}: {
  corner: 'tl' | 'tr' | 'bl' | 'br';
}) {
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
});

/**
 * Framed chicken-wire wooden coop board wrapping the parchment stage.
 */
export const StageBoard = memo(function StageBoard({ children }: { children: ReactNode }) {
  return (
    <div className="stage-frame">
      <CornerRopeLashing corner="tl" />
      <CornerRopeLashing corner="tr" />
      <CornerRopeLashing corner="bl" />
      <CornerRopeLashing corner="br" />
      <div className="stage-wire coop-wire">{children}</div>
    </div>
  );
});

/** Shared remaining-attempts pill used by Solo and Multiplayer HUDs. */
export const TriesCounter = memo(function TriesCounter({
  attemptsLeft,
  maxAttempts,
  isLow,
}: {
  attemptsLeft: number;
  maxAttempts: number;
  isLow: boolean;
}) {
  const safeLeft = Math.max(0, attemptsLeft);
  return (
    <span
      className={`hud__tries ${isLow ? 'hud__tries--low' : ''}`}
      aria-label={`Sisa ${safeLeft} dari ${maxAttempts} percobaan`}
    >
      <HourglassIconSvg size={14} className="hud__tries-ico" />
      <span className="hud__tries-num">
        <strong>{safeLeft}</strong>/{maxAttempts}
      </span>
    </span>
  );
});

/** Shared straw progress bar beneath the HUD. */
export const ProgressMeter = memo(function ProgressMeter({
  used,
  max,
}: {
  used: number;
  max: number;
}) {
  const pct = max > 0 ? Math.min(100, (used / max) * 100) : 0;
  return (
    <div className="meter meter--straw" aria-hidden="true">
      <div className="meter__fill" style={{ width: `${pct}%` }} />
    </div>
  );
});

/** Shared compact banner shown when the player dismisses the result modal to inspect the board. */
export function ResultBanner({
  summary,
  actionLabel,
  onShowResult,
  onAction,
}: {
  summary: string;
  actionLabel: string;
  onShowResult: () => void;
  onAction: () => void;
}) {
  return (
    <div className="banner">
      <span>{summary}</span>
      <div className="banner__actions">
        <button type="button" className="ghost" onClick={onShowResult}>
          Hasil
        </button>
        <button type="button" className="submit" onClick={onAction}>
          <span className="submit__label">{actionLabel}</span>
        </button>
      </div>
    </div>
  );
}

export const Seal = memo(function Seal({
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
});

export const Pips = memo(function Pips({
  slots,
  green,
  yellow,
  indicator = 'eggs',
  animate = false,
}: {
  slots: number;
  green: number;
  yellow: number;
  indicator?: IndicatorStyle;
  animate?: boolean;
}) {
  if (indicator === 'numbers') {
    return (
      <div
        className="pips pips--numbers"
        aria-label={`${green} tepat, ${yellow} salah slot`}
      >
        <span
          className={`pip-num pip-num--green ${green === 0 ? 'pip-num--zero' : ''} ${animate ? 'pip-num--pop' : ''}`}
          title="Benar segel & posisi"
        >
          <span className="pip-num__icon" aria-hidden="true">✓</span>
          <span className="pip-num__val">{green}</span>
        </span>
        <span
          className={`pip-num pip-num--yellow ${yellow === 0 ? 'pip-num--zero' : ''} ${animate ? 'pip-num--pop' : ''}`}
          style={animate ? { animationDelay: '90ms' } : undefined}
          title="Segel benar, salah slot"
        >
          <span className="pip-num__icon" aria-hidden="true">⇄</span>
          <span className="pip-num__val">{yellow}</span>
        </span>
      </div>
    );
  }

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
});

export const GuessRow = memo(function GuessRow({
  index,
  seals,
  slots,
  green,
  yellow,
  indicator = 'eggs',
  isLatest = false,
}: {
  index: number;
  seals: string[];
  slots: number;
  green: number;
  yellow: number;
  indicator?: IndicatorStyle;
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
          <Seal key={i} token={resolveToken(id)} size="sm" />
        ))}
      </div>
      <Pips
        slots={slots}
        green={green}
        yellow={yellow}
        indicator={indicator}
        animate={isLatest}
      />
    </div>
  );
});

export interface GuessHistoryItem {
  seals: string[];
  green: number;
  yellow: number;
}

/**
 * Shared parchment stage displaying either the empty prompt or the scrollable guess history
 * with reactive mascot and auto-scroll to the latest attempt.
 */
export const GuessHistoryStage = memo(function GuessHistoryStage({
  rows,
  slots,
  indicator = 'eggs',
  mascotMood,
  emptyPrompt,
  headerTitle,
  headerCount,
  showBoard,
  celebrateBurstKey,
}: {
  rows: GuessHistoryItem[];
  slots: number;
  indicator?: IndicatorStyle;
  mascotMood: MascotMood;
  emptyPrompt: ReactNode;
  headerTitle: string;
  headerCount: string;
  showBoard: boolean;
  celebrateBurstKey?: number;
}) {
  const rowsRef = useRef<HTMLDivElement | null>(null);
  const prevLenRef = useRef(0);

  useEffect(() => {
    const el = rowsRef.current;
    const prevLen = prevLenRef.current;
    prevLenRef.current = rows.length;
    if (!el || rows.length === 0 || rows.length === prevLen) return;

    // Scroll only the internal .stage__rows list so window/page scroll never jumps.
    const smooth = prevLen > 0 && !isReducedMotion();
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }, [rows.length]);

  return (
    <StageBoard>
      <div className="stage">
        <div className="stage__paper" aria-hidden="true" />
        {rows.length === 0 && !showBoard && (
          <div className="stage__empty">
            <ChickenMascot mood={mascotMood} size="md" />
            <p>{emptyPrompt}</p>
            <Legend indicator={indicator} />
          </div>
        )}
        {(rows.length > 0 || showBoard) && (
          <>
            <div className="stage__header">
              <div className="stage__mascot-wrap">
                <ChickenMascot mood={mascotMood} size="sm" />
                {celebrateBurstKey !== undefined && celebrateBurstKey > 0 && (
                  <ParticleBurst burstKey={celebrateBurstKey} variant="feather" count={6} />
                )}
              </div>
              <div className="stage__header-info">
                <span className="stage__header-title">{headerTitle}</span>
                <span className="stage__header-count">{headerCount}</span>
              </div>
              <Legend indicator={indicator} compact />
            </div>
            {rows.length > 0 && (
              <div ref={rowsRef} className="stage__rows">
                {rows.map((h, r) => (
                  <GuessRow
                    key={r}
                    index={r}
                    seals={h.seals}
                    slots={slots}
                    green={h.green}
                    yellow={h.yellow}
                    indicator={indicator}
                    isLatest={r === rows.length - 1}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </StageBoard>
  );
});

const NestSlot = memo(function NestSlot({
  index,
  tokenId,
  isFocused,
  onSelectSlot,
}: {
  index: number;
  tokenId: string | null;
  isFocused: boolean;
  onSelectSlot: (index: number) => void;
}) {
  const token = tokenId ? resolveToken(tokenId) : undefined;
  return (
    <button
      type="button"
      className={[
        'nest-slot',
        token ? 'nest-slot--filled' : 'socket',
        isFocused ? 'nest-slot--focus socket--focus' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      title={token ? `${token.label} (Klik untuk hapus)` : `Slot ${index + 1}`}
      aria-label={token ? `Slot ${index + 1}: ${token.label}` : `Slot ${index + 1}`}
      onClick={() => onSelectSlot(index)}
    >
      <StrawNestSvg active={isFocused} className="nest-slot__nest" />
      {token && (
        <>
          <ParticleBurst
            key={`burst-${index}-${token.id}`}
            variant="straw"
            count={4}
            className="particle-burst--nest"
          />
          <span key={`${index}-${token.id}`} className="nest-slot__token seal--placed">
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
});

export const ActiveGuessRow = memo(function ActiveGuessRow({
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
            {current.map((id, i) => (
              <NestSlot
                key={i}
                index={i}
                tokenId={id}
                isFocused={cursor === i}
                onSelectSlot={onSelectSlot}
              />
            ))}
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
          <button
            type="button"
            className="iconbtn iconbtn--clear"
            title="Kosongkan baris (Esc)"
            aria-label="Kosongkan baris"
            disabled={!hasAny}
            onClick={() => {
              sfx.clear();
              onClearAll();
            }}
          >
            ✕
          </button>
          <button type="button" className="submit" disabled={!rowFull} onClick={onSubmit}>
            <span className="submit__rope submit__rope--left" aria-hidden="true" />
            <span className="submit__label">{actionLabel}</span>
            <span className="submit__rope submit__rope--right" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
});

const SealPaletteItem = memo(function SealPaletteItem({
  token,
  used,
  pressed,
  onPick,
}: {
  token: Token;
  used: boolean;
  pressed: boolean;
  onPick: (tokenId: string) => void;
}) {
  return (
    <button
      type="button"
      className={[
        'tray__item',
        used ? 'tray__item--dim' : '',
        pressed ? 'tray__item--pressed' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      title={token.label}
      aria-label={token.label}
      aria-disabled={used}
      onClick={used ? undefined : () => onPick(token.id)}
    >
      <span className="tray__bowl" aria-hidden="true">
        <span className="tray__bowl-straw" />
      </span>
      <span className="tray__sprite">
        <TokenSprite id={token.id} emoji={token.emoji} label={token.label} size={40} />
      </span>
      <span className="tray__name">{token.label}</span>
    </button>
  );
});

export const SealPalette = memo(function SealPalette({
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
  const pressRafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pressTimerRef.current !== null) {
        window.clearTimeout(pressTimerRef.current);
      }
      if (pressRafRef.current !== null) {
        window.cancelAnimationFrame(pressRafRef.current);
      }
    };
  }, []);

  const handlePick = useCallback(
    (tokenId: string) => {
      if (!isReducedMotion()) {
        if (pressTimerRef.current !== null) {
          window.clearTimeout(pressTimerRef.current);
        }
        if (pressRafRef.current !== null) {
          window.cancelAnimationFrame(pressRafRef.current);
          pressRafRef.current = null;
        }
        setPressedId((prev) => {
          if (prev === tokenId) {
            pressRafRef.current = window.requestAnimationFrame(() => {
              pressRafRef.current = null;
              setPressedId(tokenId);
            });
            return null;
          }
          return tokenId;
        });
        pressTimerRef.current = window.setTimeout(() => {
          setPressedId(null);
          pressTimerRef.current = null;
        }, 220);
      }
      onPick(tokenId);
    },
    [onPick],
  );

  return (
    <div className="tray-wrap">
      <div className="tray" data-count={tokens.length}>
        <div className="tray__straw" aria-hidden="true" />
        <div className="tray__grid">
          {tokens.map((t) => {
            const used = usedIds ? usedIds.includes(t.id) : false;
            return (
              <SealPaletteItem
                key={t.id}
                token={t}
                used={used}
                pressed={!used && pressedId === t.id}
                onPick={handlePick}
              />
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
});

export const Legend = memo(function Legend({
  indicator = 'eggs',
  compact = false,
}: {
  indicator?: IndicatorStyle;
  compact?: boolean;
}) {
  const cls = compact ? 'legend legend--compact' : 'legend';
  const pipSize = compact ? 11 : 13;

  if (indicator === 'numbers') {
    return (
      <div className={cls} role="note" aria-label="Keterangan petunjuk angka">
        <span className="legend__item legend__item--green">
          <span className="pip-num pip-num--green pip-num--mini" aria-hidden="true">✓</span>
          <span>Tepat</span>
        </span>
        <span className="legend__item legend__item--yellow">
          <span className="pip-num pip-num--yellow pip-num--mini" aria-hidden="true">⇄</span>
          <span>Salah slot</span>
        </span>
      </div>
    );
  }

  return (
    <div className={cls} role="note" aria-label="Keterangan petunjuk telur">
      <span className="legend__item legend__item--green">
        <EggPipSprite kind="green" size={pipSize} />
        <span>Tepat</span>
      </span>
      <span className="legend__item legend__item--yellow">
        <EggPipSprite kind="yellow" size={pipSize} />
        <span>Salah slot</span>
      </span>
      <span className="legend__item legend__item--none">
        <EggPipSprite kind="none" size={pipSize} />
        <span>Meleset</span>
      </span>
    </div>
  );
});

export const SecretAltar = memo(function SecretAltar({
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
          const token = resolveToken(id);
          return (
            <div key={i} className="resultcard__nest-slot" title={token.label}>
              <StrawNestSvg className="resultcard__nest-svg" />
              <span className="resultcard__nest-token">
                <TokenSprite
                  id={token.id}
                  emoji={token.emoji}
                  label={token.label}
                  className="resultcard__nest-sprite"
                />
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
});

export function ResultOverlay({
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
