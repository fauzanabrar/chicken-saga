import type { Difficulty } from '@chicken-saga/shared';
import { CountdownEggSvg } from '../../assets/sprites.js';
import type { DuelMode } from '../../types.js';
import { MultiHud } from './MultiHud.js';

export function CountdownView({
  mode,
  difficulty,
  countdown,
  playerCount,
  onExit,
}: {
  mode: DuelMode;
  difficulty: Difficulty;
  countdown: number;
  playerCount: number;
  onExit: () => void;
}) {
  const countNum = countdown || 1;
  const modeBadge = mode === 'race' ? '🏁 BALAPAN' : '⚔️ ADU SILANG';

  return (
    <div className="game">
      <MultiHud mode={mode} difficulty={difficulty} onExit={onExit} />

      <div className="gamebox gate countdown">
        <div className="gamebox__scroll coop-parchment gate__body">
          <p className="countdown__label">Bersiap…</p>
          <div key={countNum} className="countdown__egg-wrap">
            <CountdownEggSvg count={countNum} size={132} className="countdown__egg" />
            <span className="countdown__num">{countNum}</span>
          </div>
          <p className="countdown__sub">
            {modeBadge} · {playerCount} Pemain
          </p>
        </div>
      </div>
    </div>
  );
}
