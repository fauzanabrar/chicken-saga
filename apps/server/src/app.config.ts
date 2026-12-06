import config from '@colyseus/tools';
import { matchMaker } from 'colyseus';
import type { Request, Response } from 'express';
import { PuzzleRoom } from './rooms/PuzzleRoom.js';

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
    app.get('/health', (_req: Request, res: Response) => {
      res.json({ ok: true, game: 'chicken-saga' });
    });

    app.get('/rooms', async (_req: Request, res: Response) => {
      const rooms = await matchMaker.query({ name: 'puzzle', locked: false, private: false });
      const list = rooms
        .filter((r) => !r.locked && r.clients < r.maxClients)
        .map((r) => formatRoomSummary(r));
      res.json({ rooms: list });
    });

    app.get('/rooms/:roomId', async (req: Request, res: Response) => {
      const rooms = await matchMaker.query({ name: 'puzzle', roomId: req.params.roomId });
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
    });
  },
});
