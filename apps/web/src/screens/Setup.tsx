import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { DIFFICULTIES, DIFFICULTY_PRESETS, ROOM_PLAYER_CHOICES, TOKENS } from '@chicken-saga/shared';
import {
  DiffBadgeSprite,
  EggPipSprite,
  PuzzleIconSvg,
  SwordsIconSvg,
  TokenSprite,
} from '../assets/sprites.js';
import { ChickenMascot } from '../components/ChickenMascot.js';
import { DIFF_LABEL } from '../components/board.js';
import { fetchRoomInfo, fetchRooms, type RoomSummary } from '../net/useRoom.js';
import type { Difficulty, DuelMode, GameSession } from '../types.js';
import {
  loadPrefs,
  loadStats,
  resetAllLocalData,
  saveKeyboard,
  saveLastDifficulty,
  saveName,
  saveReducedMotion,
  saveSound,
  sfx,
} from '../utils/prefs.js';

interface Props {
  onStart: (session: GameSession) => void;
}

type View = 'main' | 'solo-diff' | 'duel' | 'create-room' | 'invite' | 'guide' | 'settings';

const DIFF_TAG: Record<Difficulty, string> = {
  easy: 'Santai',
  medium: 'Seimbang',
  hard: 'Menantang',
  extreme: 'Boleh kembar',
};

function readInviteRoomId(): string | null {
  try {
    const id = new URLSearchParams(window.location.search).get('room')?.trim();
    return id || null;
  } catch {
    return null;
  }
}

function clearInviteQuery(): void {
  try {
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  } catch {
    // Ignore history API restrictions.
  }
}

export function Setup({ onStart }: Props) {
  const [initialInvite] = useState<string | null>(readInviteRoomId);
  const [view, setView] = useState<View>(() => (initialInvite ? 'invite' : 'main'));
  const [prefs, setPrefs] = useState(loadPrefs);
  const [stats, setStats] = useState(loadStats);
  const [confirmReset, setConfirmReset] = useState(false);

  // Duel room list state
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [roomsError, setRoomsError] = useState('');

  // Create room form state
  const [duelMode, setDuelMode] = useState<DuelMode>('race');
  const [duelDiff, setDuelDiff] = useState<Difficulty>(prefs.lastDifficulty);
  const [duelMaxPlayers, setDuelMaxPlayers] = useState<number>(5);
  const [usePassword, setUsePassword] = useState(false);
  const [roomPassword, setRoomPassword] = useState('');
  const [createError, setCreateError] = useState('');

  // Join invite / passworded room state
  const [inviteId, setInviteId] = useState<string | null>(initialInvite);
  const [inviteInfo, setInviteInfo] = useState<RoomSummary | null>(null);
  const [inviteLoading, setInviteLoading] = useState(Boolean(initialInvite));
  const [inviteError, setInviteError] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [inviteBackView, setInviteBackView] = useState<'main' | 'duel'>('main');

  const cleanName = prefs.name.trim() || 'Ayam';

  const refreshRooms = useCallback(async (quiet = false) => {
    if (!quiet) setRoomsLoading(true);
    setRoomsError('');
    try {
      const list = await fetchRooms();
      setRooms(list);
    } catch (e) {
      setRoomsError(e instanceof Error ? e.message : 'Gagal memuat daftar room.');
    } finally {
      setRoomsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (view !== 'duel') return;
    void refreshRooms();
    const timer = window.setInterval(() => {
      void refreshRooms(true);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [view, refreshRooms]);

  useEffect(() => {
    if (!initialInvite) return;
    setInviteLoading(true);
    setInviteError('');
    fetchRoomInfo(initialInvite)
      .then((info) => setInviteInfo(info))
      .catch((e) => setInviteError(e instanceof Error ? e.message : 'Room tidak ditemukan.'))
      .finally(() => setInviteLoading(false));
  }, [initialInvite]);

  function startSolo(diff: Difficulty) {
    saveName(prefs.name);
    saveLastDifficulty(diff);
    sfx.submit();
    onStart({ kind: 'solo', difficulty: diff });
  }

  function handleCreateRoom(e: FormEvent) {
    e.preventDefault();
    const pw = roomPassword.trim();
    if (usePassword && !pw) {
      setCreateError('Isi password room atau matikan opsi password.');
      return;
    }
    setCreateError('');
    saveName(prefs.name);
    saveLastDifficulty(duelDiff);
    sfx.submit();
    onStart({
      kind: 'duel',
      action: 'create',
      name: cleanName,
      mode: duelMode,
      difficulty: duelDiff,
      maxPlayers: duelMaxPlayers,
      password: usePassword ? pw : undefined,
    });
  }

  function clickRoomFromList(r: RoomSummary) {
    saveName(prefs.name);
    sfx.place();
    if (!r.hasPassword) {
      onStart({
        kind: 'duel',
        action: 'join',
        name: cleanName,
        mode: r.mode,
        difficulty: r.difficulty,
        roomId: r.roomId,
      });
      return;
    }
    setInviteId(r.roomId);
    setInviteInfo(r);
    setInviteLoading(false);
    setInviteError('');
    setJoinPassword('');
    setInviteBackView('duel');
    setView('invite');
  }

  function handleJoinInvite(e: FormEvent) {
    e.preventDefault();
    if (!inviteInfo) return;
    const pw = joinPassword.trim();
    if (inviteInfo.hasPassword && !pw) {
      setInviteError('Masukkan password room terlebih dahulu.');
      return;
    }
    clearInviteQuery();
    saveName(prefs.name);
    sfx.submit();
    onStart({
      kind: 'duel',
      action: 'join',
      name: cleanName,
      mode: inviteInfo.mode,
      difficulty: inviteInfo.difficulty,
      roomId: inviteInfo.roomId,
      password: inviteInfo.hasPassword ? pw : undefined,
    });
  }

  function exitInvite() {
    clearInviteQuery();
    setInviteId(null);
    setInviteInfo(null);
    setInviteError('');
    setJoinPassword('');
    setView(inviteBackView);
  }

  function toggleSound() {
    const next = !prefs.sound;
    saveSound(next);
    setPrefs((p) => ({ ...p, sound: next }));
    if (next) sfx.place();
  }

  function toggleKeyboard() {
    const next = !prefs.keyboard;
    saveKeyboard(next);
    setPrefs((p) => ({ ...p, keyboard: next }));
    sfx.place();
  }

  function toggleReducedMotion() {
    const next = !prefs.reducedMotion;
    saveReducedMotion(next);
    setPrefs((p) => ({ ...p, reducedMotion: next }));
    sfx.place();
  }

  function handleResetData() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetAllLocalData();
    setPrefs(loadPrefs());
    setStats(loadStats());
    setConfirmReset(false);
    sfx.clear();
  }

  // ---- Solo Difficulty Selection ----
  if (view === 'solo-diff') {
    return (
      <div className="lobby">
        <section className="gamebox subpanel">
          <div className="gamebox__scroll coop-parchment">
            <div className="submenu-head">
              <button type="button" className="btn-back" onClick={() => setView('main')}>
                ← Kembali
              </button>
              <div className="submenu-title-wrap">
                <div className="submenu-title">
                  <PuzzleIconSvg size={18} />
                  <span>SOLO</span>
                </div>
                <div className="submenu-sub">Pilih tingkat kesulitan</div>
              </div>
            </div>

            <div className="diffgrid">
              {DIFFICULTIES.map((d) => {
                const cfg = DIFFICULTY_PRESETS[d];
                const isLast = prefs.lastDifficulty === d;
                return (
                  <button
                    type="button"
                    key={d}
                    data-diff={d}
                    className={`diffcard ${isLast ? 'diffcard--last' : ''}`}
                    onClick={() => startSolo(d)}
                  >
                    <div className="diffcard__top">
                      <span className="diffcard__badge" aria-hidden="true">
                        <DiffBadgeSprite difficulty={d} size={28} />
                      </span>
                      <div className="diffcard__head">
                        <span className="diffcard__name">{DIFF_LABEL[d]}</span>
                        <span className="diffcard__tag">{DIFF_TAG[d]}</span>
                      </div>
                      {isLast && <span className="diffcard__recent">Terakhir</span>}
                    </div>
                    <div className="diffcard__specs">
                      <span>{cfg.slots} slot</span>
                      <span>•</span>
                      <span>{cfg.paletteSize} segel</span>
                      <span>•</span>
                      <span>maks {cfg.maxAttempts}x</span>
                      <span>•</span>
                      <span>{cfg.allowDuplicates ? 'kode boleh kembar' : 'kode tanpa kembar'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ---- Duel Lobby: Create Room or Pick Open Room ----
  if (view === 'duel') {
    return (
      <div className="lobby">
        <section className="gamebox subpanel">
          <div className="gamebox__scroll coop-parchment">
            <div className="submenu-head">
              <button type="button" className="btn-back" onClick={() => setView('main')}>
                ← Kembali
              </button>
              <div className="submenu-title-wrap">
                <div className="submenu-title">
                  <SwordsIconSvg size={18} />
                  <span>ROOM DUEL</span>
                </div>
                <div className="submenu-sub">{cleanName} · 2–5 pemain</div>
              </div>
            </div>

            <button
              type="button"
              className="modebtn modebtn--blue duel-create-btn"
              onClick={() => {
                sfx.place();
                setCreateError('');
                setView('create-room');
              }}
            >
              <span aria-hidden="true">🏠</span>
              <span>BUAT ROOM</span>
            </button>

            <div className="roomlist-head">
              <span className="roomlist-head__title">ROOM TERSEDIA</span>
              <button
                type="button"
                className="iconpill"
                onClick={() => void refreshRooms()}
                disabled={roomsLoading}
              >
                {roomsLoading ? '⏳' : '🔄'} Segarkan
              </button>
            </div>

            {roomsError && <div className="error error--inline">{roomsError}</div>}

            <div className="roomlist">
              {!roomsLoading && rooms.length === 0 ? (
                <div className="roomlist-empty">
                  Belum ada room terbuka. Buat room baru!
                </div>
              ) : (
                rooms.map((r) => (
                  <div key={r.roomId} className="roomrow">
                    <div className="roomrow__info">
                      <div className="roomrow__host">
                        <span>{r.hasPassword ? '🔒' : '🔓'}</span>
                        <strong>{r.hostName}</strong>
                      </div>
                      <div className="roomrow__meta">
                        <span>{r.mode === 'race' ? '🏁 Balapan' : '⚔️ Adu Silang'}</span>
                        <span>•</span>
                        <span>{DIFF_LABEL[r.difficulty]}</span>
                        <span>•</span>
                        <span>
                          👥 {r.clients}/{r.maxClients}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="roomrow__join"
                      onClick={() => clickRoomFromList(r)}
                    >
                      Gabung
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ---- Create Room ----
  if (view === 'create-room') {
    const cfg = DIFFICULTY_PRESETS[duelDiff];
    return (
      <div className="lobby">
        <form className="gamebox subpanel" onSubmit={handleCreateRoom}>
          <div className="gamebox__scroll coop-parchment">
            <div className="submenu-head">
              <button type="button" className="btn-back" onClick={() => setView('duel')}>
                ← Kembali
              </button>
              <div className="submenu-title-wrap">
                <div className="submenu-title">🏠 BUAT ROOM</div>
                <div className="submenu-sub">{cleanName}</div>
              </div>
            </div>

            <div className="formgroup">
              <span className="formlabel">MODE</span>
              <div className="duelmode-grid">
                <button
                  type="button"
                  className={`choicecard ${duelMode === 'race' ? 'choicecard--yellow' : ''}`}
                  aria-pressed={duelMode === 'race'}
                  onClick={() => {
                    sfx.place();
                    setDuelMode('race');
                  }}
                >
                  <span className="choicecard__title">🏁 Balapan Segel</span>
                </button>
                <button
                  type="button"
                  className={`choicecard ${duelMode === 'cross' ? 'choicecard--blue' : ''}`}
                  aria-pressed={duelMode === 'cross'}
                  onClick={() => {
                    sfx.place();
                    setDuelMode('cross');
                  }}
                >
                  <span className="choicecard__title">⚔️ Adu Silang</span>
                </button>
              </div>
            </div>

            <div className="formgroup">
              <span className="formlabel">TINGKAT KESULITAN</span>
              <div className="ranks">
                {DIFFICULTIES.map((d) => (
                  <button
                    type="button"
                    key={d}
                    data-diff={d}
                    className={`rank ${duelDiff === d ? 'rank--on' : ''}`}
                    aria-pressed={duelDiff === d}
                    onClick={() => {
                      sfx.place();
                      setDuelDiff(d);
                    }}
                  >
                    <span className="rank__icon" aria-hidden="true">
                      <DiffBadgeSprite difficulty={d} size={22} />
                    </span>
                    <span className="rank__name">{DIFF_LABEL[d]}</span>
                  </button>
                ))}
              </div>
              <div className="specs-inline">
                {cfg.slots} slot · {cfg.paletteSize} segel · {cfg.maxAttempts}x ·{' '}
                {cfg.allowDuplicates ? 'kode kembar' : 'kode unik'}
              </div>
            </div>

            <div className="formgroup">
              <span className="formlabel">MAKSIMAL PEMAIN</span>
              <div className="limitpills">
                {ROOM_PLAYER_CHOICES.map((cnt) => (
                  <button
                    type="button"
                    key={cnt}
                    className={`limitpill ${duelMaxPlayers === cnt ? 'limitpill--on' : ''}`}
                    aria-pressed={duelMaxPlayers === cnt}
                    onClick={() => {
                      sfx.place();
                      setDuelMaxPlayers(cnt);
                    }}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>

            <div className="formgroup">
              <div className="setting-row">
                <div className="setting-row__title">
                  {usePassword ? '🔒' : '🔓'} Password Room
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={usePassword}
                  aria-label="Pakai password room"
                  className={`switch ${usePassword ? 'switch--on' : ''}`}
                  onClick={() => {
                    const next = !usePassword;
                    setUsePassword(next);
                    setCreateError('');
                    sfx.place();
                  }}
                >
                  <span className="switch__thumb" aria-hidden="true" />
                </button>
              </div>

              {usePassword && (
                <label className="nameplate nameplate--pw">
                  <span>PASSWORD</span>
                  <input
                    type="text"
                    value={roomPassword}
                    maxLength={32}
                    autoFocus
                    placeholder="Password room..."
                    onChange={(e) => {
                      setRoomPassword(e.target.value);
                      setCreateError('');
                    }}
                  />
                </label>
              )}
            </div>

            {createError && <div className="error error--inline">{createError}</div>}

            <button type="submit" className="cta">
              🚀 BUAT ROOM
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ---- Join via Share Link (?room=...) or Passworded Room from List ----
  if (view === 'invite') {
    return (
      <div className="lobby">
        <form className="gamebox subpanel" onSubmit={handleJoinInvite}>
          <div className="gamebox__scroll coop-parchment">
            <div className="submenu-head">
              <button type="button" className="btn-back" onClick={exitInvite}>
                ← Kembali
              </button>
              <div className="submenu-title-wrap">
                <div className="submenu-title">
                  <SwordsIconSvg size={18} />
                  <span>GABUNG ROOM</span>
                </div>
                <div className="submenu-sub">{inviteId ? `ID: ${inviteId}` : ''}</div>
              </div>
            </div>

            {inviteLoading ? (
              <div className="gate gate--compact">
                <div className="gate__body">
                  <ChickenMascot mood="thinking" size="md" />
                  <p className="hint">Memeriksa info room…</p>
                </div>
              </div>
            ) : !inviteInfo ? (
              <div className="gate gate--compact">
                <div className="gate__body">
                  <div className="error">{inviteError || 'Room tidak tersedia.'}</div>
                  <button type="button" className="ghost" onClick={exitInvite}>
                    Ke Menu Utama
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="invite-card">
                  <div className="invite-card__row">
                    <span>Host</span>
                    <strong>{inviteInfo.hostName}</strong>
                  </div>
                  <div className="invite-card__row">
                    <span>Mode</span>
                    <strong>
                      {inviteInfo.mode === 'race' ? '🏁 Balapan Segel' : '⚔️ Adu Silang'}
                    </strong>
                  </div>
                  <div className="invite-card__row">
                    <span>Kesulitan</span>
                    <strong>{DIFF_LABEL[inviteInfo.difficulty]}</strong>
                  </div>
                  <div className="invite-card__row">
                    <span>Pemain</span>
                    <strong>
                      {inviteInfo.clients}/{inviteInfo.maxClients} orang
                    </strong>
                  </div>
                  <div className="invite-card__row">
                    <span>Keamanan</span>
                    <strong>
                      {inviteInfo.hasPassword ? '🔒 Pakai Password' : '🔓 Tanpa Password'}
                    </strong>
                  </div>
                </div>

                <label className="nameplate nameplate--first">
                  <span>NAMA PLAYER</span>
                  <input
                    value={prefs.name}
                    maxLength={20}
                    autoComplete="nickname"
                    placeholder="mis. Jago Ganteng"
                    onChange={(e) => {
                      const val = e.target.value;
                      setPrefs((p) => ({ ...p, name: val }));
                      saveName(val);
                    }}
                  />
                </label>

                {inviteInfo.hasPassword && (
                  <label className="nameplate nameplate--first">
                    <span>PASSWORD ROOM</span>
                    <input
                      type="password"
                      value={joinPassword}
                      maxLength={32}
                      autoFocus
                      placeholder="Masukkan password..."
                      onChange={(e) => {
                        setJoinPassword(e.target.value);
                        setInviteError('');
                      }}
                    />
                  </label>
                )}

                {inviteError && <div className="error error--inline">{inviteError}</div>}

                <button type="submit" className="cta">
                  ⚔️ GABUNG ROOM
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    );
  }

  // ---- Panduan Permainan ----
  if (view === 'guide') {
    return (
      <div className="lobby">
        <section className="gamebox subpanel">
          <div className="gamebox__scroll coop-parchment">
            <div className="submenu-head">
              <button type="button" className="btn-back" onClick={() => setView('main')}>
                ← Kembali
              </button>
              <div className="submenu-title-wrap">
                <div className="submenu-title">📖 Panduan Permainan</div>
                <div className="submenu-sub">Aturan &amp; cara baca petunjuk</div>
              </div>
            </div>

            <div className="guide-list">
              <div className="guide-box">
                <div className="guide-box__title">🎯 Cara Menebak Kode</div>
                <p>
                  Susun kombinasi segel lalu tekan <strong>CEK</strong>. Telur petunjuk di sebelah
                  kanan memberi tahu seberapa dekat tebakanmu:
                </p>
                <div className="guide-pips">
                  <span className="guide-pips__row">
                    <span className="guide-pip-badge" aria-hidden="true">
                      <EggPipSprite kind="green" size={14} />
                    </span>
                    <span>
                      <strong>Telur Hijau:</strong> segel &amp; posisi tepat
                    </span>
                  </span>
                  <span className="guide-pips__row">
                    <span className="guide-pip-badge" aria-hidden="true">
                      <EggPipSprite kind="yellow" size={14} />
                    </span>
                    <span>
                      <strong>Telur Kuning:</strong> segel benar, salah slot
                    </span>
                  </span>
                  <span className="guide-pips__row">
                    <span className="guide-pip-badge" aria-hidden="true">
                      <EggPipSprite kind="none" size={14} />
                    </span>
                    <span>
                      <strong>Telur Retak:</strong> tidak ada di kode
                    </span>
                  </span>
                </div>
              </div>

              <div className="guide-box">
                <div className="guide-box__title">🔁 Aturan Segel Kembar</div>
                <p>
                  <strong>Tebakanmu</strong> selalu boleh memakai segel yang sama berulang kali. Untuk{' '}
                  <strong>kode rahasia</strong>, <em>Mudah</em>, <em>Sedang</em>, dan <em>Sulit</em>{' '}
                  tidak pernah ada segel kembar — hanya <strong>Ekstrem</strong> yang boleh kembar.
                </p>
              </div>

              <div className="guide-box">
                <div className="guide-box__title">⚔️ Mode Solo &amp; Duel</div>
                <ul className="guide-ul">
                  <li>
                    <strong>Solo:</strong> Pecahkan kode acak sendiri.
                  </li>
                  <li>
                    <strong>Balapan Segel (Duel 2–5 orang):</strong> Semua pemain memecahkan kode yang
                    sama, tercepat menang.
                  </li>
                  <li>
                    <strong>Adu Silang (Duel 2–5 orang):</strong> Setiap pemain menyusun kode rahasia
                    untuk dipecahkan pemain lain.
                  </li>
                </ul>
              </div>

              <div className="guide-box">
                <div className="guide-box__title">🐔 6 Segel Ayam</div>
                <div className="guide-tokens">
                  {TOKENS.map((t) => (
                    <div key={t.id} className="guide-token">
                      <span className="guide-token__tile">
                        <TokenSprite id={t.id} emoji={t.emoji} label={t.label} size={34} />
                      </span>
                      <span>{t.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ---- Pengaturan ----
  if (view === 'settings') {
    const effectsOn = !prefs.reducedMotion;
    return (
      <div className="lobby">
        <section className="gamebox subpanel">
          <div className="gamebox__scroll coop-parchment">
            <div className="submenu-head">
              <button
                type="button"
                className="btn-back"
                onClick={() => {
                  setConfirmReset(false);
                  setView('main');
                }}
              >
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
                  onClick={toggleSound}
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
                  onClick={toggleKeyboard}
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
                  onClick={toggleReducedMotion}
                >
                  {effectsOn ? 'AKTIF' : 'MATI'}
                </button>
              </div>
            </div>

            <button
              type="button"
              className={`resetbtn ${confirmReset ? 'resetbtn--confirm' : ''}`}
              onClick={handleResetData}
            >
              {confirmReset ? 'Yakin? Klik sekali lagi untuk hapus' : '🗑️ Reset Statistik & Nama'}
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ---- Main Menu: Nama Player -> SOLO & DUEL + Panduan & Pengaturan ----
  return (
    <div className="lobby">
      <section className="gamebox">
        <div className="gamebox__scroll coop-parchment">
          <div className="lobby-topbar">
            <button type="button" className="iconpill" onClick={() => setView('guide')}>
              ❓ Panduan
            </button>
            <button type="button" className="iconpill" onClick={() => setView('settings')}>
              ⚙️ Pengaturan
            </button>
          </div>

          <label className="nameplate nameplate--first">
            <span>NAMA PLAYER</span>
            <input
              value={prefs.name}
              maxLength={20}
              autoComplete="nickname"
              placeholder="mis. Jago Ganteng"
              onChange={(e) => {
                const val = e.target.value;
                setPrefs((p) => ({ ...p, name: val }));
                saveName(val);
              }}
            />
          </label>

          <div className="modebtns">
            <button
              type="button"
              className="modebtn modebtn--green"
              onClick={() => {
                saveName(prefs.name);
                sfx.place();
                setView('solo-diff');
              }}
            >
              <PuzzleIconSvg size={20} />
              <span>SOLO</span>
            </button>
            <button
              type="button"
              className="modebtn modebtn--blue"
              onClick={() => {
                saveName(prefs.name);
                sfx.place();
                setView('duel');
              }}
            >
              <SwordsIconSvg size={20} />
              <span>DUEL</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
