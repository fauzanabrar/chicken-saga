import type { FormEvent } from 'react';
import { SwordsIconSvg } from '../../assets/sprites.js';
import { ChickenMascot } from '../../components/ChickenMascot.js';
import { DIFF_LABEL } from '../../components/board.js';
import type { RoomSummary } from '../../net/roomsApi.js';

export function InviteJoinView({
  inviteId,
  inviteInfo,
  inviteLoading,
  inviteError,
  playerName,
  joinPassword,
  onNameChange,
  onPasswordChange,
  onBack,
  onSubmit,
}: {
  inviteId: string | null;
  inviteInfo: RoomSummary | null;
  inviteLoading: boolean;
  inviteError: string;
  playerName: string;
  joinPassword: string;
  onNameChange: (name: string) => void;
  onPasswordChange: (pw: string) => void;
  onBack: () => void;
  onSubmit: (e: FormEvent) => void;
}) {
  return (
    <div className="lobby">
      <form className="gamebox subpanel" onSubmit={onSubmit}>
        <div className="gamebox__scroll coop-parchment">
          <div className="submenu-head">
            <button type="button" className="btn-back" onClick={onBack}>
              ← Kembali
            </button>
            <div className="submenu-title-wrap">
              <div className="submenu-title">
                <SwordsIconSvg size={18} />
                <span>GABUNG ROOM</span>
              </div>
              <div className="submenu-sub">{inviteId ? `ID: ${inviteId}` : ''}</div>
            </div>
          </div>

          {inviteLoading ? (
            <div className="gate gate--compact">
              <div className="gate__body">
                <ChickenMascot mood="thinking" size="md" />
                <p className="hint">Memeriksa info room…</p>
              </div>
            </div>
          ) : !inviteInfo ? (
            <div className="gate gate--compact">
              <div className="gate__body">
                <div className="error">{inviteError || 'Room tidak tersedia.'}</div>
                <button type="button" className="ghost" onClick={onBack}>
                  Ke Menu Utama
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="invite-card">
                <div className="invite-card__row">
                  <span>Host</span>
                  <strong>{inviteInfo.hostName}</strong>
                </div>
                <div className="invite-card__row">
                  <span>Mode</span>
                  <strong>
                    {inviteInfo.mode === 'race' ? '🏁 Balapan Segel' : '⚔️ Adu Silang'}
                  </strong>
                </div>
                <div className="invite-card__row">
                  <span>Kesulitan</span>
                  <strong>{DIFF_LABEL[inviteInfo.difficulty]}</strong>
                </div>
                <div className="invite-card__row">
                  <span>Pemain</span>
                  <strong>
                    {inviteInfo.clients}/{inviteInfo.maxClients} orang
                  </strong>
                </div>
                <div className="invite-card__row">
                  <span>Keamanan</span>
                  <strong>
                    {inviteInfo.hasPassword ? '🔒 Pakai Password' : '🔓 Tanpa Password'}
                  </strong>
                </div>
              </div>

              <label className="nameplate nameplate--first">
                <span>NAMA PLAYER</span>
                <input
                  value={playerName}
                  maxLength={20}
                  autoComplete="nickname"
                  placeholder="mis. Jago Ganteng"
                  onChange={(e) => onNameChange(e.target.value)}
                />
              </label>

              {inviteInfo.hasPassword && (
                <label className="nameplate nameplate--first">
                  <span>PASSWORD ROOM</span>
                  <input
                    type="password"
                    value={joinPassword}
                    maxLength={32}
                    autoFocus
                    placeholder="Masukkan password..."
                    onChange={(e) => onPasswordChange(e.target.value)}
                  />
                </label>
              )}

              {inviteError && <div className="error error--inline">{inviteError}</div>}

              <button type="submit" className="cta">
                ⚔️ GABUNG ROOM
              </button>
            </>
          )}
        </div>
      </form>
    </div>
  );
}
