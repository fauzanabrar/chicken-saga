import type { ReactNode } from 'react';
import { getToken, type Difficulty, type Token } from '@chicken-saga/shared';

export const DIFF_LABEL: Record<Difficulty, string> = {
  easy: 'Mudah',
  medium: 'Sedang',
  hard: 'Sulit',
  extreme: 'Ekstrem',
};

export function Seal({
  token,
  onClick,
  dimmed = false,
  focused = false,
  placed = false,
}: {
  token: Token;
  onClick?: () => void;
  dimmed?: boolean;
  focused?: boolean;
  placed?: boolean;
}) {
  const cls = [
    'seal',
    dimmed ? 'seal--dim' : '',
    focused ? 'seal--focus' : '',
    placed ? 'seal--placed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={cls}
      style={{ background: token.color }}
      title={token.label}
      aria-label={token.label}
      onClick={onClick}
      disabled={!onClick}
    >
      <span className="seal__emoji">{token.emoji}</span>
    </button>
  );
}

export function Pips({ slots, green, yellow }: { slots: number; green: number; yellow: number }) {
  const pips: string[] = [];
  for (let i = 0; i < green; i++) pips.push('green');
  for (let i = 0; i < yellow; i++) pips.push('yellow');
  while (pips.length < slots) pips.push('none');

  return (
    <div
      className={`pips ${slots === 4 ? 'pips--4' : ''}`}
      aria-label={`${green} hijau, ${yellow} kuning`}
    >
      {pips.map((k, i) => (
        <span key={i} className={`pip pip--${k}`} />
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
}: {
  index: number;
  seals: string[];
  slots: number;
  green: number;
  yellow: number;
}) {
  return (
    <div className="tablet tablet--done">
      <span className="tablet__num">{index + 1}</span>
      <div className="row__seals">
        {seals.map((id, i) => (
          <Seal key={i} token={getToken(id)!} />
        ))}
      </div>
      <Pips slots={slots} green={green} yellow={yellow} />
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
    <div className="tablet tablet--active">
      <div className="row__seals">
        {current.map((id, i) =>
          id ? (
            <Seal
              key={`${i}-${id}`}
              token={getToken(id)!}
              placed
              focused={cursor === i}
              onClick={() => onSelectSlot(i)}
            />
          ) : (
            <button
              key={i}
              type="button"
              className={`socket ${cursor === i ? 'socket--focus' : ''}`}
              aria-label={`Slot ${i + 1}`}
              onClick={() => onSelectSlot(i)}
            />
          ),
        )}
      </div>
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
            className="iconbtn"
            title="Kosongkan baris (Esc)"
            aria-label="Kosongkan baris"
            onClick={onClearAll}
          >
            ✕
          </button>
        )}
        <button type="button" className="submit" disabled={!rowFull} onClick={onSubmit}>
          {actionLabel}
        </button>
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
  return (
    <div className="tray">
      {tokens.map((t) => {
        const used = usedIds ? usedIds.includes(t.id) : false;
        return (
          <div key={t.id} className="tray__item">
            <Seal token={t} dimmed={used} onClick={used ? undefined : () => onPick(t.id)} />
            <span className="tray__name">{t.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export function Legend() {
  return (
    <p className="legend">
      <span>
        <span className="pip pip--green" /> Tepat
      </span>
      <span>
        <span className="pip pip--yellow" /> Salah slot
      </span>
      <span>
        <span className="pip pip--none" /> Meleset
      </span>
    </p>
  );
}

export function ResultOverlay({
  badge,
  title,
  subtitle,
  variant = 'win',
  answerLabel = 'KODE RAHASIA',
  answer,
  actions,
}: {
  badge: string;
  title: string;
  subtitle?: string;
  variant?: 'win' | 'lose' | 'draw';
  answerLabel?: string;
  answer: string[];
  actions: ReactNode;
}) {
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`resultcard resultcard--${variant}`}>
        <div className="resultcard__badge" aria-hidden="true">
          {badge}
        </div>
        <h2>{title}</h2>
        {subtitle && <p className="resultcard__sub">{subtitle}</p>}
        {answer.length > 0 && (
          <div className="resultcard__altar">
            <span className="resultcard__label">{answerLabel}</span>
            <div className="row__seals row__seals--center">
              {answer.map((id, i) => (
                <Seal key={i} token={getToken(id)!} />
              ))}
            </div>
          </div>
        )}
        <div className="resultcard__actions">{actions}</div>
      </div>
    </div>
  );
}
