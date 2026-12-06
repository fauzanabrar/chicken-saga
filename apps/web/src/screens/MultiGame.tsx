import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  DIFFICULTIES,
  DIFFICULTY_PRESETS,
  MIN_ROOM_PLAYERS,
  ROOM_PLAYER_CHOICES,
  getToken,
  paletteFor,
  type Difficulty,
} from '@chicken-saga/shared';
import {
  ActiveGuessRow,
  DIFF_LABEL,
  GuessRow,
  Legend,
  ResultOverlay,
  Seal,
  SealPalette,
} from '../components/board.js';
import { useGuessInput } from '../components/useGuessInput.js';
import { useRoom, type PlayerSnap } from '../net/useRoom.js';
import type { DuelMode, GameSession } from '../types.js';
import { recordMatch, sfx } from '../utils/prefs.js';

interface Props {
  session: Extract<GameSession, { kind: 'duel' }>;
  onExit: () => void;
}

const DIFF_ICON: Record<Difficulty, string> = {
  easy: '🥚',
  medium: '🪶',
  hard: '🐔',
  extreme: '🔥',
};

export function MultiGame({ session, onExit }: Props) {
  const room = useRoom(session);
  const s = room.snapshot;

  // Always follow authoritative room settings (the Room Master can update them in lobby).
  const activeMode: DuelMode =
    s?.mode === 'cross' ? 'cross' : s?.mode === 'race' ? 'race' : session.mode;
  const activeDiff: Difficulty = DIFFICULTIES.includes(s?.difficulty as Difficulty)
    ? (s!.difficulty as Difficulty)
    : session.difficulty;
  const cfg = DIFFICULTY_PRESETS[activeDiff];
  const slots = s?.slots ?? cfg.slots;

  const [lockedSecret, setLockedSecret] = useState<string[] | null>(null);
  const [dismissedResult, setDismissedResult] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [retryPassword, setRetryPassword] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const recordedRef = useRef(false);
  const prevPhaseRef = useRef<string | undefined>(undefined);

  const paletteIds = useMemo(
    () => (s?.palette?.length ? s.palette : paletteFor(cfg)),
    [s, cfg],
  );
  const paletteTokens = useMemo(
    () => paletteIds.map((id) => getToken(id)!),
    [paletteIds],
  );

  const allPlayers = useMemo(
    () => (s ? Object.values(s.players).sort((a, b) => a.seat - b.seat) : []),
    [s],
  );
  const me = s ? s.players[room.sessionId] : undefined;
  const opponents = useMemo(
    () => allPlayers.filter((p) => p.id !== room.sessionId),
    [allPlayers, room.sessionId],
  );

  const phase = s?.phase;
  const isSetupInput = Boolean(s && room.connected && phase === 'setup' && !me?.ready);
  const attemptsLeft = s ? s.maxAttempts - (me?.attempts ?? 0) : cfg.maxAttempts;
  const isPlayingInput = Boolean(
    s && room.connected && phase === 'playing' && !me?.solved && attemptsLeft > 0,
  );
  const inputEnabled = isSetupInput || isPlayingInput;
  const enforceDistinct = isSetupInput && !cfg.allowDuplicates;

  const sendRoom = room.send;
  const handleInputSubmit = useCallback(
    (seals: string[]) => {
      if (phase === 'setup') {
        setLockedSecret(seals);
        sendRoom('secret', { seals });
      } else if (phase === 'playing') {
        sendRoom('guess', { seals });
      }
    },
    [phase, sendRoom],
  );

  const input = useGuessInput({
    slots,
    paletteIds,
    enforceDistinct,
    enabled: inputEnabled,
    onSubmit: handleInputSubmit,
  });

  const clearInput = input.clearAll;
  useEffect(() => {
    clearInput();
  }, [phase, clearInput]);

  const myHistoryCount = me?.history.length ?? 0;
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [myHistoryCount]);

  useEffect(() => {
    if (phase !== 'finished' || !s?.winner || recordedRef.current) return;
    recordedRef.current = true;
    const won = s.winner === room.sessionId;
    recordMatch(won, me?.attempts);
    if (won) sfx.win();
    else sfx.lose();
  }, [phase, s?.winner, room.sessionId, me?.attempts]);

  const countdownVal = s?.countdown ?? 0;
  useEffect(() => {
    const prev = prevPhaseRef.current;
    prevPhaseRef.current = phase;
    if (phase === 'countdown' && countdownVal > 0) {
      sfx.place();
    } else if (prev === 'countdown' && (phase === 'playing' || phase === 'setup')) {
      sfx.submit();
    }
  }, [phase, countdownVal]);

  const leaveAndExit = () => {
    room.leave();
    onExit();
  };

  const modeBadge = activeMode === 'race' ? '🏁 BALAPAN' : '⚔️ ADU SILANG';
  const shareUrl =
    room.roomId && typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?room=${room.roomId}`
      : '';

  async function copyShareLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      sfx.place();
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  }

  function handleRetryPassword(e: FormEvent) {
    e.preventDefault();
    const pw = retryPassword.trim();
    if (!pw) return;
    sfx.submit();
    room.retry(pw);
  }

  if (!s || (!room.connected && s.phase !== 'finished')) {
    const needsPw = room.errorCode === 401;
    return (
      <div className="gamebox gate">
        <span className="hud__badge">
          {modeBadge} · {DIFF_LABEL[activeDiff].toUpperCase()}
        </span>
        {room.error ? <div className="error">{room.error}</div> : <div className="spinner">🐓</div>}
        <p className="gate__title">
          {needsPw
            ? '🔒 Masukkan Password Room'
            : room.error
              ? 'Koneksi Bermasalah'
              : 'Menghubungkan Room…'}
        </p>

        {needsPw && (
          <form className="pwretry" onSubmit={handleRetryPassword}>
            <input
              type="password"
              value={retryPassword}
              maxLength={32}
              autoFocus
              placeholder="Password room..."
              onChange={(e) => setRetryPassword(e.target.value)}
            />
            <button type="submit" className="cta" disabled={!retryPassword.trim()}>
              Masuk Room
            </button>
          </form>
        )}

        <button type="button" className="ghost" onClick={leaveAndExit}>
          Kembali
        </button>
      </div>
    );
  }

  // ---- Interactive Waiting Lobby (2-5 players, host edits rules, guests click Ready) ----
  if (s.phase === 'waiting') {
    const hasPw = s.hasPassword || Boolean(session.password);
    const isHost = s.hostId === room.sessionId;
    const playerCount = allPlayers.length;
    const guests = allPlayers.filter((p) => p.id !== s.hostId);
    const readyGuests = guests.filter((g) => g.ready).length;
    const allGuestsReady = playerCount >= MIN_ROOM_PLAYERS && readyGuests === guests.length;
    const isRace = activeMode === 'race';
    const rulesUpdated = s.message.includes('mengubah aturan');
    const seatSlots = Array.from(
      { length: Math.max(MIN_ROOM_PLAYERS, s.maxPlayers) },
      (_, i) => allPlayers[i] ?? null,
    );

    return (
      <div className="game">
        <div className="hud">
          <div className="hud__left">
            <span className="hud__badge">
              {modeBadge} · {DIFF_LABEL[activeDiff].toUpperCase()}
            </span>
            <span className="hud__badge">
              {hasPw ? '🔒 ' : ''}👥 {playerCount}/{s.maxPlayers}
            </span>
          </div>
          <button type="button" className="ghost" onClick={leaveAndExit}>
            Keluar
          </button>
        </div>

        <div className="gamebox lobbybox">
          <div
            className="seatstrip"
            style={{ gridTemplateColumns: `repeat(${seatSlots.length}, minmax(0, 1fr))` }}
          >
            {seatSlots.map((p, i) => {
              if (!p) {
                return (
                  <div key={`empty-${i}`} className="seat seat--empty">
                    <span className="seat__ico">＋</span>
                    <span className="seat__name">Kosong</span>
                  </div>
                );
              }
              const pIsHost = p.id === s.hostId;
              const pIsMe = p.id === room.sessionId;
              return (
                <div
                  key={p.id}
                  className={`seat ${pIsMe ? 'seat--me' : ''} ${pIsHost ? 'seat--host' : p.ready ? 'seat--ready' : ''}`}
                >
                  <span className="seat__ico" aria-hidden="true">
                    {pIsHost ? '👑' : p.ready ? '✅' : '🐓'}
                  </span>
                  <span className="seat__name">{p.name}</span>
                  <span className="seat__tag">
                    {pIsHost ? 'HOST' : p.ready ? 'READY' : 'WAIT'}
                  </span>
                </div>
              );
            })}
          </div>

          {shareUrl && playerCount < s.maxPlayers && (
            <div className="sharechip">
              <input
                readOnly
                value={shareUrl}
                aria-label="Link undangan room"
                onClick={(e) => e.currentTarget.select()}
              />
              <button type="button" onClick={() => void copyShareLink()}>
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
                      sfx.place();
                      room.send('update_rules', { mode: 'race' });
                    }}
                  >
                    🏁 Balapan Segel
                  </button>
                  <button
                    type="button"
                    className={`hostpill ${activeMode === 'cross' ? 'hostpill--blue' : ''}`}
                    aria-pressed={activeMode === 'cross'}
                    onClick={() => {
                      sfx.place();
                      room.send('update_rules', { mode: 'cross' });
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
                        sfx.place();
                        room.send('update_rules', { difficulty: d });
                      }}
                    >
                      <span className="rank__icon" aria-hidden="true">
                        {DIFF_ICON[d]}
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
                      className={`limitpill ${s.maxPlayers === cnt ? 'limitpill--on' : ''}`}
                      aria-pressed={s.maxPlayers === cnt}
                      onClick={() => {
                        sfx.place();
                        room.send('update_rules', { maxPlayers: cnt });
                      }}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lobbysec lobbysec--foot orbkey">
                <span>
                  {isRace ? '🏁 Tebak kode sama' : '⚔️ Saling bikin kode'} · {s.slots} slot ·{' '}
                  {paletteIds.length} segel · {s.maxAttempts}x ·{' '}
                  {cfg.allowDuplicates ? 'kode kembar' : 'kode unik'}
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
                    {DIFF_ICON[activeDiff]} {DIFF_LABEL[activeDiff]}
                  </strong>
                </div>
                <div className="guestfact">
                  <span className="guestfact__lbl">MAKS PEMAIN</span>
                  <strong className="guestfact__val">👥 {s.maxPlayers}</strong>
                </div>
              </div>

              <div className="lobbysec guestbrief__body">
                <p className="guestbrief__line">
                  {isRace
                    ? 'Tebak 1 kode sama. Paling cepat menang!'
                    : 'Susun kode rahasia, lalu adu cepat bobol kode lawan!'}
                </p>

                <div className="specrow">
                  <span>🎯 {s.slots} Slot</span>
                  <span>🐔 {paletteIds.length} Segel</span>
                  <span>🔢 {s.maxAttempts}x</span>
                  <span>{cfg.allowDuplicates ? '🔁 Kode Kembar' : '✨ Kode Unik'}</span>
                </div>
              </div>

              <div className="orbkey orbkey--sep">
                <span className="orbkey__item">
                  <span className="pip pip--green" /> Tepat
                </span>
                <span className="orbkey__item">
                  <span className="pip pip--yellow" /> Geser
                </span>
                <span className="orbkey__item">
                  <span className="pip pip--none" /> Salah
                </span>
                <span>· Tebakan boleh kembar</span>
              </div>
            </div>
          )}

          {room.error && <div className="error error--inline">{room.error}</div>}

          {isHost ? (
            <button
              type="button"
              className="cta"
              disabled={!allGuestsReady}
              onClick={() => {
                sfx.submit();
                room.send('start', {});
              }}
            >
              {playerCount < MIN_ROOM_PLAYERS
                ? `⏳ TUNGGU PEMAIN (${playerCount}/${s.maxPlayers})`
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
                  room.send('ready', { ready: false });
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
                room.send('ready', { ready: true });
              }}
            >
              ✅ READY
            </button>
          )}
        </div>
      </div>
    );
  }

  // ---- 3-2-1 Animated Countdown ----
  if (s.phase === 'countdown') {
    return (
      <div className="game">
        <div className="hud">
          <span className="hud__badge">
            {modeBadge} · {DIFF_LABEL[activeDiff].toUpperCase()}
          </span>
          <button type="button" className="ghost" onClick={leaveAndExit}>
            Keluar
          </button>
        </div>

        <div className="gamebox gate countdown">
          <p className="countdown__label">Bersiap…</p>
          <div key={s.countdown} className="countdown__num">
            {s.countdown || 1}
          </div>
          <p className="countdown__sub">
            {modeBadge} · {allPlayers.length} Pemain
          </p>
        </div>
      </div>
    );
  }

  // ---- Cross setup: invent your secret ----
  if (s.phase === 'setup') {
    return (
      <div className="game">
        <div className="hud">
          <div className="hud__left">
            <span className="hud__badge">⚔️ ADU SILANG · {DIFF_LABEL[activeDiff].toUpperCase()}</span>
            <span className="hud__rule">susun segel</span>
          </div>
          <button type="button" className="ghost" onClick={leaveAndExit}>
            Keluar
          </button>
        </div>

        {opponents.length > 0 && (
          <div className={`oppsgrid ${opponents.length === 1 ? 'oppsgrid--single' : ''}`}>
            {opponents.map((opp) => (
              <div key={opp.id} className="vshud">
                <span className="vshud__name">🐓 {opp.name}</span>
                <span className={`vshud__status ${opp.ready ? 'vshud__status--ok' : ''}`}>
                  {opp.ready ? '✅ Siap' : '⏳ Menyusun…'}
                </span>
              </div>
            ))}
          </div>
        )}

        {me?.ready ? (
          <div className="gamebox gate">
            <p className="gate__title">🔒 Kode Rahasia Terkunci</p>
            {lockedSecret && (
              <div className="row__seals row__seals--center">
                {lockedSecret.map((id, i) => (
                  <Seal key={i} token={getToken(id)!} />
                ))}
              </div>
            )}
            <p className="hint">Menunggu pemain lain mengunci kodenya…</p>
          </div>
        ) : (
          <>
            <div className="stage">
              <div className="stage__empty">
                <span>🔐</span>
                <p>
                  Susun {slots} segel {enforceDistinct ? '(semua berbeda) ' : ''}untuk dipecahkan{' '}
                  <strong>{me?.targetName || 'pemain lain'}</strong>.
                </p>
              </div>
            </div>
            <div className="dock">
              <ActiveGuessRow
                current={input.current}
                cursor={input.cursor}
                rowFull={input.rowFull}
                hasAny={input.hasAny}
                actionLabel="KUNCI"
                onSelectSlot={input.selectSlot}
                onBackspace={input.backspace}
                onClearAll={input.clearAll}
                onSubmit={input.submit}
              />
              <SealPalette
                tokens={paletteTokens}
                usedIds={enforceDistinct ? input.current : undefined}
                onPick={input.place}
              />
              {room.error && <div className="error error--inline">{room.error}</div>}
            </div>
          </>
        )}
      </div>
    );
  }

  // ---- Playing / Finished ----
  const finished = s.phase === 'finished';
  const myAnswer = me?.answer ?? [];
  const canGuess = !finished && !me?.solved && attemptsLeft > 0;
  const exhausted = !finished && !me?.solved && attemptsLeft <= 0;
  const isDraw = s.winner === 'draw';
  const isWin = s.winner === room.sessionId;
  const winnerPlayer = allPlayers.find((p) => p.id === s.winner);
  const outcome = isDraw
    ? 'PERTARUNGAN SERI'
    : isWin
      ? 'KAMU MENANG!'
      : winnerPlayer
        ? `${winnerPlayer.name.toUpperCase()} MENANG!`
        : 'KAMU KALAH';

  return (
    <div className="game">
      <div className="hud">
        <div className="hud__left">
          <span className="hud__badge">
            {modeBadge} · {DIFF_LABEL[activeDiff].toUpperCase()}
          </span>
          <span className="hud__rule">
            {cfg.allowDuplicates ? 'boleh kembar' : 'tanpa kembar'}
          </span>
        </div>
        <div className="hud__right">
          <span className={`hud__tries ${attemptsLeft <= 2 && !me?.solved ? 'hud__tries--low' : ''}`}>
            ⏳ <strong>{Math.max(0, attemptsLeft)}</strong>/{s.maxAttempts}
          </span>
          <button type="button" className="ghost" onClick={leaveAndExit}>
            Keluar
          </button>
        </div>
      </div>

      <OpponentsPanel opponents={opponents} maxAttempts={s.maxAttempts} />

      {finished && dismissedResult && (
        <div className="banner">
          <span>
            {isWin ? '🏆' : isDraw ? '🤝' : '💀'} {outcome}
          </span>
          <div className="banner__actions">
            <button type="button" className="ghost" onClick={() => setDismissedResult(false)}>
              Hasil
            </button>
            <button type="button" className="submit" onClick={leaveAndExit}>
              Menu
            </button>
          </div>
        </div>
      )}

      <div className="stage">
        {myHistoryCount === 0 && canGuess && (
          <div className="stage__empty">
            <span>⚔️</span>
            <p>
              {activeMode === 'cross' && me?.targetName ? (
                <>
                  Pecahkan {slots} segel buatan <strong>{me.targetName}</strong> lebih cepat dari
                  pemain lain!
                </>
              ) : (
                <>Pecahkan {slots} segel rahasia lebih cepat dari pemain lain!</>
              )}
            </p>
          </div>
        )}
        {(me?.history ?? []).map((h, r) => (
          <GuessRow
            key={r}
            index={r}
            seals={h.seals}
            slots={slots}
            green={h.green}
            yellow={h.yellow}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      {exhausted && (
        <div className="gamebox gate gate--compact">
          <p className="gate__title">⏳ Kesempatanmu Habis</p>
          <p className="hint">Menunggu pemain lain menyelesaikan tebakannya…</p>
        </div>
      )}

      {canGuess && (
        <div className="dock">
          <ActiveGuessRow
            current={input.current}
            cursor={input.cursor}
            rowFull={input.rowFull}
            hasAny={input.hasAny}
            actionLabel="CEK"
            onSelectSlot={input.selectSlot}
            onBackspace={input.backspace}
            onClearAll={input.clearAll}
            onSubmit={input.submit}
          />
          <SealPalette tokens={paletteTokens} onPick={input.place} />
          {room.error && <div className="error error--inline">{room.error}</div>}
          <Legend />
        </div>
      )}

      {!canGuess && room.error && <div className="error error--inline">{room.error}</div>}
      {!canGuess && <Legend />}

      {finished && !dismissedResult && (
        <ResultOverlay
          badge={isWin ? '🏆' : isDraw ? '🤝' : '💀'}
          variant={isWin ? 'win' : isDraw ? 'draw' : 'lose'}
          title={outcome}
          subtitle={s.message || undefined}
          answer={myAnswer}
          actions={
            <>
              <button type="button" className="cta" onClick={leaveAndExit}>
                ▶ KEMBALI KE MENU
              </button>
              <button type="button" className="ghost" onClick={() => setDismissedResult(true)}>
                Lihat Papan
              </button>
            </>
          }
        />
      )}
    </div>
  );
}

// Opponent status only — just their progress (attempts + solved), no guess
// details. Per the design decision: the per-guess pip rows were confusing.
function OpponentsPanel({
  opponents,
  maxAttempts,
}: {
  opponents: PlayerSnap[];
  maxAttempts: number;
}) {
  if (opponents.length === 0) return null;
  const single = opponents.length === 1;
  return (
    <div className={`oppsgrid ${single ? 'oppsgrid--single' : ''}`}>
      {opponents.map((opp) => {
        const pct = Math.min(100, (opp.attempts / maxAttempts) * 100);
        const status = opp.solved
          ? `✅ (${opp.attempts}/${maxAttempts})`
          : opp.attempts >= maxAttempts
            ? `❌ (${opp.attempts}/${maxAttempts})`
            : `${opp.attempts}/${maxAttempts}`;
        return (
          <div key={opp.id} className="vshud vshud--bar">
            <div className="vshud__row">
              <span className="vshud__name">
                {single ? `🐓 Lawan: ${opp.name}` : `🐓 ${opp.name}`}
              </span>
              <span className={`vshud__status ${opp.solved ? 'vshud__status--ok' : ''}`}>
                {single && !opp.solved && opp.attempts < maxAttempts ? `${status} tebakan` : status}
              </span>
            </div>
            <div className="meter meter--opp" aria-hidden="true">
              <div className="meter__fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
