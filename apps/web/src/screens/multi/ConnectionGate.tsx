import { useState, type FormEvent } from 'react';
import type { Difficulty } from '@chicken-saga/shared';
import { ChickenMascot } from '../../components/ChickenMascot.js';
import type { DuelMode } from '../../types.js';
import { sfx } from '../../utils/prefs.js';
import { ModeBadge } from './MultiHud.js';

export function ConnectionGate({
  mode,
  difficulty,
  error,
  errorCode,
  reconnecting,
  onRetryPassword,
  onExit,
}: {
  mode: DuelMode;
  difficulty: Difficulty;
  error: string;
  errorCode: number | null;
  reconnecting: boolean;
  onRetryPassword: (password: string) => void;
  onExit: () => void;
}) {
  const [retryPassword, setRetryPassword] = useState('');
  const needsPw = errorCode === 401;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const pw = retryPassword.trim();
    if (!pw) return;
    sfx.submit();
    onRetryPassword(pw);
  }

  return (
    <div className="gamebox gate">
      <div className="gamebox__scroll coop-parchment gate__body">
        <ModeBadge mode={mode} difficulty={difficulty} />
        {error ? (
          <div className="error">{error}</div>
        ) : (
          <ChickenMascot mood="thinking" size="md" />
        )}
        <p className="gate__title">
          {needsPw
            ? '🔒 Masukkan Password Room'
            : reconnecting && !error
              ? '📡 Menyambung Kembali…'
              : error
                ? 'Koneksi Bermasalah'
                : 'Menghubungkan Room…'}
        </p>

        {reconnecting && !error && (
          <p className="hint">
            Koneksi terputus. Mencoba masuk kembali sebelum batas waktu habis…
          </p>
        )}

        {needsPw && (
          <form className="pwretry" onSubmit={handleSubmit}>
            <input
              type="password"
              value={retryPassword}
              maxLength={32}
              autoFocus
              placeholder="Password room..."
              onChange={(e) => setRetryPassword(e.target.value)}
            />
            <button type="submit" className="cta" disabled={!retryPassword.trim()}>
              Masuk Room
            </button>
          </form>
        )}

        <button type="button" className="ghost" onClick={onExit}>
          {reconnecting && !error ? 'Batalkan & Keluar' : 'Kembali'}
        </button>
      </div>
    </div>
  );
}
