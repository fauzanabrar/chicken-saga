import { useCallback, useEffect, useRef, useState } from 'react';
import { loadPrefs, sfx } from '../utils/prefs.js';

interface Options {
  slots: number;
  paletteIds: string[];
  enforceDistinct?: boolean;
  enabled: boolean;
  onSubmit: (seals: string[]) => void;
}

export interface GuessInputState {
  current: (string | null)[];
  cursor: number;
  rowFull: boolean;
  hasAny: boolean;
  place: (tokenId: string) => void;
  selectSlot: (index: number) => void;
  backspace: () => void;
  clearAll: () => void;
  submit: () => void;
}

function nextEmptyAfter(arr: (string | null)[], from: number): number {
  for (let offset = 1; offset <= arr.length; offset++) {
    const idx = (from + offset) % arr.length;
    if (arr[idx] === null) return idx;
  }
  return from;
}

/**
 * Shared row-editing state for both guess rows and Adu Silang secret setup:
 * supports targeted slot selection, backspace, clear-all, and keyboard input.
 * Callbacks keep stable identities so SealPalette doesn't re-render on each slot change.
 */
export function useGuessInput({
  slots,
  paletteIds,
  enforceDistinct = false,
  enabled,
  onSubmit,
}: Options): GuessInputState {
  const [current, setCurrent] = useState<(string | null)[]>(() => Array(slots).fill(null));
  const [cursor, setCursor] = useState(0);
  const keyboardEnabled = loadPrefs().keyboard;

  const reset = useCallback(() => {
    setCurrent(Array(slots).fill(null));
    setCursor(0);
  }, [slots]);

  useEffect(() => {
    reset();
  }, [reset]);

  const rowFull = current.every((c) => c !== null);
  const hasAny = current.some((c) => c !== null);

  const stateRef = useRef({
    current,
    cursor,
    rowFull,
    hasAny,
    enabled,
    enforceDistinct,
    paletteIds,
    slots,
    onSubmit,
  });
  stateRef.current = {
    current,
    cursor,
    rowFull,
    hasAny,
    enabled,
    enforceDistinct,
    paletteIds,
    slots,
    onSubmit,
  };

  const place = useCallback((tokenId: string) => {
    const st = stateRef.current;
    if (!st.enabled) return;
    if (st.enforceDistinct && st.current.includes(tokenId)) return;

    const targetIdx = st.current[st.cursor] === null ? st.cursor : st.current.indexOf(null);
    if (targetIdx === -1) return;

    const next = [...st.current];
    next[targetIdx] = tokenId;
    setCurrent(next);
    setCursor(nextEmptyAfter(next, targetIdx));
    sfx.place();
  }, []);

  const selectSlot = useCallback((index: number) => {
    const st = stateRef.current;
    if (!st.enabled) return;
    if (st.current[index] !== null) {
      const next = [...st.current];
      next[index] = null;
      setCurrent(next);
      sfx.clear();
    }
    setCursor(index);
  }, []);

  const backspace = useCallback(() => {
    const st = stateRef.current;
    if (!st.enabled) return;
    if (st.current[st.cursor] !== null) {
      const next = [...st.current];
      next[st.cursor] = null;
      setCurrent(next);
      sfx.clear();
      return;
    }
    for (let offset = 1; offset <= st.current.length; offset++) {
      const idx = (st.cursor - offset + st.current.length) % st.current.length;
      if (st.current[idx] !== null) {
        const next = [...st.current];
        next[idx] = null;
        setCurrent(next);
        setCursor(idx);
        sfx.clear();
        return;
      }
    }
  }, []);

  const submit = useCallback(() => {
    const st = stateRef.current;
    if (!st.enabled || !st.rowFull) return;
    sfx.submit();
    st.onSubmit(st.current as string[]);
    reset();
  }, [reset]);

  const actionsRef = useRef({ place, backspace, reset, submit });
  actionsRef.current = { place, backspace, reset, submit };

  useEffect(() => {
    if (!enabled || !keyboardEnabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      const active = document.activeElement;
      if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) return;

      const st = stateRef.current;
      const act = actionsRef.current;

      if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        if (idx < st.paletteIds.length) {
          e.preventDefault();
          act.place(st.paletteIds[idx]);
        }
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        act.backspace();
        return;
      }
      if (e.key === 'Escape') {
        if (st.hasAny) {
          e.preventDefault();
          sfx.clear();
          act.reset();
        }
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCursor((c) => (c - 1 + st.slots) % st.slots);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCursor((c) => (c + 1) % st.slots);
        return;
      }
      if (e.key === 'Enter' && st.rowFull) {
        if (active instanceof HTMLButtonElement && !active.classList.contains('submit')) return;
        e.preventDefault();
        act.submit();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, keyboardEnabled]);

  return {
    current,
    cursor,
    rowFull,
    hasAny,
    place,
    selectSlot,
    backspace,
    clearAll: reset,
    submit,
  };
}
