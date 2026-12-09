import { lazy, Suspense, useCallback, useState } from 'react';
import { SpriteDefsProvider } from './assets/sprites.js';
import { ChickenMascot } from './components/ChickenMascot.js';
import { CoopStage, NinjaChickSvg, StrawTuftSvg } from './components/CoopStage.js';
import { ErrorBoundary } from './components/ErrorBoundary.js';
import { Setup } from './screens/Setup.js';
import { SoloGame } from './screens/SoloGame.js';
import type { GameSession } from './types.js';
import { clearReconnectSession, loadReconnectSession } from './utils/prefs.js';

// Lazy-load multiplayer screen so Solo players don't download colyseus.js upfront.
const MultiGame = lazy(() =>
  import('./screens/MultiGame.js').then((m) => ({ default: m.MultiGame })),
);

function getInitialSession(): GameSession | null {
  try {
    const hasInvite = Boolean(new URLSearchParams(window.location.search).get('room')?.trim());
    if (hasInvite) {
      clearReconnectSession();
      return null;
    }
  } catch {
    // Ignore URL parsing issues.
  }

  const saved = loadReconnectSession();
  if (!saved) return null;

  return {
    kind: 'duel',
    action: 'reconnect',
    name: saved.name,
    mode: saved.mode,
    difficulty: saved.difficulty,
    roomId: saved.roomId,
    reconnectionToken: saved.token,
  };
}

function DuelLoadingFallback() {
  return (
    <div className="gamebox gate">
      <div className="gamebox__scroll coop-parchment gate__body">
        <ChickenMascot mood="thinking" size="md" />
        <p className="gate__title">Memuat Arena Duel…</p>
      </div>
    </div>
  );
}

export function App() {
  const [session, setSession] = useState<GameSession | null>(getInitialSession);

  const handleExit = useCallback(() => {
    clearReconnectSession();
    setSession(null);
  }, []);

  return (
    <SpriteDefsProvider>
      <CoopStage />
      <div className={session ? 'app app--playing' : 'app'}>
        {!session && (
          <header className="crest">
            <div className="crest__plaque-wrap">
              <div className="crest__ropes" aria-hidden="true">
                <span className="crest__rope crest__rope--left coop-rope" />
                <span className="crest__rope crest__rope--right coop-rope" />
              </div>

              <StrawTuftSvg side="left" />
              <StrawTuftSvg side="right" />

              <div className="crest__board coop-wood">
                <span className="crest__knot crest__knot--left" aria-hidden="true" />
                <span className="crest__knot crest__knot--right" aria-hidden="true" />

                <div className="crest__badge coop-rope--ring" aria-hidden="true">
                  <div className="crest__badge-well">
                    <NinjaChickSvg variant="head" className="crest__chick-svg" />
                  </div>
                </div>

                <div className="crest__titles">
                  <h1 className="crest__title">
                    <span className="crest__title-stroke" aria-hidden="true">
                      CHICKEN SAGA
                    </span>
                    <span className="crest__title-fill">CHICKEN SAGA</span>
                  </h1>
                </div>
              </div>

              <div className="crest__sub-ribbon coop-parchment">
                <span className="crest__sub">✦ UJIAN SEGEL KEKKAI ✦</span>
              </div>
            </div>
          </header>
        )}

        <ErrorBoundary onReset={handleExit}>
          {!session ? (
            <Setup onStart={setSession} />
          ) : session.kind === 'solo' ? (
            <SoloGame difficulty={session.difficulty} onExit={handleExit} />
          ) : (
            <Suspense fallback={<DuelLoadingFallback />}>
              <MultiGame session={session} onExit={handleExit} />
            </Suspense>
          )}
        </ErrorBoundary>
      </div>
    </SpriteDefsProvider>
  );
}
