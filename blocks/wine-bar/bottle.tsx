import { memo } from "react";
import { outline, type Shape, sizeOf, strip, wineIn } from "./shapes";
import type { Wine } from "./wines";

const HALF = 52;
const WIDE = 58;
const rad = Math.PI / 180;

/** The label sits on a cylinder: turned away, it gets narrow and runs out of sight. */
export function labelAt(shape: Shape, turn: number) {
  const { r } = sizeOf(shape);
  const a = r * Math.sin(Math.max(-90, turn - HALF) * rad);
  const b = r * Math.sin(Math.min(90, turn + HALF) * rad);
  return `translate(${((a + b) / 2).toFixed(2)} -118) scale(${((b - a) / WIDE).toFixed(3)} 1)`;
}

const art: Record<string, { paper: string; ink: string; drawing: React.ReactNode }> = {
  riesling: {
    paper: "#ffffff",
    ink: "#0f3d2e",
    drawing: (
      <>
        <path d="M-29 50L29 16V28L-29 62Z" fill="#0f3d2e" />
        <path d="M-29 30L29 -4V8L-29 42Z" fill="#7fb069" />
        <circle cx="-15" cy="14" r="7" fill="#f0c419" />
      </>
    ),
  },
  gamay: {
    paper: "#ffffff",
    ink: "#a8123e",
    drawing: (
      <>
        <circle cx="0" cy="31" r="20" fill="#a8123e" />
        <path d="M-20 31A20 20 0 0 0 20 31Z" fill="#f0a3b5" />
      </>
    ),
  },
  rose: {
    paper: "#e8604c",
    ink: "#ffffff",
    drawing: (
      <path
        d="M-29 52A14.5 14.5 0 0 1 0 52A14.5 14.5 0 0 1 29 52ZM-29 32A14.5 14.5 0 0 1 0 32A14.5 14.5 0 0 1 29 32Z"
        fill="#ffd9cf"
      />
    ),
  },
  touriga: {
    paper: "#f3ecc4",
    ink: "#16231f",
    drawing: (
      <>
        <path d="M-29 14Q0 2 29 20V56H-29Z" fill="#6a0f33" />
        <path
          d="M-29 24Q0 12 29 30M-29 34Q0 22 29 40M-29 44Q0 32 29 50"
          fill="none"
          stroke="#f3ecc4"
          strokeWidth="2.4"
        />
      </>
    ),
  },
  albarino: {
    paper: "#ffffff",
    ink: "#2450a8",
    drawing: (
      <path
        d="M-29 20Q-14.5 8 0 20T29 20M-29 34Q-14.5 22 0 34T29 34M-29 48Q-14.5 36 0 48T29 48"
        fill="none"
        stroke="#2450a8"
        strokeWidth="6"
      />
    ),
  },
  nebbiolo: {
    paper: "#16231f",
    ink: "#ffffff",
    drawing: (
      <>
        <path d="M-29 56L-6 22L8 40L17 30L29 46V56Z" fill="#d9b23c" />
        <path d="M-29 46H29M-29 38H29M-29 31H29" stroke="#16231f" strokeWidth="3" />
      </>
    ),
  },
  rkatsiteli: {
    paper: "#ffffff",
    ink: "#0f3d2e",
    drawing: <path d="M-8 8H8C22 14 24 32 0 56C-24 32 -22 14 -8 8Z" fill="#dd8a2c" stroke="none" />,
  },
  chenin: {
    paper: "#f0c419",
    ink: "#16231f",
    drawing: (
      <>
        <path d="M-22 32A22 22 0 0 1 22 32Z" fill="#ffffff" />
        <path d="M-16 38A16 16 0 0 0 16 38Z" fill="#0f3d2e" />
      </>
    ),
  },
};

/** One bottle, its foot at 0 0. The hero moves the parts that carry a data-part. */
export const Bottle = memo(function Bottle({
  wine,
  glasses,
  turn = 0,
  tilt = 0,
  sealed = false,
}: {
  wine: Wine;
  glasses: number;
  turn?: number;
  tilt?: number;
  sealed?: boolean;
}) {
  const { shape, look } = wine;
  const { height, neck } = sizeOf(shape);
  const label = art[wine.id];
  return (
    <g>
      <path d={outline(shape)} fill={look.empty} />
      <path data-part="wine" d={wineIn(shape, glasses, tilt)} fill={look.full} />
      <g data-part="label" transform={labelAt(shape, turn)}>
        <rect x={-WIDE / 2} y="0" width={WIDE} height="86" fill={label.paper} />
        {label.drawing}
        <g
          fill={label.ink}
          fontFamily="var(--font-body)"
          fontSize="9"
          fontWeight="700"
          textAnchor="middle"
        >
          <text y="68.5">{wine.maker[0]}</text>
          <text y="78.5">{wine.maker[1]}</text>
        </g>
      </g>
      <path
        d={`M${-neck - 0.6} ${-height + 58}V${-height + (sealed ? 0 : 11)}H${neck + 0.6}V${-height + 58}Z`}
        fill={look.foil}
      />
      {!sealed && (
        <rect
          x={-neck - 1.2}
          y={-height}
          width={neck * 2 + 2.4}
          height="8"
          rx="2"
          fill={look.empty}
        />
      )}
      <path d={strip(shape, 0.68, 1)} fill="#0b241b" opacity=".16" />
      <path d={strip(shape, -0.8, -0.62)} fill="#ffffff" opacity=".42" />
    </g>
  );
});
