import { useId, type CSSProperties } from 'react';

export type EggPipKind = 'green' | 'yellow' | 'none';

export interface SpriteProps {
  size?: number | string;
  className?: string;
  style?: CSSProperties;
}

export interface TokenSpriteProps extends SpriteProps {
  id: string;
  emoji?: string;
  label?: string;
}

export interface EggPipSpriteProps extends SpriteProps {
  kind: EggPipKind;
}

export interface StrawNestSvgProps {
  active?: boolean;
  className?: string;
  width?: number | string;
  height?: number | string;
}

export interface NinjaChickSvgProps {
  variant?: 'head' | 'peeking';
  flip?: boolean;
  className?: string;
  size?: number | string;
}

/** Generate a safe unique prefix for SVG `<defs>` IDs per component instance. */
export function useSpriteUid(prefix: string): string {
  const clean = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return `${prefix}-${clean}`;
}
