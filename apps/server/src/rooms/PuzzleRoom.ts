import { Room, ServerError, type Client, type Delayed } from 'colyseus';
import {
  createPuzzle,
  puzzleFromCode,
  scoreGuess,
  validateGuess,
  validateSecret,
  paletteFor,
  clampRoomPlayers,
  DIFFICULTY_PRESETS,
  DIFFICULTIES,
  MIN_ROOM_PLAYERS,
  MAX_ROOM_PLAYERS,
  type Difficulty,
  type PuzzleConfig,
} from '@chicken-saga/shared';
import { PuzzleState, PlayerState, GuessEntry } from '../state/PuzzleSchema.js';

type Mode = 'race' | 'cross';

interface JoinOptions {
  name?: string;
  mode?: Mode;
  difficulty?: Difficulty;
  maxPlayers?: number;
  seed?: number;
  password?: string;
  countdownMs?: number;
}

/**
 * Multiplayer deduction match for 2 to 5 human players (solo play is client-side).
 *  - Waiting lobby: guests click Ready while the Room Master (host) can inspect or
 *    update room rules (mode, difficulty, maxPlayers 2-5), then press Start when all
 *    guests are Ready -> triggers a 3-2-1 animated countdown.
 *  - race:  all players crack the SAME hidden code; first to solve wins.
 *  - cross: each player invents a code and cracks a paired player's code (ring);
 *           first to crack their assigned code wins.
 * Hidden codes stay server-side until the match finishes.
 */
export class PuzzleRoom extends Room<PuzzleState> {
  private mode: Mode = 'race';
  private difficulty: Difficulty = 'medium';
  private config!: PuzzleConfig;
  private maxPlayers = MAX_ROOM_PLAYERS;
  private seed = 0;
  private password = '';
  private hostName = 'Ayam';
  private countdownMs = 900;
  private countdownTimer: Delayed | null = null;
  private started = false;

  // Server-only secrets keyed by sessionId (never synced until finish).
  private createdSecretBySession = new Map<string, string[]>();
  private targetBySession = new Map<string, string[]>();

  override async onCreate(options: JoinOptions): Promise<void> {
    this.mode = options?.mode === 'cross' ? 'cross' : 'race';
    this.difficulty = DIFFICULTIES.includes(options?.difficulty as Difficulty)
      ? (options!.difficulty as Difficulty)
      : 'medium';
    this.config = DIFFICULTY_PRESETS[this.difficulty];
    this.maxPlayers = clampRoomPlayers(options?.maxPlayers, MAX_ROOM_PLAYERS);
    this.seed =
      typeof options?.seed === 'number' && Number.isFinite(options.seed)
        ? options.seed >>> 0
        : (Math.random() * 2 ** 32) >>> 0;
    this.password = typeof options?.password === 'string' ? options.password.trim().slice(0, 32) : '';
    const rawHost = typeof options?.name === 'string' ? options.name.trim() : '';
    this.hostName = (rawHost || 'Ayam').slice(0, 20);
    this.countdownMs =
      typeof options?.countdownMs === 'number' &&
      Number.isFinite(options.countdownMs) &&
      options.countdownMs >= 0
        ? options.countdownMs
        : 900;
    this.maxClients = this.maxPlayers;

    this.state = new PuzzleState();
    this.state.mode = this.mode;
    this.state.difficulty = this.difficulty;
    this.state.maxPlayers = this.maxPlayers;
    this.state.slots = this.config.slots;
    this.state.maxAttempts = this.config.maxAttempts;
    this.state.hasPassword = this.password.length > 0;
    this.state.palette.push(...paletteFor(this.config));
    this.state.message = 'Bagikan link atau tunggu pemain lain bergabung…';

    await this.syncMetadata();

    this.onMessage('update_rules', (client, msg) => this.handleUpdateRules(client, msg));
    this.onMessage('ready', (client, msg) => this.handleReady(client, msg));
    this.onMessage('start', (client) => this.handleStart(client));
    this.onMessage('secret', (client, msg) => this.handleSecret(client, msg));
    this.onMessage('guess', (client, msg) => this.handleGuess(client, msg));
  }

  override onDispose(): void {
    this.clearCountdown();
  }

  override onAuth(_client: Client, options: JoinOptions): boolean {
    if (this.password) {
      const supplied = typeof options?.password === 'string' ? options.password.trim() : '';
      if (supplied !== this.password) {
        throw new ServerError(401, 'Password room salah.');
      }
    }
    return true;
  }

  override onJoin(client: Client, options: JoinOptions): void {
    if (this.started || this.state.players.size >= this.maxPlayers) return;

    const rawName = typeof options?.name === 'string' ? options.name.trim() : '';
    const p = new PlayerState();
    p.id = client.sessionId;
    p.name = (rawName || 'Ayam').slice(0, 20);
    p.seat = this.allocateSeat();

    const isHost = !this.state.hostId || !this.state.players.has(this.state.hostId);
    if (isHost) {
      this.state.hostId = client.sessionId;
      p.ready = true;
      if (p.name !== this.hostName) {
        this.hostName = p.name;
        void this.syncMetadata();
      }
    } else {
      p.ready = false;
    }

    this.state.players.set(client.sessionId, p);
    this.refreshWaitingMessage();
    this.syncLock();
  }

  override onLeave(client: Client): void {
    if (!this.state.players.has(client.sessionId)) return;
    const wasHost = client.sessionId === this.state.hostId;
    this.state.players.delete(client.sessionId);

    if (!this.started) {
      let notice: string | undefined;
      if (wasHost) {
        const nextHost = this.orderedPlayers()[0];
        if (nextHost) {
          this.state.hostId = nextHost.id;
          nextHost.ready = true;
          this.hostName = nextHost.name;
          notice = `${nextHost.name} sekarang menjadi Room Master.`;
          void this.syncMetadata();
        } else {
          this.state.hostId = '';
        }
      }
      this.syncLock();
      this.refreshWaitingMessage(notice);
      return;
    }

    if (this.state.winner) return;

    const remaining = this.orderedPlayers();
    if (remaining.length <= 1) {
      this.clearCountdown();
      this.finish(remaining[0]?.id ?? 'draw', 'Lawan keluar.');
      return;
    }

    if (this.state.phase === 'setup' && this.mode === 'cross') {
      if (this.allSecretsSubmitted()) {
        this.assignCrossTargetsAndPlay();
      } else {
        this.assignCrossSetupPreview();
      }
    } else if (this.state.phase === 'playing' && this.everyoneDone()) {
      this.finish('draw', 'Seri! Tak ada yang berhasil memecahkan segel.');
    }
  }

  private allocateSeat(): number {
    const used = new Set<number>();
    this.state.players.forEach((p) => used.add(p.seat));
    for (let s = 0; s < MAX_ROOM_PLAYERS; s++) {
      if (!used.has(s)) return s;
    }
    return this.state.players.size;
  }

  private orderedPlayers(): PlayerState[] {
    return Array.from(this.state.players.values()).sort((a, b) => a.seat - b.seat);
  }

  private allGuestsReady(): boolean {
    if (this.state.players.size < MIN_ROOM_PLAYERS) return false;
    let ready = true;
    this.state.players.forEach((p) => {
      if (p.id !== this.state.hostId && !p.ready) ready = false;
    });
    return ready;
  }

  private refreshWaitingMessage(override?: string): void {
    if (this.state.phase !== 'waiting') return;
    if (override) {
      this.state.message = override;
      return;
    }
    if (this.state.players.size < MIN_ROOM_PLAYERS) {
      this.state.message = 'Bagikan link atau tunggu pemain lain bergabung…';
    } else if (this.allGuestsReady()) {
      this.state.message = 'Semua pemain Ready! Room Master bisa menekan Start.';
    } else {
      this.state.message = 'Menunggu semua pemain menekan Ready…';
    }
  }

  private syncLock(): void {
    const shouldLock = this.started || this.state.players.size >= this.maxPlayers;
    if (shouldLock && !this.locked) void this.lock();
    else if (!shouldLock && this.locked) void this.unlock();
  }

  private syncMetadata(): Promise<void> {
    return this.setMetadata({
      mode: this.mode,
      difficulty: this.difficulty,
      hostName: this.hostName,
      hasPassword: this.state.hasPassword,
    });
  }

  private handleUpdateRules(client: Client, message: unknown): void {
    if (this.started || this.state.phase !== 'waiting') return;
    if (client.sessionId !== this.state.hostId) {
      client.send('invalid', 'Hanya Room Master yang dapat mengubah aturan room.');
      return;
    }
    if (typeof message !== 'object' || message === null) return;
    const raw = message as { mode?: unknown; difficulty?: unknown; maxPlayers?: unknown };

    const nextMode: Mode =
      raw.mode === 'cross' ? 'cross' : raw.mode === 'race' ? 'race' : this.mode;
    const nextDiff: Difficulty = DIFFICULTIES.includes(raw.difficulty as Difficulty)
      ? (raw.difficulty as Difficulty)
      : this.difficulty;
    const nextMax =
      raw.maxPlayers !== undefined
        ? clampRoomPlayers(Number(raw.maxPlayers), this.maxPlayers)
        : this.maxPlayers;

    if (nextMax < this.state.players.size) {
      client.send(
        'invalid',
        `Batas pemain tidak bisa kurang dari jumlah pemain saat ini (${this.state.players.size}).`,
      );
      return;
    }

    const diffChanged = nextDiff !== this.difficulty;
    const rulesChanged =
      nextMode !== this.mode || diffChanged || nextMax !== this.maxPlayers;
    if (!rulesChanged) return;

    this.mode = nextMode;
    this.difficulty = nextDiff;
    this.config = DIFFICULTY_PRESETS[this.difficulty];
    this.maxPlayers = nextMax;
    this.maxClients = this.maxPlayers;

    this.state.mode = this.mode;
    this.state.difficulty = this.difficulty;
    this.state.slots = this.config.slots;
    this.state.maxAttempts = this.config.maxAttempts;
    this.state.maxPlayers = this.maxPlayers;

    if (diffChanged) {
      this.state.palette.clear();
      this.state.palette.push(...paletteFor(this.config));
    }

    // Require non-host players to re-confirm Ready when room rules change.
    this.state.players.forEach((p) => {
      p.ready = p.id === this.state.hostId;
    });

    this.syncLock();
    const notice =
      this.state.players.size >= MIN_ROOM_PLAYERS
        ? `${this.hostName} mengubah aturan room — silakan cek & klik Ready!`
        : undefined;
    this.refreshWaitingMessage(notice);
    void this.syncMetadata();
  }

  private handleReady(client: Client, message: unknown): void {
    if (this.started || this.state.phase !== 'waiting') return;
    const player = this.state.players.get(client.sessionId);
    if (!player || client.sessionId === this.state.hostId) return;

    const explicitReady =
      typeof message === 'object' &&
      message !== null &&
      typeof (message as { ready?: unknown }).ready === 'boolean'
        ? (message as { ready: boolean }).ready
        : !player.ready;
    player.ready = explicitReady;
    this.refreshWaitingMessage();
  }

  private handleStart(client: Client): void {
    if (this.started || this.state.phase !== 'waiting') return;
    if (client.sessionId !== this.state.hostId) {
      client.send('invalid', 'Hanya Room Master yang dapat menekan Start.');
      return;
    }
    if (this.state.players.size < MIN_ROOM_PLAYERS) {
      client.send('invalid', 'Minimal 2 pemain harus bergabung untuk memulai.');
      return;
    }
    if (!this.allGuestsReady()) {
      client.send('invalid', 'Semua pemain lain harus menekan Ready terlebih dahulu.');
      return;
    }

    this.started = true;
    this.syncLock();
    this.startCountdown();
  }

  private startCountdown(): void {
    this.clearCountdown();
    this.state.phase = 'countdown';
    this.state.countdown = 3;
    this.state.message = '';

    const advance = () => {
      if (this.state.winner || this.state.phase !== 'countdown') {
        this.clearCountdown();
        return;
      }
      if (this.state.countdown > 1) {
        this.state.countdown--;
      } else {
        this.clearCountdown();
        this.enterMatchPhase();
      }
    };

    if (this.countdownMs === 0) {
      this.state.countdown = 0;
      this.enterMatchPhase();
      return;
    }

    this.countdownTimer = this.clock.setInterval(advance, this.countdownMs);
  }

  private clearCountdown(): void {
    if (this.countdownTimer) {
      this.countdownTimer.clear();
      this.countdownTimer = null;
    }
  }

  private enterMatchPhase(): void {
    if (this.state.winner) return;
    this.state.countdown = 0;
    const players = this.orderedPlayers();

    if (this.mode === 'race') {
      const code = createPuzzle(this.difficulty, this.seed).code;
      this.targetBySession.clear();
      for (const p of players) {
        this.targetBySession.set(p.id, code);
        p.targetName = '';
      }
      this.state.phase = 'playing';
      this.state.message = '';
    } else {
      // Reuse PlayerState.ready to track whether each player locked their secret.
      this.createdSecretBySession.clear();
      for (const p of players) {
        p.ready = false;
      }
      this.assignCrossSetupPreview();
      this.state.phase = 'setup';
      this.state.message = 'Susun kode rahasia untuk ditebak pemain lain.';
    }
  }

  private assignCrossSetupPreview(): void {
    const players = this.orderedPlayers();
    const n = players.length;
    for (let i = 0; i < n; i++) {
      // Player i cracks (i + 1) % n, so Player i creates a code for (i - 1 + n) % n.
      const guesser = players[(i - 1 + n) % n];
      players[i].targetName = guesser.name;
    }
  }

  private allSecretsSubmitted(): boolean {
    const players = this.orderedPlayers();
    return players.length >= MIN_ROOM_PLAYERS && players.every((p) => this.createdSecretBySession.has(p.id));
  }

  private assignCrossTargetsAndPlay(): void {
    const players = this.orderedPlayers();
    const n = players.length;
    this.targetBySession.clear();
    for (let i = 0; i < n; i++) {
      const maker = players[(i + 1) % n];
      const secret = this.createdSecretBySession.get(maker.id);
      if (secret) {
        this.targetBySession.set(players[i].id, secret);
        players[i].targetName = maker.name;
      }
    }
    this.state.phase = 'playing';
    this.state.message = '';
  }

  private handleSecret(client: Client, message: unknown): void {
    if (this.mode !== 'cross' || this.state.phase !== 'setup') return;
    const player = this.state.players.get(client.sessionId);
    if (!player || this.createdSecretBySession.has(client.sessionId)) return;

    const code = this.parseSeals(message);
    const puzzle = puzzleFromCode(this.difficulty, code);
    const error = validateSecret(puzzle, code);
    if (error) {
      client.send('invalid', error);
      return;
    }

    this.createdSecretBySession.set(client.sessionId, code);
    player.ready = true;

    if (this.allSecretsSubmitted()) {
      this.assignCrossTargetsAndPlay();
    }
  }

  private handleGuess(client: Client, message: unknown): void {
    if (this.state.phase !== 'playing') return;
    if (!this.state.players.has(client.sessionId)) return;
    this.applyGuess(client.sessionId, this.parseSeals(message), client);
  }

  private applyGuess(sessionId: string, guess: string[], client: Client): void {
    const player = this.state.players.get(sessionId);
    const target = this.targetBySession.get(sessionId);
    if (!player || !target || player.solved || player.attempts >= this.config.maxAttempts) return;

    const puzzle = puzzleFromCode(this.difficulty, target);
    const error = validateGuess(puzzle, guess);
    if (error) {
      client.send('invalid', error);
      return;
    }

    const feedback = scoreGuess(target, guess);
    const entry = new GuessEntry();
    entry.seals.push(...guess);
    entry.green = feedback.green;
    entry.yellow = feedback.yellow;
    player.history.push(entry);
    player.attempts++;

    if (feedback.green === this.config.slots) {
      player.solved = true;
      this.finish(sessionId, `${player.name} memecahkan segel!`);
    } else if (this.everyoneDone()) {
      this.finish('draw', 'Seri! Tak ada yang berhasil memecahkan segel.');
    }
  }

  private finish(winnerSession: string, message: string): void {
    if (this.state.winner) return;
    this.state.winner = winnerSession;
    this.state.phase = 'finished';
    this.state.message = message;
    this.state.players.forEach((p) => {
      const target = this.targetBySession.get(p.id);
      if (target) {
        p.answer.clear();
        p.answer.push(...target);
      }
    });
  }

  private everyoneDone(): boolean {
    if (this.state.players.size === 0) return false;
    let done = true;
    this.state.players.forEach((p) => {
      if (!p.solved && p.attempts < this.config.maxAttempts) done = false;
    });
    return done;
  }

  private parseSeals(message: unknown): string[] {
    const raw = Array.isArray(message)
      ? message
      : typeof message === 'object' && message !== null && Array.isArray((message as { seals?: unknown }).seals)
        ? (message as { seals: unknown[] }).seals
        : [];
    // Preserve length so non-string entries fail validation rather than getting stripped.
    return raw.map((s) => (typeof s === 'string' ? s : ''));
  }
}
