import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPuzzle, evaluateGuess, getToken } from '@chicken-saga/shared';
import type { Difficulty, GuessRecord, Puzzle } from '@chicken-saga/shared';
import { HourglassIconSvg, PuzzleIconSvg } from '../assets/sprites.js';
import { ChickenMascot, type MascotMood } from '../components/ChickenMascot.js';
import {
  ActiveGuessRow,
  DIFF_LABEL,
  GuessRow,
  Legend,
  ResultOverlay,
  SealPalette,
  StageBoard,
} from '../components/board.js';
import { useGuessInput } from '../components/useGuessInput.js';
import { isReducedMotion, recordMatch, sfx } from '../utils/prefs.js';

interface Props {
  difficulty: Difficulty;
  onExit: () => void;
}

const randomSeed = () => (Math.random() * 2 ** 32) >>> 0;

export function SoloGame({ difficulty, onExit }: Props) {
  const [puzzle, setPuzzle] = useState<Puzzle>(() => createPuzzle(difficulty, randomSeed()));
  const [history, setHistory] = useState<GuessRecord[]>([]);
  const [dismissedResult, setDismissedResult] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const recordedRef = useRef(false);

  const paletteTokens = useMemo(
    () => puzzle.palette.map((id) => getToken(id)!),
    [puzzle],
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
    bottomRef.current?.scrollIntoView({
      behavior: isReducedMotion() ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [history.length]);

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
          <span
            className={`hud__tries ${attemptsLeft <= 2 && !solved ? 'hud__tries--low' : ''}`}
            aria-label={`Sisa ${Math.max(0, attemptsLeft)} dari ${maxAttempts} percobaan`}
          >
            <HourglassIconSvg size={14} className="hud__tries-ico" />
            <span className="hud__tries-num">
              <strong>{Math.max(0, attemptsLeft)}</strong>/{maxAttempts}
            </span>
          </span>
          <button type="button" className="ghost hud__menu" onClick={onExit}>
            Menu
          </button>
        </div>
      </div>

      <div className="meter meter--straw" aria-hidden="true">
        <div
          className="meter__fill"
          style={{ width: `${Math.min(100, (history.length / maxAttempts) * 100)}%` }}
        />
      </div>

      {finished && dismissedResult && (
        <div className="banner">
          <span>
            {solved
              ? `🏆 Terpecahkan dalam ${history.length} tebakan!`
              : '💀 Kesempatan habis.'}
          </span>
          <div className="banner__actions">
            <button type="button" className="ghost" onClick={() => setDismissedResult(false)}>
              Hasil
            </button>
            <button type="button" className="submit" onClick={newGame}>
              <span className="submit__label">Main Lagi</span>
            </button>
          </div>
        </div>
      )}

      <StageBoard>
        <div className="stage">
          <div className="stage__paper" aria-hidden="true" />
          {history.length === 0 && !finished && (
            <div className="stage__empty">
              <ChickenMascot mood={mascotMood} size="md" />
              <p>Pasang {slots} segel di bawah untuk menguji kombinasi pertamamu.</p>
            </div>
          )}
          {history.length > 0 && (
            <>
              <div className="stage__header">
                <ChickenMascot mood={mascotMood} size="sm" />
                <div className="stage__header-info">
                  <span className="stage__header-title">GULUNGAN TEBAKAN</span>
                  <span className="stage__header-count">
                    {solved
                      ? `🏆 Terpecahkan dalam ${history.length} tebakan`
                      : finished
                        ? `💀 ${history.length}/${maxAttempts} kesempatan habis`
                        : `Percobaan ${history.length} dari ${maxAttempts}`}
                  </span>
                </div>
              </div>
              <div className="stage__rows">
                {history.map((h, r) => (
                  <GuessRow
                    key={r}
                    index={r}
                    seals={h.guess}
                    slots={slots}
                    green={h.feedback.green}
                    yellow={h.feedback.yellow}
                    isLatest={r === history.length - 1}
                  />
                ))}
                <div ref={bottomRef} />
              </div>
            </>
          )}
        </div>
      </StageBoard>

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
          <Legend />
        </div>
      )}

      {finished && <Legend />}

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
