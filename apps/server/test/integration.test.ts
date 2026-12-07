import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Server, matchMaker } from 'colyseus';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { Client, type Room } from 'colyseus.js';
import {
  scoreGuess,
  paletteFor,
  DIFFICULTY_PRESETS,
  type Feedback,
  type PuzzleConfig,
} from '@chicken-saga/shared';
import { PuzzleRoom } from '../src/rooms/PuzzleRoom.js';

// End-to-end through the real Colyseus stack. Multiplayer is humans-only (2-5 players).

const PORT = 2599;
const ENDPOINT = `ws://localhost:${PORT}`;
let gameServer: Server;

beforeAll(async () => {
  gameServer = new Server({ transport: new WebSocketTransport({}) });
  gameServer.define('puzzle', PuzzleRoom).filterBy(['mode', 'difficulty']);
  await gameServer.listen(PORT);
});

afterAll(async () => {
  await gameServer.gracefullyShutdown(false);
});

interface PlayerSnap {
  id: string;
  name: string;
  seat: number;
  ready: boolean;
  connected: boolean;
  reconnectLeft: number;
  solved: boolean;
  attempts: number;
  targetName: string;
  history: { seals: string[]; green: number; yellow: number }[];
  answer: string[];
}

interface Snap {
  phase: string;
  hostId: string;
  maxPlayers: number;
  mode: string;
  difficulty: string;
  rulesVersion: number;
  winner: string;
  message: string;
  countdown: number;
  slots: number;
  maxAttempts: number;
  players: Record<string, PlayerSnap>;
}

const snap = (room: Room): Snap => room.state.toJSON() as Snap;

function waitFor(room: Room, pred: (s: Snap) => boolean, timeoutMs = 8000): Promise<Snap> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('waitFor timed out')), timeoutMs);
    const check = () => {
      const s = snap(room);
      if (pred(s)) {
        clearTimeout(timer);
        resolve(s);
      }
    };
    room.onStateChange(check);
    check();
  });
}

function nextInvalid(room: Room, timeoutMs = 5000): Promise<string> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('expected invalid message')), timeoutMs);
    room.onMessage('invalid', (m: unknown) => {
      clearTimeout(timer);
      resolve(String(m));
    });
  });
}

/** Have all joined guests click Ready, then let the Room Master press Start. */
async function startLobby(host: Room, ...guests: Room[]): Promise<void> {
  const expectedCount = 1 + guests.length;
  await waitFor(host, (s) => Object.keys(s.players).length === expectedCount);
  for (const g of guests) {
    await waitFor(g, (s) => Boolean(s.players[g.sessionId]));
    g.send('ready', { ready: true });
  }
  await waitFor(host, (s) =>
    guests.every((g) => Boolean(s.players[g.sessionId]?.ready)),
  );
  host.send('start');
}

// A minimal deterministic Mastermind solver to drive the test clients.
function enumerate(palette: string[], slots: number, allowDup: boolean): string[][] {
  const out: string[][] = [];
  const cur: string[] = [];
  const used = new Set<number>();
  const rec = (d: number) => {
    if (d === slots) return void out.push([...cur]);
    for (let i = 0; i < palette.length; i++) {
      if (!allowDup && used.has(i)) continue;
      cur.push(palette[i]);
      used.add(i);
      rec(d + 1);
      cur.pop();
      used.delete(i);
    }
  };
  rec(0);
  return out;
}

function makeSolver(config: PuzzleConfig) {
  let candidates = enumerate(paletteFor(config), config.slots, config.allowDuplicates);
  return {
    next: (): string[] => (candidates[0] ? [...candidates[0]] : []),
    observe: (guess: string[], fb: Feedback) => {
      candidates = candidates.filter((c) => {
        const f = scoreGuess(c, guess);
        return f.green === fb.green && f.yellow === fb.yellow;
      });
    },
  };
}

function autoSolve(room: Room, config: PuzzleConfig, timeoutMs = 15000): Promise<void> {
  const solver = makeSolver(config);
  let lastHist = 0;
  let pending = false;
  let done = false;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('autoSolve timed out')), timeoutMs);
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve();
    };
    const tick = () => {
      if (done) return;
      const s = snap(room);
      if (s.winner) return finish();
      if (s.phase !== 'playing') return;
      const me = s.players[room.sessionId];
      if (!me) return;
      while (lastHist < me.history.length) {
        const e = me.history[lastHist];
        solver.observe(e.seals, { green: e.green, yellow: e.yellow });
        lastHist++;
        pending = false;
      }
      if (me.solved || me.attempts >= s.maxAttempts) return finish();
      if (!pending) {
        const guess = solver.next();
        if (guess.length === s.slots) {
          pending = true;
          room.send('guess', { seals: guess });
        }
      }
    };
    room.onStateChange(tick);
    tick();
  });
}

describe('PuzzleRoom integration (humans only, 2-5 players)', () => {
  it('race: two players crack the same code and agree on the winner', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);
    const opts = (name: string) => ({
      name,
      mode: 'race' as const,
      difficulty: 'easy' as const,
      maxPlayers: 2,
      seed: 9,
      countdownMs: 0,
    });
    const r1 = await c1.joinOrCreate('puzzle', opts('Satu'));
    const r2 = await c2.joinOrCreate('puzzle', opts('Dua'));

    await startLobby(r1, r2);
    await waitFor(r1, (s) => s.phase === 'playing');
    await waitFor(r2, (s) => s.phase === 'playing');
    expect(r1.roomId).toBe(r2.roomId);

    await Promise.all([
      autoSolve(r1, DIFFICULTY_PRESETS.easy),
      autoSolve(r2, DIFFICULTY_PRESETS.easy),
    ]);
    const f1 = await waitFor(r1, (s) => s.winner !== '');
    const f2 = await waitFor(r2, (s) => s.winner !== '');
    expect(f1.winner).toBe(f2.winner);
    expect(f1.winner).not.toBe('draw');
    expect(f1.players[r1.sessionId].answer).toHaveLength(DIFFICULTY_PRESETS.easy.slots);

    await r1.leave();
    await r2.leave();
  }, 25000);

  it('cross: two players invent codes, solve each other, and agree on the winner', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);
    const opts = (name: string) => ({
      name,
      mode: 'cross' as const,
      difficulty: 'easy' as const,
      maxPlayers: 2,
      seed: 5,
      countdownMs: 0,
    });
    const r1 = await c1.joinOrCreate('puzzle', opts('Satu'));
    const r2 = await c2.joinOrCreate('puzzle', opts('Dua'));

    await startLobby(r1, r2);
    await waitFor(r1, (s) => s.phase === 'setup');
    await waitFor(r2, (s) => s.phase === 'setup');
    expect(r1.roomId).toBe(r2.roomId);

    const secret = paletteFor(DIFFICULTY_PRESETS.easy).slice(0, DIFFICULTY_PRESETS.easy.slots);
    r1.send('secret', { seals: secret });
    r2.send('secret', { seals: secret });

    await Promise.all([
      autoSolve(r1, DIFFICULTY_PRESETS.easy),
      autoSolve(r2, DIFFICULTY_PRESETS.easy),
    ]);
    const f1 = await waitFor(r1, (s) => s.winner !== '');
    const f2 = await waitFor(r2, (s) => s.winner !== '');
    expect(f1.winner).toBe(f2.winner);
    expect(f1.winner).not.toBe('draw');

    await r1.leave();
    await r2.leave();
  }, 25000);

  it('requires guests ready before host starts and runs a 3-2-1 countdown', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);
    const opts = (name: string) => ({
      name,
      mode: 'race' as const,
      difficulty: 'easy' as const,
      maxPlayers: 2,
      seed: 7,
      countdownMs: 120,
    });
    const r1 = await c1.joinOrCreate('puzzle', opts('Host'));
    const r2 = await c2.joinOrCreate('puzzle', opts('Tamu'));

    await waitFor(r1, (s) => Object.keys(s.players).length === 2);

    // Host cannot start until guest presses Ready.
    const notReadyErr = nextInvalid(r1);
    r1.send('start');
    expect(await notReadyErr).toMatch(/Ready/i);
    expect(snap(r1).phase).toBe('waiting');

    // Guest cannot trigger Start directly.
    r2.send('ready', { ready: true });
    await waitFor(r1, (s) => Boolean(s.players[r2.sessionId]?.ready));
    const nonHostStartErr = nextInvalid(r2);
    r2.send('start');
    expect(await nonHostStartErr).toMatch(/Room Master/i);

    const seenCounts: number[] = [];
    r1.onStateChange((st) => {
      const s = st.toJSON() as Snap;
      if (s.phase === 'countdown' && !seenCounts.includes(s.countdown)) {
        seenCounts.push(s.countdown);
      }
    });

    r1.send('start');
    await waitFor(r1, (s) => s.phase === 'playing');
    expect(seenCounts).toEqual([3, 2, 1]);

    await r1.leave();
    await r2.leave();
  }, 20000);

  it('lets Room Master update rules & maxPlayers (2-5), resets guest Ready, and plays with 5 players', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);
    const c3 = new Client(ENDPOINT);
    const c4 = new Client(ENDPOINT);
    const c5 = new Client(ENDPOINT);

    const r1 = await c1.create('puzzle', {
      name: 'Master',
      mode: 'cross' as const,
      difficulty: 'medium' as const,
      maxPlayers: 3,
      seed: 12,
      countdownMs: 0,
    });
    const r2 = await c2.joinById(r1.roomId, { name: 'P2' });
    const r3 = await c3.joinById(r1.roomId, { name: 'P3' });
    await waitFor(r1, (s) => Object.keys(s.players).length === 3);

    // Room is full at 3/3 right now.
    await expect(c4.joinById(r1.roomId, { name: 'P4' })).rejects.toThrow();

    r2.send('ready', { ready: true });
    r3.send('ready', { ready: true });
    await waitFor(r1, (s) => s.players[r2.sessionId].ready && s.players[r3.sessionId].ready);

    // Lowering maxPlayers below current player count fails.
    const tooSmallErr = nextInvalid(r1);
    r1.send('update_rules', { maxPlayers: 2 });
    expect(await tooSmallErr).toMatch(/minimal|kurang/i);

    // Host updates mode, difficulty, and raises maxPlayers to 5 -> resets guest Ready and unlocks room.
    r1.send('update_rules', { mode: 'race', difficulty: 'easy', maxPlayers: 5 });
    const updated = await waitFor(
      r1,
      (s) => s.mode === 'race' && s.difficulty === 'easy' && s.maxPlayers === 5,
    );
    expect(updated.slots).toBe(DIFFICULTY_PRESETS.easy.slots);
    expect(updated.players[r2.sessionId].ready).toBe(false);
    expect(updated.players[r3.sessionId].ready).toBe(false);

    // Players 4 and 5 can now join cleanly!
    const r4 = await c4.joinById(r1.roomId, { name: 'P4' });
    const r5 = await c5.joinById(r1.roomId, { name: 'P5' });

    await startLobby(r1, r2, r3, r4, r5);
    const playing = await waitFor(r1, (s) => s.phase === 'playing');
    expect(Object.keys(playing.players)).toHaveLength(5);

    await Promise.all([
      autoSolve(r1, DIFFICULTY_PRESETS.easy),
      autoSolve(r2, DIFFICULTY_PRESETS.easy),
      autoSolve(r3, DIFFICULTY_PRESETS.easy),
      autoSolve(r4, DIFFICULTY_PRESETS.easy),
      autoSolve(r5, DIFFICULTY_PRESETS.easy),
    ]);
    const done = await waitFor(r1, (s) => s.winner !== '');
    expect(done.winner).not.toBe('draw');

    await Promise.all([r1.leave(), r2.leave(), r3.leave(), r4.leave(), r5.leave()]);
  }, 25000);

  it('cross: 3 players pair in a ring without self-targeting and complete match', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);
    const c3 = new Client(ENDPOINT);

    const r1 = await c1.create('puzzle', {
      name: 'Ayam1',
      mode: 'cross' as const,
      difficulty: 'easy' as const,
      maxPlayers: 3,
      seed: 19,
      countdownMs: 0,
    });
    const r2 = await c2.joinById(r1.roomId, { name: 'Ayam2' });
    const r3 = await c3.joinById(r1.roomId, { name: 'Ayam3' });

    await startLobby(r1, r2, r3);
    const setupState = await waitFor(r1, (s) => s.phase === 'setup');
    const pList = Object.values(setupState.players);
    expect(pList).toHaveLength(3);
    for (const p of pList) {
      expect(p.targetName).not.toBe('');
      expect(p.targetName).not.toBe(p.name);
    }

    const secret = paletteFor(DIFFICULTY_PRESETS.easy).slice(0, DIFFICULTY_PRESETS.easy.slots);
    r1.send('secret', { seals: secret });
    r2.send('secret', { seals: secret });
    r3.send('secret', { seals: secret });

    await Promise.all([
      autoSolve(r1, DIFFICULTY_PRESETS.easy),
      autoSolve(r2, DIFFICULTY_PRESETS.easy),
      autoSolve(r3, DIFFICULTY_PRESETS.easy),
    ]);
    const done = await waitFor(r1, (s) => s.phase === 'finished');
    expect(done.winner).not.toBe('draw');
    expect(done.players[r1.sessionId].answer).toEqual(secret);

    await Promise.all([r1.leave(), r2.leave(), r3.leave()]);
  }, 25000);

  it('rejects a malformed guess', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);
    const opts = (name: string) => ({
      name,
      mode: 'race' as const,
      difficulty: 'easy' as const,
      maxPlayers: 2,
      seed: 1,
      countdownMs: 0,
    });
    const r1 = await c1.joinOrCreate('puzzle', opts('A'));
    const r2 = await c2.joinOrCreate('puzzle', opts('B'));
    await startLobby(r1, r2);
    await waitFor(r1, (s) => s.phase === 'playing');

    const invalid = nextInvalid(r1);
    r1.send('guess', { seals: ['telur'] }); // too short
    expect(await invalid).toMatch(/panjang/);

    const invalidType = nextInvalid(r1);
    r1.send('guess', { seals: ['telur', 123, 'bulu', 'jagung'] });
    expect(await invalidType).toMatch(/panjang/);

    await r1.leave();
    await r2.leave();
  }, 20000);

  it('continues 3-player race when 1 leaves, then forfeits when only 1 remains', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);
    const c3 = new Client(ENDPOINT);

    const r1 = await c1.create('puzzle', {
      name: '   ',
      mode: 'race' as const,
      difficulty: 'easy' as const,
      maxPlayers: 3,
      seed: 3,
      countdownMs: 0,
    });
    const r2 = await c2.joinById(r1.roomId, { name: 'Budi' });
    const r3 = await c3.joinById(r1.roomId, { name: 'Citra' });

    await startLobby(r1, r2, r3);
    const playing = await waitFor(r2, (s) => s.phase === 'playing');
    expect(Object.values(playing.players).map((p) => p.name)).toContain('Ayam');

    // First leave: 2 players left -> match continues!
    await r1.leave();
    await waitFor(r2, (s) => Object.keys(s.players).length === 2);
    expect(snap(r2).phase).toBe('playing');

    // Second leave: only 1 player remains -> forfeit win!
    await r3.leave();
    const ended = await waitFor(r2, (s) => s.phase === 'finished');
    expect(ended.winner).toBe(r2.sessionId);
    expect(ended.message).toMatch(/keluar/i);

    await r2.leave();
  }, 20000);

  it('transfers Room Master if original host leaves while waiting', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);
    const c3 = new Client(ENDPOINT);

    const r1 = await c1.create('puzzle', {
      name: 'HostPergi',
      mode: 'race' as const,
      difficulty: 'medium' as const,
      maxPlayers: 4,
      seed: 4,
      countdownMs: 0,
    });
    const r2 = await c2.joinById(r1.roomId, { name: 'PemainA' });
    await waitFor(r2, (s) => s.hostId === r1.sessionId);

    // Original host leaves -> r2 becomes new Room Master cleanly.
    await r1.leave();
    const promoted = await waitFor(r2, (s) => s.hostId === r2.sessionId);
    expect(promoted.players[r2.sessionId].ready).toBe(true);

    const r3 = await c3.joinById(r2.roomId, { name: 'PemainB' });
    await startLobby(r2, r3);
    const playing = await waitFor(r2, (s) => s.phase === 'playing');
    expect(Object.keys(playing.players)).toHaveLength(2);

    await r2.leave();
    await r3.leave();
  }, 20000);

  it('ends in a draw when all players exhaust maxAttempts', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);
    const opts = (name: string) => ({
      name,
      mode: 'cross' as const,
      difficulty: 'easy' as const,
      maxPlayers: 2,
      seed: 8,
      countdownMs: 0,
    });
    const r1 = await c1.joinOrCreate('puzzle', opts('A'));
    const r2 = await c2.joinOrCreate('puzzle', opts('B'));
    await startLobby(r1, r2);
    await waitFor(r1, (s) => s.phase === 'setup');
    await waitFor(r2, (s) => s.phase === 'setup');

    const pal = paletteFor(DIFFICULTY_PRESETS.easy);
    const secret = pal.slice(0, 3);
    const wrongGuess = [pal[3], pal[3], pal[3]];
    r1.send('secret', { seals: secret });
    r2.send('secret', { seals: secret });
    await waitFor(r1, (s) => s.phase === 'playing');

    for (let i = 0; i < DIFFICULTY_PRESETS.easy.maxAttempts; i++) {
      r1.send('guess', { seals: wrongGuess });
      r2.send('guess', { seals: wrongGuess });
    }

    const f1 = await waitFor(r1, (s) => s.phase === 'finished');
    const f2 = await waitFor(r2, (s) => s.phase === 'finished');
    expect(f1.winner).toBe('draw');
    expect(f2.winner).toBe('draw');

    await r1.leave();
    await r2.leave();
  }, 20000);

  it('supports create + joinById with optional password and exposes room metadata', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);

    const r1 = await c1.create('puzzle', {
      name: 'HostAyam',
      mode: 'cross' as const,
      difficulty: 'medium' as const,
      maxPlayers: 4,
      password: 'rahasia',
      countdownMs: 0,
    });
    await waitFor(r1, (s) => s.phase === 'waiting');

    const listed = await matchMaker.query({ name: 'puzzle', roomId: r1.roomId });
    expect(listed).toHaveLength(1);
    expect(listed[0].maxClients).toBe(4);
    expect(listed[0].metadata).toEqual({
      mode: 'cross',
      difficulty: 'medium',
      hostName: 'HostAyam',
      hasPassword: true,
    });

    await expect(
      c2.joinById(r1.roomId, { name: 'Tamu', password: 'salah' }),
    ).rejects.toThrow(/Password room salah/);

    const r2 = await c2.joinById(r1.roomId, { name: 'Tamu', password: 'rahasia' });
    await startLobby(r1, r2);
    const setupState = await waitFor(r2, (s) => s.phase === 'setup');
    expect(Object.keys(setupState.players)).toHaveLength(2);

    await r1.leave();
    await r2.leave();
  }, 20000);

  it('ignores malformed maxPlayers in update_rules, increments rulesVersion, and rejects late joins after start', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);
    const c3 = new Client(ENDPOINT);

    const r1 = await c1.create('puzzle', {
      name: 'Host',
      mode: 'race' as const,
      difficulty: 'easy' as const,
      maxPlayers: 4,
      seed: 11,
      countdownMs: 0,
    });
    const r2 = await c2.joinById(r1.roomId, { name: 'Tamu' });
    await waitFor(r1, (s) => Object.keys(s.players).length === 2);

    // Malformed maxPlayers values (null / empty string) must not coerce to 0 -> 2.
    r1.send('update_rules', { maxPlayers: null });
    r1.send('update_rules', { maxPlayers: '' });
    r1.send('update_rules', { difficulty: 'medium' });
    const updated = await waitFor(r1, (s) => s.difficulty === 'medium');
    expect(updated.maxPlayers).toBe(4);
    expect(updated.rulesVersion).toBe(1);

    await startLobby(r1, r2);
    await waitFor(r1, (s) => s.phase === 'playing');

    // A 3rd player trying to join after match started must be rejected even though 2/4 seats were used.
    await expect(c3.joinById(r1.roomId, { name: 'Telat' })).rejects.toThrow();

    await r1.leave();
    await r2.leave();
  }, 20000);

  it('waits during reconnectSeconds on unexpected disconnect and lets player reconnect with history intact', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);

    const r1 = await c1.create('puzzle', {
      name: 'Tetap',
      mode: 'race' as const,
      difficulty: 'easy' as const,
      maxPlayers: 2,
      seed: 15,
      countdownMs: 0,
      reconnectSeconds: 4,
    });
    const r2 = await c2.joinById(r1.roomId, { name: 'Putus' });
    await startLobby(r1, r2);
    await waitFor(r1, (s) => s.phase === 'playing');

    const pal = paletteFor(DIFFICULTY_PRESETS.easy);
    r2.send('guess', { seals: [pal[0], pal[0], pal[0]] });
    await waitFor(r2, (s) => s.players[r2.sessionId]?.attempts === 1);

    const token = r2.reconnectionToken;
    // Drop WebSocket without sending LEAVE_ROOM -> unconsented disconnect.
    r2.connection.close();

    const waitingState = await waitFor(r1, (s) => s.players[r2.sessionId]?.connected === false);
    expect(waitingState.phase).toBe('playing');
    expect(waitingState.players[r2.sessionId].reconnectLeft).toBeGreaterThan(0);

    // Reconnect using the token and keep playing with prior history preserved.
    const r2Again = await c2.reconnect(token);
    const restored = await waitFor(
      r1,
      (s) => s.players[r2Again.sessionId]?.connected === true,
    );
    expect(restored.players[r2Again.sessionId].attempts).toBe(1);
    expect(restored.players[r2Again.sessionId].reconnectLeft).toBe(0);

    await Promise.all([
      autoSolve(r1, DIFFICULTY_PRESETS.easy),
      autoSolve(r2Again, DIFFICULTY_PRESETS.easy),
    ]);
    const done = await waitFor(r1, (s) => s.phase === 'finished');
    expect(done.winner).not.toBe('draw');

    await r1.leave();
    await r2Again.leave();
  }, 25000);

  it('forfeits match after reconnectSeconds expires if disconnected player does not return', async () => {
    const c1 = new Client(ENDPOINT);
    const c2 = new Client(ENDPOINT);

    const r1 = await c1.create('puzzle', {
      name: 'Bertahan',
      mode: 'race' as const,
      difficulty: 'easy' as const,
      maxPlayers: 2,
      seed: 17,
      countdownMs: 0,
      reconnectSeconds: 1,
    });
    const r2 = await c2.joinById(r1.roomId, { name: 'Hilang' });
    await startLobby(r1, r2);
    await waitFor(r1, (s) => s.phase === 'playing');

    r2.connection.close();
    await waitFor(r1, (s) => s.players[r2.sessionId]?.connected === false);

    const ended = await waitFor(r1, (s) => s.phase === 'finished', 5000);
    expect(ended.winner).toBe(r1.sessionId);
    expect(ended.message).toMatch(/menyambung kembali/i);

    await r1.leave();
  }, 20000);
});
