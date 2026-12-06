# chicken-sage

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

## Deploy di Coolify (Oracle Cloud)

1. Pilih **Dockerfile** sebagai Build Pack (root repository).
2. Set **Ports Exposes** ke `2567` (sesuai `PORT=2567`, sudah melayani frontend + API + WebSocket sekaligus).
3. Aktifkan **Healthcheck** ke path `/health` pada port `2567`.
4. Pakai domain HTTPS agar browser terhubung otomatis lewat `wss://` (atau isi build arg `VITE_SERVER_URL` jika frontend dan backend dipisah).
5. Pastikan port `80` dan `443` terbuka di Oracle Cloud VCN Security List serta firewall OS (`iptables`/`ufw`).
