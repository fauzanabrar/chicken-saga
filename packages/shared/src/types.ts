// Core domain types for Chicken Saga (the Segel Kekkai puzzle).

export type Difficulty = 'easy' | 'medium' | 'hard' | 'extreme';
export const DIFFICULTIES = ['easy', 'medium', 'hard', 'extreme'] as const;

export const MIN_ROOM_PLAYERS = 2;
export const MAX_ROOM_PLAYERS = 5;
export const ROOM_PLAYER_CHOICES = [2, 3, 4, 5] as const;

/** Clamp requested multiplayer room player limit cleanly between 2 and 5. */
export function clampRoomPlayers(n: unknown, fallback = MAX_ROOM_PLAYERS): number {
  if (typeof n !== 'number' || !Number.isFinite(n)) return fallback;
  return Math.max(MIN_ROOM_PLAYERS, Math.min(MAX_ROOM_PLAYERS, Math.trunc(n)));
}
