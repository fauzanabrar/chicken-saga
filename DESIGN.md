# Chicken Saga — Design & Handoff

> Read this + `CLAUDE.md` + the code to get fully oriented.
> The code on disk is the source of truth. This doc captures the *why*, the
> current status, and the open items — things not obvious from the code alone.

## What the game is

A **Mastermind / Bulls-and-Cows deduction puzzle** ("Segel Kekkai"), reskinned to
chickens so it's original IP. Inspired by Ninja Saga's **"Ujian Kekkai Genkai"** —
which was a rune-ordering puzzle, NOT a battle.

### Core mechanic
- A hidden **code** = an ordered sequence of **segel** (seal tokens).
- The player guesses an ordering. Feedback per guess:
  - 🟢 **hijau** = seals that are the right seal in the right slot.
  - 🟡 **kuning** = seals that are the right seal but the wrong slot.
  - the rest = seals not in the code.
- Standard Mastermind counting (no seal counted more times than it occurs). Lives
  in `packages/shared/src/puzzle.ts` → `scoreGuess` / `evaluateGuess`. Verified by
  `packages/shared/test/puzzle.test.ts`.

### Seals
6 chicken-themed tokens in `packages/shared/src/tokens.ts`: telur 🥚, bulu 🪶,
jengger 🐔, jagung 🌽, cacing 🪱, padi 🌾. Original semi-3D SVG sprites live in
`apps/web/src/assets/sprites/tokens.tsx` (with safe emoji fallback for unknown IDs).

### Difficulty (`DIFFICULTY_PRESETS` in puzzle.ts)
| diff | slots | palette | code repeats? | attempts |
|---|---|---|---|---|
| easy | 3 | 4 | no | 10 |
| medium | 4 | 5 | no | 10 |
| hard | 5 | 6 | no | 12 |
| extreme | 5 | 6 | **yes** | 14 |

- **Decision (user):** the hidden code has **distinct** seals for easy/medium/hard
  (so "N of the 6 are the answer" always holds — matches how the player reasons).
  **Only `extreme`** allows a repeated seal in the code.
- **Guesses may always reuse a seal** (a seal can be placed in multiple slots).
  Do NOT re-add the "distinct guess" restriction — the user explicitly rejected it.

### Modes
- **Solo** — single-player, runs entirely client-side (`apps/web/src/screens/SoloGame.tsx`).
- **Balapan Segel (race)** — 2–5 players crack the **same** code; first to solve wins.
- **Adu Silang (cross)** — 2–5 players each invent a code and crack a paired player's
  code in a ring; first to crack their assigned code wins.
- **Multiplayer is HUMANS ONLY.** No bots — a host waits for 1–4 other human players
  (room size configurable between 2 and 5, optional password, shareable `?room=` link,
  public room list via `/rooms`).

## Architecture
pnpm monorepo, all TypeScript. See `CLAUDE.md` for commands + gotchas.
- `packages/shared` — puzzle engine (deterministic, seeded RNG), token catalog,
  difficulty presets, and `clampRoomPlayers` (2–5).
- `apps/server` — Colyseus `PuzzleRoom` (2–5 players, waiting lobby with live rule updates,
  3-2-1 countdown, race & cross modes). **Authoritative**: hidden codes never leave the
  server until match finish. Unexpected disconnects hold a player's seat up to 20s via
  `allowReconnection` with a live countdown (`connected` / `reconnectLeft`); explicit Leave exits at once.
  `app.config.ts` serves `/health`, `/rooms`, `/rooms/:roomId`, and static `apps/web/dist`
  in production (Oracle Cloud / Coolify single-container deploy).
- `apps/web` — React UI with warm chicken-coop theme, `ErrorBoundary`, lazy-loaded
  multiplayer (`MultiGame`), modular screens (`screens/setup/*`, `screens/multi/*`),
  shared board components (`components/board.tsx`), modular SVG sprites (`assets/sprites/*`),
  and modular CSS (`styles/*`).

## Status
- ✅ P1 puzzle engine (tested)
- ✅ P2 server, both modes, 2–5 players, passworded & listed rooms (integration-tested)
- ✅ P3 web client: Solo + multiplayer + coop SVG theme + Web Audio SFX + responsive mobile UI
- ✅ P4 code quality & maintainability pass: modularized sprites/CSS/screens, bugfixes,
  React.memo & SVG optimization, Oracle/Coolify production deploy hardening

## Resolved decisions (kept here so they aren't re-litigated)
- **Opponent panel** (`screens/multi/OpponentsPanel.tsx`) shows **progress only**
  (name + attempt count + solved status). Per-guess pip rows were removed —
  the user found them confusing ("cukup progres saja"). Don't re-add pip rows.
- **No AI content / bots.** Multiplayer is humans-only.

## Working style notes (learned this project)
- The user values getting the concept RIGHT over speed — confirm understanding
  before building.
- Don't over-scope. "Sederhana" (simple) is a hard requirement.
- Keep files modular, readable, and free of leftover/dead code so a junior developer
  can maintain and update them easily.
