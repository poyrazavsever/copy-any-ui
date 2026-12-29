"use client";

import { type ReactNode, useState } from "react";
import type { Fabric } from "./data";
import { clothFill } from "./fabrics";
import { useShop } from "./shop";
import s from "./upholsterer.module.css";

/** A square seat, 360 units a side, seen from the corner above. */
const SIDE = 360;
const at = (x: number, y: number, z = 0) =>
  [360 + (x - y) * 0.86, 170 + (x + y - SIDE) * 0.42 - z] as const;
const pt = (x: number, y: number, z = 0) =>
  at(x, y, z)
    .map((n) => n.toFixed(1))
    .join(" ");
const quad = (x0: number, y0: number, x1: number, y1: number, z = 0) =>
  `M${pt(x0, y0, z)}L${pt(x1, y0, z)}L${pt(x1, y1, z)}L${pt(x0, y1, z)}Z`;

/** Top and visible side of a cushion with round corners. */
function slab(h: number, r: number, z = 0) {
  const points: (readonly [number, number])[] = [];
  const corners = [
    [SIDE - r, SIDE - r, 0],
    [r, SIDE - r, 90],
    [r, r, 180],
    [SIDE - r, r, 270],
  ];
  for (const [cx, cy, from] of corners)
    for (let i = 0; i <= 8; i++) {
      const a = ((from + (i * 90) / 8) * Math.PI) / 180;
      points.push(at(cx + r * Math.cos(a), cy + r * Math.sin(a), z + h));
    }
  const text = (p: readonly [number, number], dy = 0) =>
    `${p[0].toFixed(1)} ${(p[1] + dy).toFixed(1)}`;
  const xs = points.map((p) => p[0]);
  const right = points[xs.indexOf(Math.max(...xs))];
  const left = points[xs.indexOf(Math.min(...xs))];
  // Of all points, the front edge is what lies below the line between the outermost two.
  const front = points
    .filter((p) => p[1] >= Math.max(left[1], right[1]) - 0.5)
    .sort((a, b) => b[0] - a[0]);
  const edge = `M${front.map((p) => text(p)).join("L")}`;
  return {
    top: `M${points.map((p) => text(p)).join("L")}Z`,
    side: `${edge}L${[...front]
      .reverse()
      .map((p) => text(p, h))
      .join("L")}Z`,
    edge,
    hem: `M${front.map((p) => text(p, h)).join("L")}`,
  };
}

const COVER = slab(30, 46);
const WADDING = slab(34, 56);
const STUFFING = slab(58, 50);
const FRAME = slab(40, 10);

const CURLS = [
  [60, 70],
  [130, 50],
  [210, 80],
  [290, 60],
  [80, 150],
  [170, 140],
  [250, 160],
  [310, 130],
  [50, 230],
  [140, 220],
  [220, 240],
  [300, 220],
  [90, 300],
  [180, 310],
  [260, 300],
  [320, 300],
];

function Coil({ x, y }: { x: number; y: number }) {
  const [cx, cy] = at(x, y);
  const rings = [0, 1, 2, 3, 4, 5].map((i) => ({
    i,
    rx: [34, 28, 23, 23, 28, 34][i],
    y: cy - i * 15,
  }));
  return (
    <g fill="none" strokeWidth="6">
      {rings.map((r, n) => (
        <g key={r.i}>
          <ellipse cx={cx} cy={r.y} rx={r.rx} ry={r.rx * 0.46} stroke="#59636a" />
          <path
            d={`M${cx - r.rx} ${r.y}A${r.rx} ${(r.rx * 0.46).toFixed(2)} 0 0 0 ${cx + r.rx} ${r.y}${
              rings[n + 1] ? `L${cx + rings[n + 1].rx} ${rings[n + 1].y}` : ""
            }`}
            stroke="#98a4aa"
          />
        </g>
      ))}
    </g>
  );
}

const STRAPS = [62, 142, 222, 302];

const drawings: ((fabric: Fabric, foam: boolean) => ReactNode)[] = [
  (fabric) => (
    <>
      <path d={COVER.side} fill={fabric.ground} />
      <path d={COVER.side} fill="#120a06" fillOpacity=".24" />
      <path d={COVER.top} fill={clothFill(fabric, "iso")} />
      <g fill="none" stroke={fabric.pipe} strokeWidth="8" strokeLinecap="round">
        <path d={COVER.top} />
        <path d={COVER.hem} />
      </g>
    </>
  ),
  () => (
    <>
      <path d={WADDING.side} fill="#d3d5c8" />
      <path d={WADDING.top} fill="#fbfbf7" />
      <path d={WADDING.edge} fill="none" stroke="#e9eae0" strokeWidth="10" strokeLinecap="round" />
    </>
  ),
  (_, foam) =>
    foam ? (
      <>
        <path d={STUFFING.side} fill="#c79b2c" />
        <path d={STUFFING.top} fill="#edc552" />
        <g fill="#c79b2c">
          {CURLS.map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={at(x, y, 58)[0]} cy={at(x, y, 58)[1]} rx="6" ry="3" />
          ))}
        </g>
      </>
    ) : (
      <>
        <path d={STUFFING.side} fill="#2c1b13" />
        <path d={STUFFING.top} fill="#4a3024" />
        <g fill="none" stroke="#8b6650" strokeWidth="2.500" strokeLinecap="round">
          {CURLS.map(([x, y], i) => (
            <path
              key={`${x}-${y}`}
              d="M-34 4C-20 -16 8 -14 4 2S-22 10 -12 -4S28 -18 36 4"
              transform={`translate(${pt(x, y, 58)}) rotate(${(i * 47) % 180}) scale(1 .7)`}
            />
          ))}
        </g>
      </>
    ),
  () => (
    <>
      {[62, 180, 298].flatMap((y) =>
        [62, 180, 298].map((x) => <Coil key={`${x}-${y}`} x={x} y={y} />),
      )}
    </>
  ),
  () => (
    <>
      <path
        d={`M${pt(38, 38, 40)}L${pt(322, 38, 40)}L${pt(322, 38, 6)}L${pt(38, 38, 6)}Z`}
        fill="#8a5b2f"
      />
      <path
        d={`M${pt(38, 38, 40)}L${pt(38, 322, 40)}L${pt(38, 322, 6)}L${pt(38, 38, 6)}Z`}
        fill="#74491f"
      />
      <path d={FRAME.side} fill="#a87440" />
      <path fillRule="evenodd" d={`${FRAME.top}${quad(38, 38, 322, 322, 40)}`} fill="#dcae74" />
      <g fill="#efe3c4" stroke="#a8132f" strokeWidth="2">
        {STRAPS.map((v) => (
          <path key={v} d={quad(14, v - 24, 346, v + 24, 42)} />
        ))}
        {STRAPS.map((v) => (
          <path key={v} d={quad(v - 24, 14, v + 24, 346, 42)} />
        ))}
        {STRAPS.flatMap((x, i) =>
          STRAPS.filter((_, j) => (i + j) % 2 === 0).map((y) => (
            <path key={`${x}-${y}`} d={quad(x - 27, y - 24, x + 27, y + 24, 42)} stroke="none" />
          )),
        )}
        {STRAPS.flatMap((x, i) =>
          STRAPS.filter((_, j) => (i + j) % 2 === 0).map((y) => (
            <path
              key={`${x}-${y}`}
              fill="none"
              d={`M${pt(x - 27, y - 24, 42)}L${pt(x + 27, y - 24, 42)}M${pt(x - 27, y + 24, 42)}L${pt(x + 27, y + 24, 42)}`}
            />
          )),
        )}
      </g>
    </>
  ),
];

/** Height of each layer in the drawing, from the cloth down. */
const TOPS = [40, 158, 282, 452, 560];

export function Layers() {
  const { fabric, filling } = useShop();
  const [open, setOpen] = useState(0);
  const foam = filling === "foam";
  const layers = [
    {
      name: "Cloth",
      text: `${fabric.full}, cut so the pattern runs down the back and over the seat.`,
    },
    { name: "Wadding", text: "Soft cotton. It stops the filling working through the cloth." },
    foam
      ? {
          name: "Foam",
          text: "One block, cut to the frame. Quick to fit and springy from day one.",
        }
      : {
          name: "Horsehair",
          text: "Teased by hand and stitched to a firm edge. This is most of the work.",
        },
    {
      name: "Springs",
      text: "Nine steel coils, tied to each other with cord so they move as one.",
    },
    {
      name: "Webbing",
      text: "Woven straps, stretched across a beech frame. When a seat sags, look here first.",
    },
  ];

  return (
    <section className={s.layers} id="inside" aria-labelledby="inside-title">
      <h2 id="inside-title">Five layers down</h2>
      <svg viewBox="0 24 720 872" className={s.stack} aria-hidden="true">
        {[...drawings.keys()].reverse().map((i) => (
          <g key={layers[i].name} transform={`translate(0 ${TOPS[i]})`}>
            <g className={s.layer} data-peeled={i < open || undefined}>
              {drawings[i](fabric, foam)}
            </g>
          </g>
        ))}
      </svg>
      <fieldset className={s.layerList}>
        <legend>Peel the seat back to</legend>
        {layers.map((l, i) => (
          <label key={l.name}>
            <input type="radio" name="layer" checked={open === i} onChange={() => setOpen(i)} />
            <b>{l.name}</b>
            <span>{l.text}</span>
          </label>
        ))}
      </fieldset>
    </section>
  );
}
