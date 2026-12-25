import type { ReactNode } from "react";
import s from "./slide-buttons.module.css";

/*
 * Six drawings, one per thing. Every one gets how far it has been slid (p, 0 to 1), how far its ending
 * has played (end, 0 to 1), its speed (v, -1 to 1) a clock for flames and steam, and whether it is on its way back. It draws that moment.
 */

export const WIDTH = 560;
export const HEIGHT = 112;

export type Scene = { p: number; end: number; v: number; time: number; back: boolean };
type Props = Scene & { label: string; done: string };

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
/** Progress of one part of a longer movement. */
const part = (n: number, from: number, to: number) => clamp((n - from) / (to - from));
const out = (n: number) => 1 - (1 - n) ** 3;
/** Shoots past the end and settles. */
const pop = (n: number) => (n <= 0 ? 0 : 1 + 2.7 * (n - 1) ** 3 + 1.7 * (n - 1) ** 2);
const f1 = (n: number) => n.toFixed(1);

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={s.art} aria-hidden="true">
      {children}
    </svg>
  );
}

/* ---------- 1. a kettle that makes tea ---------- */

const drops = [0, 1, 2];

function Kettle({ p, end, v, time, back, label, done }: Props) {
  const x = 66 + p * 330;
  const lean = part(p, 0.32, 0.74);
  const tip = lean * lean * (3 - 2 * lean) * (1 - out(part(end, 0.36, 0.72)));
  const angle = tip * 27 - v * 5;
  const base = 97 - tip * 25;
  // Where the mouth of the spout has got to.
  const a = (angle * Math.PI) / 180;
  const sx = x + 57 * Math.cos(a) + 11 * Math.sin(a);
  const sy = base - 30 + 57 * Math.sin(a) - 11 * Math.cos(a);
  const pour = back ? 0 : part(p, 0.52, 0.62) * (1 - part(end, 0.24, 0.38));
  const level = part(p, 0.56, 1) * 0.72 + part(end, 0, 0.34) * 0.28;
  const top = 99 - level * 29;
  const steam = part(end, 0.45, 0.9);
  const reach = 499 - sx;
  return (
    <Frame>
      <defs>
        <linearGradient id="slide-enamel" x1="0" x2="1" y1="0" y2=".25">
          <stop offset="0" stopColor="#d5dbe6" />
          <stop offset=".22" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#f3f4f8" />
          <stop offset="1" stopColor="#b9c2d3" />
        </linearGradient>
        <linearGradient id="slide-tea" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#d5762a" />
          <stop offset="1" stopColor="#96400f" />
        </linearGradient>
        <pattern
          id="slide-tiles"
          x="8"
          width="46"
          height="46"
          y="-12"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 .8H46M.8 0V46" stroke="#e0a21d" strokeWidth="1.6" opacity=".6" />
          <path d="M0 2.4H46M2.4 0V46" stroke="#fff1b8" strokeWidth="1.2" opacity=".75" />
        </pattern>
        <clipPath id="slide-glass">
          <path d="M479 57H519L515 96Q514 100 510 100H488Q484 100 483 96Z" />
        </clipPath>
      </defs>
      <rect width="560" height="112" fill="#ffd257" />
      <rect width="560" height="98" fill="url(#slide-tiles)" />
      {/* the wall takes the colour of the tea */}
      <rect width="560" height="98" fill="#e5862c" opacity={level * 0.34} />
      <rect y="98" width="560" height="14" fill="#a8602d" />
      <path d="M0 99H560" stroke="#dc9a5e" strokeWidth="2" />
      <text x="302" y="65" className={s.label} fill="#4b2e05" opacity={1 - part(p, 0.4, 0.52)}>
        {label}
      </text>
      <text
        x="206"
        y="65"
        className={s.label}
        fill="#4a2406"
        opacity={part(end, 0.42, 0.75)}
        style={{ fontSize: 32 }}
      >
        {done}
      </text>
      <ellipse cx="500" cy="101" rx="27" ry="3.5" fill="#4b2408" opacity=".4" />
      <path d="M479 57H519L515 96Q514 100 510 100H488Q484 100 483 96Z" fill="#fff" opacity=".4" />
      {pour > 0 && (
        <path
          d={`M${f1(sx - 2)} ${f1(sy)}Q${f1(sx + reach * 0.94)} ${f1(sy - 5)} 499 ${f1(top + 1)}`}
          fill="none"
          stroke="#b9591a"
          strokeWidth={f1(5.5 * pour)}
          strokeLinecap="round"
        />
      )}
      <g clipPath="url(#slide-glass)">
        <rect x="476" y={f1(top)} width="48" height="46" fill="url(#slide-tea)" />
        {level > 0 && <ellipse cx="499" cy={f1(top)} rx="19" ry="2.6" fill="#f0a35a" />}
        {drops.map((k) => {
          const u = (time * 2.4 + k / 3) % 1;
          return (
            <circle
              key={k}
              cx={491 + k * 8}
              cy={f1(top + 4 + u * 13)}
              r={f1(2.2 - u)}
              fill="#ffd9a4"
              opacity={pour * (1 - u) * 0.8}
            />
          );
        })}
      </g>
      <path
        d="M479 57L483 96Q484 100 488 100H510Q514 100 515 96L519 57"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <ellipse cx="499" cy="57" rx="20" ry="2.8" fill="none" stroke="#fff" strokeWidth="1.8" />
      <path d="M486 65L489 91" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75" />
      {drops.map((k) => (
        <path
          key={k}
          d="M0 0Q-7-9 0-17T0-34"
          fill="none"
          stroke="#fff"
          strokeWidth="3.4"
          strokeLinecap="round"
          opacity={steam * (0.55 + Math.sin(time * 3 + k * 2) * 0.25)}
          transform={`translate(${488 + k * 11} ${f1(52 - steam * 5 + Math.sin(time * 2.2 + k) * 2)}) scale(1 ${k === 1 ? 1 : 0.7})`}
        />
      ))}
      <ellipse
        cx={f1(x + tip * 8)}
        cy="100"
        rx={f1(44 - tip * 9)}
        ry="4"
        fill="#4b2408"
        opacity={0.45 - tip * 0.25}
      />
      <g transform={`translate(${f1(x)} ${f1(base)}) rotate(${f1(angle)} 0 -30)`}>
        <path d="M-25-40Q-29-73 0-73T25-40" fill="none" stroke="#20346f" strokeWidth="7" />
        <path
          d="M-13-71Q0-76 13-71"
          fill="none"
          stroke="#d8402a"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M-10-73Q0-76 9-73"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          opacity=".5"
        />
        <path
          d="M28-27Q44-24 49-43L62-39Q58-9 30-5Z"
          fill="url(#slide-enamel)"
          stroke="#9ba6ba"
          strokeWidth=".8"
        />
        <path d="M49-43L62-39" stroke="#20346f" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M-34 0Q-41-1-41-11-39-43-17-46H17Q39-43 41-11 41-1 34 0Z"
          fill="url(#slide-enamel)"
          stroke="#9ba6ba"
          strokeWidth=".8"
        />
        <path d="M-40.5-7Q-40 0-34 0H34Q40 0 40.5-7Z" fill="#20346f" />
        <path d="M-19-46Q-15-54 0-54T19-46Z" fill="#fbfbfd" stroke="#9ba6ba" strokeWidth=".8" />
        <path d="M-20-46H20" stroke="#20346f" strokeWidth="4" strokeLinecap="round" />
        <circle cy="-57" r="4.6" fill="#d8402a" />
        <path
          d="M-31-14Q-30-33-19-39"
          fill="none"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M31-13Q31-27 24-35"
          fill="none"
          stroke="#a9b4c8"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".5"
        />
      </g>
    </Frame>
  );
}

/* ---------- 2. a plug that turns on the lights ---------- */

const swag = (u: number) => 7 + Math.sin((((u + 20) % 150) / 150) * Math.PI) * 8;
const garland = Array.from({ length: 71 }, (_, i) => `${i * 8} ${f1(swag(i * 8))}`).join("L");
const bulbs = Array.from({ length: 12 }, (_, i) => 30 + i * 45.5);

function Plug({ p, end, v, time, label, done }: Props) {
  const x = 106 + p * 368;
  const tail = x - 66;
  // The slack in the cable is pulled out on the way.
  let cable = "";
  for (let u = -12; u <= tail; u += 6) {
    const rise = part(u, tail - 58, tail);
    const y =
      97 -
      Math.abs(Math.sin(u * 0.035)) * 11 * (1 - p) * (1 - rise) -
      31 * rise * rise * (3 - 2 * rise);
    cable += `${cable ? "L" : "M"}${u} ${f1(y)}`;
  }
  cable += `L${f1(tail + 6)} 66`;
  const jolt = Math.sin(end * 40) * (1 - part(end, 0, 0.3)) * (end > 0 ? 2.2 : 0);
  const night = out(part(end, 0.05, 0.6));
  const spark = Math.sin(Math.PI * part(end, 0, 0.2));
  return (
    <Frame>
      <defs>
        <linearGradient id="slide-wall" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#4c78e6" />
          <stop offset="1" stopColor="#3058c4" />
        </linearGradient>
        <linearGradient id="slide-shell" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffb066" />
          <stop offset=".35" stopColor="#ff8a35" />
          <stop offset="1" stopColor="#d95f16" />
        </linearGradient>
        <linearGradient id="slide-pin" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff3cf" />
          <stop offset="1" stopColor="#b98a35" />
        </linearGradient>
        <linearGradient id="slide-block" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfd5e6" />
        </linearGradient>
        <radialGradient id="slide-bulb">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity=".95" />
          <stop offset=".3" stopColor="#ffc552" stopOpacity=".45" />
          <stop offset=".65" stopColor="#ffae3a" stopOpacity=".1" />
          <stop offset="1" stopColor="#ffae3a" stopOpacity="0" />
        </radialGradient>
        <clipPath id="slide-ahead">
          <rect x={f1(x - 8)} width="560" height="112" />
        </clipPath>
      </defs>
      <rect width="560" height="112" fill="url(#slide-wall)" />
      <rect width="560" height="112" fill="#141a4a" opacity={night * 0.86} />
      <g clipPath="url(#slide-ahead)">
        <text x="294" y="75" className={s.label} fill="#fff">
          {label}
        </text>
      </g>
      <path d={`M${garland}`} fill="none" stroke="#14235c" strokeWidth="2.4" />
      {bulbs.map((u, i) => {
        // Current runs from the socket back along the string.
        const t = part(end, 0.12 + (11 - i) * 0.045, 0.24 + (11 - i) * 0.045);
        const on =
          t * (t < 1 ? 0.55 + 0.45 * Math.sin(t * 19) ** 2 : 0.94 + Math.sin(time * 3 + i) * 0.06);
        return (
          <g key={u} transform={`translate(${f1(u)} ${f1(swag(u))})`}>
            <circle cy="11" r="40" fill="url(#slide-bulb)" opacity={on} />
            <path
              d="M-3.5 4Q-7.5 9-7 13-6 19.5 0 19.5T7 13Q7.5 9 3.5 4Z"
              fill="#b9c9f3"
              opacity=".9"
            />
            <path
              d="M-3.5 4Q-7.5 9-7 13-6 19.5 0 19.5T7 13Q7.5 9 3.5 4Z"
              fill="#ffe08a"
              opacity={on}
            />
            <rect x="-4" y="-2" width="8" height="7" rx="1.6" fill="#14235c" />
            <path
              d="M-3.6 11Q-4 8-2 6.5"
              fill="none"
              stroke="#fff"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        );
      })}
      <text
        x="232"
        y="75"
        className={s.label}
        fill="#fff0c4"
        opacity={part(end, 0.35, 0.7)}
        style={{ fontSize: 32 }}
      >
        {done}
      </text>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={cable} stroke="#0f1b4c" strokeWidth="8" opacity=".35" transform="translate(2 4)" />
        <path d={cable} stroke="#c9520f" strokeWidth="7.5" />
        <path d={cable} stroke="#ff9a4d" strokeWidth="3" transform="translate(0 -1.2)" />
      </g>
      <g transform={`translate(${f1(x + jolt)} 66) rotate(${f1(-v * 5)} -40 0)`}>
        <path
          d="M-43-4Q-35 19-29 25-26 28.5-22 28.5H-4Q3 28.5 3 21.5V-9Q3-16-4-16Z"
          fill="#0f1b4c"
          opacity=".35"
        />
        {[-10, 10].map((y) => (
          <g key={y}>
            <rect x="-4" y={y - 3} width="24" height="6" rx="2.6" fill="url(#slide-pin)" />
            <rect x="-4" y={y - 3} width="11" height="6" fill="#3b3440" />
          </g>
        ))}
        <path d="M-68-5.5H-44V5.5H-68Q-70 0-68-5.5Z" fill="#b9480b" />
        <path d="M-63-6V6M-57-7V7M-51-8V8" stroke="#ff9a4d" strokeWidth="2" />
        <path
          d="M-46-10Q-38-13-32-20-29-22.5-25-22.5H-7Q0-22.5 0-15.5V15.5Q0 22.5-7 22.5H-25Q-29 22.5-32 20-38 13-46 10Z"
          fill="url(#slide-shell)"
        />
        <path d="M-7-22V22" stroke="#b9480b" strokeWidth="1.4" opacity=".6" />
        <path
          d="M-34-15Q-29-18.5-24-18.5H-11"
          fill="none"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity=".7"
        />
        <path
          d="M-27-6V8M-21-8V10M-15-8V10"
          stroke="#b9480b"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity=".55"
        />
      </g>
      <g transform={`translate(${f1(474 + jolt)} 66)`}>
        <rect x="3" y="-20" width="56" height="54" rx="11" fill="#0f1b4c" opacity=".4" />
        <rect y="-26" width="56" height="54" rx="11" fill="url(#slide-block)" />
        <rect
          x="8"
          y="-18"
          width="40"
          height="38"
          rx="7"
          fill="none"
          stroke="#aab3cc"
          strokeWidth="1.4"
        />
        <path d="M0-14H4.5V-6H0ZM0 6H4.5V14H0Z" fill="#3b3440" />
        <rect x="21" y="-11" width="14" height="22" rx="4" fill="#dfe4f0" stroke="#aab3cc" />
        <rect
          x="23.5"
          y={f1(1 - 9.5 * part(end, 0.04, 0.14))}
          width="9"
          height="8.5"
          rx="2.4"
          fill={end > 0.09 ? "#ff8a35" : "#8b95b0"}
        />
      </g>
      <path
        d="M474 38L468 26M464 45L452 38M484 32L487 21"
        stroke="#ffe9a8"
        strokeWidth="3"
        strokeLinecap="round"
        opacity={spark}
      />
    </Frame>
  );
}

/* ---------- 3. a match that lights a candle ---------- */

const grit = [0, 1, 2].map((shade) =>
  Array.from({ length: 420 }, (_, i) => {
    const x = Math.abs(Math.sin(i * 12.99 + shade * 78.2) * 43758.5) % 560;
    const y = Math.abs(Math.sin(i * 39.35 + shade * 11.1) * 24634.6) % 112;
    return `M${f1(x)} ${f1(y)}h.1`;
  }).join(""),
);

const flame = "M0 0C-13-3-14-17-6-27-2-32-1-39 0-46 8-37 15-27 13-14 12-5 6 0 0 0Z";

function Match({ p, end, v, time, label, done }: Props) {
  const head = 130 + p * 352;
  const caught = part(p, 0.45, 0.75);
  const lit = out(part(end, 0.05, 0.5));
  const away = out(part(end, 0.4, 1));
  const flick = 1 + Math.sin(time * 13) * 0.05 + Math.sin(time * 7.3) * 0.05;
  const lean = -v * 26 + Math.sin(time * 5) * 2.5;
  const mx = head - away * 335;
  const mine = caught * (1 - part(end, 0.3, 0.55));
  return (
    <Frame>
      <defs>
        <linearGradient id="slide-grit" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#7a4436" />
          <stop offset="1" stopColor="#5d3027" />
        </linearGradient>
        <radialGradient id="slide-glow">
          <stop offset="0" stopColor="#ffd98a" stopOpacity=".95" />
          <stop offset=".3" stopColor="#ff9d3c" stopOpacity=".5" />
          <stop offset=".5" stopColor="#ff8a2c" stopOpacity=".24" />
          <stop offset=".75" stopColor="#ff7a1c" stopOpacity=".06" />
          <stop offset="1" stopColor="#ff7a1c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="slide-flame" x1="0" x2="0" y1="1" y2="0">
          <stop offset="0" stopColor="#ff7a1f" />
          <stop offset=".5" stopColor="#ffb52e" />
          <stop offset="1" stopColor="#ffe48a" />
        </linearGradient>
        <linearGradient id="slide-stick" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffe9c3" />
          <stop offset=".5" stopColor="#eec78d" />
          <stop offset="1" stopColor="#b98a50" />
        </linearGradient>
        <linearGradient id="slide-wax" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#e3d2ba" />
        </linearGradient>
      </defs>
      <rect width="560" height="112" fill="url(#slide-grit)" />
      <g strokeLinecap="round">
        <path d={grit[0]} stroke="#2e130e" strokeWidth="2" opacity=".5" />
        <path d={grit[1]} stroke="#e2a893" strokeWidth="1.3" opacity=".45" />
        <path d={grit[2]} stroke="#a5624f" strokeWidth="1.8" opacity=".6" />
      </g>
      <rect width="560" height="112" fill="#1d1026" opacity={lit * 0.8} />
      {/* the streak the head leaves behind */}
      <g stroke="#f0c3ad" fill="none" opacity={0.75 * (1 - lit * 0.75)}>
        {[
          [67, 1.6, "23 2 41 1 9 4"],
          [70, 3, "61 1 18 3 37 2"],
          [73.5, 1.4, "12 5 33 2 7 3"],
          [76, 0.9, "5 9 21 6 3 12"],
        ].map(([y, w, dash]) => (
          <path
            key={y}
            d={`M126 ${y}H${f1(Math.max(126, head - 4))}`}
            strokeWidth={w}
            strokeDasharray={dash}
          />
        ))}
      </g>
      <text x="300" y="50" className={s.label} fill="#ffe9da" opacity={1 - part(end, 0, 0.3)}>
        {label}
      </text>
      <circle cx="497" cy="44" r="290" fill="url(#slide-glow)" opacity={lit * flick} />
      <text
        x="262"
        y="65"
        className={s.label}
        fill="#ffe2b0"
        opacity={part(end, 0.35, 0.8)}
        style={{ fontSize: 32 }}
      >
        {done}
      </text>
      <circle cx={f1(head)} cy="66" r="74" fill="url(#slide-glow)" opacity={mine * 0.8 * flick} />
      {/* the candle, waiting at the end */}
      <path d="M482 70Q482 65 487 65H507Q512 65 512 70V112H482Z" fill="url(#slide-wax)" />
      <path
        d="M482 72Q487 78 488 90 490 95 492 88 493 77 500 76T512 71Q510 65 507 65H487Q482 65 482 72Z"
        fill="#fffdf7"
      />
      <path
        d="M497 66Q496 60 498 54"
        fill="none"
        stroke="#33211c"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <g
        transform={`translate(498 60) rotate(${f1(Math.sin(time * 4) * 2)}) scale(${(lit * 0.82).toFixed(3)} ${(lit * flick * 0.82).toFixed(3)})`}
      >
        <path d={flame} fill="url(#slide-flame)" />
        <path d={flame} fill="#fff6cf" transform="translate(0 -1) scale(.5)" />
      </g>
      <g
        transform={`translate(${f1(mx)} ${f1(66 + away * 6)}) rotate(${f1(-4 + v * 3 + away * 9)})`}
        opacity={1 - part(end, 0.75, 1) * 0.15}
      >
        <path d="M-104 3H-6V11H-104Z" fill="#1a0806" opacity=".4" />
        <path d="M-108-4.5H-4V4.5H-108Z" fill="url(#slide-stick)" />
        <path d="M-108-4.5L-112-1V7L-108 4.5Z" fill="#a87a43" />
        <path
          d={`M${f1(-4 - caught * 14)}-4.5H0V4.5H${f1(-4 - caught * 14)}Z`}
          fill="#33201a"
          opacity={caught}
        />
        <ellipse
          cx="2"
          cy="0"
          rx="12"
          ry="8.5"
          fill={mine > 0.4 || end > 0 ? "#40211c" : "#e23d2e"}
        />
        <ellipse cx="-1" cy="-3" rx="5" ry="2.2" fill="#fff" opacity=".4" />
        <g
          transform={`translate(4 2) rotate(${f1(lean)}) scale(${(mine * 0.86).toFixed(3)} ${(mine * flick * 0.86).toFixed(3)})`}
        >
          <path d={flame} fill="url(#slide-flame)" />
          <path d={flame} fill="#fff6cf" transform="translate(0 -1) scale(.5)" />
        </g>
        {end > 0.45 && (
          <path
            d="M4-10Q-4-22 5-32T3-54"
            fill="none"
            stroke="#d9cbd8"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity={0.55 * (1 - part(end, 0.7, 1))}
            transform={`translate(0 ${f1(-away * 12)})`}
          />
        )}
      </g>
      {/* sparks while it is being struck */}
      {[0, 1, 2, 3, 4].map((k) => {
        const life = (time * 2.6 + k * 0.21) % 1;
        const on = clamp(Math.abs(v) * 5) * part(p, 0.12, 0.35) * (1 - life) * (end > 0 ? 0 : 1);
        return (
          <circle
            key={k}
            cx={f1(head - 4 - life * (20 + k * 9))}
            cy={f1(70 - life * (28 - k * 13))}
            r={2.4 - life}
            fill="#ffd36b"
            opacity={on}
          />
        );
      })}
    </Frame>
  );
}

/* ---------- 4. a bolt that locks ---------- */

function Bolt({ p, end, label, done }: Props) {
  const tip = 130 + p * 378;
  const shake = Math.sin(end * 34) * (1 - part(end, 0, 0.7)) * 2.4 * (end > 0 ? 1 : 0);
  const screw = (x: number, y: number, a: number) => (
    <g transform={`translate(${x} ${y})`}>
      <circle r="5.5" cy="1" fill="#0e2a22" opacity=".45" />
      <circle r="5" fill="url(#slide-steel)" />
      <path d="M-3.5 0H3.5" stroke="#4c565b" strokeWidth="1.6" transform={`rotate(${a})`} />
    </g>
  );
  return (
    <Frame>
      <defs>
        <linearGradient id="slide-door" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3f8a72" />
          <stop offset="1" stopColor="#2b6b57" />
        </linearGradient>
        <linearGradient id="slide-steel" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f7fafa" />
          <stop offset=".3" stopColor="#d3dadb" />
          <stop offset=".62" stopColor="#98a3a6" />
          <stop offset="1" stopColor="#c4cccd" />
        </linearGradient>
        <linearGradient id="slide-keep" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e9eeee" />
          <stop offset=".5" stopColor="#b3bdbf" />
          <stop offset="1" stopColor="#7e898c" />
        </linearGradient>
        <radialGradient id="slide-knob" cx=".36" cy=".28" r=".8">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".4" stopColor="#cfd7d8" />
          <stop offset="1" stopColor="#5d696d" />
        </radialGradient>
        <clipPath id="slide-guide">
          <path d="M34 0H560V112H34Z" />
        </clipPath>
      </defs>
      <rect width="560" height="112" fill="url(#slide-door)" />
      <path d="M0 18H560M0 95H560" stroke="#1f5142" strokeWidth="1.5" opacity=".6" />
      <path d="M0 19.5H560M0 96.5H560" stroke="#7fbaa6" strokeWidth="1.2" opacity=".4" />
      <g transform={`translate(${f1(shake)} 0)`}>
        <rect x="58" y="32" width="444" height="48" rx="6" fill="#235746" />
        <path
          d="M58 38Q58 32 64 32H496Q502 32 502 38"
          fill="none"
          stroke="#143b2f"
          strokeWidth="2.5"
        />
        <text x="306" y="65" className={s.label} fill="#e6f5ec">
          {label}
        </text>
        <path d="M478 32H502V80H478Z" fill="#0c241c" />
        <g clipPath="url(#slide-guide)">
          <g transform={`translate(${f1(tip)} 0)`}>
            <path d="M-520 40H0Q8 42 8 58T0 84H-520Z" fill="#0b211a" opacity=".4" />
            <path d="M-520 35H-7Q0 35 0 42V70Q0 77-7 77H-520Z" fill="url(#slide-steel)" />
            <path d="M-520 38H-7" stroke="#fff" strokeWidth="1.8" opacity=".8" />
            <path d="M-6 37V75" stroke="#7d888b" strokeWidth="1.4" opacity=".7" />
            <text x="-246" y="65.5" className={s.label} fill="#fff" opacity=".85">
              {done}
            </text>
            <text x="-246" y="64.5" className={s.label} fill="#364146">
              {done}
            </text>
          </g>
        </g>
        {/* the strap it runs through, and the keeper that catches it */}
        {[
          [26, 24],
          [474, 40],
        ].map(([x, w]) => (
          <g key={x}>
            <rect x={x + 2} y="13" width={w} height="92" rx="7" fill="#0b211a" opacity=".4" />
            <rect x={x} y="9" width={w} height="94" rx="7" fill="url(#slide-keep)" />
            <path
              d={`M${x + 2.5} 31H${x + w - 2.5}M${x + 2.5} 82H${x + w - 2.5}`}
              stroke="#6b777a"
              strokeWidth="1.4"
              opacity=".7"
            />
            <path d={`M${x + 2} 14V98`} stroke="#fff" strokeWidth="1.6" opacity=".55" />
            {screw(x + w / 2, 20, x)}
            {screw(x + w / 2, 92, x + 40)}
          </g>
        ))}
        <circle cx="494" cy="56" r="7.5" fill="#59656a" />
        <circle cx="494" cy="56" r="5.8" fill={end > 0.08 ? "#e4452f" : "#3fc48a"} />
        <g transform={`translate(${f1(tip - 59)} 56)`}>
          <ellipse cx="3" cy="9" rx="28" ry="27" fill="#0b211a" opacity=".42" />
          <circle r="27" fill="url(#slide-knob)" />
          <circle r="26.3" fill="none" stroke="#4d595d" strokeWidth="1.2" opacity=".7" />
          <ellipse
            cx="-8"
            cy="-11"
            rx="10"
            ry="6"
            fill="#fff"
            opacity=".75"
            transform="rotate(-32 -8 -11)"
          />
        </g>
      </g>
    </Frame>
  );
}

/* ---------- 5. a stamp for a letter ---------- */

const perforation = (() => {
  let d = "M-29-36";
  const side = (n: number, dx: number, dy: number) => {
    for (let i = 0; i < n; i++)
      d += `l${dx * 2.2} ${dy * 2.2}a2.5 2.5 0 0 0 ${dx * 5} ${dy * 5}l${dx * 2.2} ${dy * 2.2}`;
  };
  side(6, 1.028, 0);
  side(8, 0, 0.957);
  side(6, -1.028, 0);
  side(8, 0, -0.957);
  return `${d}Z`;
})();

function Stamp({ p, end, v, label, done }: Props) {
  const x = 62 + p * 416;
  const hit = part(end, 0.12, 0.34);
  const press = Math.sin(Math.PI * part(end, 0.24, 0.55));
  const ink = end > 0.33 ? 1 : 0;
  const stripes = Array.from({ length: 24 }, (_, i) => i * 28 - 14);
  return (
    <Frame>
      <defs>
        <clipPath id="slide-trail">
          <rect
            width={f1(Math.max(0, x - (1 - part(p, 0, 0.1)) * 90) + 520 * out(end))}
            height="112"
          />
        </clipPath>
        <linearGradient id="slide-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2d6f8f" />
          <stop offset="1" stopColor="#f3a27c" />
        </linearGradient>
      </defs>
      <rect width="560" height="112" fill="#fbf4e6" />
      <path d="M0 0L280 70 560 0" fill="none" stroke="#e6dac3" strokeWidth="2" />
      <g
        transform="translate(478 56)"
        fill="none"
        stroke="#b9a988"
        strokeWidth="1.6"
        strokeDasharray="5 4"
      >
        <rect x="-28" y="-35" width="56" height="70" rx="2" />
      </g>
      <text x="280" y="65" className={s.label} fill="#4a4036">
        {label}
      </text>
      {/* behind the stamp the plain paper has become an airmail envelope */}
      <g clipPath="url(#slide-trail)">
        <rect width="560" height="112" fill="#e3eef6" />
        {[0, 100].map((y) => (
          <g key={y}>
            {stripes.map((q, i) => (
              <path key={q} d={`M${q} ${y}h15l-7 12h-15z`} fill={i % 2 ? "#2f66ad" : "#dd4a3a"} />
            ))}
          </g>
        ))}
        <g stroke="#a9c0d3" strokeWidth="2" opacity={1 - part(end, 0.3, 0.5)}>
          <path d="M104 44H284M104 68H236" />
        </g>
        <text
          x="206"
          y="66"
          className={s.label}
          fill="#24467c"
          opacity={part(end, 0.35, 0.6)}
          style={{ fontSize: 32 }}
        >
          {done}
        </text>
      </g>
      <g
        transform={`translate(${f1(x)} ${f1(56 - (1 - part(end, 0, 0.2)) * 2)}) rotate(${f1(-5 + p * 5 + v * 10)}) scale(${(1.03 - press * 0.05).toFixed(3)})`}
      >
        <path
          d={perforation}
          fill="#6b5636"
          opacity={0.3 - part(end, 0, 0.2) * 0.12}
          transform={`translate(2 ${f1(5 - part(end, 0, 0.2) * 3.5)})`}
        />
        <path d={perforation} fill="#fffdf8" stroke="#a99a7d" strokeWidth=".8" />
        <rect x="-23" y="-30" width="46" height="60" fill="url(#slide-sky)" />
        <circle cx="8" cy="0" r="9" fill="#ffe2a8" />
        <path d="M-23 14Q-12 4-2 12T23 8V30H-23Z" fill="#24506b" />
        <path d="M-23 23Q-6 13 23 22V30H-23Z" fill="#173a50" />
        <path
          d="M-16-13q5-6 8 0 4-6 9-1"
          fill="none"
          stroke="#fff"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <text x="-19" y="-19" className={s.value} fill="#fff">
          45
        </text>
      </g>
      {/* the postmark comes down */}
      {end > 0.12 && (
        <g
          transform={`translate(420 56) rotate(-11) scale(${(1.9 - out(hit) * 0.9).toFixed(3)})`}
          fill="none"
          stroke="#262a3b"
          strokeWidth="2.6"
          opacity={ink ? 0.86 : hit * 0.35}
        >
          <circle r="31" />
          <circle r="20.5" strokeWidth="1.6" />
          <path d="M-13-4H13M-13 4H13" strokeWidth="2.2" />
          {[-18, -6, 6, 18].map((y) => (
            <path
              key={y}
              d={`M${f1(Math.sqrt(31 * 31 - y * y) + 1)} ${y}q9-7 18 0t18 0 18 0 18 0`}
            />
          ))}
        </g>
      )}
    </Frame>
  );
}

/* ---------- 6. a curtain that opens ---------- */

const FOLDS = 13;

function Curtain({ p, end, v, label, done }: Props) {
  const x = 40 + p * 396;
  const wide = 566 - x;
  const fold = wide / FOLDS;
  const squeeze = wide / 526;
  const light = out(part(end, 0.08, 0.5));
  const moon = pop(part(end, 0.12, 0.95));
  // The hem swings behind the hand.
  const hem = Array.from({ length: FOLDS }, (_, i) => {
    const a = x + i * fold;
    const drag = -v * 16 * (1 - i / FOLDS);
    return `Q${f1(a + fold / 2 + drag)} ${f1(111 + Math.sin(i * 1.7) * 2)} ${f1(a + fold + drag)} ${f1(104 - (i % 2) * 2)}`;
  }).join("");
  return (
    <Frame>
      <defs>
        <linearGradient id="slide-fold" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#6d0f3a" />
          <stop offset=".3" stopColor="#c12a63" />
          <stop offset=".48" stopColor="#dd4a7f" />
          <stop offset=".7" stopColor="#a81d52" />
          <stop offset="1" stopColor="#650d35" />
        </linearGradient>
        <linearGradient id="slide-pelmet" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3c041d" stopOpacity=".65" />
          <stop offset=".3" stopColor="#3c041d" stopOpacity="0" />
          <stop offset="1" stopColor="#3c041d" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id="slide-gold" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff0bd" />
          <stop offset=".4" stopColor="#ecbf5c" />
          <stop offset="1" stopColor="#b67d26" />
        </linearGradient>
        <radialGradient id="slide-spot" cx=".5" cy="1" r="1">
          <stop offset="0" stopColor="#fff3c9" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff3c9" stopOpacity="0" />
        </radialGradient>
        <clipPath id="slide-drape">
          <path d={`M${f1(x)} 0V60L${f1(x - v * 16)} 104${hem}L570 104V0Z`} />
        </clipPath>
      </defs>
      {/* the stage behind */}
      <rect width="560" height="112" fill="#1f2350" />
      <path d="M0 74Q70 48 150 70T330 62 560 72V112H0Z" fill="#2c3270" />
      <path d="M0 92H560V112H0Z" fill="#8a5a3c" />
      <path d="M0 92H560" stroke="#c08a5f" strokeWidth="2" />
      {[60, 118, 196, 262, 338, 402].map((q, i) => (
        <circle
          key={q}
          cx={q}
          cy={16 + ((i * 17) % 34)}
          r={i % 2 ? 1.6 : 2.3}
          fill="#fff4cf"
          opacity={0.4 + light * 0.6}
        />
      ))}
      <path d="M150-10H290L392 112H48Z" fill="url(#slide-spot)" opacity={light * 0.42} />
      <ellipse cx="220" cy="101" rx="176" ry="10" fill="#ffe9b0" opacity={light * 0.75} />
      <g
        transform={`translate(74 ${f1(-46 + clamp(moon, 0, 1.2) * 88)}) rotate(${f1(Math.sin(end * 9) * (1 - end) * 16)} 0 -60)`}
      >
        <path d="M0-120V-22" stroke="#cfd2ee" strokeWidth="1.4" />
        <path d="M7-23A24 24 0 1 0 23 8 19 19 0 0 1 7-23Z" fill="#ffd970" />
      </g>
      <text
        x="238"
        y="66"
        className={s.label}
        fill={light > 0.5 ? "#fff" : "#c9cdf0"}
        style={{ fontSize: 33 }}
      >
        {done}
      </text>
      <rect x={f1(x - 16)} width="26" height="112" fill="#0a0c26" opacity=".28" />
      <g clipPath="url(#slide-drape)">
        {Array.from({ length: FOLDS }, (_, i) => (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: folds keep their place
            key={i}
            x={f1(x + i * fold - 0.4)}
            width={f1(fold + 0.8)}
            height="116"
            fill="url(#slide-fold)"
          />
        ))}
        <rect x={f1(x)} width={f1(wide)} height="112" fill="url(#slide-pelmet)" />
        <g
          transform={`translate(${f1(x + wide * 0.52)} 65) scale(${squeeze.toFixed(3)} 1)`}
          opacity={1 - part(p, 0.55, 0.85)}
        >
          <text className={s.label} fill="#4a0625" y="1.5">
            {label}
          </text>
          <text className={s.label} fill="#ffe7b8">
            {label}
          </text>
        </g>
        <path
          d={`M${f1(x)} 97H560`}
          stroke="url(#slide-gold)"
          strokeWidth="4"
          strokeDasharray="5 2"
        />
      </g>
      {/* rope and tassel: this is what you hold */}
      <g transform={`translate(${f1(x + 14)} 46)`}>
        <path
          d="M-15-46Q-13-20 0-4"
          fill="none"
          stroke="#7c4d10"
          strokeWidth="6"
          opacity=".5"
          transform="translate(2 3)"
        />
        <path d="M-15-46Q-13-20 0-4" fill="none" stroke="url(#slide-gold)" strokeWidth="6" />
        <path
          d="M-15-46Q-13-20 0-4"
          fill="none"
          stroke="#a36c1c"
          strokeWidth="6"
          strokeDasharray="1.5 4.5"
          opacity=".7"
        />
        <g transform={`rotate(${f1(v * 34)} 0 -4)`}>
          <path
            d="M-15 14L-19 50Q0 58 19 50L15 14Z"
            fill="#3c041d"
            opacity=".4"
            transform="translate(3 4)"
          />
          <path d="M-13 12L-18 47Q0 55 18 47L13 12Z" fill="url(#slide-gold)" />
          <path
            d="M-9 16L-12.5 48M-4.5 16L-6 50M0 16V51M4.5 16L6 50M9 16L12.5 48"
            stroke="#94631a"
            strokeWidth="1.5"
            opacity=".75"
          />
          <rect x="-14" y="9" width="28" height="8" rx="4" fill="#d9a23c" stroke="#94631a" />
          <circle r="14.5" cy="-1" fill="url(#slide-gold)" stroke="#94631a" />
          <path
            d="M-8-7Q-3-12 5-10"
            stroke="#fff"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
            opacity=".8"
          />
        </g>
      </g>
    </Frame>
  );
}

export const scenes = {
  kettle: Kettle,
  plug: Plug,
  match: Match,
  bolt: Bolt,
  stamp: Stamp,
  curtain: Curtain,
};
