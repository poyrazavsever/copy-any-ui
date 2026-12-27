import type { ReactNode } from "react";
import type { Bar, Cast } from "./show";

/**
 * The painted pieces, drawn from the bar (y = 0) downwards. `lines` is where the ropes hold it,
 * `shape` the outline shown while a cue stands by, `glow` what gives light of its own.
 */
type Piece = {
  bar: [number, number];
  lines: number[];
  art: ReactNode;
  shape: string;
  glow?: ReactNode;
};

const lamps = [
  { x: 132, y: 34, c: "#ffb347" },
  { x: 226, y: 62, c: "#ff7fa3" },
  { x: 322, y: 40, c: "#ffe9c4" },
  { x: 436, y: 68, c: "#ffb347" },
  { x: 532, y: 36, c: "#ff7fa3" },
  { x: 628, y: 58, c: "#ffe9c4" },
];

const houses = [
  { x: 70, w: 92, h: 104, roof: 34, wall: "#c9a9c4", top: "#7b4a78" },
  { x: 162, w: 70, h: 136, roof: 26, wall: "#e7c9b8", top: "#a5556b" },
  { x: 232, w: 108, h: 88, roof: 42, wall: "#a9b8d6", top: "#54618f" },
  { x: 340, w: 64, h: 126, roof: 30, wall: "#eadbe0", top: "#7b4a78" },
  { x: 404, w: 96, h: 98, roof: 30, wall: "#dba6a6", top: "#8c4260" },
  { x: 500, w: 74, h: 142, roof: 30, wall: "#bcc7dd", top: "#54618f" },
  { x: 574, w: 116, h: 92, roof: 44, wall: "#e7c9b8", top: "#a5556b" },
];
const floor = 182;
const panes = houses.flatMap((h, k) =>
  Array.from({ length: Math.floor(h.w / 32) }, (_, i) => ({
    x: h.x + h.w / 2 + (i - (Math.floor(h.w / 32) - 1) / 2) * 30 - 7,
    y: floor - h.h + 18,
    lit: (k * 3 + i * 2) % 4 !== 1,
  })),
);

const crest = (y: number, from: number, step: number, deep: number) => {
  let d = `M70 62V${y}`;
  for (let x = 70 - from; x < 690; x += step)
    d += `Q${x + step * 0.62} ${y - deep} ${Math.min(690, x + step)} ${y}`;
  return `${d}V62Z`;
};

export const pieces: Record<Bar, Piece> = {
  moon: {
    bar: [424, 576],
    lines: [446, 554],
    shape: "M438 76a62 62 0 1 0 124 0a62 62 0 1 0-124 0Z",
    art: (
      <>
        <circle cx="500" cy="76" r="62" fill="#f7efd9" />
        <path
          fill="#ddd0c4"
          d="M470 44a13 13 0 1 0 .1 0ZM520 78a18 18 0 1 0 .1 0ZM480 96a8 8 0 1 0 .1 0ZM531 44a7 7 0 1 0 .1 0Z"
        />
      </>
    ),
    glow: <circle cx="500" cy="76" r="150" fill="url(#cue-moon)" />,
  },
  roofs: {
    bar: [70, 690],
    lines: [120, 380, 640],
    shape: `M70 ${floor}${houses
      .map(
        (h) =>
          `V${floor - h.h}L${h.x + h.w / 2} ${floor - h.h - h.roof}L${h.x + h.w} ${floor - h.h}`,
      )
      .join("")}V${floor}Z`,
    art: (
      <>
        {houses.map((h) => (
          <g key={h.x}>
            <path fill={h.wall} d={`M${h.x} ${floor}v${-h.h}h${h.w}v${h.h}Z`} />
            <path
              fill={h.top}
              d={`M${h.x - 4} ${floor - h.h + 2}L${h.x + h.w / 2} ${floor - h.h - h.roof}L${h.x + h.w + 4} ${floor - h.h + 2}Z`}
            />
            <path
              fill="#4d2c4b"
              d={`M${h.x + h.w / 2 - 9} ${floor}v-26a9 9 0 0 1 18 0v26Z`}
              opacity=".55"
            />
          </g>
        ))}
        {panes.map((p) => (
          <rect
            key={`${p.x}-${p.y}`}
            x={p.x}
            y={p.y}
            width="14"
            height="20"
            rx="2"
            fill="#5b3a63"
          />
        ))}
      </>
    ),
    glow: panes
      .filter((p) => p.lit)
      .map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="14" height="20" rx="2" fill="#ffbf5e" />
      )),
  },
  kitchen: {
    bar: [104, 456],
    lines: [130, 280, 430],
    shape: "M110 0H450V218H110Z",
    art: (
      <>
        <path fill="#e3b3ae" d="M110 0H450V218H110Z" />
        <path fill="#c98d92" d="M110 158H450V218H110Z" />
        <rect x="142" y="34" width="104" height="92" rx="4" fill="#f6e7da" />
        <path
          fill="#6d7fb0"
          d="M150 42h40v34h-40ZM198 42h40v34h-40ZM150 84h40v34h-40ZM198 84h40v34h-40Z"
        />
        <path fill="#8c4260" d="M280 66H424v7H280Z" />
        <path
          fill="#f6e7da"
          d="M292 66V46q0-6 6-6h8q6 0 6 6v20ZM322 66V52h20v14ZM352 66q-6-14 2-26h10q8 12 2 26ZM386 66V44h26v22Z"
        />
        <path
          fill="none"
          stroke="#8c4260"
          strokeWidth="4"
          strokeLinecap="round"
          d="M300 73v14M340 73v10M384 73v16"
        />
        <path fill="#8c4260" d="M286 88h28a14 14 0 0 1-28 0ZM372 90h24v16h-24ZM332 84h16v26h-16Z" />
        <path fill="#5b3a63" d="M296 138H430v80H296Z" />
        <path fill="#7b4a78" d="M290 132H436v9H290Z" />
        <path fill="#3b2342" d="M314 156h46v42h-46Z" />
        <circle cx="386" cy="166" r="5" fill="#e3b3ae" />
        <circle cx="406" cy="166" r="5" fill="#e3b3ae" />
        <path fill="#f6e7da" d="M334 132v-12h34v12ZM368 124q14-2 14-10h-6q-2 5-8 5Z" />
      </>
    ),
    glow: (
      <>
        <rect x="314" y="156" width="46" height="42" fill="#ff8a3c" />
        <circle cx="337" cy="177" r="80" fill="url(#cue-fire)" />
      </>
    ),
  },
  boat: {
    bar: [236, 486],
    lines: [262, 460],
    shape: "M236 138H480Q470 200 430 200H284Q246 192 236 138ZM394 8V98H296Q358 66 394 8Z",
    art: (
      <>
        <path fill="#6b3d52" d="M398 0h8v144h-8Z" />
        <path fill="#f3e6e4" d="M394 6V98H296Q358 66 394 6Z" />
        <path fill="#d98a8f" d="M394 46V72H345Q366 60 376 46Z" />
        <path fill="#dfc5cf" d="M410 18Q444 58 458 98H410Z" />
        <path fill="#a5405f" d="M236 138H480Q470 202 430 202H284Q246 194 236 138Z" />
        <path fill="#f3e6e4" d="M236 138H480L478 150H239Z" />
        <path fill="none" stroke="#7d2c4a" strokeWidth="3" d="M246 166H471M256 183H463" />
      </>
    ),
    glow: (
      <>
        <path d="M470 118v20" stroke="#ffbf5e" strokeWidth="2" />
        <circle cx="470" cy="116" r="7" fill="#ffd58a" />
        <circle cx="470" cy="116" r="48" fill="url(#cue-fire)" />
      </>
    ),
  },
  waves: {
    bar: [70, 690],
    lines: [100, 380, 660],
    shape: `${crest(22, 0, 62, 20)}`,
    art: (
      <>
        <path fill="#8fa3cf" d={crest(18, 30, 62, 18)} />
        <path fill="#6478b4" d={crest(32, 0, 62, 20)} />
        <path fill="#4c5c9b" d={crest(48, 40, 62, 18)} />
      </>
    ),
  },
  lanterns: {
    bar: [96, 664],
    lines: [120, 380, 640],
    shape: lamps.map((l) => `M${l.x - 19} ${l.y + 22}a19 22 0 1 0 38 0a19 22 0 1 0-38 0Z`).join(""),
    art: lamps.map((l) => (
      <g key={l.x} transform={`translate(${l.x} ${l.y})`}>
        <path stroke="#e9dbe6" strokeWidth="1.5" d={`M0 ${-l.y}V0`} />
        <ellipse cy="22" rx="19" ry="22" fill={l.c} />
        <path fill="#5b3a63" d="M-8-2H8v4H-8ZM-8 42H8v4H-8Z" />
      </g>
    )),
    glow: lamps.map((l) => (
      <g key={l.x} transform={`translate(${l.x} ${l.y + 22})`}>
        <ellipse rx="19" ry="20" fill={l.c} opacity=".75" />
        <circle r="62" fill="url(#cue-fire)" />
      </g>
    )),
  },
};

/** The company, drawn standing on y = 0. */
export const figures: Record<Cast, ReactNode> = {
  edda: (
    <>
      <path fill="#4b2a4d" d="M-11-12h9V0h-12q0-4 3-5ZM2-12h9v7q3 1 3 5H2Z" />
      <path fill="#f4c54a" d="M-10-68Q0-74 10-68L18-10H-18Z" />
      <path fill="#d79f2c" d="M-1-68H2V-10H-1Z" />
      <path fill="#f4c54a" d="M-9-66L-20-34L-13-31L-4-54ZM9-66L20-34L13-31L4-54Z" />
      <circle cy="-78" r="9" fill="#eab59a" />
      <path fill="#f4c54a" d="M-17-79Q-10-94 0-94T17-79Q0-86-17-79Z" />
    </>
  ),
  pim: (
    <>
      <path fill="#54618f" d="M-9-30H9L10-4H2L0-20L-2-4H-10Z" />
      <path fill="#4b2a4d" d="M-11-5h9v5h-12ZM2-5h9l3 5H2Z" />
      <path fill="#f3e6e4" d="M-8-52Q0-56 8-52L10-28H-10Z" />
      <path stroke="#c94f6d" strokeWidth="3.4" d="M-9-46H9M-9.6-39H9.6M-10-32H10" />
      <circle cy="-61" r="8" fill="#b97a5f" />
      <path fill="#c94f6d" d="M-9-62Q-9-72 0-72T9-62Z" />
    </>
  ),
  master: (
    <>
      <path fill="#3b2342" d="M-12-44H12L11-5H2L0-34L-2-5H-11Z" />
      <path fill="#2c1a33" d="M-13-6h11v6h-14ZM2-6h11l3 6H2Z" />
      <path fill="#54618f" d="M-12-76Q0-82 12-76L15-36H-15Z" />
      <path fill="#54618f" d="M-10-76L-21-42L-13-39L-5-60ZM10-76L21-42L13-39L5-60Z" />
      <path fill="#f4c54a" d="M-5-66h3v3h-3ZM2-66h3v3H2ZM-5-56h3v3h-3ZM2-56h3v3H2Z" />
      <circle cy="-87" r="9" fill="#8d5a45" />
      <path fill="#f3e6e4" d="M-12-94Q-10-103 0-103T12-94Z" />
      <path fill="#2c1a33" d="M-11-94H11V-90H-11Z" />
    </>
  ),
};
