# chicken-saga

Chicken Saga — game puzzle deduksi (Segel Kekkai / Mastermind) dengan mode Solo dan Duel (2–5 pemain).

## Menjalankan di Lokal

```bash
pnpm install
pnpm dev
```

## Pengujian & Build

```bash
pnpm -r typecheck
pnpm -r test
pnpm build
```

## Struktur Singkat (Ramah Junior)

- `packages/shared/src/` — aturan difficulty, generator puzzle, validator, dan skor Mastermind.
- `apps/server/src/` — Colyseus `PuzzleRoom` (`rooms/`), schema sync (`state/`), dan Express + `/rooms` API (`app.config.ts`).
- `apps/web/src/screens/` — halaman `Setup` (`setup/*`), `SoloGame`, dan `MultiGame` (`multi/*`).
- `apps/web/src/components/` — komponen papan bersama (`board.tsx`), maskot (`ChickenMascot.tsx`), input (`useGuessInput.ts`), dan `ErrorBoundary.tsx`.
- `apps/web/src/assets/` — sprite SVG terpisah per kategori (`sprites/tokens.tsx`, `sprites/coop.tsx`, `sprites/icons.tsx`).
- `apps/web/src/styles/` — CSS modular (`theme-coop.css`, `animations.css`, `layout.css`, `controls.css`, `setup.css`, `lobby.css`, `game.css`).

## Deploy di Coolify (Oracle Cloud)

1. Pilih **Dockerfile** sebagai Build Pack (root repository).
2. Set **Ports Exposes** ke `2567` (sesuai `PORT=2567`, sudah melayani frontend + API + WebSocket sekaligus).
3. Aktifkan **Healthcheck** ke path `/health` pada port `2567`.
4. Pakai domain HTTPS agar browser terhubung otomatis lewat `wss://` (atau isi build arg `VITE_SERVER_URL` jika frontend dan backend dipisah).
5. Pastikan port `80` dan `443` terbuka di Oracle Cloud VCN Security List serta firewall OS (`iptables`/`ufw`).
