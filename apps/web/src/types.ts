import type { Difficulty } from '@chicken-saga/shared';

export type { Difficulty };
export type Mode = 'solo' | 'race' | 'cross';
export type DuelMode = 'race' | 'cross';

export type GameSession =
  | { kind: 'solo'; difficulty: Difficulty }
  | {
      kind: 'duel';
      action: 'create' | 'join' | 'reconnect';
      name: string;
      mode: DuelMode;
      difficulty: Difficulty;
      maxPlayers?: number;
      roomId?: string;
      password?: string;
      reconnectionToken?: string;
    };
