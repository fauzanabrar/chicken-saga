import { useEffect, useState, type FormEvent } from 'react';
import { PuzzleIconSvg, SwordsIconSvg } from '../assets/sprites.js';
import { fetchRoomInfo, type RoomSummary } from '../net/roomsApi.js';
import type { Difficulty, GameSession } from '../types.js';
import {
  loadPrefs,
  loadStats,
  onPrefsStorageChange,
  resetAllLocalData,
  saveIndicator,
  saveKeyboard,
  saveLastDifficulty,
  saveName,
  saveReducedMotion,
  saveSound,
  sfx,
} from '../utils/prefs.js';
import { CreateRoomView } from './setup/CreateRoomView.js';
import { DuelLobbyView } from './setup/DuelLobbyView.js';
import { GuideView } from './setup/GuideView.js';
import { InviteJoinView } from './setup/InviteJoinView.js';
import { SettingsView } from './setup/SettingsView.js';
import { SoloDiffView } from './setup/SoloDiffView.js';

interface Props {
  onStart: (session: GameSession) => void;
}

type View = 'main' | 'solo-diff' | 'duel' | 'create-room' | 'invite' | 'guide' | 'settings';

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
  const [soloDiff, setSoloDiff] = useState<Difficulty>(prefs.lastDifficulty);

  // Invite / passworded room state
  const [inviteId, setInviteId] = useState<string | null>(initialInvite);
  const [inviteInfo, setInviteInfo] = useState<RoomSummary | null>(null);
  const [inviteLoading, setInviteLoading] = useState(Boolean(initialInvite));
  const [inviteError, setInviteError] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [inviteBackView, setInviteBackView] = useState<'main' | 'duel'>('main');

  const cleanName = prefs.name.trim() || 'Ayam';

  useEffect(() => {
    return onPrefsStorageChange(() => {
      const nextPrefs = loadPrefs();
      setPrefs(nextPrefs);
      setSoloDiff(nextPrefs.lastDifficulty);
      setStats(loadStats());
    });
  }, []);

  useEffect(() => {
    if (!initialInvite) return;
    const ctrl = new AbortController();
    setInviteLoading(true);
    setInviteError('');

    fetchRoomInfo(initialInvite, ctrl.signal)
      .then((info) => {
        if (!ctrl.signal.aborted) setInviteInfo(info);
      })
      .catch((e) => {
        if (ctrl.signal.aborted || (e instanceof DOMException && e.name === 'AbortError')) return;
        setInviteError(e instanceof Error ? e.message : 'Room tidak ditemukan.');
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setInviteLoading(false);
      });

    return () => ctrl.abort();
  }, [initialInvite]);

  function updateName(val: string) {
    setPrefs((p) => ({ ...p, name: val }));
    saveName(val);
  }

  function startSolo(diff: Difficulty) {
    saveName(prefs.name);
    setPrefs(saveLastDifficulty(diff));
    sfx.submit();
    onStart({ kind: 'solo', difficulty: diff });
  }

  function selectRoomFromList(r: RoomSummary) {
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

  if (view === 'solo-diff') {
    return (
      <SoloDiffView
        difficulty={soloDiff}
        onChangeDifficulty={(diff) => {
          setSoloDiff(diff);
          setPrefs(saveLastDifficulty(diff));
        }}
        onBack={() => setView('main')}
        onStart={() => startSolo(soloDiff)}
      />
    );
  }

  if (view === 'duel') {
    return (
      <DuelLobbyView
        playerName={cleanName}
        onBack={() => setView('main')}
        onCreateRoom={() => setView('create-room')}
        onSelectRoom={selectRoomFromList}
      />
    );
  }

  if (view === 'create-room') {
    return (
      <CreateRoomView
        playerName={cleanName}
        initialDifficulty={prefs.lastDifficulty}
        onBack={() => setView('duel')}
        onCreate={({ mode, difficulty, maxPlayers, password }) => {
          saveName(prefs.name);
          setPrefs(saveLastDifficulty(difficulty));
          sfx.submit();
          onStart({
            kind: 'duel',
            action: 'create',
            name: cleanName,
            mode,
            difficulty,
            maxPlayers,
            password,
          });
        }}
      />
    );
  }

  if (view === 'invite') {
    return (
      <InviteJoinView
        inviteId={inviteId}
        inviteInfo={inviteInfo}
        inviteLoading={inviteLoading}
        inviteError={inviteError}
        playerName={prefs.name}
        joinPassword={joinPassword}
        onNameChange={updateName}
        onPasswordChange={(pw) => {
          setJoinPassword(pw);
          setInviteError('');
        }}
        onBack={exitInvite}
        onSubmit={handleJoinInvite}
      />
    );
  }

  if (view === 'guide') {
    return <GuideView indicator={prefs.indicator} onBack={() => setView('main')} />;
  }

  if (view === 'settings') {
    return (
      <SettingsView
        prefs={prefs}
        stats={stats}
        onToggleSound={() => {
          const next = !prefs.sound;
          setPrefs(saveSound(next));
          if (next) sfx.place();
        }}
        onToggleKeyboard={() => {
          setPrefs(saveKeyboard(!prefs.keyboard));
          sfx.place();
        }}
        onToggleReducedMotion={() => {
          setPrefs(saveReducedMotion(!prefs.reducedMotion));
          sfx.place();
        }}
        onChangeIndicator={(style) => {
          if (prefs.indicator === style) return;
          setPrefs(saveIndicator(style));
          sfx.place();
        }}
        onResetData={() => {
          resetAllLocalData();
          const nextPrefs = loadPrefs();
          setPrefs(nextPrefs);
          setSoloDiff(nextPrefs.lastDifficulty);
          setStats(loadStats());
          sfx.clear();
        }}
        onBack={() => setView('main')}
      />
    );
  }

  return (
    <div className="lobby">
      <section className="gamebox">
        <div className="gamebox__scroll coop-parchment">
          <div className="lobby-topbar">
            <button type="button" className="iconpill" onClick={() => setView('guide')}>
              ❓ Panduan
            </button>
            <button
              type="button"
              className="iconpill"
              onClick={() => {
                setPrefs(loadPrefs());
                setStats(loadStats());
                setView('settings');
              }}
            >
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
              onChange={(e) => updateName(e.target.value)}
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
