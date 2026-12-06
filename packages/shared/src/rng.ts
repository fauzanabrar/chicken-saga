// Deterministic, serializable PRNG (mulberry32).
//
// A match stores only a single 32-bit integer seed (`state`). Given the same
// seed, puzzle creation produces identical codes — the basis for fair races.

export interface Rng {
  state: number;
}

export function createRng(seed: number): Rng {
  return { state: seed >>> 0 };
}

/** Returns a float in [0, 1) and advances the RNG in place. */
export function nextFloat(rng: Rng): number {
  // mulberry32: state is the pre-increment accumulator.
  let a = (rng.state + 0x6d2b79f5) | 0;
  rng.state = a;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
