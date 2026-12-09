import { memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { isReducedMotion } from '../utils/prefs.js';

export type ParticleBurstVariant = 'straw' | 'sparkle' | 'feather' | 'win';
export type ParticleKind = 'straw' | 'feather' | 'gold-star' | 'green-star';

export interface ParticleBurstProps {
  /** Change this key to spawn a fresh burst on an already-mounted instance. */
  burstKey?: string | number;
  variant?: ParticleBurstVariant;
  count?: number;
  active?: boolean;
  className?: string;
}

interface ParticleSpec {
  id: number;
  kind: ParticleKind;
  x: string;
  y: string;
  tx: string;
  ty: string;
  grav: string;
  rot: string;
  scale: number;
  dur: number;
  delay: number;
}

const DEFAULT_COUNTS: Record<ParticleBurstVariant, number> = {
  straw: 4,
  sparkle: 8,
  feather: 6,
  win: 12,
};

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function buildParticles(variant: ParticleBurstVariant, count: number): ParticleSpec[] {
  const items: ParticleSpec[] = [];

  if (variant === 'straw') {
    const baseAngles = [-138, -108, -72, -42];
    for (let i = 0; i < count; i++) {
      const deg = baseAngles[i % baseAngles.length] + rand(-10, 10);
      const rad = (deg * Math.PI) / 180;
      const dist = rand(18, 28);
      items.push({
        id: i,
        kind: 'straw',
        x: `${50 + rand(-12, 12).toFixed(1)}%`,
        y: `${52 + rand(-6, 6).toFixed(1)}%`,
        tx: `${(Math.cos(rad) * dist).toFixed(1)}px`,
        ty: `${(Math.sin(rad) * dist).toFixed(1)}px`,
        grav: `${rand(12, 18).toFixed(1)}px`,
        rot: `${((deg + 90) * 1.4 + rand(-25, 25)).toFixed(0)}deg`,
        scale: Number(rand(0.85, 1.15).toFixed(2)),
        dur: Math.round(rand(500, 590)),
        delay: Math.round(i * 12),
      });
    }
    return items;
  }

  if (variant === 'sparkle') {
    for (let i = 0; i < count; i++) {
      const lane = (i + 0.5) / count;
      const xPct = 14 + lane * 74 + rand(-4, 4);
      const yPct = i % 2 === 0 ? rand(24, 44) : rand(54, 76);
      items.push({
        id: i,
        kind: i % 2 === 0 ? 'green-star' : 'gold-star',
        x: `${xPct.toFixed(1)}%`,
        y: `${yPct.toFixed(1)}%`,
        tx: `${rand(-14, 14).toFixed(1)}px`,
        ty: `${rand(-22, -10).toFixed(1)}px`,
        grav: '2px',
        rot: `${rand(-70, 70).toFixed(0)}deg`,
        scale: Number(rand(0.82, 1.18).toFixed(2)),
        dur: Math.round(rand(540, 680)),
        delay: Math.round((i % 4) * 20),
      });
    }
    return items;
  }

  if (variant === 'feather') {
    for (let i = 0; i < count; i++) {
      const angle = ((Math.PI * 2) / count) * i + rand(-0.28, 0.28);
      const dist = rand(24, 46);
      items.push({
        id: i,
        kind: 'feather',
        x: `${50 + rand(-14, 14).toFixed(1)}%`,
        y: `${46 + rand(-12, 12).toFixed(1)}%`,
        tx: `${(Math.cos(angle) * dist).toFixed(1)}px`,
        ty: `${(Math.sin(angle) * dist - 8).toFixed(1)}px`,
        grav: `${rand(14, 24).toFixed(1)}px`,
        rot: `${rand(-120, 120).toFixed(0)}deg`,
        scale: Number(rand(0.75, 1.05).toFixed(2)),
        dur: Math.round(rand(560, 720)),
        delay: Math.round((i % 3) * 28),
      });
    }
    return items;
  }

  // 'win' celebration: radial burst of white feathers & gold stars behind ResultOverlay
  for (let i = 0; i < count; i++) {
    const angle = ((Math.PI * 2) / count) * i + rand(-0.22, 0.22);
    const dist = rand(115, 195);
    const isFeather = i % 2 === 0;
    items.push({
      id: i,
      kind: isFeather ? 'feather' : 'gold-star',
      x: `${50 + rand(-8, 8).toFixed(1)}%`,
      y: `${48 + rand(-8, 8).toFixed(1)}%`,
      tx: `${(Math.cos(angle) * dist).toFixed(1)}px`,
      ty: `${(Math.sin(angle) * dist).toFixed(1)}px`,
      grav: isFeather ? `${rand(18, 30).toFixed(1)}px` : `${rand(6, 14).toFixed(1)}px`,
      rot: `${rand(-145, 145).toFixed(0)}deg`,
      scale: Number(rand(0.9, 1.25).toFixed(2)),
      dur: Math.round(rand(640, 740)),
      delay: Math.round((i % 3) * 20),
    });
  }
  return items;
}

function ParticleGlyph({ kind }: { kind: ParticleKind }) {
  if (kind === 'straw') {
    return <span className="particle__straw" />;
  }

  if (kind === 'feather') {
    return (
      <svg viewBox="0 0 28 16" width={22} height={13} className="particle__svg">
        <path
          d="M2 13 C7 6, 15 2, 26 3 C24 7, 19 11, 12 12 L10 10 L9 12.5 C6.5 13.2, 4 13.4, 2 13 Z"
          fill="#fffaf0"
          stroke="#d6c4a5"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M1.5 13.5 C9 9, 17 5.5, 25 3.4"
          fill="none"
          stroke="#e8d8bd"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const fill = kind === 'green-star' ? '#4ade80' : '#fde047';
  const center = kind === 'green-star' ? '#dcfce7' : '#fffbeb';
  return (
    <svg viewBox="0 0 16 16" width={14} height={14} className="particle__svg">
      <path
        d="M8 0.8 L9.8 6.2 L15.2 8 L9.8 9.8 L8 15.2 L6.2 9.8 L0.8 8 L6.2 6.2 Z"
        fill={fill}
      />
      <circle cx="8" cy="8" r="2.1" fill={center} />
    </svg>
  );
}

/**
 * Lightweight pure-DOM/CSS particle burst that self-cleans after 500–800ms
 * and automatically disables when reduced-motion is active.
 */
export const ParticleBurst = memo(function ParticleBurst({
  burstKey = 0,
  variant = 'sparkle',
  count,
  active = true,
  className = '',
}: ParticleBurstProps) {
  const isFirstEffectRef = useRef(true);
  const [particles, setParticles] = useState<ParticleSpec[]>(() =>
    active && !isReducedMotion() ? buildParticles(variant, count ?? DEFAULT_COUNTS[variant]) : [],
  );

  useEffect(() => {
    // Initial particles are built lazily in useState so frame 1 renders without an extra cycle.
    if (isFirstEffectRef.current) {
      isFirstEffectRef.current = false;
      if (particles.length === 0) return;
      const maxLifetime = particles.reduce((max, p) => Math.max(max, p.dur + p.delay), 500);
      const timer = window.setTimeout(() => {
        setParticles([]);
      }, maxLifetime + 40);
      return () => window.clearTimeout(timer);
    }

    if (!active || isReducedMotion()) {
      setParticles([]);
      return;
    }

    const total = count ?? DEFAULT_COUNTS[variant];
    const items = buildParticles(variant, total);
    setParticles(items);

    const maxLifetime = items.reduce((max, p) => Math.max(max, p.dur + p.delay), 500);
    const timer = window.setTimeout(() => {
      setParticles([]);
    }, maxLifetime + 40);

    return () => {
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, burstKey, variant, count]);

  if (particles.length === 0 || isReducedMotion()) {
    return null;
  }

  return (
    <span className={`particle-burst ${className}`.trim()} aria-hidden="true">
      {particles.map((p) => {
        const style = {
          left: p.x,
          top: p.y,
          '--tx': p.tx,
          '--ty': p.ty,
          '--grav': p.grav,
          '--rot': p.rot,
          '--scale': p.scale,
          '--dur': `${p.dur}ms`,
          '--delay': `${p.delay}ms`,
        } as CSSProperties;

        return (
          <span key={p.id} className={`particle particle--${p.kind}`} style={style}>
            <ParticleGlyph kind={p.kind} />
          </span>
        );
      })}
    </span>
  );
});
