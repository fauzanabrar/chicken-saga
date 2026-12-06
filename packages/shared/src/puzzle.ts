import { createRng, nextFloat } from './rng.js';
import type { Difficulty } from './types.js';
import { TOKEN_IDS } from './tokens.js';

// The Kekkai puzzle: a Mastermind / Bulls-and-Cows deduction game.
//
// A hidden `code` is an ordered sequence of seal-token ids (distinct seals on
// easy/medium/hard; only `extreme` may repeat a seal). Guesses may always reuse
// seals. Each guess is scored:
//   green  = seals that are the right seal in the right slot
//   yellow = seals that are the right seal but in the wrong slot
// (standard Mastermind counting — no seal is counted more times than it occurs
// in the code).
//
// Deterministic given a seed, so the same puzzle can be handed to both players
// in a race, or reused as a "puzzle harian".

export interface PuzzleConfig {
  slots: number;
  /** How many distinct seals are in play (the palette). */
  paletteSize: number;
  /** Whether the hidden code may repeat a seal. */
  allowDuplicates: boolean;
  maxAttempts: number;
}

export const DIFFICULTY_PRESETS: Record<Difficulty, PuzzleConfig> = {
  easy: { slots: 3, paletteSize: 4, allowDuplicates: false, maxAttempts: 10 },
  medium: { slots: 4, paletteSize: 5, allowDuplicates: false, maxAttempts: 10 },
  hard: { slots: 5, paletteSize: 6, allowDuplicates: false, maxAttempts: 12 },
  // Extreme is the only mode where the hidden code may repeat a seal.
  extreme: { slots: 5, paletteSize: 6, allowDuplicates: true, maxAttempts: 14 },
};

export interface Puzzle {
  difficulty: Difficulty;
  config: PuzzleConfig;
  /** Token ids available for this puzzle (shown to the player). */
  palette: string[];
  /** The hidden solution — never sent to the guessing client. */
  code: string[];
}

export interface Feedback {
  green: number;
  yellow: number;
}

export interface GuessRecord {
  guess: string[];
  feedback: Feedback;
}

/** The seals in play for a config (a stable prefix of the catalog). */
export function paletteFor(config: PuzzleConfig): string[] {
  return TOKEN_IDS.slice(0, config.paletteSize);
}

/** Build a puzzle for a difficulty from a seed (deterministic). */
export function createPuzzle(difficulty: Difficulty, seed: number): Puzzle {
  const config = DIFFICULTY_PRESETS[difficulty];
  const palette = paletteFor(config);
  const rng = createRng(seed);
  const code: string[] = [];

  if (config.allowDuplicates) {
    for (let i = 0; i < config.slots; i++) {
      code.push(palette[Math.floor(nextFloat(rng) * palette.length)]);
    }
  } else {
    const bag = [...palette];
    for (let i = 0; i < config.slots; i++) {
      const idx = Math.floor(nextFloat(rng) * bag.length);
      code.push(bag.splice(idx, 1)[0]);
    }
  }

  return { difficulty, config, palette, code };
}

/** Make a puzzle from an explicit code (used by the "Adu Silang" mode). */
export function puzzleFromCode(difficulty: Difficulty, code: string[]): Puzzle {
  const config = DIFFICULTY_PRESETS[difficulty];
  return { difficulty, config, palette: paletteFor(config), code: [...code] };
}

/** Returns an error string if the guess is malformed, else null. */
export function validateGuess(puzzle: Puzzle, guess: string[]): string | null {
  if (!Array.isArray(guess) || guess.length !== puzzle.config.slots) {
    return 'panjang tebakan tidak sesuai';
  }
  for (const g of guess) {
    if (!puzzle.palette.includes(g)) return 'ada segel yang tidak valid';
  }
  return null;
}

/** A player-submitted secret (Adu Silang) must also respect the duplicate rule. */
export function validateSecret(puzzle: Puzzle, code: string[]): string | null {
  const shapeError = validateGuess(puzzle, code);
  if (shapeError) return shapeError;
  if (!puzzle.config.allowDuplicates && new Set(code).size !== code.length) {
    return 'kode tidak boleh ada segel kembar';
  }
  return null;
}

/** Score a guess against an explicit code (standard Mastermind counting). */
export function scoreGuess(code: string[], guess: string[]): Feedback {
  let green = 0;
  const codeRest: string[] = [];
  const guessRest: string[] = [];

  for (let i = 0; i < code.length; i++) {
    if (guess[i] === code[i]) green++;
    else {
      codeRest.push(code[i]);
      guessRest.push(guess[i]);
    }
  }

  const pool = new Map<string, number>();
  for (const c of codeRest) pool.set(c, (pool.get(c) ?? 0) + 1);

  let yellow = 0;
  for (const g of guessRest) {
    const n = pool.get(g) ?? 0;
    if (n > 0) {
      yellow++;
      pool.set(g, n - 1);
    }
  }

  return { green, yellow };
}

/** Score a guess against the puzzle's hidden code. */
export function evaluateGuess(puzzle: Puzzle, guess: string[]): Feedback {
  return scoreGuess(puzzle.code, guess);
}

export function isSolved(puzzle: Puzzle, guess: string[]): boolean {
  return evaluateGuess(puzzle, guess).green === puzzle.config.slots;
}
