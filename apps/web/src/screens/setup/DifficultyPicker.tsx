import { DIFFICULTIES, DIFFICULTY_PRESETS, type Difficulty } from '@chicken-saga/shared';
import { DiffBadgeSprite, HourglassIconSvg } from '../../assets/sprites.js';
import { DIFF_LABEL } from '../../components/board.js';
import { sfx } from '../../utils/prefs.js';

export function DifficultyPicker({
  value,
  onChange,
}: {
  value: Difficulty;
  onChange: (diff: Difficulty) => void;
}) {
  const cfg = DIFFICULTY_PRESETS[value];
  return (
    <div className="formgroup">
      <span className="formlabel">TINGKAT KESULITAN</span>
      <div className="ranks">
        {DIFFICULTIES.map((d) => (
          <button
            type="button"
            key={d}
            data-diff={d}
            className={`rank ${value === d ? 'rank--on' : ''}`}
            aria-pressed={value === d}
            onClick={() => {
              sfx.place();
              onChange(d);
            }}
          >
            <span className="rank__icon" aria-hidden="true">
              <DiffBadgeSprite difficulty={d} size={22} />
            </span>
            <span className="rank__name">{DIFF_LABEL[d]}</span>
          </button>
        ))}
      </div>
      <div className="specbar" aria-label="Detail tingkat kesulitan">
        <div className="specbar__item">
          <span className="specbar__lbl">SLOT</span>
          <span className="specbar__val">
            <span className="specbar__ico" aria-hidden="true">🎯</span>
            <span>{cfg.slots}</span>
          </span>
        </div>
        <div className="specbar__item">
          <span className="specbar__lbl">SEGEL</span>
          <span className="specbar__val">
            <span className="specbar__ico" aria-hidden="true">🐔</span>
            <span>{cfg.paletteSize}</span>
          </span>
        </div>
        <div className="specbar__item">
          <span className="specbar__lbl">TEBAKAN</span>
          <span className="specbar__val">
            <HourglassIconSvg size={12} />
            <span>{cfg.maxAttempts}</span>
          </span>
        </div>
        <div className="specbar__item">
          <span className="specbar__lbl">KEMBAR</span>
          <span className={`specbar__val ${cfg.allowDuplicates ? 'specbar__val--warn' : ''}`}>
            <span className="specbar__ico" aria-hidden="true">
              {cfg.allowDuplicates ? '🔁' : '✨'}
            </span>
            <span>{cfg.allowDuplicates ? 'Boleh' : 'Tidak'}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
