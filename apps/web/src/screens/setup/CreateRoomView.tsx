import { useState, type FormEvent } from 'react';
import { ROOM_PLAYER_CHOICES } from '@chicken-saga/shared';
import type { Difficulty, DuelMode } from '../../types.js';
import { sfx } from '../../utils/prefs.js';
import { DifficultyPicker } from './DifficultyPicker.js';

export function CreateRoomView({
  playerName,
  initialDifficulty,
  onBack,
  onCreate,
}: {
  playerName: string;
  initialDifficulty: Difficulty;
  onBack: () => void;
  onCreate: (opts: {
    mode: DuelMode;
    difficulty: Difficulty;
    maxPlayers: number;
    password?: string;
  }) => void;
}) {
  const [duelMode, setDuelMode] = useState<DuelMode>('race');
  const [duelDiff, setDuelDiff] = useState<Difficulty>(initialDifficulty);
  const [duelMaxPlayers, setDuelMaxPlayers] = useState<number>(5);
  const [usePassword, setUsePassword] = useState(false);
  const [roomPassword, setRoomPassword] = useState('');
  const [createError, setCreateError] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const pw = roomPassword.trim();
    if (usePassword && !pw) {
      setCreateError('Isi password room atau matikan opsi password.');
      return;
    }
    setCreateError('');
    onCreate({
      mode: duelMode,
      difficulty: duelDiff,
      maxPlayers: duelMaxPlayers,
      password: usePassword ? pw : undefined,
    });
  }

  return (
    <div className="lobby">
      <form className="gamebox subpanel" onSubmit={handleSubmit}>
        <div className="gamebox__scroll coop-parchment">
          <div className="submenu-head">
            <button type="button" className="btn-back" onClick={onBack}>
              ← Kembali
            </button>
            <div className="submenu-title-wrap">
              <div className="submenu-title">🏠 BUAT ROOM</div>
              <div className="submenu-sub">{playerName}</div>
            </div>
          </div>

          <div className="formgroup">
            <span className="formlabel">MODE</span>
            <div className="duelmode-grid">
              <button
                type="button"
                className={`choicecard ${duelMode === 'race' ? 'choicecard--yellow' : ''}`}
                aria-pressed={duelMode === 'race'}
                onClick={() => {
                  sfx.place();
                  setDuelMode('race');
                }}
              >
                <span className="choicecard__title">🏁 Balapan Segel</span>
              </button>
              <button
                type="button"
                className={`choicecard ${duelMode === 'cross' ? 'choicecard--blue' : ''}`}
                aria-pressed={duelMode === 'cross'}
                onClick={() => {
                  sfx.place();
                  setDuelMode('cross');
                }}
              >
                <span className="choicecard__title">⚔️ Adu Silang</span>
              </button>
            </div>
          </div>

          <DifficultyPicker value={duelDiff} onChange={setDuelDiff} />

          <div className="formgroup">
            <span className="formlabel">MAKSIMAL PEMAIN</span>
            <div className="limitpills">
              {ROOM_PLAYER_CHOICES.map((cnt) => (
                <button
                  type="button"
                  key={cnt}
                  className={`limitpill ${duelMaxPlayers === cnt ? 'limitpill--on' : ''}`}
                  aria-pressed={duelMaxPlayers === cnt}
                  onClick={() => {
                    sfx.place();
                    setDuelMaxPlayers(cnt);
                  }}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          <div className="formgroup">
            <div className="setting-row">
              <div className="setting-row__title">
                {usePassword ? '🔒' : '🔓'} Password Room
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={usePassword}
                aria-label="Pakai password room"
                className={`switch ${usePassword ? 'switch--on' : ''}`}
                onClick={() => {
                  setUsePassword((prev) => !prev);
                  setCreateError('');
                  sfx.place();
                }}
              >
                <span className="switch__thumb" aria-hidden="true" />
              </button>
            </div>

            {usePassword && (
              <label className="nameplate nameplate--pw">
                <span>PASSWORD</span>
                <input
                  type="text"
                  value={roomPassword}
                  maxLength={32}
                  autoFocus
                  placeholder="Password room..."
                  onChange={(e) => {
                    setRoomPassword(e.target.value);
                    setCreateError('');
                  }}
                />
              </label>
            )}
          </div>

          {createError && <div className="error error--inline">{createError}</div>}

          <button type="submit" className="cta">
            🚀 BUAT ROOM
          </button>
        </div>
      </form>
    </div>
  );
}
