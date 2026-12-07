import { DIFFICULTIES, type Difficulty } from '@chicken-saga/shared';

export type IndicatorStyle = 'eggs' | 'numbers';

export interface Prefs {
  name: string;
  sound: boolean;
  keyboard: boolean;
  reducedMotion: boolean;
  indicator: IndicatorStyle;
  lastDifficulty: Difficulty;
}

export interface Stats {
  played: number;
  wins: number;
  bestAttempts: number | null;
}

export const SETTINGS_STORAGE_KEY = 'chicken-saga:settings';
export const STATS_STORAGE_KEY = 'chicken-saga:stats';

// Legacy per-field keys, migrated automatically into SETTINGS_STORAGE_KEY on first read.
const LEGACY_KEYS = {
  name: 'chicken-saga:name',
  sound: 'chicken-saga:sound',
  keyboard: 'chicken-saga:keyboard',
  reducedMotion: 'chicken-saga:reduced-motion',
  indicator: 'chicken-saga:indicator',
  diff: 'chicken-saga:difficulty',
} as const;

const TRACKED_STORAGE_KEYS = new Set<string>([
  SETTINGS_STORAGE_KEY,
  STATS_STORAGE_KEY,
  ...Object.values(LEGACY_KEYS),
]);

export const DEFAULT_PREFS: Readonly<Prefs> = {
  name: '',
  sound: true,
  keyboard: true,
  reducedMotion: false,
  indicator: 'eggs',
  lastDifficulty: 'easy',
};

let prefsCache: Prefs | null = null;
let reducedMotionQuery: MediaQueryList | null = null;

function readLegacyBool(key: string): boolean | undefined {
  const v = localStorage.getItem(key);
  if (v === '1') return true;
  if (v === '0') return false;
  return undefined;
}

function sanitizePrefs(raw: Partial<Prefs> | null | undefined): Prefs {
  return {
    name: typeof raw?.name === 'string' ? raw.name.trim().slice(0, 20) : DEFAULT_PREFS.name,
    sound: typeof raw?.sound === 'boolean' ? raw.sound : DEFAULT_PREFS.sound,
    keyboard: typeof raw?.keyboard === 'boolean' ? raw.keyboard : DEFAULT_PREFS.keyboard,
    reducedMotion:
      typeof raw?.reducedMotion === 'boolean' ? raw.reducedMotion : DEFAULT_PREFS.reducedMotion,
    indicator:
      raw?.indicator === 'numbers' || raw?.indicator === 'eggs'
        ? raw.indicator
        : DEFAULT_PREFS.indicator,
    lastDifficulty: DIFFICULTIES.includes(raw?.lastDifficulty as Difficulty)
      ? (raw?.lastDifficulty as Difficulty)
      : DEFAULT_PREFS.lastDifficulty,
  };
}

function readLegacyPrefs(): { partial: Partial<Prefs>; hasLegacy: boolean } {
  const partial: Partial<Prefs> = {};
  let hasLegacy = false;

  const legacyName = localStorage.getItem(LEGACY_KEYS.name);
  if (legacyName !== null) {
    partial.name = legacyName;
    hasLegacy = true;
  }

  const legacySound = readLegacyBool(LEGACY_KEYS.sound);
  if (legacySound !== undefined) {
    partial.sound = legacySound;
    hasLegacy = true;
  }

  const legacyKeyboard = readLegacyBool(LEGACY_KEYS.keyboard);
  if (legacyKeyboard !== undefined) {
    partial.keyboard = legacyKeyboard;
    hasLegacy = true;
  }

  const legacyReducedMotion = readLegacyBool(LEGACY_KEYS.reducedMotion);
  if (legacyReducedMotion !== undefined) {
    partial.reducedMotion = legacyReducedMotion;
    hasLegacy = true;
  }

  const legacyIndicator = localStorage.getItem(LEGACY_KEYS.indicator);
  if (legacyIndicator === 'numbers' || legacyIndicator === 'eggs') {
    partial.indicator = legacyIndicator;
    hasLegacy = true;
  }

  const legacyDiff = localStorage.getItem(LEGACY_KEYS.diff);
  if (DIFFICULTIES.includes(legacyDiff as Difficulty)) {
    partial.lastDifficulty = legacyDiff as Difficulty;
    hasLegacy = true;
  }

  return { partial, hasLegacy };
}

function writePrefsToStorage(next: Prefs): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors (e.g. quota exceeded or private browsing).
  }
}

export function applyReducedMotion(enabled = loadPrefs().reducedMotion): void {
  if (typeof document === 'undefined') return;
  if (enabled) {
    document.documentElement.dataset.reducedMotion = 'true';
  } else {
    delete document.documentElement.dataset.reducedMotion;
  }
}

export function isReducedMotion(): boolean {
  if (loadPrefs().reducedMotion) return true;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    reducedMotionQuery ??= window.matchMedia('(prefers-reduced-motion: reduce)');
    return reducedMotionQuery.matches;
  }
  return false;
}

export function loadPrefs(): Prefs {
  if (prefsCache) return prefsCache;

  if (typeof localStorage === 'undefined') {
    prefsCache = { ...DEFAULT_PREFS };
    return prefsCache;
  }

  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const sanitized = sanitizePrefs(parsed as Partial<Prefs>);
        prefsCache = sanitized;
        return prefsCache;
      }
    }

    // No valid consolidated entry yet: migrate legacy keys (if any) and store defaults.
    const { partial, hasLegacy } = readLegacyPrefs();
    const migrated = sanitizePrefs(partial);
    prefsCache = migrated;
    writePrefsToStorage(migrated);
    if (hasLegacy) {
      Object.values(LEGACY_KEYS).forEach((k) => localStorage.removeItem(k));
    }
    return prefsCache;
  } catch {
    prefsCache = { ...DEFAULT_PREFS };
    return prefsCache;
  }
}

export function savePrefs(patch: Partial<Prefs>): Prefs {
  const next = sanitizePrefs({ ...loadPrefs(), ...patch });
  prefsCache = next;
  writePrefsToStorage(next);
  if (patch.reducedMotion !== undefined) {
    applyReducedMotion(next.reducedMotion);
  }
  return next;
}

export function saveName(name: string): Prefs {
  return savePrefs({ name });
}

export function saveSound(enabled: boolean): Prefs {
  return savePrefs({ sound: enabled });
}

export function saveKeyboard(enabled: boolean): Prefs {
  return savePrefs({ keyboard: enabled });
}

export function saveReducedMotion(enabled: boolean): Prefs {
  return savePrefs({ reducedMotion: enabled });
}

export function saveIndicator(style: IndicatorStyle): Prefs {
  return savePrefs({ indicator: style });
}

export function saveLastDifficulty(diff: Difficulty): Prefs {
  return savePrefs({ lastDifficulty: diff });
}

export function loadStats(): Stats {
  if (typeof localStorage === 'undefined') return { played: 0, wins: 0, bestAttempts: null };
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return { played: 0, wins: 0, bestAttempts: null };
    const parsed = JSON.parse(raw) as Partial<Stats>;
    return {
      played:
        typeof parsed.played === 'number' && Number.isFinite(parsed.played) && parsed.played >= 0
          ? Math.floor(parsed.played)
          : 0,
      wins:
        typeof parsed.wins === 'number' && Number.isFinite(parsed.wins) && parsed.wins >= 0
          ? Math.floor(parsed.wins)
          : 0,
      bestAttempts:
        typeof parsed.bestAttempts === 'number' &&
        Number.isFinite(parsed.bestAttempts) &&
        parsed.bestAttempts > 0
          ? Math.floor(parsed.bestAttempts)
          : null,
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
      won && typeof attempts === 'number' && Number.isFinite(attempts) && attempts > 0
        ? cur.bestAttempts === null
          ? Math.floor(attempts)
          : Math.min(cur.bestAttempts, Math.floor(attempts))
        : cur.bestAttempts,
  };
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors.
  }
}

export function resetAllLocalData(): void {
  prefsCache = null;
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
      localStorage.removeItem(STATS_STORAGE_KEY);
      Object.values(LEGACY_KEYS).forEach((k) => localStorage.removeItem(k));
    } catch {
      // Ignore storage errors.
    }
  }
  applyReducedMotion(false);
}

/**
 * Subscribe to settings/stats changes made in other browser tabs.
 * Automatically invalidates the in-memory cache before firing `callback`.
 */
export function onPrefsStorageChange(callback: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
    return () => {};
  }
  const handler = (event: StorageEvent) => {
    if (event.key === null || TRACKED_STORAGE_KEYS.has(event.key)) {
      prefsCache = null;
      applyReducedMotion();
      callback();
    }
  };
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

// Keep in-memory cache in sync across tabs even outside Setup (e.g. during a match).
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key === null || TRACKED_STORAGE_KEYS.has(event.key)) {
      prefsCache = null;
      applyReducedMotion();
    }
  });
}

const RECONNECT_KEY = 'chicken-saga:reconnect';

export interface ReconnectSession {
  token: string;
  roomId: string;
  name: string;
  mode: 'race' | 'cross';
  difficulty: Difficulty;
}

export function saveReconnectSession(session: ReconnectSession): void {
  try {
    sessionStorage.setItem(RECONNECT_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions).
  }
}

export function loadReconnectSession(): ReconnectSession | null {
  try {
    const raw = sessionStorage.getItem(RECONNECT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ReconnectSession>;
    if (
      typeof parsed.token !== 'string' ||
      !parsed.token ||
      typeof parsed.roomId !== 'string' ||
      !parsed.roomId
    ) {
      return null;
    }
    return {
      token: parsed.token,
      roomId: parsed.roomId,
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name : 'Ayam',
      mode: parsed.mode === 'cross' ? 'cross' : 'race',
      difficulty: DIFFICULTIES.includes(parsed.difficulty as Difficulty)
        ? (parsed.difficulty as Difficulty)
        : 'medium',
    };
  } catch {
    return null;
  }
}

export function clearReconnectSession(): void {
  try {
    sessionStorage.removeItem(RECONNECT_KEY);
  } catch {
    // Ignore storage errors.
  }
}

/** Clear cached preferences (useful in tests when localStorage is mutated directly). */
export function resetPrefsCacheForTest(): void {
  prefsCache = null;
}

/**
 * Copy text to clipboard with a textarea fallback for non-HTTPS origins (e.g. local LAN testing).
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text || typeof window === 'undefined') return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback.
  }

  if (typeof document === 'undefined') return false;
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

// Lightweight Web Audio sound effects (no external audio assets needed).
let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

interface ToneOpts {
  freq: number;
  endFreq?: number;
  dur: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
}

interface NoiseOpts {
  dur: number;
  filterFreq: number;
  filterType?: BiquadFilterType;
  q?: number;
  gain?: number;
  delay?: number;
}

function withAudio(fn: (ctx: AudioContext) => void): void {
  if (!loadPrefs().sound || typeof window === 'undefined') return;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    fn(audioCtx);
  } catch {
    // Ignore Web Audio errors.
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.12));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    channel[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function playTone(ctx: AudioContext, opts: ToneOpts): void {
  const { freq, endFreq, dur, type = 'sine', gain = 0.06, delay = 0 } = opts;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, freq), now);
  if (typeof endFreq === 'number' && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
  }
  g.gain.setValueAtTime(0.0008, now);
  g.gain.linearRampToValueAtTime(gain, now + Math.min(0.006, dur * 0.25));
  g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.01);
}

function playNoise(ctx: AudioContext, opts: NoiseOpts): void {
  const { dur, filterFreq, filterType = 'bandpass', q = 1.4, gain = 0.03, delay = 0 } = opts;
  const now = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, now);
  filter.Q.setValueAtTime(q, now);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0008, now);
  g.gain.linearRampToValueAtTime(gain, now + Math.min(0.005, dur * 0.25));
  g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(ctx.destination);
  src.start(now);
  src.stop(now + dur + 0.01);
}

export const sfx = {
  place: () =>
    withAudio((ctx) => {
      // Short wooden tap + soft straw rustle & nest pop
      playTone(ctx, { freq: 440, endFreq: 210, dur: 0.05, type: 'triangle', gain: 0.06 });
      playNoise(ctx, { dur: 0.038, filterFreq: 1850, q: 1.3, gain: 0.024, delay: 0.005 });
      playTone(ctx, { freq: 560, endFreq: 720, dur: 0.045, type: 'sine', gain: 0.038, delay: 0.014 });
    }),
  clear: () =>
    withAudio((ctx) => {
      // Soft downward pitch glide
      playTone(ctx, { freq: 400, endFreq: 210, dur: 0.095, type: 'sine', gain: 0.048 });
    }),
  submit: () =>
    withAudio((ctx) => {
      // Firm wooden board knock
      playTone(ctx, { freq: 270, endFreq: 118, dur: 0.075, type: 'triangle', gain: 0.085 });
      playTone(ctx, { freq: 560, endFreq: 250, dur: 0.04, type: 'sine', gain: 0.05 });
      playNoise(ctx, { dur: 0.022, filterFreq: 1150, q: 1.8, gain: 0.032 });
    }),
  feedback: (green: number, yellow: number) =>
    withAudio((ctx) => {
      const base = 0.065;
      if (green > 0) {
        // Cheerful rising chord
        playTone(ctx, { freq: 523.25, dur: 0.11, type: 'triangle', gain: 0.065, delay: base });
        playTone(ctx, { freq: 659.25, dur: 0.12, type: 'triangle', gain: 0.065, delay: base + 0.055 });
        playTone(ctx, { freq: 783.99, dur: 0.18, type: 'sine', gain: 0.07, delay: base + 0.11 });
        if (green >= 2) {
          playTone(ctx, { freq: 1046.5, dur: 0.2, type: 'sine', gain: 0.048, delay: base + 0.16 });
        }
      } else if (yellow > 0) {
        // Curious inquisitive motif
        playTone(ctx, { freq: 349.23, dur: 0.09, type: 'triangle', gain: 0.055, delay: base });
        playTone(ctx, {
          freq: 440,
          endFreq: 493.88,
          dur: 0.16,
          type: 'sine',
          gain: 0.06,
          delay: base + 0.085,
        });
      } else {
        // Low dull thud
        playTone(ctx, { freq: 140, endFreq: 58, dur: 0.16, type: 'sine', gain: 0.095, delay: base });
        playNoise(ctx, {
          dur: 0.085,
          filterFreq: 240,
          filterType: 'lowpass',
          q: 1.0,
          gain: 0.038,
          delay: base,
        });
      }
    }),
  tick: () =>
    withAudio((ctx) => {
      // Crisp wooden countdown tick
      playTone(ctx, { freq: 920, endFreq: 640, dur: 0.036, type: 'triangle', gain: 0.06 });
      playNoise(ctx, { dur: 0.015, filterFreq: 2200, q: 2.2, gain: 0.028 });
    }),
  win: () =>
    withAudio((ctx) => {
      // Warm 4-note fanfare
      playTone(ctx, { freq: 523.25, dur: 0.11, type: 'triangle', gain: 0.07, delay: 0 });
      playTone(ctx, { freq: 659.25, dur: 0.11, type: 'triangle', gain: 0.07, delay: 0.09 });
      playTone(ctx, { freq: 783.99, dur: 0.12, type: 'triangle', gain: 0.075, delay: 0.18 });
      playTone(ctx, { freq: 1046.5, dur: 0.32, type: 'triangle', gain: 0.085, delay: 0.27 });
      playTone(ctx, { freq: 659.25, dur: 0.3, type: 'sine', gain: 0.035, delay: 0.27 });
    }),
  lose: () =>
    withAudio((ctx) => {
      // Gentle soft descending cadence
      playTone(ctx, { freq: 329.63, dur: 0.14, type: 'triangle', gain: 0.055, delay: 0 });
      playTone(ctx, { freq: 293.66, dur: 0.14, type: 'triangle', gain: 0.05, delay: 0.12 });
      playTone(ctx, { freq: 246.94, endFreq: 196, dur: 0.26, type: 'sine', gain: 0.055, delay: 0.24 });
    }),
};
