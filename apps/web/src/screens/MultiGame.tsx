import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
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
  CountdownEggSvg,
  DiffBadgeSprite,
  EggPipSprite,
  FlagIconSvg,
  HourglassIconSvg,
  NinjaChickSvg,
  SwordsIconSvg,
} from '../assets/sprites.js';
import { ChickenMascot, type MascotMood } from '../components/ChickenMascot.js';
import { ParticleBurst } from '../components/ParticleBurst.js';
import {
  ActiveGuessRow,
  DIFF_LABEL,
  GuessRow,
  Legend,
  ResultOverlay,
  SealPalette,
  SecretAltar,
  StageBoard,
} from '../components/board.js';
import { useGuessInput } from '../components/useGuessInput.js';
import { useRoom, type PlayerSnap } from '../net/useRoom.js';
import type { DuelMode, GameSession } from '../types.js';
import { isReducedMotion, recordMatch, sfx } from '../utils/prefs.js';

interface Props {
  session: Extract<GameSession, { kind: 'duel' }>;
  onExit: () => void;
}

function ModeBadge({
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
}

function MultiHud({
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
  const prevHistoryLenRef = useRef(0);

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
    bottomRef.current?.scrollIntoView({
      behavior: isReducedMotion() ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [myHistoryCount]);

  useEffect(() => {
    if (phase !== 'playing') {
      prevHistoryLenRef.current = 0;
      return;
    }
    const prevLen = prevHistoryLenRef.current;
    prevHistoryLenRef.current = myHistoryCount;
    if (myHistoryCount > prevLen && !me?.solved) {
      const latest = me?.history[myHistoryCount - 1];
      if (latest) sfx.feedback(latest.green, latest.yellow);
    }
  }, [phase, myHistoryCount, me?.solved, me?.history]);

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
      sfx.tick();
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
        <div className="gamebox__scroll coop-parchment gate__body">
          <ModeBadge mode={activeMode} difficulty={activeDiff} />
          {room.error ? (
            <div className="error">{room.error}</div>
          ) : (
            <ChickenMascot mood="thinking" size="md" />
          )}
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
        <MultiHud
          mode={activeMode}
          difficulty={activeDiff}
          leftExtra={
            <span className="hud__badge hud__badge--count">
              {hasPw ? '🔒 ' : ''}👥 {playerCount}/{s.maxPlayers}
            </span>
          }
          onExit={leaveAndExit}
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
                const pIsHost = p.id === s.hostId;
                const pIsMe = p.id === room.sessionId;
                return (
                  <div
                    key={p.id}
                    className={`seat ${pIsMe ? 'seat--me' : ''} ${pIsHost ? 'seat--host' : p.ready ? 'seat--ready' : ''}`}
                  >
                    {(pIsHost || p.ready) && (
                      <span className="seat__badge" aria-hidden="true">
                        {pIsHost ? '👑' : '✅'}
                      </span>
                    )}
                    <div className="seat__basket" aria-hidden="true">
                      <NinjaChickSvg variant="head" size={26} />
                    </div>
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
                      <DiffBadgeSprite difficulty={activeDiff} size={15} />
                      <span>{DIFF_LABEL[activeDiff]}</span>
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
                    <EggPipSprite kind="green" size={13} /> Tepat
                  </span>
                  <span className="orbkey__item">
                    <EggPipSprite kind="yellow" size={13} /> Geser
                  </span>
                  <span className="orbkey__item">
                    <EggPipSprite kind="none" size={13} /> Salah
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
      </div>
    );
  }

  // ---- 3-2-1 Animated Countdown ----
  if (s.phase === 'countdown') {
    const countNum = s.countdown || 1;
    return (
      <div className="game">
        <MultiHud mode={activeMode} difficulty={activeDiff} onExit={leaveAndExit} />

        <div className="gamebox gate countdown">
          <div className="gamebox__scroll coop-parchment gate__body">
            <p className="countdown__label">Bersiap…</p>
            <div key={countNum} className="countdown__egg-wrap">
              <CountdownEggSvg count={countNum} size={132} className="countdown__egg" />
              <span className="countdown__num">{countNum}</span>
            </div>
            <p className="countdown__sub">
              {modeBadge} · {allPlayers.length} Pemain
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ---- Cross setup: invent your secret ----
  if (s.phase === 'setup') {
    return (
      <div className="game">
        <MultiHud
          mode={activeMode}
          difficulty={activeDiff}
          rule="susun segel"
          onExit={leaveAndExit}
        />

        {opponents.length > 0 && (
          <div className={`oppsgrid ${opponents.length === 1 ? 'oppsgrid--single' : ''}`}>
            {opponents.map((opp) => (
              <div key={opp.id} className="vshud">
                <span className="vshud__name">
                  <NinjaChickSvg variant="head" size={18} />
                  <span className="vshud__name-text">{opp.name}</span>
                </span>
                <span className={`vshud__status ${opp.ready ? 'vshud__status--ok' : ''}`}>
                  {opp.ready ? '✅ Siap' : '⏳ Menyusun…'}
                </span>
              </div>
            ))}
          </div>
        )}

        {me?.ready ? (
          <div className="gamebox gate">
            <div className="gamebox__scroll coop-parchment gate__body">
              <ChickenMascot mood="idle" size="md" />
              <p className="gate__title">🔒 Kode Rahasia Terkunci</p>
              {lockedSecret && <SecretAltar label="KODE RAHASIAMU" seals={lockedSecret} />}
              <p className="hint">Menunggu pemain lain mengunci kodenya…</p>
            </div>
          </div>
        ) : (
          <>
            <StageBoard>
              <div className="stage">
                <div className="stage__paper" aria-hidden="true" />
                <div className="stage__empty">
                  <ChickenMascot mood="thinking" size="md" />
                  <p>
                    Susun {slots} segel {enforceDistinct ? '(semua berbeda) ' : ''}untuk dipecahkan{' '}
                    <strong>{me?.targetName || 'pemain lain'}</strong>.
                  </p>
                </div>
              </div>
            </StageBoard>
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

  const lastHistory = me?.history[myHistoryCount - 1];
  const mascotMood: MascotMood = finished
    ? isWin
      ? 'win'
      : isDraw
        ? 'idle'
        : 'lose'
    : me?.solved
      ? 'win'
      : attemptsLeft <= 2
        ? 'nervous'
        : lastHistory && lastHistory.green > 0
          ? 'happy'
          : input.hasAny
            ? 'thinking'
            : 'idle';

  return (
    <div className="game">
      <MultiHud
        mode={activeMode}
        difficulty={activeDiff}
        rule={cfg.allowDuplicates ? 'boleh kembar' : 'tanpa kembar'}
        rightExtra={
          <span
            className={`hud__tries ${attemptsLeft <= 2 && !me?.solved ? 'hud__tries--low' : ''}`}
            aria-label={`Sisa ${Math.max(0, attemptsLeft)} dari ${s.maxAttempts} percobaan`}
          >
            <HourglassIconSvg size={14} className="hud__tries-ico" />
            <span className="hud__tries-num">
              <strong>{Math.max(0, attemptsLeft)}</strong>/{s.maxAttempts}
            </span>
          </span>
        }
        onExit={leaveAndExit}
      />

      <div className="meter meter--straw" aria-hidden="true">
        <div
          className="meter__fill"
          style={{ width: `${Math.min(100, ((me?.attempts ?? 0) / s.maxAttempts) * 100)}%` }}
        />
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
              <span className="submit__label">Menu</span>
            </button>
          </div>
        </div>
      )}

      <StageBoard>
        <div className="stage">
          <div className="stage__paper" aria-hidden="true" />
          {myHistoryCount === 0 && canGuess && (
            <div className="stage__empty">
              <ChickenMascot mood={mascotMood} size="md" />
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
          {(myHistoryCount > 0 || !canGuess) && (
            <>
              <div className="stage__header">
                <div className="stage__mascot-wrap">
                  <ChickenMascot mood={mascotMood} size="sm" />
                  {lastHistory && lastHistory.green > 0 && myHistoryCount > 0 && (
                    <ParticleBurst
                      burstKey={myHistoryCount}
                      variant="feather"
                      count={6}
                    />
                  )}
                </div>
                <div className="stage__header-info">
                  <span className="stage__header-title">
                    {activeMode === 'cross' && me?.targetName
                      ? `SEGEL ${me.targetName.toUpperCase()}`
                      : 'GULUNGAN TEBAKAN'}
                  </span>
                  <span className="stage__header-count">
                    {finished
                      ? `${isWin ? '🏆' : isDraw ? '🤝' : '💀'} ${outcome}`
                      : me?.solved
                        ? `🏆 Terpecahkan dalam ${myHistoryCount} tebakan`
                        : exhausted
                          ? `⏳ ${myHistoryCount}/${s.maxAttempts} kesempatan habis`
                          : `Percobaan ${myHistoryCount} dari ${s.maxAttempts}`}
                  </span>
                </div>
              </div>
              {myHistoryCount > 0 && (
                <div className="stage__rows">
                  {(me?.history ?? []).map((h, r) => (
                    <GuessRow
                      key={r}
                      index={r}
                      seals={h.seals}
                      slots={slots}
                      green={h.green}
                      yellow={h.yellow}
                      isLatest={r === myHistoryCount - 1}
                    />
                  ))}
                  <div ref={bottomRef} />
                </div>
              )}
            </>
          )}
        </div>
      </StageBoard>

      {exhausted && (
        <div className="gamebox gate gate--compact">
          <div className="gamebox__scroll coop-parchment gate__body">
            <p className="gate__title">⏳ Kesempatanmu Habis</p>
            <p className="hint">Menunggu pemain lain menyelesaikan tebakannya…</p>
          </div>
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
        const failed = !opp.solved && opp.attempts >= maxAttempts;
        const status = opp.solved
          ? `✅ (${opp.attempts}/${maxAttempts})`
          : failed
            ? `❌ (${opp.attempts}/${maxAttempts})`
            : `${opp.attempts}/${maxAttempts}`;
        return (
          <div key={opp.id} className="vshud vshud--bar">
            <div className="vshud__row">
              <span className="vshud__name">
                <NinjaChickSvg variant="head" size={18} />
                <span className="vshud__name-text">
                  {single ? `Lawan: ${opp.name}` : opp.name}
                </span>
              </span>
              <span
                className={`vshud__status ${opp.solved ? 'vshud__status--ok' : failed ? 'vshud__status--fail' : ''}`}
              >
                {single && !opp.solved && !failed ? `${status} tebakan` : status}
              </span>
            </div>
            <div
              className={`meter meter--opp ${opp.solved ? 'meter--opp-solved' : ''}`}
              aria-hidden="true"
            >
              <div className="meter__fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
