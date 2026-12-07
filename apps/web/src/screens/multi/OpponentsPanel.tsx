import { memo } from 'react';
import { NinjaChickSvg } from '../../assets/sprites.js';
import type { PlayerSnap } from '../../net/useRoom.js';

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
      {opponents.map((opp) => {
        const pct = maxAttempts > 0 ? Math.min(100, (opp.attempts / maxAttempts) * 100) : 0;
        const failed = !opp.solved && opp.attempts >= maxAttempts;
        const offline = !opp.connected;
        const status = offline
          ? `📡 ${opp.reconnectLeft}d`
          : opp.solved
            ? `✅ (${opp.attempts}/${maxAttempts})`
            : failed
              ? `❌ (${opp.attempts}/${maxAttempts})`
              : `${opp.attempts}/${maxAttempts}`;
        return (
          <div key={opp.id} className="vshud vshud--bar">
            <div className="vshud__row">
              <span className="vshud__name">
                <NinjaChickSvg variant="head" size={18} />
                <span className="vshud__name-text">
                  {single ? `Lawan: ${opp.name}` : opp.name}
                </span>
              </span>
              <span
                className={`vshud__status ${offline ? 'vshud__status--warn' : opp.solved ? 'vshud__status--ok' : failed ? 'vshud__status--fail' : ''}`}
              >
                {offline
                  ? `📡 Putus (${opp.reconnectLeft}d)`
                  : single && !opp.solved && !failed
                    ? `${status} tebakan`
                    : status}
              </span>
            </div>
            <div
              className={`meter meter--opp ${opp.solved ? 'meter--opp-solved' : ''}`}
              aria-hidden="true"
            >
              <div className="meter__fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
});

export function ReconnectNoticeBanner({ opponents }: { opponents: PlayerSnap[] }) {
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
}
