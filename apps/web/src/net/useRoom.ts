import { useCallback, useEffect, useRef, useState } from 'react';
import { Client, type Room } from 'colyseus.js';
import type { Difficulty } from '@chicken-saga/shared';
import type { DuelMode } from '../types.js';

function resolveServerUrl(): string {
  const configured = import.meta.env.VITE_SERVER_URL?.trim();
  if (configured) return configured;
  if (import.meta.env.PROD && typeof window !== 'undefined') {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}`;
  }
  return 'ws://localhost:2567';
}

const SERVER_URL = resolveServerUrl();
const HTTP_URL = SERVER_URL.replace(/^ws(s?):\/\//i, 'http$1://').replace(/\/+$/, '');

export interface RoomSummary {
  roomId: string;
  mode: DuelMode;
  difficulty: Difficulty;
  hostName: string;
  hasPassword: boolean;
  clients: number;
  maxClients: number;
}

export async function fetchRooms(): Promise<RoomSummary[]> {
  const res = await fetch(`${HTTP_URL}/rooms`);
  if (!res.ok) throw new Error('Gagal memuat daftar room.');
  const data = (await res.json()) as { rooms?: RoomSummary[] };
  return data.rooms ?? [];
}

export async function fetchRoomInfo(roomId: string): Promise<RoomSummary> {
  const res = await fetch(`${HTTP_URL}/rooms/${encodeURIComponent(roomId)}`);
  const data = (await res.json().catch(() => ({}))) as Partial<RoomSummary> & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Room tidak ditemukan.');
  }
  return data as RoomSummary;
}

export interface PlayerSnap {
  id: string;
  name: string;
  seat: number;
  ready: boolean;
  solved: boolean;
  attempts: number;
  targetName: string;
  history: { seals: string[]; green: number; yellow: number }[];
  answer: string[];
}

export interface PuzzleSnapshot {
  phase: 'waiting' | 'countdown' | 'setup' | 'playing' | 'finished';
  hostId: string;
  maxPlayers: number;
  mode: string;
  difficulty: string;
  slots: number;
  maxAttempts: number;
  countdown: number;
  hasPassword: boolean;
  palette: string[];
  players: Record<string, PlayerSnap>;
  winner: string;
  message: string;
}

export interface RoomConn {
  snapshot: PuzzleSnapshot | null;
  sessionId: string;
  roomId: string;
  error: string;
  errorCode: number | null;
  connected: boolean;
  send: (type: string, payload: unknown) => void;
  retry: (password?: string) => void;
  leave: () => void;
}

export interface RoomConnectOpts {
  action: 'create' | 'join';
  name: string;
  mode: DuelMode;
  difficulty: Difficulty;
  maxPlayers?: number;
  roomId?: string;
  password?: string;
}

export function useRoom(opts: RoomConnectOpts): RoomConn {
  const [snapshot, setSnapshot] = useState<PuzzleSnapshot | null>(null);
  const [sessionId, setSessionId] = useState('');
  const [roomId, setRoomId] = useState(opts.roomId ?? '');
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState<number | null>(null);
  const [connected, setConnected] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const roomRef = useRef<Room | null>(null);
  const leavingRef = useRef(false);
  const passwordRef = useRef(opts.password ?? '');

  useEffect(() => {
    let cancelled = false;
    leavingRef.current = false;
    const client = new Client(SERVER_URL);
    const pw = passwordRef.current.trim();

    const connect =
      opts.action === 'create'
        ? client.create('puzzle', {
            name: opts.name,
            mode: opts.mode,
            difficulty: opts.difficulty,
            ...(opts.maxPlayers ? { maxPlayers: opts.maxPlayers } : {}),
            ...(pw ? { password: pw } : {}),
          })
        : client.joinById(opts.roomId ?? '', {
            name: opts.name,
            ...(pw ? { password: pw } : {}),
          });

    connect
      .then((room) => {
        if (cancelled || leavingRef.current) {
          void room.leave();
          return;
        }
        roomRef.current = room;
        setSessionId(room.sessionId);
        setRoomId(room.roomId);
        setError('');
        setErrorCode(null);
        setConnected(true);
        room.onStateChange((state) => setSnapshot(state.toJSON() as PuzzleSnapshot));
        room.onMessage('invalid', (m: unknown) => setError(String(m)));
        room.onError((code, message) => {
          setErrorCode(code);
          setError(message || `Error ${code}`);
        });
        room.onLeave(() => {
          setConnected(false);
          if (!cancelled && !leavingRef.current) {
            setError((prev) => prev || 'Koneksi ke server terputus.');
          }
        });
      })
      .catch((e) => {
        if (!cancelled && !leavingRef.current) {
          const code = typeof (e as { code?: unknown })?.code === 'number'
            ? (e as { code: number }).code
            : null;
          setErrorCode(code);
          setError(e instanceof Error ? e.message : 'Gagal terhubung ke server.');
        }
      });
    return () => {
      cancelled = true;
      leavingRef.current = true;
      void roomRef.current?.leave();
      roomRef.current = null;
    };
    // Re-runs only when retry() bumps `attempt`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const send = useCallback((type: string, payload: unknown) => {
    setError('');
    roomRef.current?.send(type, payload);
  }, []);

  const retry = useCallback((newPassword?: string) => {
    if (typeof newPassword === 'string') passwordRef.current = newPassword;
    setError('');
    setErrorCode(null);
    setAttempt((n) => n + 1);
  }, []);

  const leave = useCallback(() => {
    leavingRef.current = true;
    void roomRef.current?.leave();
    roomRef.current = null;
    setConnected(false);
  }, []);

  return { snapshot, sessionId, roomId, error, errorCode, connected, send, retry, leave };
}
