import { useState } from 'react';
import type { Prefs, Stats } from '../../utils/prefs.js';

export function SettingsView({
  prefs,
  stats,
  onToggleSound,
  onToggleKeyboard,
  onToggleReducedMotion,
  onResetData,
  onBack,
}: {
  prefs: Prefs;
  stats: Stats;
  onToggleSound: () => void;
  onToggleKeyboard: () => void;
  onToggleReducedMotion: () => void;
  onResetData: () => void;
  onBack: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const effectsOn = !prefs.reducedMotion;

  function handleResetClick() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    onResetData();
    setConfirmReset(false);
  }

  return (
    <div className="lobby">
      <section className="gamebox subpanel">
        <div className="gamebox__scroll coop-parchment">
          <div className="submenu-head">
            <button type="button" className="btn-back" onClick={onBack}>
              ← Kembali
            </button>
            <div className="submenu-title-wrap">
              <div className="submenu-title">⚙️ Pengaturan</div>
              <div className="submenu-sub">Preferensi &amp; statistik lokal</div>
            </div>
          </div>

          <div className="statsbox">
            <div className="statitem">
              <span className="statitem__val">{stats.played}</span>
              <span className="statitem__lbl">Main</span>
            </div>
            <div className="statitem">
              <span className="statitem__val">{stats.wins}</span>
              <span className="statitem__lbl">Menang</span>
            </div>
            <div className="statitem">
              <span className="statitem__val">
                {stats.bestAttempts !== null ? `${stats.bestAttempts}x` : '--'}
              </span>
              <span className="statitem__lbl">Terbaik</span>
            </div>
          </div>

          <div className="settings-list">
            <div className="setting-row">
              <div>
                <div className="setting-row__title">🔊 Efek Suara</div>
                <div className="setting-row__desc">Suara klik segel, cek, dan hasil akhir</div>
              </div>
              <button
                type="button"
                className={`togglepill ${prefs.sound ? 'togglepill--on' : ''}`}
                aria-pressed={prefs.sound}
                onClick={onToggleSound}
              >
                {prefs.sound ? 'AKTIF' : 'MATI'}
              </button>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-row__title">⌨️ Shortcut Keyboard</div>
                <div className="setting-row__desc">Tombol 1–6, panah, Backspace, Enter</div>
              </div>
              <button
                type="button"
                className={`togglepill ${prefs.keyboard ? 'togglepill--on' : ''}`}
                aria-pressed={prefs.keyboard}
                onClick={onToggleKeyboard}
              >
                {prefs.keyboard ? 'AKTIF' : 'MATI'}
              </button>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-row__title">✨ Efek Animasi &amp; Partikel</div>
                <div className="setting-row__desc">
                  Animasi papan, maskot ayam, dan percikan jerami/bulu
                </div>
              </div>
              <button
                type="button"
                className={`togglepill ${effectsOn ? 'togglepill--on' : ''}`}
                aria-pressed={effectsOn}
                onClick={onToggleReducedMotion}
              >
                {effectsOn ? 'AKTIF' : 'MATI'}
              </button>
            </div>
          </div>

          <button
            type="button"
            className={`resetbtn ${confirmReset ? 'resetbtn--confirm' : ''}`}
            onClick={handleResetClick}
          >
            {confirmReset ? 'Yakin? Klik sekali lagi untuk hapus' : '🗑️ Reset Statistik & Nama'}
          </button>
        </div>
      </section>
    </div>
  );
}
