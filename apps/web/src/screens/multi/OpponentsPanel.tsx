import { memo } from 'react';
import { NinjaChickSvg } from '../../assets/sprites.js';
import type { PlayerSnap } from '../../net/useRoom.js';

const OpponentCard = memo(function OpponentCard({
  name,
  attempts,
  maxAttempts,
  solved,
  connected,
  reconnectLeft,
  single,
}: {
  name: string;
  attempts: number;
  maxAttempts: number;
  solved: boolean;
  connected: boolean;
  reconnectLeft: number;
  single: boolean;
}) {
  const pct = maxAttempts > 0 ? Math.min(100, (attempts / maxAttempts) * 100) : 0;
  const failed = !solved && attempts >= maxAttempts;
  const offline = !connected;
  const status = offline
    ? `📡 ${reconnectLeft}d`
    : solved
      ? `✅ (${attempts}/${maxAttempts})`
      : failed
        ? `❌ (${attempts}/${maxAttempts})`
        : `${attempts}/${maxAttempts}`;

  return (
    <div className="vshud vshud--bar">
      <div className="vshud__row">
        <span className="vshud__name">
          <NinjaChickSvg variant="head" size={18} />
          <span className="vshud__name-text">{single ? `Lawan: ${name}` : name}</span>
        </span>
        <span
          className={`vshud__status ${offline ? 'vshud__status--warn' : solved ? 'vshud__status--ok' : failed ? 'vshud__status--fail' : ''}`}
        >
          {offline
            ? `📡 Putus (${reconnectLeft}d)`
            : single && !solved && !failed
              ? `${status} tebakan`
              : status}
        </span>
      </div>
      <div className={`meter meter--opp ${solved ? 'meter--opp-solved' : ''}`} aria-hidden="true">
        <div className="meter__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
});

/**
 * Opponent progress cards only (attempt count + solved status + reconnect state),
 * no per-guess pip rows per design decision in DESIGN.md.
 */
export const OpponentsPanel = memo(function OpponentsPanel({
  opponents,
  maxAttempts,
}: {
  opponents: PlayerSnap[];
  maxAttempts: number;
}) {
  if (opponents.length === 0) return null;
  const single = opponents.length === 1;
  return (
    <div className={`oppsgrid ${single ? 'oppsgrid--single' : ''}`}>
      {opponents.map((opp) => (
        <OpponentCard
          key={opp.id}
          name={opp.name}
          attempts={opp.attempts}
          maxAttempts={maxAttempts}
          solved={opp.solved}
          connected={opp.connected}
          reconnectLeft={opp.reconnectLeft}
          single={single}
        />
      ))}
    </div>
  );
});

function disconnectedSig(opponents: PlayerSnap[]): string {
  return opponents
    .filter((o) => !o.connected)
    .map((o) => `${o.id}:${o.name}:${o.reconnectLeft}`)
    .join('|');
}

export const ReconnectNoticeBanner = memo(
  function ReconnectNoticeBanner({ opponents }: { opponents: PlayerSnap[] }) {
    const disconnected = opponents.filter((o) => !o.connected);
    if (disconnected.length === 0) return null;

    const names = disconnected.map((o) => o.name).join(', ');
    const maxLeft = Math.max(...disconnected.map((o) => o.reconnectLeft));
    return (
      <div className="reconnect-banner" role="status">
        <span>
          📡 Menunggu <strong>{names}</strong> menyambung kembali ({maxLeft}d)…
        </span>
      </div>
    );
  },
  (prev, next) => disconnectedSig(prev.opponents) === disconnectedSig(next.opponents),
);
