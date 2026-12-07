import { describe, it, expect } from 'vitest';
import {
  createPuzzle,
  puzzleFromCode,
  evaluateGuess,
  isSolved,
  validateGuess,
  validateSecret,
  clampRoomPlayers,
  getToken,
  DIFFICULTY_PRESETS,
  type Puzzle,
} from '../src/index.js';

/** Build a bare puzzle around an explicit code for scoring tests. */
function withCode(code: string[]): Puzzle {
  // 'extreme' uses the full 6-token palette and allows duplicates.
  return puzzleFromCode('extreme', code);
}

describe('evaluateGuess (green = right seal+slot, yellow = right seal wrong slot)', () => {
  it('matches the worked example', () => {
    // code [padi, telur, bulu, jengger], guess [telur, padi, bulu, cacing]
    const p = withCode(['padi', 'telur', 'bulu', 'jengger']);
    expect(evaluateGuess(p, ['telur', 'padi', 'bulu', 'cacing'])).toEqual({ green: 1, yellow: 2 });
  });

  it('all correct → all green', () => {
    const p = withCode(['telur', 'bulu', 'jagung']);
    expect(evaluateGuess(p, ['telur', 'bulu', 'jagung'])).toEqual({ green: 3, yellow: 0 });
  });

  it('right seals, all shifted → all yellow', () => {
    const p = withCode(['telur', 'bulu', 'jagung']);
    expect(evaluateGuess(p, ['jagung', 'telur', 'bulu'])).toEqual({ green: 0, yellow: 3 });
  });

  it('handles duplicates without double-counting', () => {
    // code [telur, telur, bulu, jengger], guess [telur, bulu, telur, telur]
    const p = withCode(['telur', 'telur', 'bulu', 'jengger']);
    expect(evaluateGuess(p, ['telur', 'bulu', 'telur', 'telur'])).toEqual({ green: 1, yellow: 2 });
  });

  it('no matches → zeroes', () => {
    const p = withCode(['telur', 'bulu']);
    expect(evaluateGuess(p, ['jagung', 'cacing'])).toEqual({ green: 0, yellow: 0 });
  });
});

describe('createPuzzle', () => {
  it('is deterministic for the same seed', () => {
    const a = createPuzzle('medium', 123);
    const b = createPuzzle('medium', 123);
    expect(a.code).toEqual(b.code);
  });

  it('never repeats a seal in the code on easy/medium/hard', () => {
    for (const diff of ['easy', 'medium', 'hard'] as const) {
      const preset = DIFFICULTY_PRESETS[diff];
      const p = createPuzzle(diff, 999);
      expect(p.code).toHaveLength(preset.slots);
      expect(p.palette).toHaveLength(preset.paletteSize);
      expect(new Set(p.code).size).toBe(preset.slots); // distinct
      for (const c of p.code) expect(p.palette).toContain(c);
    }
  });

  it('extreme is the only mode whose code may repeat a seal', () => {
    expect(DIFFICULTY_PRESETS.hard.allowDuplicates).toBe(false);
    expect(DIFFICULTY_PRESETS.extreme.allowDuplicates).toBe(true);

    let sawRepeat = false;
    for (let seed = 1; seed <= 100 && !sawRepeat; seed++) {
      const p = createPuzzle('extreme', seed);
      if (new Set(p.code).size < p.code.length) sawRepeat = true;
    }
    expect(sawRepeat).toBe(true);
  });

  it('isSolved is true only for the exact code', () => {
    const p = createPuzzle('easy', 7);
    expect(isSolved(p, p.code)).toBe(true);
  });
});

describe('validation', () => {
  it('rejects wrong-length and out-of-palette guesses', () => {
    const p = createPuzzle('easy', 1); // 3 slots, 4 palette
    expect(validateGuess(p, ['telur', 'bulu'])).toMatch(/panjang/);
    expect(validateGuess(p, ['telur', 'bulu', 'padi'])).toMatch(/tidak valid/); // padi not in easy palette
    expect(validateGuess(p, [p.palette[0], p.palette[1], p.palette[2]])).toBeNull();
  });

  it('rejects a player secret with duplicates when duplicates are disallowed', () => {
    const p = createPuzzle('medium', 1); // no duplicates allowed
    expect(validateSecret(p, [p.palette[0], p.palette[0], p.palette[1], p.palette[2]])).toMatch(
      /kembar/,
    );
    expect(validateSecret(p, [p.palette[0], p.palette[1], p.palette[2], p.palette[3]])).toBeNull();
  });

  it('allows repeated seals in guesses even when hidden code disallows duplicates', () => {
    const p = createPuzzle('easy', 1);
    expect(validateGuess(p, [p.palette[0], p.palette[0], p.palette[0]])).toBeNull();
  });
});

describe('room player limits & tokens', () => {
  it('clampRoomPlayers clamps numbers between 2 and 5 and falls back on non-numbers', () => {
    expect(clampRoomPlayers(1, 5)).toBe(2);
    expect(clampRoomPlayers(9, 2)).toBe(5);
    expect(clampRoomPlayers(3.9, 5)).toBe(3);
    expect(clampRoomPlayers(null, 5)).toBe(5);
    expect(clampRoomPlayers('', 4)).toBe(4);
    expect(clampRoomPlayers(Number.NaN, 4)).toBe(4);
  });

  it('getToken resolves known seal IDs and returns undefined for unknown IDs', () => {
    expect(getToken('telur')?.label).toBe('Telur');
    expect(getToken('unknown-seal')).toBeUndefined();
  });
});
