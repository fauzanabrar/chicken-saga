# CLAUDE.md

This file provides guidance when working with this repository.

## What this is

**Chicken Saga** — a web **Mastermind / Bulls-and-Cows deduction puzzle** ("Segel
Kekkai"), chicken-themed. Guess the hidden ordered code of seal tokens; feedback is
🟢 hijau (right seal + slot) and 🟡 kuning (right seal, wrong slot). Single-player
(Solo) and **2–5 player multiplayer** (Balapan Segel = race the same code; Adu Silang =
ring cross-puzzle where each player invents a code for another player).
**Multiplayer is humans-only (no bot).**

👉 **Read `DESIGN.md` for the full concept, rules, difficulty presets, status, and
open items.** That doc + this file are the handoff for a fresh session.

> `packages/shared/src` holds `types.ts` (Difficulty & room player limits 2–5),
> `rng.ts`, `tokens.ts`, and `puzzle.ts`.

## Commands

```bash
pnpm install

pnpm dev                 # server (:2567) + web (:5173) in parallel
pnpm dev:server          # Colyseus server only
pnpm dev:web             # Vite dev server only

pnpm -r typecheck        # typecheck every workspace
pnpm build               # build shared + web production bundle

# Unit tests (puzzle engine, scoring, room player limits)
pnpm --filter @chicken-saga/shared test

# Server integration tests (real Colyseus + colyseus.js clients, 2-5 players)
pnpm --filter @chicken-saga/server test
```

`PORT` (server) and `VITE_SERVER_URL` (web) are env-overridable. When `apps/web/dist`
exists, the Colyseus Express server serves the built SPA directly alongside `/health`,
`/rooms`, and WebSocket matchmaking on a single port (`2567` by default).

## Architecture — the load-bearing ideas

**The puzzle engine is the single source of truth.** `packages/shared/src/puzzle.ts`
(+ `tokens.ts`, `rng.ts`, `types.ts`) is pure and deterministic: `createPuzzle(difficulty,
seed)` builds a code, `scoreGuess(code, guess)` returns `{green, yellow}`. Seeded
RNG (`rng.ts`) makes a code reproducible from one integer — so the same puzzle can
be handed to all players in a race.

- **Server is authoritative.** `apps/server/src/rooms/PuzzleRoom.ts` holds the
  hidden code(s) server-side and scores each guess; codes are **never** sent to
  guessing clients until `phase === 'finished'`. Clients send `update_rules`, `ready`,
  `start`, `secret`, and `guess` messages; state syncs via `state/PuzzleSchema.ts`
  (including `rulesVersion` so guests see rule changes without string matching).
  `app.config.ts` exposes `/health`, `/rooms`, `/rooms/:roomId`, and serves `apps/web/dist`.
  Unexpected disconnects hold a player's seat for 20s via Colyseus `allowReconnection`
  (`PlayerState.connected` + `reconnectLeft` countdown), while explicit Leave disconnects immediately.
- **Web** (`apps/web`):
  - `App.tsx` wraps screens in `ErrorBoundary`, restores active `sessionStorage` reconnect
    tokens on tab reload, and lazy-loads `MultiGame` so Solo players don't download `colyseus.js` upfront.
  - `screens/Setup.tsx` coordinates modular views in `screens/setup/` (`SoloDiffView`,
    `DuelLobbyView`, `CreateRoomView`, `InviteJoinView`, `GuideView`, `SettingsView`).
  - `screens/SoloGame.tsx` runs client-side Solo mode.
  - `screens/MultiGame.tsx` coordinates modular views in `screens/multi/` (`ConnectionGate`,
    `WaitingLobby`, `CountdownView`, `CrossSetupView`, `OpponentsPanel`, `MultiHud`).
  - `components/board.tsx` provides shared game chrome & board primitives (`TriesCounter`,
    `ProgressMeter`, `ResultBanner`, `GuessHistoryStage`, `ActiveGuessRow`, `SealPalette`,
    `ResultOverlay`, `resolveToken`).
  - `assets/sprites.tsx` re-exports modular SVG sprites from `assets/sprites/`
    (`tokens.tsx`, `coop.tsx`, `icons.tsx`, `types.ts`).
  - `styles.css` imports modular stylesheets under `styles/` (`theme-coop.css`,
    `animations.css`, `layout.css`, `controls.css`, `setup.css`, `lobby.css`, `game.css`).

**Rules that are deliberate — don't "fix" them:**
- Hidden code has **distinct** seals for easy/medium/hard; **only `extreme`**
  allows a repeated seal. Guesses may **always** reuse a seal. (The user rejected
  a distinct-guess restriction — do not re-add it.)

## Cross-workspace gotchas

- `@chicken-saga/shared` is consumed **from source** (its `exports` point at
  `src/index.ts`); no build step in dev, and production runs via `tsx src/index.ts`.
  Vite is wired via an alias + `optimizeDeps.exclude` + `server.fs.allow` in
  `apps/web/vite.config.ts`.
- The **server tsconfig** sets `experimentalDecorators: true` and
  `useDefineForClassFields: false` — required for Colyseus's `@type()` schema
  decorators. Keep schema classes in the server; keep `shared` decorator-free.
- Server integration tests run Vitest with `pool: 'threads'`
  (`apps/server/vitest.config.ts`): Colyseus WS messages carry binary buffers the
  default forked-process IPC can't serialize.
- `apps/web` runs **without** React StrictMode (see `main.tsx`) — StrictMode's
  double-invoked effects would open two Colyseus connections.
