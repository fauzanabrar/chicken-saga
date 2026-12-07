import { memo, type ReactNode } from 'react';
import type { Difficulty } from '@chicken-saga/shared';
import { FlagIconSvg, SwordsIconSvg } from '../../assets/sprites.js';
import { DIFF_LABEL } from '../../components/board.js';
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

export function MultiHud({
  mode,
  difficulty,
  rule,
  leftExtra,
  rightExtra,
  onExit,
}: {
  mode: DuelMode;
  difficulty: Difficulty;
  rule?: string;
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
        {leftExtra}
      </div>
      <div className="hud__right">
        {rightExtra}
        <button type="button" className="ghost hud__menu" onClick={onExit}>
          Keluar
        </button>
      </div>
    </div>
  );
}
