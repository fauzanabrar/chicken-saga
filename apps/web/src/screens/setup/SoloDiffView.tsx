import { PuzzleIconSvg } from '../../assets/sprites.js';
import type { Difficulty } from '../../types.js';
import { DifficultyPicker } from './DifficultyPicker.js';

export function SoloDiffView({
  difficulty,
  onChangeDifficulty,
  onBack,
  onStart,
}: {
  difficulty: Difficulty;
  onChangeDifficulty: (diff: Difficulty) => void;
  onBack: () => void;
  onStart: () => void;
}) {
  return (
    <div className="lobby">
      <form
        className="gamebox subpanel"
        onSubmit={(e) => {
          e.preventDefault();
          onStart();
        }}
      >
        <div className="gamebox__scroll coop-parchment">
          <div className="submenu-head">
            <button type="button" className="btn-back" onClick={onBack}>
              ← Kembali
            </button>
            <div className="submenu-title-wrap">
              <div className="submenu-title">
                <PuzzleIconSvg size={18} />
                <span>SOLO</span>
              </div>
              <div className="submenu-sub">Pilih tingkat kesulitan</div>
            </div>
          </div>

          <DifficultyPicker value={difficulty} onChange={onChangeDifficulty} />

          <button type="submit" className="cta">
            ▶ MULAI MAIN
          </button>
        </div>
      </form>
    </div>
  );
}
