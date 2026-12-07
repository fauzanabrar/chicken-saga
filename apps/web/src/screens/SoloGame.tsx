import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPuzzle, evaluateGuess } from '@chicken-saga/shared';
import type { Difficulty, GuessRecord, Puzzle } from '@chicken-saga/shared';
import { PuzzleIconSvg } from '../assets/sprites.js';
import type { MascotMood } from '../components/ChickenMascot.js';
import {
  ActiveGuessRow,
  DIFF_LABEL,
  GuessHistoryStage,
  Legend,
  ProgressMeter,
  ResultBanner,
  ResultOverlay,
  SealPalette,
  TriesCounter,
  resolveToken,
} from '../components/board.js';
import { useGuessInput } from '../components/useGuessInput.js';
import { loadPrefs, recordMatch, sfx } from '../utils/prefs.js';

interface Props {
  difficulty: Difficulty;
  onExit: () => void;
}

const randomSeed = () => (Math.random() * 2 ** 32) >>> 0;

export function SoloGame({ difficulty, onExit }: Props) {
  const [puzzle, setPuzzle] = useState<Puzzle>(() => createPuzzle(difficulty, randomSeed()));
  const [history, setHistory] = useState<GuessRecord[]>([]);
  const [dismissedResult, setDismissedResult] = useState(false);
  const [indicator] = useState(() => loadPrefs().indicator);
  const recordedRef = useRef(false);

  const paletteTokens = useMemo(
    () => puzzle.palette.map((id) => resolveToken(id)),
    [puzzle.palette],
  );
  const rows = useMemo(
    () => history.map((h) => ({ seals: h.guess, green: h.feedback.green, yellow: h.feedback.yellow })),
    [history],
  );

  const slots = puzzle.config.slots;
  const maxAttempts = puzzle.config.maxAttempts;
  const solved = history.some((h) => h.feedback.green === slots);
  const attemptsLeft = maxAttempts - history.length;
  const finished = solved || attemptsLeft <= 0;

  const submitGuess = useCallback(
    (guess: string[]) => {
      const feedback = evaluateGuess(puzzle, guess);
      const nextLen = history.length + 1;
      const willFinish = feedback.green === slots || nextLen >= maxAttempts;
      if (!willFinish) {
        sfx.feedback(feedback.green, feedback.yellow);
      }
      setHistory((prev) => [...prev, { guess, feedback }]);
    },
    [puzzle, history.length, slots, maxAttempts],
  );

  const input = useGuessInput({
    slots,
    paletteIds: puzzle.palette,
    enabled: !finished,
    onSubmit: submitGuess,
  });

  const lastGuess = history[history.length - 1];
  const mascotMood: MascotMood = solved
    ? 'win'
    : finished
      ? 'lose'
      : attemptsLeft <= 2
        ? 'nervous'
        : lastGuess && lastGuess.feedback.green > 0
          ? 'happy'
          : input.hasAny
            ? 'thinking'
            : 'idle';

  useEffect(() => {
    if (!finished || recordedRef.current) return;
    recordedRef.current = true;
    recordMatch(solved, history.length);
    if (solved) sfx.win();
    else sfx.lose();
  }, [finished, solved, history.length]);

  function newGame() {
    recordedRef.current = false;
    setPuzzle(createPuzzle(difficulty, randomSeed()));
    setHistory([]);
    setDismissedResult(false);
    input.clearAll();
  }

  const headerCount = solved
    ? `🏆 Terpecahkan dalam ${history.length} tebakan`
    : finished
      ? `💀 ${history.length}/${maxAttempts} kesempatan habis`
      : `Percobaan ${history.length} dari ${maxAttempts}`;

  return (
    <div className="game">
      <div className="hud hud--coop">
        <div className="hud__hangers" aria-hidden="true">
          <span className="hud__rope coop-rope" />
          <span className="hud__rope coop-rope" />
        </div>
        <div className="hud__left">
          <span className="hud__badge hud__badge--solo">
            <PuzzleIconSvg size={16} className="hud__badge-ico" />
            <span>SOLO • {DIFF_LABEL[difficulty].toUpperCase()}</span>
          </span>
          <span className="hud__rule">
            {puzzle.config.allowDuplicates ? 'boleh kembar' : 'tanpa kembar'}
          </span>
        </div>
        <div className="hud__right">
          <TriesCounter
            attemptsLeft={attemptsLeft}
            maxAttempts={maxAttempts}
            isLow={attemptsLeft <= 2 && !solved}
          />
          <button type="button" className="ghost hud__menu" onClick={onExit}>
            Menu
          </button>
        </div>
      </div>

      <ProgressMeter used={history.length} max={maxAttempts} />

      {finished && dismissedResult && (
        <ResultBanner
          summary={
            solved
              ? `🏆 Terpecahkan dalam ${history.length} tebakan!`
              : '💀 Kesempatan habis.'
          }
          actionLabel="Main Lagi"
          onShowResult={() => setDismissedResult(false)}
          onAction={newGame}
        />
      )}

      <GuessHistoryStage
        rows={rows}
        slots={slots}
        indicator={indicator}
        mascotMood={mascotMood}
        emptyPrompt={`Pasang ${slots} segel di bawah untuk menguji kombinasi pertamamu.`}
        headerTitle="GULUNGAN TEBAKAN"
        headerCount={headerCount}
        showBoard={false}
      />

      {!finished && (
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
          <Legend indicator={indicator} />
        </div>
      )}

      {finished && <Legend indicator={indicator} />}

      {finished && !dismissedResult && (
        <ResultOverlay
          variant={solved ? 'win' : 'lose'}
          title={solved ? 'SEGEL TERPECAHKAN!' : 'KEKKAI TERTUTUP'}
          subtitle={
            solved
              ? `Ujian selesai dalam ${history.length} dari ${maxAttempts} tebakan.`
              : `Semua ${maxAttempts} kesempatan telah habis.`
          }
          answer={puzzle.code}
          actions={
            <>
              <button type="button" className="cta" onClick={newGame}>
                ▶ MAIN LAGI
              </button>
              <button type="button" className="ghost" onClick={() => setDismissedResult(true)}>
                Lihat Papan
              </button>
              <button type="button" className="ghost" onClick={onExit}>
                Ganti Mode
              </button>
            </>
          }
        />
      )}
    </div>
  );
}
