import { useEffect, useRef, useState } from 'react';
import {
  DIFFICULTIES,
  MIN_ROOM_PLAYERS,
  ROOM_PLAYER_CHOICES,
  type Difficulty,
  type PuzzleConfig,
} from '@chicken-saga/shared';
import { DiffBadgeSprite, EggPipSprite, NinjaChickSvg } from '../../assets/sprites.js';
import { DIFF_LABEL } from '../../components/board.js';
import type { PlayerSnap, PuzzleSnapshot } from '../../net/useRoom.js';
import type { DuelMode } from '../../types.js';
import { copyToClipboard, sfx, type IndicatorStyle } from '../../utils/prefs.js';
import { MultiHud } from './MultiHud.js';

export function WaitingLobby({
  snapshot,
  sessionId,
  roomId,
  hasPassword,
  activeMode,
  activeDiff,
  config,
  paletteLength,
  allPlayers,
  me,
  indicator = 'eggs',
  error,
  onSend,
  onExit,
}: {
  snapshot: PuzzleSnapshot;
  sessionId: string;
  roomId: string;
  hasPassword: boolean;
  activeMode: DuelMode;
  activeDiff: Difficulty;
  config: PuzzleConfig;
  paletteLength: number;
  allPlayers: PlayerSnap[];
  me: PlayerSnap | undefined;
  indicator?: IndicatorStyle;
  error: string;
  onSend: (type: string, payload: unknown) => void;
  onExit: () => void;
}) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [acknowledgedRulesVer, setAcknowledgedRulesVer] = useState<number>(snapshot.rulesVersion);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const isHost = snapshot.hostId === sessionId;
  const playerCount = allPlayers.length;
  const guests = allPlayers.filter((p) => p.id !== snapshot.hostId);
  const readyGuests = guests.filter((g) => g.ready && g.connected).length;
  const reconnectingGuest = guests.find((g) => !g.connected);
  const allGuestsReady = playerCount >= MIN_ROOM_PLAYERS && readyGuests === guests.length;
  const isRace = activeMode === 'race';
  const rulesUpdated = !isHost && !me?.ready && snapshot.rulesVersion > acknowledgedRulesVer;
  const seatSlots = Array.from(
    { length: Math.max(MIN_ROOM_PLAYERS, snapshot.maxPlayers) },
    (_, i) => allPlayers[i] ?? null,
  );

  const shareUrl =
    roomId && typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?room=${roomId}`
      : '';

  async function handleCopyLink() {
    if (!shareUrl) return;
    const ok = await copyToClipboard(shareUrl);
    if (!ok) {
      setCopiedLink(false);
      return;
    }
    setCopiedLink(true);
    sfx.place();
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedLink(false);
      copyTimerRef.current = null;
    }, 2000);
  }

  return (
    <div className="game">
      <MultiHud
        mode={activeMode}
        difficulty={activeDiff}
        leftExtra={
          <span className="hud__badge hud__badge--count">
            {hasPassword ? '🔒 ' : ''}👥 {playerCount}/{snapshot.maxPlayers}
          </span>
        }
        onExit={onExit}
      />

      <div className="gamebox lobbybox">
        <div className="gamebox__scroll coop-parchment lobbybox__scroll">
          <div
            className="seatstrip"
            style={{ gridTemplateColumns: `repeat(${seatSlots.length}, minmax(0, 1fr))` }}
          >
            {seatSlots.map((p, i) => {
              if (!p) {
                return (
                  <div key={`empty-${i}`} className="seat seat--empty">
                    <div className="seat__basket" aria-hidden="true">
                      <span className="seat__ico">＋</span>
                    </div>
                    <span className="seat__name">Kosong</span>
                  </div>
                );
              }
              const pIsHost = p.id === snapshot.hostId;
              const pIsMe = p.id === sessionId;
              const pOffline = !p.connected;
              return (
                <div
                  key={p.id}
                  className={[
                    'seat',
                    pIsMe ? 'seat--me' : '',
                    pOffline ? 'seat--reconnecting' : pIsHost ? 'seat--host' : p.ready ? 'seat--ready' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {(pOffline || pIsHost || p.ready) && (
                    <span className="seat__badge" aria-hidden="true">
                      {pOffline ? '📡' : pIsHost ? '👑' : '✅'}
                    </span>
                  )}
                  <div className="seat__basket" aria-hidden="true">
                    <NinjaChickSvg variant="head" size={26} />
                  </div>
                  <span className="seat__name">{p.name}</span>
                  <span className="seat__tag">
                    {pOffline
                      ? p.reconnectLeft > 0
                        ? `${p.reconnectLeft}d`
                        : 'PUTUS'
                      : pIsHost
                        ? 'HOST'
                        : p.ready
                          ? 'READY'
                          : 'WAIT'}
                  </span>
                </div>
              );
            })}
          </div>

          {shareUrl && playerCount < snapshot.maxPlayers && (
            <div className="sharechip">
              <input
                readOnly
                value={shareUrl}
                aria-label="Link undangan room"
                onClick={(e) => e.currentTarget.select()}
              />
              <button type="button" onClick={() => void handleCopyLink()}>
                {copiedLink ? '✅ Tersalin' : '🔗 Salin'}
              </button>
            </div>
          )}

          {isHost ? (
            <div className="lobbywell">
              <div className="lobbysec">
                <span className="lobbysec__lbl">MODE</span>
                <div className="hostmode-row">
                  <button
                    type="button"
                    className={`hostpill ${activeMode === 'race' ? 'hostpill--yellow' : ''}`}
                    aria-pressed={activeMode === 'race'}
                    onClick={() => {
                      if (activeMode === 'race') return;
                      sfx.place();
                      onSend('update_rules', { mode: 'race' });
                    }}
                  >
                    🏁 Balapan Segel
                  </button>
                  <button
                    type="button"
                    className={`hostpill ${activeMode === 'cross' ? 'hostpill--blue' : ''}`}
                    aria-pressed={activeMode === 'cross'}
                    onClick={() => {
                      if (activeMode === 'cross') return;
                      sfx.place();
                      onSend('update_rules', { mode: 'cross' });
                    }}
                  >
                    ⚔️ Adu Silang
                  </button>
                </div>
              </div>

              <div className="lobbysec">
                <span className="lobbysec__lbl">TINGKAT KESULITAN</span>
                <div className="ranks">
                  {DIFFICULTIES.map((d) => (
                    <button
                      type="button"
                      key={d}
                      data-diff={d}
                      className={`rank ${activeDiff === d ? 'rank--on' : ''}`}
                      aria-pressed={activeDiff === d}
                      onClick={() => {
                        if (activeDiff === d) return;
                        sfx.place();
                        onSend('update_rules', { difficulty: d });
                      }}
                    >
                      <span className="rank__icon" aria-hidden="true">
                        <DiffBadgeSprite difficulty={d} size={22} />
                      </span>
                      <span className="rank__name">{DIFF_LABEL[d]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lobbysec">
                <span className="lobbysec__lbl">MAKSIMAL PEMAIN</span>
                <div className="limitpills">
                  {ROOM_PLAYER_CHOICES.map((cnt) => (
                    <button
                      type="button"
                      key={cnt}
                      disabled={cnt < playerCount}
                      className={`limitpill ${snapshot.maxPlayers === cnt ? 'limitpill--on' : ''}`}
                      aria-pressed={snapshot.maxPlayers === cnt}
                      onClick={() => {
                        if (snapshot.maxPlayers === cnt) return;
                        sfx.place();
                        onSend('update_rules', { maxPlayers: cnt });
                      }}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lobbysec lobbysec--foot orbkey">
                <span>
                  {isRace ? '🏁 Tebak kode sama' : '⚔️ Saling bikin kode'} · {snapshot.slots} slot ·{' '}
                  {paletteLength} segel · {snapshot.maxAttempts}x ·{' '}
                  {config.allowDuplicates ? 'kode kembar' : 'kode unik'}
                </span>
              </div>
            </div>
          ) : (
            <div className="lobbywell guestbrief">
              {rulesUpdated && <span className="rulealert">⚠️ Aturan diubah Host</span>}

              <div className="guestfacts">
                <div className="guestfact">
                  <span className="guestfact__lbl">MODE</span>
                  <strong className="guestfact__val">
                    {isRace ? '🏁 Balapan' : '⚔️ Adu Silang'}
                  </strong>
                </div>
                <div className="guestfact">
                  <span className="guestfact__lbl">KESULITAN</span>
                  <strong className="guestfact__val">
                    <DiffBadgeSprite difficulty={activeDiff} size={15} />
                    <span>{DIFF_LABEL[activeDiff]}</span>
                  </strong>
                </div>
                <div className="guestfact">
                  <span className="guestfact__lbl">MAKS PEMAIN</span>
                  <strong className="guestfact__val">👥 {snapshot.maxPlayers}</strong>
                </div>
              </div>

              <div className="lobbysec guestbrief__body">
                <p className="guestbrief__line">
                  {isRace
                    ? 'Tebak 1 kode sama. Paling cepat menang!'
                    : 'Susun kode rahasia, lalu adu cepat bobol kode lawan!'}
                </p>

                <div className="specrow">
                  <span>🎯 {snapshot.slots} Slot</span>
                  <span>🐔 {paletteLength} Segel</span>
                  <span>🔢 {snapshot.maxAttempts}x</span>
                  <span>{config.allowDuplicates ? '🔁 Kode Kembar' : '✨ Kode Unik'}</span>
                </div>
              </div>

              <div className="orbkey orbkey--sep">
                {indicator === 'numbers' ? (
                  <>
                    <span className="orbkey__item">
                      <span className="pip-num pip-num--green pip-num--mini" aria-hidden="true">✓</span> Tepat
                    </span>
                    <span className="orbkey__item">
                      <span className="pip-num pip-num--yellow pip-num--mini" aria-hidden="true">⇄</span> Geser
                    </span>
                  </>
                ) : (
                  <>
                    <span className="orbkey__item">
                      <EggPipSprite kind="green" size={13} /> Tepat
                    </span>
                    <span className="orbkey__item">
                      <EggPipSprite kind="yellow" size={13} /> Geser
                    </span>
                    <span className="orbkey__item">
                      <EggPipSprite kind="none" size={13} /> Salah
                    </span>
                  </>
                )}
                <span>· Tebakan boleh kembar</span>
              </div>
            </div>
          )}

          {snapshot.message && <p className="lobby__notice">{snapshot.message}</p>}
          {error && <div className="error error--inline">{error}</div>}

          {isHost ? (
            <button
              type="button"
              className="cta"
              disabled={!allGuestsReady}
              onClick={() => {
                sfx.submit();
                onSend('start', {});
              }}
            >
              {playerCount < MIN_ROOM_PLAYERS
                ? `⏳ TUNGGU PEMAIN (${playerCount}/${snapshot.maxPlayers})`
                : reconnectingGuest
                  ? `📡 TUNGGU ${reconnectingGuest.name.toUpperCase()} (${reconnectingGuest.reconnectLeft}d)`
                  : !allGuestsReady
                    ? `⏳ TUNGGU READY (${readyGuests}/${guests.length})`
                    : '▶ START GAME'}
            </button>
          ) : me?.ready ? (
            <div className="readybar">
              <span>✅ SIAP · Tunggu Host Start</span>
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  sfx.clear();
                  onSend('ready', { ready: false });
                }}
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="cta"
              onClick={() => {
                sfx.submit();
                setAcknowledgedRulesVer(snapshot.rulesVersion);
                onSend('ready', { ready: true });
              }}
            >
              ✅ READY
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
