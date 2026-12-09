import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { SwordsIconSvg } from '../../assets/sprites.js';
import { DIFF_LABEL } from '../../components/board.js';
import { fetchRooms, type RoomSummary } from '../../net/roomsApi.js';
import { sfx } from '../../utils/prefs.js';

function roomsSignature(list: RoomSummary[]): string {
  return list
    .map(
      (r) =>
        `${r.roomId}:${r.mode}:${r.difficulty}:${r.hostName}:${r.hasPassword ? 1 : 0}:${r.clients}/${r.maxClients}`,
    )
    .join('|');
}

const RoomRow = memo(function RoomRow({
  room,
  onSelect,
}: {
  room: RoomSummary;
  onSelect: (room: RoomSummary) => void;
}) {
  return (
    <div className="roomrow">
      <div className="roomrow__info">
        <div className="roomrow__host">
          <span>{room.hasPassword ? '🔒' : '🔓'}</span>
          <strong>{room.hostName}</strong>
        </div>
        <div className="roomrow__meta">
          <span>{room.mode === 'race' ? '🏁 Balapan' : '⚔️ Adu Silang'}</span>
          <span>•</span>
          <span>{DIFF_LABEL[room.difficulty]}</span>
          <span>•</span>
          <span>
            👥 {room.clients}/{room.maxClients}
          </span>
        </div>
      </div>
      <button type="button" className="roomrow__join" onClick={() => onSelect(room)}>
        Gabung
      </button>
    </div>
  );
});

export function DuelLobbyView({
  playerName,
  onBack,
  onCreateRoom,
  onSelectRoom,
}: {
  playerName: string;
  onBack: () => void;
  onCreateRoom: () => void;
  onSelectRoom: (room: RoomSummary) => void;
}) {
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [roomsError, setRoomsError] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const lastSigRef = useRef('');

  const loadRooms = useCallback(async (quiet = false) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    if (!quiet) {
      setRoomsLoading(true);
    }
    try {
      const list = await fetchRooms(ctrl.signal);
      if (ctrl.signal.aborted) return;

      const sig = roomsSignature(list);
      if (sig !== lastSigRef.current) {
        lastSigRef.current = sig;
        setRooms(list);
      }
      setRoomsError((prev) => (prev ? '' : prev));
    } catch (e) {
      if (ctrl.signal.aborted || (e instanceof DOMException && e.name === 'AbortError')) return;
      setRoomsError(e instanceof Error ? e.message : 'Gagal memuat daftar room.');
    } finally {
      if (!ctrl.signal.aborted) {
        setRoomsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadRooms();
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void loadRooms(true);
    }, 3000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void loadRooms(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      abortRef.current?.abort();
    };
  }, [loadRooms]);

  return (
    <div className="lobby">
      <section className="gamebox subpanel">
        <div className="gamebox__scroll coop-parchment">
          <div className="submenu-head">
            <button type="button" className="btn-back" onClick={onBack}>
              ← Kembali
            </button>
            <div className="submenu-title-wrap">
              <div className="submenu-title">
                <SwordsIconSvg size={18} />
                <span>ROOM DUEL</span>
              </div>
              <div className="submenu-sub">{playerName} · 2–5 pemain</div>
            </div>
          </div>

          <button
            type="button"
            className="modebtn modebtn--blue duel-create-btn"
            onClick={() => {
              sfx.place();
              onCreateRoom();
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
              aria-busy={roomsLoading}
              onClick={() => void loadRooms()}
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
                <RoomRow key={r.roomId} room={r} onSelect={onSelectRoom} />
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
