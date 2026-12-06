# Chicken Saga — Design & Handoff

> Read this + `CLAUDE.md` + the code to get fully oriented.
> The code on disk is the source of truth. This doc captures the *why*, the
> current status, and the open items — things not obvious from the code alone.

## What the game is

A **Mastermind / Bulls-and-Cows deduction puzzle** ("Segel Kekkai"), reskinned to
chickens so it's original IP. Inspired by Ninja Saga's **"Ujian Kekkai Genkai"** —
which was a rune-ordering puzzle, NOT a battle. (An earlier version of this repo
mistakenly built a turn-based combat RPG; that combat code has since been removed.)

### Core mechanic
- A hidden **code** = an ordered sequence of **segel** (seal tokens).
- The player guesses an ordering. Feedback per guess:
  - 🟢 **hijau** = seals that are the right seal in the right slot.
  - 🟡 **kuning** = seals that are the right seal but the wrong slot.
  - the rest = seals not in the code.
- Standard Mastermind counting (no seal counted more times than it occurs). Lives
  in `packages/shared/src/puzzle.ts` → `scoreGuess` / `evaluateGuess`. Verified by
  `packages/shared/test/puzzle.test.ts` (includes the user's worked example).

### Seals
6 chicken-themed tokens in `packages/shared/src/tokens.ts`: telur 🥚, bulu 🪶,
jengger 🐔, jagung 🌽, cacing 🪱, padi 🌾. **Emoji/colors are placeholders** — the
user wants original chicken sprites eventually.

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
- **Balapan Segel (race)** — 2 players crack the **same** code; first to solve wins.
- **Adu Silang (cross)** — each player invents a code, then they crack each
  other's; first to crack the opponent's wins.
- **Multiplayer is HUMANS ONLY.** The bot was **removed by user decision** — a lone
  player waits for a 2nd human (2 browser tabs or a friend). Solo mode covers
  single-player. Do NOT reintroduce a bot without the user asking.

## Architecture
pnpm monorepo, all TypeScript. See `CLAUDE.md` for commands + gotchas.
- `packages/shared` — puzzle engine (deterministic, seeded RNG), token catalog,
  difficulty presets. Just `types.ts` / `rng.ts` / `tokens.ts` / `puzzle.ts`.
- `apps/server` — Colyseus `PuzzleRoom` (2 modes). **Authoritative**: the hidden
  code is never sent to the guessing client; the server scores each guess. Room
  state mirror in `state/PuzzleSchema.ts`. Matchmaking `filterBy(['mode','difficulty'])`.
- `apps/web` — React. `Setup` (name + mode + difficulty) → `SoloGame` or
  `MultiGame`. `MultiGame` uses `net/useRoom.ts` (colyseus.js). Shared board bits
  in `components/board.tsx`.

## Status
- ✅ P1 puzzle engine (tested)
- ✅ P2 server, both modes (integration-tested, humans only)
- ✅ P3 web client: Solo + multiplayer playable
- ✅ P4 — content-pipeline + AI angle **removed** (user decision: AI added little
  to a Mastermind puzzle; keep it simple)
- ✅ P5 — dead combat code removed from `shared`
- ✅ Opponent panel simplified to progress-only (see below)

## Open items / decisions to make
1. **Art/sprites** — replace emoji placeholder seals with original chicken sprites.

## Resolved decisions (kept here so they aren't re-litigated)
- **Opponent panel** (`MultiGame.tsx` → `OpponentPanel`) shows **progress only**
  (name + attempt count + solved status). The per-guess pip rows were removed —
  the user found them confusing ("cukup progres saja"). Don't re-add pip rows.
- **No AI content.** The combat-oriented `content-pipeline` and all dead combat
  code (`engine/elements/balance/data/schema.ts`, combat types, `zod`) were
  removed. The AI angle was judged not worth the complexity for this puzzle.
- **`isBot`** was dropped from the schema/UI — multiplayer is humans-only.

## Working style notes (learned this project)
- The user values getting the concept RIGHT over speed — confirm understanding
  before building; this game was misunderstood twice early on. Interview when
  unsure rather than assuming.
- Don't over-scope. "Sederhana" (simple) is a hard requirement.
- The user dislikes leftover/dead code and redundancy — clean up as you go.
- When something seems buggy, reproduce and diagnose (e.g. a headless script)
  before changing rules/systems.
