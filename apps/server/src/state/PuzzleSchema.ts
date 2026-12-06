import { Schema, type, MapSchema, ArraySchema } from '@colyseus/schema';

// Network projection of a puzzle match. The hidden codes are NEVER put here
// (they live server-side on PuzzleRoom) until the match finishes and the
// answers are revealed. Each player's own guesses ARE synced — they're the
// player's choices, not the secret — so opponents can watch progress.

export class GuessEntry extends Schema {
  @type(['string']) seals = new ArraySchema<string>();
  @type('uint8') green = 0;
  @type('uint8') yellow = 0;
}

export class PlayerState extends Schema {
  @type('string') id = '';
  @type('string') name = '';
  @type('uint8') seat = 0;
  /** Ready status in waiting lobby; reused in cross setup for secret lock status. */
  @type('boolean') ready = false;
  @type('boolean') solved = false;
  @type('uint16') attempts = 0;
  /** Cross mode: paired player's name (setup recipient or secret owner). */
  @type('string') targetName = '';
  @type([GuessEntry]) history = new ArraySchema<GuessEntry>();
  /** Revealed only at finish: the secret code this player needed to crack. */
  @type(['string']) answer = new ArraySchema<string>();
}

export class PuzzleState extends Schema {
  /** waiting | countdown | setup | playing | finished */
  @type('string') phase = 'waiting';
  @type('string') hostId = '';
  @type('uint8') maxPlayers = 5;
  @type('string') mode = 'race';
  @type('string') difficulty = 'medium';
  @type('uint8') slots = 4;
  @type('uint8') maxAttempts = 10;
  @type('uint8') countdown = 0;
  @type('boolean') hasPassword = false;
  @type(['string']) palette = new ArraySchema<string>();
  @type({ map: PlayerState }) players = new MapSchema<PlayerState>();
  /** session id of the winner, or 'draw', or '' while unresolved. */
  @type('string') winner = '';
  @type('string') message = '';
}
