import { useState } from 'react';
import { Setup } from './screens/Setup.js';
import { SoloGame } from './screens/SoloGame.js';
import { MultiGame } from './screens/MultiGame.js';
import type { GameSession } from './types.js';

export function App() {
  const [session, setSession] = useState<GameSession | null>(null);

  return (
    <div className="app">
      <header className="crest">
        <div className="crest__badge" aria-hidden="true">
          <svg className="crest__ring" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="29" stroke="currentColor" strokeWidth="2" strokeDasharray="6 4" opacity="0.55" />
            <circle cx="32" cy="32" r="23" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
          </svg>
          <span className="crest__chick">🐔</span>
        </div>
        <div className="crest__titles">
          <h1>CHICKEN SAGA</h1>
          <span className="crest__sub">✦ UJIAN SEGEL KEKKAI ✦</span>
        </div>
      </header>

      {!session ? (
        <Setup onStart={setSession} />
      ) : session.kind === 'solo' ? (
        <SoloGame
          difficulty={session.difficulty}
          onExit={() => setSession(null)}
        />
      ) : (
        <MultiGame
          session={session}
          onExit={() => setSession(null)}
        />
      )}
    </div>
  );
}
