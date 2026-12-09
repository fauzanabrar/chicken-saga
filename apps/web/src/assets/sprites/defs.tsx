import { memo, type ReactNode } from 'react';
import {
  EggPipDefs,
  EggPipShapes,
  NinjaChickDefs,
  NinjaChickShapes,
  StrawNestAuraShape,
  StrawNestBaseShapes,
  StrawNestDefs,
  StrawNestRingShape,
} from './coop.js';
import { SHARED_TOKEN_SPRITE_SPECS } from './tokens.js';
import { SpriteDefsContext, type EggPipKind } from './types.js';

const EGG_PIP_KINDS: EggPipKind[] = ['green', 'yellow', 'none'];
const CHICK_VARIANTS = ['head', 'peeking'] as const;

/**
 * Hidden global SVG `<defs>` & `<symbol>` registry mounted once at app root so repeated
 * token seals, egg pips, straw nests, and ninja chick badges share one vector definition.
 */
export const SvgSpriteDefs = memo(function SvgSpriteDefs() {
  return (
    <svg
      id="cs-sprite-defs"
      aria-hidden="true"
      style={{
        position: 'absolute',
        width: 0,
        height: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <defs>
        {SHARED_TOKEN_SPRITE_SPECS.map(({ key, Defs }) => (
          <Defs key={key} prefix={`cs-tok-${key}`} />
        ))}
        {EGG_PIP_KINDS.map((kind) => (
          <EggPipDefs key={kind} kind={kind} prefix={`cs-pip-${kind}`} />
        ))}
        <StrawNestDefs prefix="cs-nest" />
        <NinjaChickDefs prefix="cs-chick" />
      </defs>

      {SHARED_TOKEN_SPRITE_SPECS.map(({ key, Shapes }) => (
        <symbol key={key} id={`cs-tok-${key}`} viewBox="0 0 64 64">
          <Shapes prefix={`cs-tok-${key}`} />
        </symbol>
      ))}
      {EGG_PIP_KINDS.map((kind) => (
        <symbol key={kind} id={`cs-pip-${kind}`} viewBox="0 0 32 38">
          <EggPipShapes kind={kind} prefix={`cs-pip-${kind}`} />
        </symbol>
      ))}
      <symbol id="cs-nest-aura" viewBox="0 0 120 92">
        <StrawNestAuraShape prefix="cs-nest" />
      </symbol>
      <symbol id="cs-nest-base" viewBox="0 0 120 92">
        <StrawNestBaseShapes prefix="cs-nest" />
      </symbol>
      <symbol id="cs-nest-ring" viewBox="0 0 120 92">
        <StrawNestRingShape />
      </symbol>
      {CHICK_VARIANTS.map((variant) => (
        <symbol key={variant} id={`cs-chick-${variant}`} viewBox="0 0 100 100">
          <NinjaChickShapes variant={variant} prefix="cs-chick" />
        </symbol>
      ))}
    </svg>
  );
});

/**
 * Provides shared SVG `<symbol>` definitions to descendant sprite components.
 */
export function SpriteDefsProvider({ children }: { children: ReactNode }) {
  return (
    <SpriteDefsContext.Provider value={true}>
      <SvgSpriteDefs />
      {children}
    </SpriteDefsContext.Provider>
  );
}
