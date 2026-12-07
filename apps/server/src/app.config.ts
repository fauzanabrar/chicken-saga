import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import config from '@colyseus/tools';
import { matchMaker } from 'colyseus';
import express, { type NextFunction, type Request, type Response } from 'express';
import { PuzzleRoom } from './rooms/PuzzleRoom.js';

const WEB_DIST_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../web/dist',
);

interface RoomMeta {
  mode?: string;
  difficulty?: string;
  hostName?: string;
  hasPassword?: boolean;
}

function formatRoomSummary(r: {
  roomId: string;
  clients: number;
  maxClients: number;
  metadata?: RoomMeta;
}) {
  return {
    roomId: r.roomId,
    mode: r.metadata?.mode === 'cross' ? 'cross' : 'race',
    difficulty: typeof r.metadata?.difficulty === 'string' ? r.metadata.difficulty : 'medium',
    hostName: typeof r.metadata?.hostName === 'string' ? r.metadata.hostName : 'Ayam',
    hasPassword: Boolean(r.metadata?.hasPassword),
    clients: r.clients,
    maxClients: r.maxClients,
  };
}

export default config({
  initializeGameServer: (gameServer) => {
    // Matchmaking pairs same mode + difficulty when using joinOrCreate, while
    // create + joinById support custom public/passworded multi-player (2-5) rooms.
    gameServer.define('puzzle', PuzzleRoom).filterBy(['mode', 'difficulty']);
  },
  initializeExpress: (app) => {
    // @colyseus/tools already enables cors({ origin: true, credentials: true }),
    // which is required by colyseus.js (withCredentials = true). Do not override
    // Access-Control-Allow-Origin with '*'.
    app.set('trust proxy', 1);

    app.get('/health', (_req: Request, res: Response) => {
      res.json({ ok: true, game: 'chicken-saga' });
    });

    app.get('/rooms', async (_req: Request, res: Response) => {
      try {
        const rooms = await matchMaker.query({ name: 'puzzle', locked: false, private: false });
        const list = rooms
          .filter((r) => !r.locked && r.clients < r.maxClients)
          .map((r) => formatRoomSummary(r));
        res.json({ rooms: list });
      } catch (err) {
        console.error('Failed to query /rooms:', err);
        res.status(500).json({ error: 'Gagal memuat daftar room.' });
      }
    });

    app.get('/rooms/:roomId', async (req: Request, res: Response) => {
      const roomId = req.params.roomId?.trim();
      if (!roomId) {
        res.status(400).json({ error: 'ID room tidak valid.' });
        return;
      }
      try {
        const rooms = await matchMaker.query({ name: 'puzzle', roomId });
        const r = rooms[0];
        if (!r) {
          res.status(404).json({ error: 'Room tidak ditemukan atau sudah berakhir.' });
          return;
        }
        if (r.locked || r.clients >= r.maxClients) {
          res.status(409).json({ error: 'Room sudah penuh atau pertandingan sedang berlangsung.' });
          return;
        }
        res.json(formatRoomSummary(r));
      } catch (err) {
        console.error(`Failed to query /rooms/${roomId}:`, err);
        res.status(500).json({ error: 'Gagal memeriksa info room.' });
      }
    });

    const webIndex = path.join(WEB_DIST_DIR, 'index.html');
    if (fs.existsSync(webIndex)) {
      app.use(
        express.static(WEB_DIST_DIR, {
          index: 'index.html',
          setHeaders(res, filePath) {
            // Fingerprinted Vite assets can be cached aggressively; index.html must revalidate on new deploys.
            if (path.basename(filePath) === 'index.html') {
              res.setHeader('Cache-Control', 'no-cache');
            } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
              res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
            }
          },
        }),
      );
      app.get('*', (req: Request, res: Response, next: NextFunction) => {
        if (
          req.path.startsWith('/matchmake') ||
          req.path.startsWith('/rooms') ||
          req.path.startsWith('/assets/') ||
          req.path === '/health' ||
          req.path === '/__healthcheck'
        ) {
          next();
          return;
        }
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(webIndex);
      });
    }
  },
});
