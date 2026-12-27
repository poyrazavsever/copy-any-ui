import { BASE, BODY, BUOY, CORK, GLOW, LIP, SHINE, TILT } from "./glass";
import { DEPTHS } from "./water";

/** One long wave across the whole width, in a box of 100 by 100. */
function crest(layer: number) {
  const y = DEPTHS[layer] * 100;
  const tall = 0.35 + layer * 0.42;
  const waves = 9 - layer;
  const wide = 100 / waves;
  let d = `M0 ${y}`;
  for (let i = 0; i < waves; i++) {
    const x = i * wide;
    const up = i % 2 ? tall : -tall;
    d += `Q${(x + wide / 2).toFixed(2)} ${(y + up).toFixed(2)} ${(x + wide).toFixed(2)} ${y}`;
  }
  return `${d}V100H0Z`;
}

/** The sea before the canvas is there, and without it. */
export function StillSea({ layers }: { layers: number[] }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {layers.map((layer) => (
        <path
          key={layer}
          d={crest(layer)}
          fill={`var(--sea-${layer + 1})`}
          fillOpacity={layer === DEPTHS.length - 1 ? 0.66 : 1}
        />
      ))}
    </svg>
  );
}

export function StillBottle() {
  return (
    <svg viewBox="-192 -100 384 200" aria-hidden="true">
      <linearGradient
        id="bottle-edge"
        x1="0"
        x2="0"
        y1="-62"
        y2="62"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor="var(--glass)" />
        <stop offset=".2" stopColor="var(--glass)" stopOpacity="0" />
        <stop offset=".72" stopColor="var(--glass)" stopOpacity="0" />
        <stop offset="1" stopColor="var(--glass)" />
      </linearGradient>
      <path d={CORK} fill="var(--cork)" transform="translate(-236 0) rotate(-20)" />
      <g transform={`rotate(${TILT})`}>
        <path d={BODY} fill="var(--glass)" opacity=".24" />
        <path d={BODY} fill="url(#bottle-edge)" opacity=".62" />
        <path d={BASE} fill="var(--glass)" opacity=".42" />
        <path d={LIP} fill="var(--glass)" opacity=".7" />
        <path d={SHINE} fill="var(--glass-shine)" opacity=".9" />
        <path d={GLOW} fill="var(--sec-accent)" opacity=".5" />
        <path d={`${BODY}${LIP}`} fill="none" stroke="var(--glass-rim)" strokeWidth="2" />
      </g>
    </svg>
  );
}

export function StillBuoy() {
  return (
    <svg viewBox="-30 -90 60 100" aria-hidden="true">
      <path d={BUOY.mast} fill="none" stroke="var(--glass-shine)" strokeWidth="3" />
      <path d={BUOY.body} fill="var(--sec-accent)" />
      <path d={BUOY.band} fill="var(--sec-accent)" />
      <path d={BUOY.lamp} fill="var(--glass-shine)" />
    </svg>
  );
}
