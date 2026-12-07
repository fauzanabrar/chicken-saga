import { useCallback, useEffect, useRef, useState } from 'react';
import { Client, type Room } from 'colyseus.js';
import { DIFFICULTIES, type Difficulty } from '@chicken-saga/shared';
import type { DuelMode } from '../types.js';
import { clearReconnectSession, saveReconnectSession } from '../utils/prefs.js';
import { SERVER_URL } from './roomsApi.js';

export interface PlayerSnap {
  id: string;
  name: string;
  seat: number;
  ready: boolean;
  connected: boolean;
  reconnectLeft: number;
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
  rulesVersion: number;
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
  reconnecting: boolean;
  send: (type: string, payload: unknown) => void;
  retry: (password?: string) => void;
  leave: () => void;
}

export interface RoomConnectOpts {
  action: 'create' | 'join' | 'reconnect';
  name: string;
  mode: DuelMode;
  difficulty: Difficulty;
  maxPlayers?: number;
  roomId?: string;
  password?: string;
  reconnectionToken?: string;
}

const RECONNECT_WINDOW_MS = 22_000;
const RECONNECT_INITIAL_DELAY_MS = 600;
const RECONNECT_RETRY_DELAY_MS = 1_500;

function extractErrorCode(err: unknown): number | null {
  return typeof (err as { code?: unknown })?.code === 'number'
    ? (err as { code: number }).code
    : null;
}

function isTerminalReconnectError(err: unknown): boolean {
  const code = extractErrorCode(err);
  if (code === 401 || code === 4212 || code === 4214) return true;
  const msg = err instanceof Error ? err.message.toLowerCase() : '';
  return (
    msg.includes('disposed') ||
    msg.includes('expired') ||
    msg.includes('invalid') ||
    msg.includes('not found') ||
    msg.includes('token')
  );
}

function formatConnectError(err: unknown): { code: number | null; message: string } {
  const code = extractErrorCode(err);
  const raw = err instanceof Error ? err.message : '';
  const lower = raw.toLowerCase();

  if (code === 401 || lower.includes('password')) {
    return { code: 401, message: raw || 'Password room salah.' };
  }
  if (code === 4214 || lower.includes('expired') || lower.includes('disposed')) {
    return { code, message: 'Sesi room sudah berakhir atau waktu reconnect habis.' };
  }
  if (lower.includes('locked') || lower.includes('maxclients') || lower.includes('penuh')) {
    return { code, message: 'Room sudah penuh atau pertandingan sudah dimulai.' };
  }
  if (lower.includes('not found')) {
    return { code, message: 'Room tidak ditemukan atau sudah berakhir.' };
  }
  if (lower.includes('failed to fetch') || lower.includes('network') || lower.includes('econnrefused')) {
    return { code, message: 'Tidak dapat terhubung ke server game.' };
  }
  return { code, message: raw || 'Gagal terhubung ke server.' };
}

export function useRoom(opts: RoomConnectOpts): RoomConn {
  const [snapshot, setSnapshot] = useState<PuzzleSnapshot | null>(null);
  const [sessionId, setSessionId] = useState('');
  const [roomId, setRoomId] = useState(opts.roomId ?? '');
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState<number | null>(null);
  const [connected, setConnected] = useState(false);
  const [reconnecting, setReconnecting] = useState(opts.action === 'reconnect');
  const [attempt, setAttempt] = useState(0);

  const roomRef = useRef<Room | null>(null);
  const leavingRef = useRef(false);
  const passwordRef = useRef(opts.password ?? '');
  const reconnectionTokenRef = useRef(opts.reconnectionToken ?? '');
  const lastPhaseRef = useRef<PuzzleSnapshot['phase'] | undefined>(undefined);
  const reconnectTimerRef = useRef<number | null>(null);

  const { action, name, mode, difficulty, maxPlayers, roomId: targetRoomId, password, reconnectionToken } = opts;

  useEffect(() => {
    passwordRef.current = password ?? '';
    reconnectionTokenRef.current = reconnectionToken ?? '';
  }, [action, targetRoomId, password, reconnectionToken]);

  useEffect(() => {
    let cancelled = false;
    leavingRef.current = false;

    const clearTimer = () => {
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
    };

    const persistToken = (room: Room, snap?: PuzzleSnapshot) => {
      if (!room.reconnectionToken || snap?.phase === 'finished') return;
      reconnectionTokenRef.current = room.reconnectionToken;
      const snapMode = snap?.mode === 'cross' ? 'cross' : snap?.mode === 'race' ? 'race' : mode;
      const snapDiff = DIFFICULTIES.includes(snap?.difficulty as Difficulty)
        ? (snap!.difficulty as Difficulty)
        : difficulty;
      saveReconnectSession({
        token: room.reconnectionToken,
        roomId: room.roomId,
        name,
        mode: snapMode,
        difficulty: snapDiff,
      });
    };

    const scheduleReconnect = (token: string, deadlineMs: number, delayMs: number) => {
      if (cancelled || leavingRef.current) return;
      setReconnecting(true);
      setError('');
      setErrorCode(null);

      clearTimer();
      reconnectTimerRef.current = window.setTimeout(() => {
        reconnectTimerRef.current = null;
        if (cancelled || leavingRef.current) return;

        const client = new Client(SERVER_URL);
        client
          .reconnect(token)
          .then((restored) => {
            if (cancelled || leavingRef.current) {
              void restored.leave(true);
              return;
            }
            bindRoom(restored);
          })
          .catch((err) => {
            if (cancelled || leavingRef.current) return;
            if (isTerminalReconnectError(err) || Date.now() >= deadlineMs) {
              clearReconnectSession();
              setReconnecting(false);
              const formatted = formatConnectError(err);
              setErrorCode(formatted.code);
              setError(
                isTerminalReconnectError(err)
                  ? 'Waktu menyambung kembali habis atau room sudah berakhir.'
                  : 'Gagal menyambung kembali ke server.',
              );
              return;
            }
            scheduleReconnect(token, deadlineMs, RECONNECT_RETRY_DELAY_MS);
          });
      }, delayMs);
    };

    const bindRoom = (room: Room) => {
      clearTimer();
      roomRef.current = room;
      setSessionId(room.sessionId);
      setRoomId(room.roomId);
      setError('');
      setErrorCode(null);
      setConnected(true);
      setReconnecting(false);
      persistToken(room);

      room.onStateChange((state) => {
        const next = state.toJSON() as PuzzleSnapshot;
        lastPhaseRef.current = next.phase;
        setSnapshot(next);
        if (next.phase === 'finished') {
          clearReconnectSession();
        } else {
          persistToken(room, next);
        }
      });

      room.onMessage('invalid', (m: unknown) => setError(String(m)));

      room.onError((code, message) => {
        setErrorCode(code);
        setError(message || `Error ${code}`);
      });

      room.onLeave((code) => {
        roomRef.current = null;
        setConnected(false);
        if (cancelled || leavingRef.current) return;

        if (lastPhaseRef.current === 'finished') {
          clearReconnectSession();
          return;
        }

        const isIntentionalOrRejected = code === 4000 || code === 4009;
        const token = reconnectionTokenRef.current;
        if (!isIntentionalOrRejected && token) {
          scheduleReconnect(token, Date.now() + RECONNECT_WINDOW_MS, RECONNECT_INITIAL_DELAY_MS);
          return;
        }

        clearReconnectSession();
        setError((prev) => prev || 'Koneksi ke server terputus.');
      });
    };

    const client = new Client(SERVER_URL);
    const pw = passwordRef.current.trim();
    const initialToken = reconnectionTokenRef.current.trim();

    if (action === 'reconnect') {
      if (!initialToken) {
        clearReconnectSession();
        setReconnecting(false);
        setError('Sesi room tidak ditemukan.');
        return () => {
          cancelled = true;
          leavingRef.current = true;
          clearTimer();
        };
      }
      setReconnecting(true);
    }

    const connect =
      action === 'reconnect'
        ? client.reconnect(initialToken)
        : action === 'create'
          ? client.create('puzzle', {
              name,
              mode,
              difficulty,
              ...(maxPlayers ? { maxPlayers } : {}),
              ...(pw ? { password: pw } : {}),
            })
          : client.joinById(targetRoomId ?? '', {
              name,
              ...(pw ? { password: pw } : {}),
            });

    connect
      .then((room) => {
        if (cancelled || leavingRef.current) {
          void room.leave(true);
          return;
        }
        bindRoom(room);
      })
      .catch((e) => {
        if (cancelled || leavingRef.current) return;
        if (action === 'reconnect') {
          if (isTerminalReconnectError(e)) {
            clearReconnectSession();
            setReconnecting(false);
          } else if (initialToken) {
            scheduleReconnect(
              initialToken,
              Date.now() + RECONNECT_WINDOW_MS,
              RECONNECT_RETRY_DELAY_MS,
            );
            return;
          }
        }
        const formatted = formatConnectError(e);
        setReconnecting(false);
        setErrorCode(formatted.code);
        setError(formatted.message);
      });

    return () => {
      cancelled = true;
      leavingRef.current = true;
      clearTimer();
      void roomRef.current?.leave(true);
      roomRef.current = null;
    };
  }, [action, name, mode, difficulty, maxPlayers, targetRoomId, attempt]);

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
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    leavingRef.current = true;
    clearReconnectSession();
    setReconnecting(false);
    setConnected(false);
    void roomRef.current?.leave(true);
    roomRef.current = null;
  }, []);

  return {
    snapshot,
    sessionId,
    roomId,
    error,
    errorCode,
    connected,
    reconnecting,
    send,
    retry,
    leave,
  };
}
