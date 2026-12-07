import { memo, type CSSProperties } from 'react';
import { NinjaChickSvg } from '../assets/sprites.js';

export { NinjaChickSvg };

interface FeatherSpec {
  id: number;
  style: CSSProperties;
  width: number;
  flip?: boolean;
}

const FEATHERS: FeatherSpec[] = [
  {
    id: 1,
    width: 28,
    style: { left: '7%', top: '26%', animationDuration: '11s', animationDelay: '-2s', opacity: 0.85 },
  },
  {
    id: 2,
    width: 22,
    flip: true,
    style: { left: '16%', top: '44%', animationDuration: '13.5s', animationDelay: '-7s', opacity: 0.72 },
  },
  {
    id: 3,
    width: 24,
    style: { left: '11%', top: '76%', animationDuration: '12s', animationDelay: '-4.5s', opacity: 0.78 },
  },
  {
    id: 4,
    width: 26,
    flip: true,
    style: { right: '9%', top: '22%', animationDuration: '10.5s', animationDelay: '-1.5s', opacity: 0.86 },
  },
  {
    id: 5,
    width: 20,
    style: { right: '18%', top: '38%', animationDuration: '14s', animationDelay: '-8.2s', opacity: 0.7 },
  },
  {
    id: 6,
    width: 25,
    flip: true,
    style: { right: '12%', top: '66%', animationDuration: '12.5s', animationDelay: '-5.8s', opacity: 0.8 },
  },
  {
    id: 7,
    width: 19,
    style: { left: '26%', top: '14%', animationDuration: '15s', animationDelay: '-10s', opacity: 0.6 },
  },
];

/**
 * Straw tufts framing the left/right edges of the hanging wooden sign.
 */
export const StrawTuftSvg = memo(function StrawTuftSvg({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 42 64"
      className={`crest__straw crest__straw--${side}`}
      aria-hidden="true"
      style={side === 'right' ? { transform: 'translateY(-56%) scaleX(-1)' } : undefined}
    >
      <path
        d="M40 16 L12 8 L26 20 L4 21 L22 30 L2 36 L23 39 L8 50 L28 47 L18 58 L40 48 Z"
        fill="#d99422"
        stroke="#3b2010"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M40 20 L17 13 L29 24 L10 26 L26 33 L9 38 L27 42 L16 51 L40 45 Z"
        fill="#f4c553"
      />
      <path
        d="M36 24 L21 18 M35 32 L15 29 M36 39 L17 41"
        stroke="#fae49c"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
});

function FeatherSvg({ width, flip }: { width: number; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 44 26"
      width={width}
      height={Math.round(width * 0.59)}
      aria-hidden="true"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        d="M3 22 C10 12, 23 3, 41 4 C38 11, 31 18, 20 20 L16 17 L14 21 C10 22, 6 22, 3 22 Z"
        fill="#fffaf0"
        stroke="#d6c4a5"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M2 23 C14 16, 26 10, 39 5"
        fill="none"
        stroke="#e8d8bd"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WovenBasketDefs({ prefix }: { prefix: 'left' | 'right' }) {
  return (
    <defs>
      <linearGradient id={`${prefix}-coopHayGrad`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fae08a" />
        <stop offset="55%" stopColor="#f4c553" />
        <stop offset="100%" stopColor="#c47f1b" />
      </linearGradient>
      <linearGradient id={`${prefix}-coopWoodGrad`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#8d5228" />
        <stop offset="50%" stopColor="#6e3e1f" />
        <stop offset="100%" stopColor="#4c2913" />
      </linearGradient>
      <linearGradient id={`${prefix}-coopBasketGrad`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#b87837" />
        <stop offset="55%" stopColor="#8f5722" />
        <stop offset="100%" stopColor="#613712" />
      </linearGradient>
    </defs>
  );
}

function BasketFront({
  prefix,
  x,
  y,
  w,
  h,
}: {
  prefix: 'left' | 'right';
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Straw lining poking above rim */}
      <path
        d={`M4 8 Q${w * 0.25} -4 ${w * 0.5} 4 Q${w * 0.75} -4 ${w - 4} 8 Z`}
        fill="#f4c553"
        stroke="#3b2010"
        strokeWidth="2"
      />
      {/* Basket body */}
      <path
        d={`M4 10 L${w - 4} 10 L${w - 11} ${h} Q${w / 2} ${h + 6} 11 ${h} Z`}
        fill={`url(#${prefix}-coopBasketGrad)`}
        stroke="#3b2010"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Horizontal weave lines */}
      <path
        d={`M7 ${h * 0.36} Q${w / 2} ${h * 0.43} ${w - 7} ${h * 0.36}
            M9 ${h * 0.62} Q${w / 2} ${h * 0.69} ${w - 9} ${h * 0.62}
            M11 ${h * 0.84} Q${w / 2} ${h * 0.9} ${w - 11} ${h * 0.84}`}
        fill="none"
        stroke="#522c0d"
        strokeWidth="2"
        opacity="0.7"
      />
      {/* Vertical weave ribs */}
      <path
        d={`M${w * 0.28} 12 L${w * 0.31} ${h}
            M${w * 0.5} 12 L${w * 0.5} ${h + 2}
            M${w * 0.72} 12 L${w * 0.69} ${h}`}
        fill="none"
        stroke="#cfa161"
        strokeWidth="1.6"
        opacity="0.55"
      />
      {/* Braided rim */}
      <rect
        x="0"
        y="4"
        width={w}
        height="11"
        rx="5.5"
        fill="#c98b44"
        stroke="#3b2010"
        strokeWidth="2.4"
      />
      <path
        d={`M8 9.5 L${w - 8} 9.5`}
        stroke="#f4d199"
        strokeWidth="2"
        strokeDasharray="6 5"
        strokeLinecap="round"
        opacity="0.7"
      />
    </g>
  );
}

function LeftCoopProps() {
  return (
    <svg viewBox="0 0 220 380" className="coop-prop-svg" preserveAspectRatio="xMinYMax meet">
      <WovenBasketDefs prefix="left" />

      {/* Mid-left hay mound */}
      <path
        d="M-10 245 Q28 210 74 226 Q116 238 118 282 L-10 282 Z"
        fill="url(#left-coopHayGrad)"
        stroke="#3b2010"
        strokeWidth="2.4"
      />
      <path
        d="M8 242 L26 228 M36 246 L58 232 M68 255 L92 246"
        stroke="#fae7a5"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Mid-left woven basket + peeking ninja chick */}
      <g transform="translate(8, 134) scale(0.84)">
        <g className="coop-prop-chick">
          <NinjaChickSvg variant="peeking" />
        </g>
      </g>
      <BasketFront prefix="left" x={4} y={190} w={90} h={64} />

      {/* Leaning wooden coop ladder */}
      <g transform="translate(-4, 240)">
        {/* Left & right rails */}
        <path
          d="M14 142 L66 6 L78 10 L26 146 Z"
          fill="url(#left-coopWoodGrad)"
          stroke="#2a150a"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M66 146 L114 14 L125 18 L78 150 Z"
          fill="url(#left-coopWoodGrad)"
          stroke="#2a150a"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Wooden rungs */}
        {[0, 1, 2, 3].map((idx) => {
          const y = 32 + idx * 28;
          const x = 57 - idx * 11;
          return (
            <rect
              key={idx}
              x={x}
              y={y}
              width="52"
              height="9"
              rx="3"
              transform={`rotate(5 ${x} ${y})`}
              fill="#9a5c2e"
              stroke="#2a150a"
              strokeWidth="2.2"
            />
          );
        })}
      </g>

      {/* Bottom-left hay tuft & woven basket with ninja chick */}
      <path
        d="M-8 362 Q35 332 82 344 Q122 352 132 380 L-8 380 Z"
        fill="url(#left-coopHayGrad)"
        stroke="#3b2010"
        strokeWidth="2.4"
      />
      <g transform="translate(6, 256) scale(0.86)">
        <g className="coop-prop-chick coop-prop-chick--alt">
          <NinjaChickSvg variant="peeking" />
        </g>
      </g>
      <BasketFront prefix="left" x={2} y={314} w={94} h={66} />
    </svg>
  );
}

function RightCoopProps() {
  return (
    <svg viewBox="0 0 220 380" className="coop-prop-svg" preserveAspectRatio="xMaxYMax meet">
      <WovenBasketDefs prefix="right" />

      {/* Upper-right wooden loft shelf + hanging hay */}
      <g>
        <rect
          x="116"
          y="122"
          width="16"
          height="170"
          fill="url(#right-coopWoodGrad)"
          stroke="#2a150a"
          strokeWidth="2.4"
        />
        <path
          d="M94 114 L228 114 L228 130 L94 130 Z"
          fill="#854b23"
          stroke="#2a150a"
          strokeWidth="2.4"
        />
        <path
          d="M110 116 Q142 84 184 92 Q212 96 226 116 L216 128 L196 120 L178 132 L156 121 L138 134 L118 122 Z"
          fill="url(#right-coopHayGrad)"
          stroke="#3b2010"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>

      {/* Big golden haystack mound */}
      <path
        d="M84 374 Q82 260 120 226 Q160 194 228 214 L228 378 Z"
        fill="url(#right-coopHayGrad)"
        stroke="#3b2010"
        strokeWidth="2.5"
      />
      <path
        d="M108 264 L138 242 M132 292 L168 272 M116 322 L154 306 M158 246 L192 232"
        stroke="#fae69e"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Ninja chicken sitting on top of the haystack */}
      <g transform="translate(116, 146) scale(0.9)">
        <g className="coop-prop-chick">
          <NinjaChickSvg variant="peeking" flip />
        </g>
      </g>

      {/* Bottom-right woven basket + peeking ninja chick */}
      <g transform="translate(118, 256) scale(0.86)">
        <g className="coop-prop-chick coop-prop-chick--alt">
          <NinjaChickSvg variant="peeking" flip />
        </g>
      </g>
      <BasketFront prefix="right" x={122} y={314} w={94} h={66} />
    </svg>
  );
}

export const CoopStage = memo(function CoopStage() {
  return (
    <div className="coop-stage" aria-hidden="true">
      {/* Vertical warm wooden plank walls + roof rafters + floor */}
      <div className="coop-stage__wall" />
      <div className="coop-stage__rafters">
        <div className="coop-rafter coop-rafter--left" />
        <div className="coop-rafter coop-rafter--right" />
      </div>
      <div className="coop-stage__topbeam" />
      <div className="coop-stage__floor" />

      {/* Left & right sunlit windows + diagonal sunbeams */}
      <div className="coop-window coop-window--left">
        <div className="coop-window__pane" />
        <div className="coop-window__bar" />
      </div>
      <div className="coop-window coop-window--right">
        <div className="coop-window__pane" />
        <div className="coop-window__bar" />
      </div>

      <div className="coop-sunbeam coop-sunbeam--left" />
      <div className="coop-sunbeam coop-sunbeam--right" />

      {/* Warm corner & edge vignette */}
      <div className="coop-stage__vignette" />

      {/* Floating white SVG feathers */}
      <div className="coop-feathers">
        {FEATHERS.map((feather) => (
          <div key={feather.id} className="coop-feather" style={feather.style}>
            <FeatherSvg width={feather.width} flip={feather.flip} />
          </div>
        ))}
      </div>

      {/* Left & right coop decor props (ladder, hay, baskets, ninja chickens) */}
      <div className="coop-props coop-props--left">
        <LeftCoopProps />
      </div>
      <div className="coop-props coop-props--right">
        <RightCoopProps />
      </div>
    </div>
  );
});
