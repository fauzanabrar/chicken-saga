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

export const SERVER_URL = resolveServerUrl();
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

export async function fetchRooms(signal?: AbortSignal): Promise<RoomSummary[]> {
  const res = await fetch(`${HTTP_URL}/rooms`, { signal });
  if (!res.ok) throw new Error('Gagal memuat daftar room.');
  const data = (await res.json()) as { rooms?: RoomSummary[] };
  return data.rooms ?? [];
}

export async function fetchRoomInfo(roomId: string, signal?: AbortSignal): Promise<RoomSummary> {
  const res = await fetch(`${HTTP_URL}/rooms/${encodeURIComponent(roomId)}`, { signal });
  const data = (await res.json().catch(() => ({}))) as Partial<RoomSummary> & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Room tidak ditemukan.');
  }
  return data as RoomSummary;
}
