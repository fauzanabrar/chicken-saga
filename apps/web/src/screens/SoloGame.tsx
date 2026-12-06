import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPuzzle, evaluateGuess, getToken } from '@chicken-saga/shared';
import type { Difficulty, GuessRecord, Puzzle } from '@chicken-saga/shared';
import {
  ActiveGuessRow,
  DIFF_LABEL,
  GuessRow,
  Legend,
  ResultOverlay,
  SealPalette,
} from '../components/board.js';
import { useGuessInput } from '../components/useGuessInput.js';
import { recordMatch, sfx } from '../utils/prefs.js';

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
      setHistory((prev) => [...prev, { guess, feedback }]);
    },
    [puzzle],
  );

  const input = useGuessInput({
    slots,
    paletteIds: puzzle.palette,
    enabled: !finished,
    onSubmit: submitGuess,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
      <div className="hud">
        <div className="hud__left">
          <span className="hud__badge">🧩 SOLO · {DIFF_LABEL[difficulty].toUpperCase()}</span>
          <span className="hud__rule">
            {puzzle.config.allowDuplicates ? 'boleh kembar' : 'tanpa kembar'}
          </span>
        </div>
        <div className="hud__right">
          <span className={`hud__tries ${attemptsLeft <= 2 && !solved ? 'hud__tries--low' : ''}`}>
            ⏳ <strong>{Math.max(0, attemptsLeft)}</strong>/{maxAttempts}
          </span>
          <button type="button" className="ghost" onClick={onExit}>
            Menu
          </button>
        </div>
      </div>

      <div className="meter" aria-hidden="true">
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
              Main Lagi
            </button>
          </div>
        </div>
      )}

      <div className="stage">
        {history.length === 0 && !finished && (
          <div className="stage__empty">
            <span>🔮</span>
            <p>Pasang {slots} segel di bawah untuk menguji kombinasi pertamamu.</p>
          </div>
        )}
        {history.map((h, r) => (
          <GuessRow
            key={r}
            index={r}
            seals={h.guess}
            slots={slots}
            green={h.feedback.green}
            yellow={h.feedback.yellow}
          />
        ))}
        <div ref={bottomRef} />
      </div>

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
          badge={solved ? '🏆' : '💀'}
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
