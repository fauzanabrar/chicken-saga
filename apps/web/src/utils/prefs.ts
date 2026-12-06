import { DIFFICULTIES, type Difficulty } from '@chicken-saga/shared';

export interface Prefs {
  name: string;
  sound: boolean;
  keyboard: boolean;
  lastDifficulty: Difficulty;
}

export interface Stats {
  played: number;
  wins: number;
  bestAttempts: number | null;
}

const KEYS = {
  name: 'chicken-saga:name',
  sound: 'chicken-saga:sound',
  keyboard: 'chicken-saga:keyboard',
  diff: 'chicken-saga:difficulty',
  stats: 'chicken-saga:stats',
} as const;

function readBool(key: string, fallback: boolean): boolean {
  try {
    const v = localStorage.getItem(key);
    if (v === '1') return true;
    if (v === '0') return false;
    return fallback;
  } catch {
    return fallback;
  }
}

export function loadPrefs(): Prefs {
  let name = '';
  let lastDifficulty: Difficulty = 'easy';
  try {
    name = localStorage.getItem(KEYS.name) ?? '';
    const d = localStorage.getItem(KEYS.diff);
    if (DIFFICULTIES.includes(d as Difficulty)) lastDifficulty = d as Difficulty;
  } catch {
    // Ignore storage access errors.
  }
  return {
    name,
    sound: readBool(KEYS.sound, true),
    keyboard: readBool(KEYS.keyboard, true),
    lastDifficulty,
  };
}

export function saveName(name: string): void {
  try {
    const clean = name.trim();
    if (clean) localStorage.setItem(KEYS.name, clean);
    else localStorage.removeItem(KEYS.name);
  } catch {
    // Ignore storage errors.
  }
}

export function saveSound(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.sound, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors.
  }
}

export function saveKeyboard(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.keyboard, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors.
  }
}

export function saveLastDifficulty(diff: Difficulty): void {
  try {
    localStorage.setItem(KEYS.diff, diff);
  } catch {
    // Ignore storage errors.
  }
}

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(KEYS.stats);
    if (!raw) return { played: 0, wins: 0, bestAttempts: null };
    const parsed = JSON.parse(raw) as Partial<Stats>;
    return {
      played: typeof parsed.played === 'number' ? parsed.played : 0,
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
      bestAttempts: typeof parsed.bestAttempts === 'number' ? parsed.bestAttempts : null,
    };
  } catch {
    return { played: 0, wins: 0, bestAttempts: null };
  }
}

export function recordMatch(won: boolean, attempts?: number): void {
  const cur = loadStats();
  const next: Stats = {
    played: cur.played + 1,
    wins: cur.wins + (won ? 1 : 0),
    bestAttempts:
      won && typeof attempts === 'number' && attempts > 0
        ? cur.bestAttempts === null
          ? attempts
          : Math.min(cur.bestAttempts, attempts)
        : cur.bestAttempts,
  };
  try {
    localStorage.setItem(KEYS.stats, JSON.stringify(next));
  } catch {
    // Ignore storage errors.
  }
}

export function resetAllLocalData(): void {
  try {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore storage errors.
  }
}

// Lightweight Web Audio sound effects (no external audio assets needed).
let audioCtx: AudioContext | null = null;

function tone(freq: number, dur: number, type: OscillatorType = 'sine', gain = 0.06, delay = 0): void {
  if (!loadPrefs().sound) return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur);
  } catch {
    // Ignore Web Audio errors.
  }
}

export const sfx = {
  place: () => tone(520, 0.06, 'triangle', 0.05),
  clear: () => tone(300, 0.06, 'sine', 0.04),
  submit: () => tone(420, 0.08, 'triangle', 0.05),
  win: () => {
    tone(523, 0.1, 'triangle', 0.07, 0);
    tone(659, 0.1, 'triangle', 0.07, 0.09);
    tone(784, 0.18, 'triangle', 0.08, 0.18);
  },
  lose: () => {
    tone(290, 0.14, 'sawtooth', 0.04, 0);
    tone(210, 0.22, 'sawtooth', 0.04, 0.13);
  },
};
