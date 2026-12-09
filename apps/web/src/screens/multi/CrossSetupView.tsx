import { memo } from 'react';
import type { Difficulty, Token } from '@chicken-saga/shared';
import { NinjaChickSvg } from '../../assets/sprites.js';
import { ChickenMascot } from '../../components/ChickenMascot.js';
import {
  ActiveGuessRow,
  SealPalette,
  SecretAltar,
  StageBoard,
} from '../../components/board.js';
import type { GuessInputState } from '../../components/useGuessInput.js';
import type { PlayerSnap } from '../../net/useRoom.js';
import type { DuelMode } from '../../types.js';
import { MultiHud } from './MultiHud.js';
import { ReconnectNoticeBanner } from './OpponentsPanel.js';

const CrossOpponentCard = memo(function CrossOpponentCard({
  name,
  connected,
  reconnectLeft,
  ready,
}: {
  name: string;
  connected: boolean;
  reconnectLeft: number;
  ready: boolean;
}) {
  const offline = !connected;
  return (
    <div className="vshud">
      <span className="vshud__name">
        <NinjaChickSvg variant="head" size={18} />
        <span className="vshud__name-text">{name}</span>
      </span>
      <span
        className={`vshud__status ${offline ? 'vshud__status--warn' : ready ? 'vshud__status--ok' : ''}`}
      >
        {offline ? `📡 ${reconnectLeft}d` : ready ? '✅ Siap' : '⏳ Menyusun…'}
      </span>
    </div>
  );
});

export function CrossSetupView({
  mode,
  difficulty,
  slots,
  enforceDistinct,
  paletteTokens,
  me,
  opponents,
  lockedSecret,
  input,
  error,
  onExit,
}: {
  mode: DuelMode;
  difficulty: Difficulty;
  slots: number;
  enforceDistinct: boolean;
  paletteTokens: Token[];
  me: PlayerSnap | undefined;
  opponents: PlayerSnap[];
  lockedSecret: string[] | null;
  input: GuessInputState;
  error: string;
  onExit: () => void;
}) {
  return (
    <div className="game">
      <MultiHud mode={mode} difficulty={difficulty} rule="susun segel" onExit={onExit} />

      {opponents.length > 0 && (
        <div className={`oppsgrid ${opponents.length === 1 ? 'oppsgrid--single' : ''}`}>
          {opponents.map((opp) => (
            <CrossOpponentCard
              key={opp.id}
              name={opp.name}
              connected={opp.connected}
              reconnectLeft={opp.reconnectLeft}
              ready={opp.ready}
            />
          ))}
        </div>
      )}

      <ReconnectNoticeBanner opponents={opponents} />

      {me?.ready ? (
        <div className="gamebox gate">
          <div className="gamebox__scroll coop-parchment gate__body">
            <ChickenMascot mood="idle" size="md" />
            <p className="gate__title">🔒 Kode Rahasia Terkunci</p>
            {lockedSecret && <SecretAltar label="KODE RAHASIAMU" seals={lockedSecret} />}
            <p className="hint">Menunggu pemain lain mengunci kodenya…</p>
          </div>
        </div>
      ) : (
        <>
          <StageBoard>
            <div className="stage">
              <div className="stage__paper" aria-hidden="true" />
              <div className="stage__empty">
                <ChickenMascot mood="thinking" size="md" />
                <p>
                  Susun {slots} segel {enforceDistinct ? '(semua berbeda) ' : ''}untuk dipecahkan{' '}
                  <strong>{me?.targetName || 'pemain lain'}</strong>.
                </p>
              </div>
            </div>
          </StageBoard>
          <div className="dock">
            <ActiveGuessRow
              current={input.current}
              cursor={input.cursor}
              rowFull={input.rowFull}
              hasAny={input.hasAny}
              actionLabel="KUNCI"
              onSelectSlot={input.selectSlot}
              onBackspace={input.backspace}
              onClearAll={input.clearAll}
              onSubmit={input.submit}
            />
            <SealPalette
              tokens={paletteTokens}
              usedIds={enforceDistinct ? input.current : undefined}
              onPick={input.place}
            />
            {error && <div className="error error--inline">{error}</div>}
          </div>
        </>
      )}
    </div>
  );
}
