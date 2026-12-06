# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**Chicken Saga** — a web **Mastermind / Bulls-and-Cows deduction puzzle** ("Segel
Kekkai"), chicken-themed. Guess the hidden ordered code of seal tokens; feedback is
🟢 hijau (right seal + slot) and 🟡 kuning (right seal, wrong slot). Single-player
(Solo) and 2-player multiplayer (Balapan Segel = race the same code; Adu Silang =
crack each other's code). **Multiplayer is humans-only (no bot).**

👉 **Read `DESIGN.md` for the full concept, rules, difficulty presets, status, and
open items.** That doc + this file are the handoff for a fresh session.

> The whole codebase is now the puzzle — the old dead combat code and the
> `content-pipeline` package were removed. `packages/shared/src` is just
> `types.ts` (Difficulty only), `rng.ts`, `tokens.ts`, `puzzle.ts`.

## Commands

```bash
pnpm install

pnpm dev                 # server (:2567) + web (:5173) in parallel
pnpm dev:server          # Colyseus server only
pnpm dev:web             # Vite dev server only

pnpm -r typecheck        # typecheck every workspace

# Unit tests (puzzle engine + scoring)
pnpm --filter @chicken-saga/shared test
pnpm --filter @chicken-saga/shared exec vitest run test/puzzle.test.ts   # single file

# Server integration tests (real Colyseus + colyseus.js clients, 2 players)
pnpm --filter @chicken-saga/server test
```

`PORT` (server) and `VITE_SERVER_URL` (web) are env-overridable.

## Architecture — the load-bearing ideas

**The puzzle engine is the single source of truth.** `packages/shared/src/puzzle.ts`
(+ `tokens.ts`, `rng.ts`) is pure and deterministic: `createPuzzle(difficulty,
seed)` builds a code, `scoreGuess(code, guess)` returns `{green, yellow}`. Seeded
RNG (`rng.ts`) makes a code reproducible from one integer — so the same puzzle can
be handed to both players in a race.

- **Server is authoritative.** `apps/server/src/rooms/PuzzleRoom.ts` holds the
  hidden code(s) server-side and scores each guess; the code is **never** sent to
  the guessing client (only revealed at finish). Clients send `guess` / `secret`
  messages; state syncs via `state/PuzzleSchema.ts`. Matchmaking pairs same
  `mode` + `difficulty` (`filterBy` in `app.config.ts`). Humans only — a lone
  player waits for a 2nd human.
- **Web** (`apps/web`): `Setup` (name + mode + difficulty) → `SoloGame` (client-side,
  no server) or `MultiGame` (via `net/useRoom.ts` + colyseus.js). Shared board
  pieces in `components/board.tsx`.

**Rules that are deliberate — don't "fix" them:**
- Hidden code has **distinct** seals for easy/medium/hard; **only `extreme`**
  allows a repeated seal. Guesses may **always** reuse a seal. (The user rejected
  a distinct-guess restriction — do not re-add it.)

## Cross-workspace gotchas

- `@chicken-saga/shared` is consumed **from source** (its `exports` point at
  `src/index.ts`); no build step in dev. Internal imports use `.js` extensions that
  resolve to `.ts` — tsx, Vite, and Vitest all handle this. Vite is wired for it via
  an alias + `optimizeDeps.exclude` + `server.fs.allow` in `apps/web/vite.config.ts`.
- The **server tsconfig** sets `experimentalDecorators: true` and
  `useDefineForClassFields: false` — required for Colyseus's `@type()` schema
  decorators. Keep schema classes in the server; keep `shared` decorator-free.
- Server integration tests run Vitest with `pool: 'threads'`
  (`apps/server/vitest.config.ts`): Colyseus WS messages carry binary buffers the
  default forked-process IPC can't serialize.
- `apps/web` runs **without** React StrictMode (see `main.tsx`) — StrictMode's
  double-invoked effects would open two Colyseus connections.
