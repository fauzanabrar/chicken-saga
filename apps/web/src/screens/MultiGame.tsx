import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DIFFICULTIES,
  DIFFICULTY_PRESETS,
  paletteFor,
  type Difficulty,
} from '@chicken-saga/shared';
import { ChickenMascot, type MascotMood } from '../components/ChickenMascot.js';
import {
  ActiveGuessRow,
  GuessHistoryStage,
  Legend,
  ProgressMeter,
  ResultBanner,
  ResultOverlay,
  SealPalette,
  TriesCounter,
  resolveToken,
  type GuessHistoryItem,
} from '../components/board.js';
import { useGuessInput } from '../components/useGuessInput.js';
import { useRoom } from '../net/useRoom.js';
import type { DuelMode, GameSession } from '../types.js';
import { loadPrefs, recordMatch, sfx } from '../utils/prefs.js';
import { ConnectionGate } from './multi/ConnectionGate.js';
import { CountdownView } from './multi/CountdownView.js';
import { CrossSetupView } from './multi/CrossSetupView.js';
import { MultiHud } from './multi/MultiHud.js';
import { OpponentsPanel, ReconnectNoticeBanner } from './multi/OpponentsPanel.js';
import { WaitingLobby } from './multi/WaitingLobby.js';

interface Props {
  session: Extract<GameSession, { kind: 'duel' }>;
  onExit: () => void;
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
  const [indicator] = useState(() => loadPrefs().indicator);
  const recordedRef = useRef(false);
  const prevPhaseRef = useRef<string | undefined>(undefined);
  const prevHistoryLenRef = useRef<number | null>(null);
  const myHistoryCacheRef = useRef<{ key: string; rows: GuessHistoryItem[] }>({
    key: '',
    rows: [],
  });

  const paletteKey = s?.palette?.length ? s.palette.join('|') : '';
  const paletteIds = useMemo(
    () => (paletteKey ? paletteKey.split('|') : paletteFor(cfg)),
    [paletteKey, cfg],
  );
  const paletteTokens = useMemo(
    () => paletteIds.map((id) => resolveToken(id)),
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
  const isSetupInput = Boolean(s && me && room.connected && phase === 'setup' && !me.ready);
  const attemptsLeft = s ? s.maxAttempts - (me?.attempts ?? 0) : cfg.maxAttempts;
  const isPlayingInput = Boolean(
    s && me && room.connected && phase === 'playing' && !me.solved && attemptsLeft > 0,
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

  useEffect(() => {
    if (phase === 'setup' && room.error && !me?.ready) {
      setLockedSecret(null);
    }
  }, [phase, room.error, me?.ready]);

  const myHistoryKey = (me?.history ?? [])
    .map((h) => `${h.seals.join(',')}:${h.green}:${h.yellow}`)
    .join('|');
  if (myHistoryCacheRef.current.key !== myHistoryKey) {
    myHistoryCacheRef.current = {
      key: myHistoryKey,
      rows: me?.history ?? [],
    };
  }
  const myRows = myHistoryCacheRef.current.rows;
  const myHistoryCount = myRows.length;

  const emptyPrompt = useMemo(
    () =>
      activeMode === 'cross' && me?.targetName ? (
        <>
          Pecahkan {slots} segel buatan <strong>{me.targetName}</strong> lebih cepat dari pemain lain!
        </>
      ) : (
        <>Pecahkan {slots} segel rahasia lebih cepat dari pemain lain!</>
      ),
    [activeMode, slots, me?.targetName],
  );
  useEffect(() => {
    if (phase !== 'playing') {
      prevHistoryLenRef.current = null;
      return;
    }
    const prevLen = prevHistoryLenRef.current;
    prevHistoryLenRef.current = myHistoryCount;
    // Skip initial hydration (e.g. after reconnect/reload) so past guesses don't replay SFX.
    if (prevLen === null) return;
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

  const leaveAndExit = useCallback(() => {
    room.leave();
    onExit();
  }, [room, onExit]);

  if (!s || (!room.connected && !room.reconnecting && s.phase !== 'finished')) {
    return (
      <ConnectionGate
        mode={activeMode}
        difficulty={activeDiff}
        error={room.error}
        errorCode={room.errorCode}
        reconnecting={room.reconnecting}
        onRetryPassword={(pw) => room.retry(pw)}
        onExit={leaveAndExit}
      />
    );
  }

  const reconnectOverlay =
    room.reconnecting && s.phase !== 'finished' ? (
      <div className="overlay" role="dialog" aria-modal="true" aria-label="Menyambung kembali">
        <div className="resultcard coop-wood">
          <div className="resultcard__mascot">
            <ChickenMascot mood="thinking" size="md" />
          </div>
          <div className="resultcard__scroll coop-parchment">
            <h2>📡 Koneksi Terputus</h2>
            <p className="resultcard__sub">
              Mencoba menyambung kembali ke room sebelum waktu habis…
            </p>
          </div>
          <div className="resultcard__actions">
            <button type="button" className="ghost" onClick={leaveAndExit}>
              Keluar dari Room
            </button>
          </div>
        </div>
      </div>
    ) : null;

  if (s.phase === 'waiting') {
    return (
      <>
        <WaitingLobby
          snapshot={s}
          sessionId={room.sessionId}
          roomId={room.roomId}
          hasPassword={s.hasPassword || Boolean(session.password)}
          activeMode={activeMode}
          activeDiff={activeDiff}
          config={cfg}
          paletteLength={paletteIds.length}
          allPlayers={allPlayers}
          me={me}
          indicator={indicator}
          error={room.error}
          onSend={room.send}
          onExit={leaveAndExit}
        />
        {reconnectOverlay}
      </>
    );
  }

  if (s.phase === 'countdown') {
    return (
      <>
        <CountdownView
          mode={activeMode}
          difficulty={activeDiff}
          countdown={s.countdown}
          playerCount={allPlayers.length}
          onExit={leaveAndExit}
        />
        {reconnectOverlay}
      </>
    );
  }

  if (s.phase === 'setup') {
    return (
      <>
        <CrossSetupView
          mode={activeMode}
          difficulty={activeDiff}
          slots={slots}
          enforceDistinct={enforceDistinct}
          paletteTokens={paletteTokens}
          me={me}
          opponents={opponents}
          lockedSecret={lockedSecret}
          input={input}
          error={room.error}
          onExit={leaveAndExit}
        />
        {reconnectOverlay}
      </>
    );
  }

  // ---- Playing / Finished ----
  const finished = s.phase === 'finished';
  const myAnswer = me?.answer ?? [];
  const canGuess = Boolean(me) && !finished && !me?.solved && attemptsLeft > 0;
  const exhausted = Boolean(me) && !finished && !me?.solved && attemptsLeft <= 0;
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

  const lastHistory = myRows[myHistoryCount - 1];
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

  const headerTitle =
    activeMode === 'cross' && me?.targetName
      ? `SEGEL ${me.targetName.toUpperCase()}`
      : 'GULUNGAN TEBAKAN';

  const headerCount = finished
    ? `${isWin ? '🏆' : isDraw ? '🤝' : '💀'} ${outcome}`
    : me?.solved
      ? `🏆 Terpecahkan dalam ${myHistoryCount} tebakan`
      : exhausted
        ? `⏳ ${myHistoryCount}/${s.maxAttempts} kesempatan habis`
        : `Percobaan ${myHistoryCount} dari ${s.maxAttempts}`;

  return (
    <div className="game">
      <MultiHud
        mode={activeMode}
        difficulty={activeDiff}
        rule={cfg.allowDuplicates ? 'boleh kembar' : 'tanpa kembar'}
        rightExtra={
          <TriesCounter
            attemptsLeft={attemptsLeft}
            maxAttempts={s.maxAttempts}
            isLow={attemptsLeft <= 2 && !me?.solved}
          />
        }
        onExit={leaveAndExit}
      />

      <ProgressMeter used={me?.attempts ?? 0} max={s.maxAttempts} />

      <OpponentsPanel opponents={opponents} maxAttempts={s.maxAttempts} />
      <ReconnectNoticeBanner opponents={opponents} />

      {finished && dismissedResult && (
        <ResultBanner
          summary={`${isWin ? '🏆' : isDraw ? '🤝' : '💀'} ${outcome}`}
          actionLabel="Menu"
          onShowResult={() => setDismissedResult(false)}
          onAction={leaveAndExit}
        />
      )}

      <GuessHistoryStage
        rows={myRows}
        slots={slots}
        indicator={indicator}
        mascotMood={mascotMood}
        emptyPrompt={emptyPrompt}
        headerTitle={headerTitle}
        headerCount={headerCount}
        showBoard={!canGuess}
        celebrateBurstKey={lastHistory && lastHistory.green > 0 ? myHistoryCount : 0}
      />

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
          <Legend indicator={indicator} />
        </div>
      )}

      {!canGuess && room.error && <div className="error error--inline">{room.error}</div>}
      {!canGuess && <Legend indicator={indicator} />}

      {finished && !dismissedResult && (
        <ResultOverlay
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
      {reconnectOverlay}
    </div>
  );
}
