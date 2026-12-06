import { useState } from 'react';
import { CoopStage, NinjaChickSvg, StrawTuftSvg } from './components/CoopStage.js';
import { Setup } from './screens/Setup.js';
import { SoloGame } from './screens/SoloGame.js';
import { MultiGame } from './screens/MultiGame.js';
import type { GameSession } from './types.js';

export function App() {
  const [session, setSession] = useState<GameSession | null>(null);

  return (
    <>
      <CoopStage />
      <div className="app">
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
    </>
  );
}
