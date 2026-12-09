import { memo, type ReactNode } from 'react';
import type { Difficulty } from '@chicken-saga/shared';
import { FlagIconSvg, SwordsIconSvg } from '../../assets/sprites.js';
import { DIFF_LABEL, TriesCounter } from '../../components/board.js';
import type { DuelMode } from '../../types.js';

export const ModeBadge = memo(function ModeBadge({
  mode,
  difficulty,
}: {
  mode: DuelMode;
  difficulty: Difficulty;
}) {
  const isRace = mode === 'race';
  return (
    <span className={`hud__badge ${isRace ? 'hud__badge--race' : 'hud__badge--cross'}`}>
      {isRace ? (
        <FlagIconSvg size={15} className="hud__badge-ico" />
      ) : (
        <SwordsIconSvg size={15} className="hud__badge-ico" />
      )}
      <span>
        {isRace ? 'BALAPAN' : 'ADU SILANG'} • {DIFF_LABEL[difficulty].toUpperCase()}
      </span>
    </span>
  );
});

export const MultiHud = memo(function MultiHud({
  mode,
  difficulty,
  rule,
  playerCount,
  maxPlayers,
  hasPassword,
  triesLeft,
  maxAttempts,
  triesLow,
  leftExtra,
  rightExtra,
  onExit,
}: {
  mode: DuelMode;
  difficulty: Difficulty;
  rule?: string;
  playerCount?: number;
  maxPlayers?: number;
  hasPassword?: boolean;
  triesLeft?: number;
  maxAttempts?: number;
  triesLow?: boolean;
  leftExtra?: ReactNode;
  rightExtra?: ReactNode;
  onExit: () => void;
}) {
  return (
    <div className="hud hud--coop">
      <div className="hud__hangers" aria-hidden="true">
        <span className="hud__rope coop-rope" />
        <span className="hud__rope coop-rope" />
      </div>
      <div className="hud__left">
        <ModeBadge mode={mode} difficulty={difficulty} />
        {rule && <span className="hud__rule">{rule}</span>}
        {playerCount !== undefined && maxPlayers !== undefined && (
          <span className="hud__badge hud__badge--count">
            {hasPassword ? '🔒 ' : ''}👥 {playerCount}/{maxPlayers}
          </span>
        )}
        {leftExtra}
      </div>
      <div className="hud__right">
        {triesLeft !== undefined && maxAttempts !== undefined && (
          <TriesCounter
            attemptsLeft={triesLeft}
            maxAttempts={maxAttempts}
            isLow={Boolean(triesLow)}
          />
        )}
        {rightExtra}
        <button type="button" className="ghost hud__menu" onClick={onExit}>
          Keluar
        </button>
      </div>
    </div>
  );
});
