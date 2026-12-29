import type { Season, Size, Tier } from "./sizes";
import s from "./tyre-shop.module.css";

/** All drawings are in millimetres, so every size keeps its true proportions. */
export type Part = "width" | "profile" | "rim" | null;

const n = (v: number) => Number(v.toFixed(1));
const rad = (deg: number) => (deg * Math.PI) / 180;
const FIVE = [0, 72, 144, 216, 288];

/** Side view. R is the outer radius, r the rim radius; the size sits at the top. */
export function SideView({ R, r, size, part }: { R: number; r: number; size: Size; part: Part }) {
  const wall = R - r - 22;
  const font = n(Math.min(74, wall * 0.72));
  const base = n(r + 6 + (wall - font * 0.7) / 2);
  const tone = (p: Part) => (part === null || part === p ? s.lit : s.unlit);
  return (
    <svg viewBox={`${-n(R)} ${-n(R)} ${n(2 * R)} ${n(2 * R)}`} aria-hidden="true">
      <defs>
        <path id="ts-top" d={`M0 ${base}A${base} ${base} 0 1 1 .01 ${base}`} />
        <path id="ts-low" d={`M0 ${-base}A${base} ${base} 0 1 1 -.01 ${-base}`} />
      </defs>
      <circle r={n(R)} className={s.rubber} />
      <circle r={n(R - 7)} className={s.lugs} pathLength={128} />
      <circle r={n(R - 15)} className={s.wall} />
      <circle r={n(R - 19)} className={s.ring} />
      <circle r={n(r + 7)} className={s.ring} />
      <text className={s.sizeMark} fontSize={font} textAnchor="middle">
        <textPath href="#ts-top" startOffset="50%">
          <tspan className={tone("width")}>{size.width}</tspan>
          <tspan className={tone(null)}>/</tspan>
          <tspan className={tone("profile")}>{size.profile}</tspan>
          <tspan className={tone("rim")}> R{size.rim}</tspan>
        </textPath>
      </text>
      <text className={s.makerMark} fontSize={n(font * 0.62)} textAnchor="middle">
        <textPath href="#ts-low" startOffset="50%">
          GRINDLE
        </textPath>
      </text>
      <g transform={`scale(${(r / 100).toFixed(4)})`}>
        <circle r="100" className={s.lip} />
        <circle r="94" className={s.barrel} />
        <circle r="60" className={s.brake} />
        {FIVE.map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path
              className={s.spokeLight}
              d="M0-20H-15L-12-62Q-13-84-28-91.5A95.7 95.7 0 0 1 0-95.7Z"
            />
            <path
              className={s.spokeShade}
              d="M0-20H15L12-62Q13-84 28-91.5A95.7 95.7 0 0 0 0-95.7Z"
            />
          </g>
        ))}
        <circle r="31" className={s.hub} />
        {FIVE.map((a) => (
          <circle key={a} r="3.6" cy="-22" transform={`rotate(${a + 36})`} className={s.nut} />
        ))}
        <circle r="12.5" className={s.cap} />
      </g>
    </svg>
  );
}

/** Tread blocks from the front: rows close up towards top and bottom, as on a real cylinder. */
function treadCuts(w: number, R: number) {
  let d = "";
  const y = (deg: number) => n(R * Math.sin(rad(Math.max(-90, Math.min(90, deg)))));
  const quad = (x1: number, x2: number, a: number, tilt: number, thick: number) => {
    d += `M${n(x1)} ${y(a)}L${n(x2)} ${y(a + tilt)}V${y(a + tilt + thick)}L${n(x1)} ${y(a + thick)}Z`;
  };
  for (let a = -80; a <= 80; a += 8) {
    for (const m of [-1, 1]) {
      // The outer cuts stop where the shoulder starts to round.
      if (Math.abs(a) < 65) quad(m * w * 0.5, m * w * 0.37, a, 1.5, 1.7);
      quad(m * w * 0.31, m * w * 0.19, a + 3, 3, 1.1);
    }
  }
  return d;
}

export function FrontShape({ w, R }: { w: number; R: number }) {
  return (
    <>
      <rect
        x={n(-w / 2)}
        y={n(-R)}
        width={n(w)}
        height={n(2 * R)}
        rx={n(w * 0.13)}
        className={s.wall}
      />
      <path d={treadCuts(w, R)} className={s.cut} />
      {[-0.34, -0.13, 0.13, 0.34].map((x) => (
        <rect
          key={x}
          x={n(w * x - w * 0.024)}
          y={n(-R + 5)}
          width={n(w * 0.048)}
          height={n(2 * R - 10)}
          className={s.cut}
        />
      ))}
    </>
  );
}

export function FrontView({ w, R }: { w: number; R: number }) {
  return (
    <svg viewBox={`${n(-w / 2)} ${n(-R)} ${n(w)} ${n(2 * R)}`} aria-hidden="true">
      <FrontShape w={w} R={R} />
    </svg>
  );
}

/** A flat piece of tread for the price list: open ribs in summer, arrows and fine cuts in winter. */
export function TreadStrip({ season, tier }: { season: Season; tier: Tier }) {
  const id = `ts-${season}-${tier}`;
  const lean = { good: 8, better: 16, best: 24 }[tier];
  const arrow = `M0 0L${lean} 48L0 96`;
  const a = n(lean * 0.42);
  const b = n(lean * 0.3);
  const c = n(lean * 0.58);
  const fine = [14, 26, 36]
    .map((x) => `M${x} 0l${a} 20M${x + c} 26l${b} 15M${x} 96l${a}-20M${x + c} 70l${b}-15`)
    .join("");
  return (
    <svg className={s.strip} aria-hidden="true">
      <defs>
        <pattern id={id} width="48" height="96" patternUnits="userSpaceOnUse">
          <rect width="48" height="96" className={s.wall} />
          <g className={s.cutLine}>
            {season === "summer" ? (
              <>
                <path strokeWidth="6" d="M0 26H48M0 48H48M0 70H48" />
                <path strokeWidth="3" d={`M10 0L${10 + lean / 2} 18M${10 + lean / 2} 78L10 96`} />
              </>
            ) : (
              <>
                <path strokeWidth="6" d={arrow} />
                <path strokeWidth="6" d={arrow} transform="translate(48 0)" />
                <path strokeWidth="5" d={season === "all" ? "M0 30H48M0 66H48" : "M0 48H48"} />
                {season === "winter" && <path strokeWidth="1.6" d={fine} />}
              </>
            )}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="96" fill={`url(#${id})`} />
    </svg>
  );
}
