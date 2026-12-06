import { useCallback, useEffect, useState } from 'react';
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
  const [keyboardEnabled] = useState(() => loadPrefs().keyboard);

  const reset = useCallback(() => {
    setCurrent(Array(slots).fill(null));
    setCursor(0);
  }, [slots]);

  useEffect(() => {
    reset();
  }, [reset]);

  const rowFull = current.every((c) => c !== null);
  const hasAny = current.some((c) => c !== null);

  const place = useCallback(
    (tokenId: string) => {
      if (!enabled) return;
      if (enforceDistinct && current.includes(tokenId)) return;

      const targetIdx = current[cursor] === null ? cursor : current.indexOf(null);
      if (targetIdx === -1) return;

      const next = [...current];
      next[targetIdx] = tokenId;
      setCurrent(next);
      setCursor(nextEmptyAfter(next, targetIdx));
      sfx.place();
    },
    [enabled, enforceDistinct, current, cursor],
  );

  const selectSlot = useCallback(
    (index: number) => {
      if (!enabled) return;
      if (current[index] !== null) {
        const next = [...current];
        next[index] = null;
        setCurrent(next);
        sfx.clear();
      }
      setCursor(index);
    },
    [enabled, current],
  );

  const backspace = useCallback(() => {
    if (!enabled) return;
    if (current[cursor] !== null) {
      const next = [...current];
      next[cursor] = null;
      setCurrent(next);
      sfx.clear();
      return;
    }
    for (let offset = 1; offset <= current.length; offset++) {
      const idx = (cursor - offset + current.length) % current.length;
      if (current[idx] !== null) {
        const next = [...current];
        next[idx] = null;
        setCurrent(next);
        setCursor(idx);
        sfx.clear();
        return;
      }
    }
  }, [enabled, current, cursor]);

  const submit = useCallback(() => {
    if (!enabled || !rowFull) return;
    sfx.submit();
    onSubmit(current as string[]);
    reset();
  }, [enabled, rowFull, onSubmit, current, reset]);

  useEffect(() => {
    if (!enabled || !keyboardEnabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const active = document.activeElement;
      if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) return;

      if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        if (idx < paletteIds.length) {
          e.preventDefault();
          place(paletteIds[idx]);
        }
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        backspace();
        return;
      }
      if (e.key === 'Escape') {
        if (hasAny) {
          e.preventDefault();
          sfx.clear();
          reset();
        }
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCursor((c) => (c - 1 + slots) % slots);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCursor((c) => (c + 1) % slots);
        return;
      }
      if (e.key === 'Enter' && rowFull) {
        if (active instanceof HTMLButtonElement && !active.classList.contains('submit')) return;
        e.preventDefault();
        submit();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, keyboardEnabled, paletteIds, place, backspace, hasAny, reset, slots, rowFull, submit]);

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
