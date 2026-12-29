"use client";

/**
 * The plants, drawn in centimetres: x is 0 at the stem, y is 0 at the ground and negative upwards.
 * One <symbol> each, reused everywhere with <use href="#gc-...">.
 */
import type { ReactNode } from "react";
import { PLANTS, type PlantId } from "./plants";

const RAD = Math.PI / 180;
const n = (v: number) => Math.round(v * 10) / 10;
const at = (x: number, y: number) => `${n(x)} ${n(y)}`;

/** A pointed leaf that starts at x, y. Angle 0 is up, 90 is right. */
function leaf(x: number, y: number, angle: number, long: number, wide: number, belly = 0.3) {
  const dx = Math.sin(angle * RAD);
  const dy = -Math.cos(angle * RAD);
  const p = (along: number, side: number) =>
    at(x + dx * along * long - dy * side * wide, y + dy * along * long + dx * side * wide);
  return `M${at(x, y)}C${p(belly, 0.68)} ${p(0.75, 0.5)} ${p(1, 0)} ${p(0.75, -0.5)} ${p(belly, -0.68)} ${at(x, y)}Z`;
}

/** A tapering blade that bends once. */
function blade(x0: number, x1: number, y1: number, cx: number, cy: number, w: number) {
  return `M${at(x0 - w / 2, 0)}Q${at(cx - w / 2, cy)} ${at(x1, y1)}Q${at(cx + w / 2, cy + w / 2)} ${at(x0 + w / 2, 0)}Z`;
}

function dot(x: number, y: number, r: number) {
  return `M${at(x - r, y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;
}

function flower(x: number, y: number, r: number, petals: number, wide: number, turn = 0) {
  return Array.from({ length: petals }, (_, i) =>
    leaf(x, y, turn + (i * 360) / petals, r, r * wide, 0.6),
  ).join("");
}

function each<T>(list: T[], draw: (item: T, i: number) => string) {
  return list.map(draw).join("");
}

function spread(count: number) {
  return Array.from({ length: count }, (_, i) => (count === 1 ? 0 : (i / (count - 1)) * 2 - 1));
}

function Stems({ d, color, w = 0.9 }: { d: string; color: string; w?: number }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
}

const DEEP = "#3f5426";
const MOSS = "#5f7a32";
const FRESH = "#8aa04a";

function lavender() {
  const tips = spread(17).map((t, i) => ({
    x: t * 26,
    y: -(46 - 15 * t * t) + (i % 2) * 6,
    a: t * 32,
  }));
  return (
    <>
      <path d={each(spread(19), (t) => leaf(t * 8, 0, t * 72, 30, 3.4))} fill="#73866c" />
      <Stems
        d={each(tips, (p) => `M${n(p.x * 0.25)} -8Q${at(p.x * 0.6, -26)} ${at(p.x, p.y)}`)}
        color="#8f9f86"
      />
      <path d={each(spread(13), (t) => leaf(t * 6, 0, t * 66, 24, 3))} fill="#9aab90" />
      <path d={each(tips, (p) => leaf(p.x, p.y + 1, p.a * 0.6, 14, 5, 0.4))} fill="#6a4a9e" />
      <path d={each(tips, (p) => leaf(p.x, p.y + 1, p.a * 0.6 - 9, 10, 2, 0.4))} fill="#9478c4" />
    </>
  );
}

function sedum() {
  const heads = [
    { x: -17, y: -45, r: 8 },
    { x: 17, y: -46, r: 8 },
    { x: -8, y: -53, r: 9 },
    { x: 9, y: -54, r: 9 },
    { x: 0, y: -48, r: 9 },
  ];
  return (
    <>
      <Stems
        d={each(heads, (h) => `M${n(h.x * 0.3)} 0Q${at(h.x * 0.6, -20)} ${at(h.x, h.y)}`)}
        color="#7d9250"
        w={1.8}
      />
      <path
        d={each(heads, (h) =>
          each([0.25, 0.45, 0.65, 0.84], (k) => {
            const x = h.x * (0.3 + 0.7 * k);
            return leaf(x, h.y * k, -62, 11, 7, 0.5) + leaf(x, h.y * k, 62, 11, 7, 0.5);
          }),
        )}
        fill="#8ea35c"
      />
      {heads.map((h) => (
        <g key={h.x}>
          <path
            d={`M${at(h.x - h.r - 2, h.y + 1)}Q${at(h.x - h.r, h.y - 6)} ${at(h.x, h.y - 6)}T${at(h.x + h.r + 2, h.y + 1)}Q${at(h.x, h.y + 5)} ${at(h.x - h.r - 2, h.y + 1)}Z`}
            fill="#b04474"
          />
          <path
            d={each(spread(6), (t) => dot(h.x + t * h.r, h.y - 3.4 + t * t * 3, 1.7))}
            fill="#dc83a8"
          />
        </g>
      ))}
    </>
  );
}

function coneflower() {
  const heads = [
    { x: -17, y: -62, r: 9 },
    { x: -7, y: -80, r: 10 },
    { x: 6, y: -66, r: 9 },
    { x: 15, y: -76, r: 10 },
  ];
  return (
    <>
      <path
        d={each(spread(9), (t) => leaf(t * 5, 0, t * 58, 32 - Math.abs(t) * 6, 9))}
        fill={DEEP}
      />
      <Stems
        d={each(heads, (h) => `M${n(h.x * 0.2)} 0Q${at(h.x * 0.5, h.y * 0.5)} ${at(h.x, h.y)}`)}
        color={MOSS}
        w={1.3}
      />
      <path
        d={
          each(heads, (h, i) => leaf(h.x * 0.6, h.y * 0.55, i % 2 ? 58 : -58, 15, 5)) +
          each(spread(6), (t) => leaf(t * 4, 0, t * 50, 24, 8))
        }
        fill={MOSS}
      />
      <path
        d={each(heads, (h) =>
          each(spread(7), (t) => leaf(h.x + t * 3, h.y - 1, 180 - t * 84, h.r, 4.6, 0.7)),
        )}
        fill="#c9378c"
      />
      <path
        d={each(heads, (h) =>
          each([-0.55, 0.05, 0.6], (t) =>
            leaf(h.x + t * 3, h.y - 1, 180 - t * 84, h.r * 0.9, 2.6, 0.7),
          ),
        )}
        fill="#e77bb6"
      />
      <path
        d={each(
          heads,
          (h) =>
            `M${at(h.x - 5, h.y)}Q${at(h.x - 4.6, h.y - 8)} ${at(h.x, h.y - 8.4)}T${at(h.x + 5, h.y)}Q${at(h.x, h.y + 2.4)} ${at(h.x - 5, h.y)}Z`,
        )}
        fill="#a5501f"
      />
    </>
  );
}

function daylily() {
  const heads = [
    { x: -13, y: -35, a: -24 },
    { x: 1, y: -39, a: 4 },
    { x: 15, y: -33, a: 30 },
  ];
  return (
    <>
      <path
        d={each(spread(12), (t) =>
          blade(t * 5, t * 25, -14 - (1 - t * t) * 18, t * 13, -46 + Math.abs(t) * 10, 3.4),
        )}
        fill={DEEP}
      />
      <Stems
        d={each(heads, (h) => `M${n(h.x * 0.2)} 0Q${at(h.x * 0.4, -20)} ${at(h.x, h.y)}`)}
        color={MOSS}
        w={1.2}
      />
      <path
        d={each(spread(9), (t) =>
          blade(t * 4, t * 24, -6 - (1 - t * t) * 16, t * 14, -36 + Math.abs(t) * 6, 3.2),
        )}
        fill="#7c9138"
      />
      <path
        d={each(heads, (h) =>
          each([-62, -30, 30, 62], (o) => leaf(h.x, h.y + 3, h.a + o, 9.5, 5, 0.6)),
        )}
        fill="#d39b1d"
      />
      <path
        d={each(heads, (h) => each([-46, 0, 46], (o) => leaf(h.x, h.y + 3, h.a + o, 9, 5, 0.6)))}
        fill="#f0c53f"
      />
    </>
  );
}

function grass() {
  const plumes = [-0.62, -0.3, 0.02, 0.36, 0.68];
  return (
    <>
      <Stems
        d={each(
          plumes,
          (t) => `M${n(t * 6)} 0Q${at(t * 14, -80)} ${at(t * 42, -128 + t * t * 26)}`,
        )}
        color="#a9a273"
        w={1}
      />
      <path
        d={each(spread(22), (t) =>
          blade(t * 9, t * 54, -34 - (1 - t * t) * 66, t * 24, -140 + Math.abs(t) * 26, 2.8),
        )}
        fill="#7f8f50"
      />
      <path
        d={each(spread(17), (t) =>
          blade(t * 8, t * 50, -18 - (1 - t * t) * 62, t * 26, -112 + Math.abs(t) * 22, 2.6),
        )}
        fill="#a3b06c"
      />
      <path
        d={each(spread(12), (t) =>
          blade(t * 7, t * 44, -10 - (1 - t * t) * 50, t * 27, -86 + Math.abs(t) * 18, 2),
        )}
        fill="#cdd5a3"
      />
      <path
        d={each(plumes, (t) => {
          const x = t * 42;
          const y = -123 + t * t * 26;
          return each([0, 1, 2, 3, 4], (i) => {
            const lean = t * 24;
            const up = i * 3.2;
            const fx = x + Math.sin(lean * RAD) * up;
            const fy = y - Math.cos(lean * RAD) * up;
            return (
              leaf(fx, fy, lean - 13 + i, 13.5 - i * 0.4, 1.5, 0.5) +
              leaf(fx, fy, lean + 13 - i, 13.5 - i * 0.4, 1.5, 0.5)
            );
          });
        })}
        fill="#b3828c"
      />
    </>
  );
}

/** A round leaf with five to seven lobes, seen from the front. */
function lobed(x: number, y: number, r: number, lobes: number, tilt: number) {
  return each(spread(lobes), (t) => leaf(x, y + r * 0.45, tilt + t * 105, r * 1.25, r * 0.8, 0.75));
}

function cranesbill() {
  const back = [-24, -13, 0, 12, 23];
  const front = [-19, -7, 6, 18];
  const heads = [
    { x: -20, y: -28 },
    { x: -9, y: -34 },
    { x: 3, y: -33 },
    { x: 14, y: -35 },
    { x: 23, y: -26 },
    { x: -3, y: -24 },
  ];
  return (
    <>
      <path
        d={each(
          back,
          (x) => `${lobed(x, -17 + Math.abs(x) * 0.22, 8.5, 5, x)}M${x} -14L${n(x * 0.4)} 0h2Z`,
        )}
        fill={DEEP}
      />
      <Stems
        d={each(heads, (h) => `M${n(h.x * 0.5)} -6L${at(h.x, h.y)}`)}
        color="#8a5a4a"
        w={0.7}
      />
      <path d={each(front, (x) => lobed(x, -8.5, 8, 5, x * 0.8))} fill="#6f8a38" />
      <path d={each([-26, 0, 27], (x) => lobed(x * 0.9, -5, 6, 5, x * 0.8))} fill={FRESH} />
      <path d={each(heads, (h, i) => flower(h.x, h.y, 5.2, 5, 0.85, i * 17))} fill="#c4157a" />
      <path d={each(heads, (h) => dot(h.x, h.y, 1.2))} fill="#f6c3de" />
    </>
  );
}

function scallop(x: number, y: number, r: number) {
  const lobes = 9;
  const p = (i: number) => {
    const a = (-120 + (i * 240) / lobes) * RAD;
    return at(x + Math.sin(a) * r, y - Math.cos(a) * r);
  };
  const arcs = Array.from(
    { length: lobes },
    (_, i) => `A${n(r * 0.24)} ${n(r * 0.24)} 0 0 1 ${p(i + 1)}`,
  );
  return `M${at(x, y + r * 0.35)}L${p(0)}${arcs.join("")}Z`;
}

function mantle() {
  const sprays = spread(8).map((t, i) => ({ x: t * 25, y: -(37 - t * t * 13) + (i % 2) * 4 }));
  return (
    <>
      <Stems
        d={each(sprays, (p) => `M${n(p.x * 0.3)} -6L${at(p.x, p.y)}`)}
        color="#93a34a"
        w={0.8}
      />
      <path
        d={each([-21, -8, 7, 20], (x) => scallop(x, -14 + Math.abs(x) * 0.15, 10))}
        fill={MOSS}
      />
      <path
        d={each(sprays, (p, i) =>
          each([0, 1, 2, 3, 4, 5, 6], (k) => {
            const a = (k * 137.5 + i * 40) * RAD;
            const r = 1.7 * Math.sqrt(k) * 1.15;
            return dot(p.x + Math.cos(a) * r * 1.4, p.y + Math.sin(a) * r, 1.9);
          }),
        )}
        fill="#bcc43c"
      />
      <path
        d={each(sprays, (p) => dot(p.x - 1.4, p.y - 2, 1.4) + dot(p.x + 2, p.y - 0.4, 1.1))}
        fill="#dfe37c"
      />
      <path d={each([-22, -9, 5, 18], (x) => scallop(x + 2, -6, 8.4))} fill="#8caa5a" />
      <path
        d={each([-22, -9, 5, 18], (x) => each([-50, 0, 50], (a) => leaf(x + 2, -5, a, 7, 0.6)))}
        fill="#b9cb8c"
      />
    </>
  );
}

function anemone() {
  const heads = [
    { x: -17, y: -68, r: 7.5 },
    { x: -5, y: -82, r: 8 },
    { x: 8, y: -70, r: 7.5 },
    { x: 18, y: -80, r: 7 },
  ];
  return (
    <>
      <path
        d={each(
          [-16, 0, 15],
          (x) => `${lobed(x, -20, 11, 3, x * 1.4)}M${x} -18L${n(x * 0.3)} 0h2Z`,
        )}
        fill={DEEP}
      />
      <Stems
        d={`M-1 0Q-3 -40 -5 -82M-3 -46Q-12 -54 -17 -68M2 0Q9 -40 10 -52Q17 -64 18 -80M10 -52Q7 -60 8 -70M-3.5 -52Q-1 -58 -1 -64`}
        color="#6b7a3e"
        w={1.1}
      />
      <path d={each([-20, -7, 7, 19], (x) => lobed(x, -9, 9, 3, x * 1.5))} fill={MOSS} />
      <path
        d={leaf(-3, -46, -60, 12, 5) + leaf(10, -52, 62, 12, 5) + leaf(10, -52, -50, 9, 4)}
        fill={MOSS}
      />
      <path d={each(heads, (h, i) => flower(h.x, h.y, h.r, 6, 0.86, i * 23))} fill="#dc78af" />
      <path
        d={each(heads, (h, i) => flower(h.x, h.y, h.r * 0.82, 3, 0.6, i * 23))}
        fill="#efa9cd"
      />
      <path d={each(heads, (h) => dot(h.x, h.y, 2.3)) + dot(-1, -65, 2)} fill="#dfa92b" />
      <path d={each(heads, (h) => dot(h.x, h.y, 1.1))} fill="#7d8c34" />
    </>
  );
}

function feather(x0: number, y0: number, angle: number, long: number, wide: number, pairs: number) {
  const dx = Math.sin(angle * RAD);
  const dy = -Math.cos(angle * RAD);
  let d = "";
  for (let i = 0; i < pairs; i++) {
    const k = i / pairs;
    const size = wide * Math.sin((0.25 + 0.75 * k) * Math.PI * 0.98) + 1.5;
    const x = x0 + dx * k * long;
    const y = y0 + dy * k * long;
    d += leaf(x, y, angle - 58, size, size * 0.4) + leaf(x, y, angle + 58, size, size * 0.4);
  }
  return d + leaf(x0 + dx * long * 0.86, y0 + dy * long * 0.86, angle, long * 0.14, 2);
}

function astilbe() {
  const plumes = [
    { x: -15, y: -46, h: 34 },
    { x: -6, y: -54, h: 45 },
    { x: 5, y: -48, h: 40 },
    { x: 14, y: -50, h: 32 },
  ];
  return (
    <>
      <path
        d={each(spread(7), (t) => feather(t * 3, -2, t * 62, 38 - Math.abs(t) * 12, 9, 6))}
        fill={DEEP}
      />
      <Stems
        d={each(
          plumes,
          (p) => `M${n(p.x * 0.3)} 0Q${at(p.x * 0.7, -30)} ${at(p.x, p.y - p.h + 4)}`,
        )}
        color="#7a4a5c"
        w={1.2}
      />
      <path
        d={each(spread(6), (t) => feather(t * 4, -2, t * 70, 27 - Math.abs(t) * 5, 8, 5))}
        fill={MOSS}
      />
      <path
        d={each(
          plumes,
          (p) =>
            each([0, 1, 2, 3, 4, 5, 6, 7], (i) => {
              const k = i / 8;
              const size = 8.5 * (1 - k * 0.72);
              const y = p.y - k * p.h;
              return leaf(p.x, y, -34, size * 1.35, 4) + leaf(p.x, y, 34, size * 1.35, 4);
            }) + leaf(p.x, p.y - p.h * 0.75, 0, p.h * 0.25, 4),
        )}
        fill="#b52a86"
      />
      <path
        d={each(plumes, (p) =>
          each([0, 1, 2, 3, 4, 5, 6], (i) =>
            leaf(p.x, p.y - (i / 8) * p.h - 1, -22, 7.6 * (1 - i * 0.09), 2),
          ),
        )}
        fill="#dc6fb5"
      />
    </>
  );
}

function hydrangea() {
  const heads = [
    { x: -38, y: -62, r: 13 },
    { x: 37, y: -66, r: 13 },
    { x: -21, y: -92, r: 14 },
    { x: 19, y: -96, r: 14 },
    { x: -1, y: -106, r: 14 },
    { x: -8, y: -68, r: 15 },
    { x: 16, y: -60, r: 13 },
  ];
  const leaves = heads.flatMap((h) => [
    leaf(h.x, h.y + 4, h.x * 1.3 - 80, 24, 15, 0.45),
    leaf(h.x, h.y + 4, h.x * 1.3 + 80, 24, 15, 0.45),
  ]);
  const low = [-44, -30, -15, 0, 15, 30, 43];
  return (
    <>
      <Stems
        d={each(heads, (h) => `M${n(h.x * 0.25)} 0Q${at(h.x * 0.7, -30)} ${at(h.x, h.y)}`)}
        color="#7b5a3c"
        w={2}
      />
      <path
        d={leaves.join("") + each(low, (x) => leaf(x * 0.7, -22, x * 1.7, 26, 16, 0.45))}
        fill={DEEP}
      />
      <path
        d={
          each(low, (x, i) => leaf(x * 0.75, -34 - (i % 2) * 12, 180 - x * 2.2, 24, 15, 0.45)) +
          each([-30, -10, 12, 32], (x) => leaf(x * 0.8, -50, x * 2, 22, 14, 0.45))
        }
        fill={MOSS}
      />
      <path
        d={each([-34, -12, 10, 33], (x) => leaf(x * 0.85, -28, 180 - x * 2, 22, 13, 0.45))}
        fill="#7d9843"
      />
      {heads.map((h) => (
        <g key={h.x}>
          <path d={dot(h.x, h.y, h.r)} fill="#c65a99" />
          <path
            d={each(
              Array.from({ length: 15 }, (_, k) => k),
              (k) => {
                const a = k * 137.5 * RAD;
                const r = h.r * 0.235 * Math.sqrt(k);
                return flower(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, 3.6, 4, 0.9, k * 31);
              },
            )}
            fill={h.y < -80 ? "#eba6cc" : "#e18bbb"}
          />
        </g>
      ))}
    </>
  );
}

function hosta() {
  const big = [-78, 78, -58, 58, -36, 36, -13, 13];
  const small = [-68, 68, -42, 42, -14, 16];
  const heart = (a: number, reach: number, long: number, wide: number) => {
    const x = Math.sin(a * RAD) * reach;
    const y = -Math.cos(a * RAD) * reach;
    const droop = a * 1.28;
    return { x, y, droop, long, wide, d: leaf(x, y, droop, long, wide, 0.16) };
  };
  const back = big.map((a) => heart(a, 13, 25, 19));
  const front = small.map((a) => heart(a, 5, 20, 16));
  const ribs = (list: typeof back) =>
    each(list, (h) =>
      each([-0.24, 0, 0.24], (o) =>
        leaf(h.x, h.y, h.droop + o * 60, h.long * (o ? 0.74 : 0.9), 0.7),
      ),
    );
  return (
    <>
      <Stems d={each(back, (h) => `M0 0L${at(h.x, h.y)}`)} color="#7d9c86" w={1.4} />
      <path d={each(back, (h) => h.d)} fill="#557a70" />
      <path d={ribs(back)} fill="#86aa9b" />
      {front.map((h) => (
        <path key={h.droop} d={h.d} fill={h.droop < 0 ? "#86aa9a" : "#739889"} />
      ))}
      <path d={ribs(front)} fill="#b4cdbf" />
    </>
  );
}

function frond(t: number, top: number, reach: number, size: number) {
  const x0 = t * 4;
  const x1 = t * reach;
  const cx = t * reach * 0.34;
  const cy = -top * 0.72;
  const steps = 19;
  let d = "";
  for (let i = 3; i <= steps; i++) {
    const k = i / (steps + 0.3);
    const x = (1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * cx + k * k * x1;
    const y = 2 * (1 - k) * k * cy + k * k * -top;
    const vx = 2 * (1 - k) * (cx - x0) + 2 * k * (x1 - cx);
    const vy = 2 * (1 - k) * cy + 2 * k * (-top - cy);
    const a = Math.atan2(vx, -vy) / RAD;
    const long = size * Math.min(1, k * 2.2) * (1 - k) ** 0.7 + 1.6;
    d += leaf(x, y, a - 66, long, 3.7) + leaf(x, y, a + 66, long, 3.7);
  }
  return { d, rib: `M${n(x0)} 0Q${at(cx, cy)} ${at(x1, -top)}` };
}

function fern() {
  const back = [-0.78, -0.4, 0.05, 0.46, 0.82].map((t) => frond(t, 98 - t * t * 34, 38, 14));
  const front = [-1, 1, -0.6, 0.62, -0.16, 0.24].map((t) => frond(t, 66 - t * t * 32, 42, 13));
  return (
    <>
      <path d={each(back, (f) => f.d)} fill={DEEP} />
      <Stems d={each(back, (f) => f.rib)} color="#7f8a45" w={0.9} />
      <path d={each(front, (f) => f.d)} fill="#6d8a38" />
      <Stems d={each(front, (f) => f.rib)} color="#a9b765" w={0.9} />
    </>
  );
}

function hellebore() {
  const heads = [
    { x: -14, y: -35, a: 200 },
    { x: -2, y: -39, a: 172 },
    { x: 11, y: -36, a: 160 },
  ];
  const hand = (x: number, y: number, r: number, tilt: number) =>
    each(spread(6), (t) =>
      leaf(x, y, tilt + t * 96, r * (1.15 - Math.abs(t) * 0.25), r * 0.36, 0.55),
    );
  return (
    <>
      <path
        d={hand(-12, -13, 13, -30) + hand(12, -13, 13, 30) + hand(0, -16, 13, 0)}
        fill="#33491f"
      />
      <Stems
        d="M-1 0Q-8 -30 -14 -38M0 0Q-1 -28 -2 -42M1 0Q6 -28 11 -39M-12 -13L0 0L12 -13"
        color="#7a8a48"
        w={1.3}
      />
      <path d={hand(-15, -5, 10, -42) + hand(15, -5, 10, 42) + hand(1, -6, 10, 4)} fill="#577236" />
      <path d={each(heads, (h) => flower(h.x, h.y + 0.5, 8, 5, 0.95, h.a))} fill="#8d2a62" />
      <path d={each(heads, (h) => flower(h.x, h.y + 0.5, 6, 5, 0.5, h.a))} fill="#c46a9c" />
      <path d={each(heads, (h) => dot(h.x, h.y + 0.5, 1.9))} fill="#e6e08a" />
    </>
  );
}

function heartLeaf(x: number, y: number, a: number, r: number) {
  return leaf(x, y, a, r, r * 0.82, 0.08);
}

function epimedium() {
  const back = spread(9).map((t, i) => ({
    x: t * 19,
    y: -15 + t * t * 6 - (i % 2) * 4,
    a: 90 * Math.sign(t || 1) + t * 34,
  }));
  const front = spread(8).map((t, i) => ({
    x: t * 17,
    y: -8 - (i % 2) * 5,
    a: 115 * Math.sign(t) + t * 20,
  }));
  const sprays = [-13, -4, 6, 15];
  return (
    <>
      <Stems
        d={
          each(back, (l) => `M${n(l.x * 0.3)} 0Q${at(l.x * 0.6, -10)} ${at(l.x, l.y)}`) +
          each(sprays, (x) => `M${n(x * 0.3)} 0Q${at(x * 0.7, -22)} ${at(x, -27)}`)
        }
        color="#8b6a46"
        w={0.6}
      />
      <path d={each(back, (l) => heartLeaf(l.x - Math.sign(l.a) * 3, l.y, l.a, 12))} fill={MOSS} />
      <path
        d={each(front, (l) => heartLeaf(l.x - Math.sign(l.a) * 3, l.y, l.a, 11))}
        fill="#8ba34a"
      />
      <path
        d={each(sprays, (x, i) =>
          each([0, 1, 2], (k) =>
            flower(x + (k - 1) * 3.6, -26.6 + Math.abs(k - 1) * 2.4, 2.8, 4, 0.8, i * 20 + k * 45),
          ),
        )}
        fill="#e3c63f"
      />
    </>
  );
}

function iris() {
  const pods = [
    { x: -9, y: -41 },
    { x: 12, y: -45 },
  ];
  return (
    <>
      <path
        d={each(spread(9), (t) => blade(t * 6, t * 24, -58 + t * t * 20, t * 8, -34, 4.6))}
        fill="#36502a"
      />
      <Stems d="M-2 0Q-7 -24 -9 -41M3 0Q9 -26 12 -45" color="#8a8a50" w={1.4} />
      <path
        d={each([-0.8, -0.35, 0.15, 0.7], (t) =>
          blade(t * 7, t * 25, -44 + t * t * 14, t * 7, -26, 4.4),
        )}
        fill="#5c7a3a"
      />
      <path
        d={each(pods, (p) => each([-58, 0, 58], (a) => leaf(p.x, p.y + 4, a * 0.9, 10.5, 5, 0.5)))}
        fill="#b39a5c"
      />
      <path
        d={each(pods, (p) =>
          each([-58, 0, 58], (a) =>
            each([3.8, 6, 8.2], (r) =>
              dot(p.x + Math.sin(a * 0.9 * RAD) * r, p.y + 4 - Math.cos(a * 0.9 * RAD) * r, 1.3),
            ),
          ),
        )}
        fill="#e2582a"
      />
    </>
  );
}

function seal() {
  const arcs = [
    { side: -1, reach: 24, up: 62, end: 55, base: -2 },
    { side: 1, reach: 18, up: 73, end: 68, base: 1 },
    { side: 1, reach: 23, up: 40, end: 32, base: 4 },
  ];
  const points = arcs.flatMap((a) =>
    [0.34, 0.45, 0.56, 0.67, 0.78, 0.89, 1].map((k) => ({
      x: a.base + 2 * (1 - k) * k * a.side * 5 + k * k * a.side * a.reach,
      y: -2 * (1 - k) * k * a.up - k * k * a.end,
      side: a.side,
      k,
    })),
  );
  const bells = points.filter((p) => p.k < 0.95);
  return (
    <>
      <path
        d={each(points, (p) => leaf(p.x, p.y, p.side * (p.k * 62 - 24), 13, 5.6, 0.45))}
        fill={DEEP}
      />
      <Stems
        d={each(
          arcs,
          (a) =>
            `M${a.base} 0Q${at(a.base + a.side * 5, -a.up)} ${at(a.base + a.side * a.reach, -a.end)}`,
        )}
        color="#93a65c"
        w={1.2}
      />
      <path
        d={each(points, (p) => leaf(p.x, p.y, p.side * (p.k * 62 + 26), 13, 5.6, 0.45))}
        fill="#7d9a4c"
      />
      <path
        d={each(bells, (p) => `M${at(p.x - p.side * 1.5 - 1.1, p.y + 1.5)}h2.2l.6 5.6h-3.4Z`)}
        fill="#fbfbf2"
        stroke="#7f9550"
        strokeWidth={0.4}
      />
    </>
  );
}

function lilyturf() {
  const spikes = [-0.7, -0.25, 0.2, 0.68].map((t, i) => ({ x: t * 13, y: i % 2 ? -34 : -30, t }));
  return (
    <>
      <path
        d={each(spread(15), (t) =>
          blade(t * 5, t * 21, -9 - (1 - t * t) * 14, t * 12, -36 + Math.abs(t) * 8, 1.9),
        )}
        fill="#36502a"
      />
      <Stems d={each(spikes, (p) => `M${n(p.t * 3)} 0L${at(p.x, p.y)}`)} color="#6b4a7c" w={0.9} />
      <path
        d={each(spikes, (p) =>
          each([0, 1, 2, 3, 4, 5, 6], (i) => {
            const k = 1 - i * 0.075;
            return each([-1, 0, 1], (o) =>
              dot(p.x * k + o * (0.5 + i * 0.22), p.y * k + (o ? 0.8 : 0), 0.9 + i * 0.06),
            );
          }),
        )}
        fill="#7d55ad"
      />
      <path
        d={each(spread(10), (t) =>
          blade(t * 5, t * 20, -4 - (1 - t * t) * 12, t * 12, -27 + Math.abs(t) * 6, 1.8),
        )}
        fill="#5c7a3a"
      />
    </>
  );
}

const ART: Record<PlantId, () => ReactNode> = {
  lavender,
  sedum,
  coneflower,
  daylily,
  grass,
  cranesbill,
  mantle,
  anemone,
  astilbe,
  hydrangea,
  hosta,
  fern,
  hellebore,
  epimedium,
  iris,
  seal,
  lilyturf,
};

/** The same plant seen from above: a rosette of leaves in a circle of radius 50. */
function Rosette() {
  const ring = (count: number, long: number, wide: number, turn: number) =>
    Array.from({ length: count }, (_, i) =>
      leaf(0, 0, turn + (i * 360) / count, long, wide, 0.7),
    ).join("");
  return (
    <symbol id="gc-rosette" viewBox="-50 -50 100 100">
      <path d={ring(12, 50, 21, 0)} fill="currentColor" />
      <path d={ring(12, 41, 11, 15)} fill="#fff" fillOpacity={0.2} />
      <path d={ring(8, 26, 12, 8)} fill="#1f2a10" fillOpacity={0.16} />
    </symbol>
  );
}

/** Six blooms on the rosette, in the colour of the plant's flower. */
function Blooms() {
  const spots = Array.from({ length: 6 }, (_, i) => {
    const a = (i * 60 + 15) * RAD;
    const r = i % 2 ? 31 : 37;
    return flower(Math.sin(a) * r, Math.cos(a) * r, 8.5, 5, 0.85, i * 25);
  });
  return (
    <symbol id="gc-blooms" viewBox="-50 -50 100 100">
      <path d={spots.join("")} fill="currentColor" />
    </symbol>
  );
}

const WOOD = "#dcb982";
const WOOD_DARK = "#bd935a";
const STEEL = "#e4e6df";
const STEEL_DARK = "#aeb5ac";
const GRIP = "#c4157a";

/** Long tools share one scale: 2 units to the centimetre, hung by the grip. */
function Tools() {
  return (
    <>
      <symbol id="gc-spade" viewBox="0 0 90 320">
        <path d="M22 6h46v12H56l-5 22H39l-5-22H22Z" fill={WOOD_DARK} />
        <path d="M22 6h46v6H22Z" fill={WOOD} />
        <path d="M40 36h10v128H40Z" fill={WOOD} />
        <path d="M46 36h4v128h-4Z" fill={WOOD_DARK} />
        <path d="M39 150h12l3 50H36Z" fill={STEEL_DARK} />
        <path d="M17 192h56v66q0 22-28 34q-28-12-28-34Z" fill={STEEL} />
        <path d="M45 192h28v66q0 22-28 34Z" fill={STEEL_DARK} fillOpacity={0.55} />
      </symbol>
      <symbol id="gc-fork" viewBox="0 0 90 320">
        <path d="M22 6h46v12H56l-5 22H39l-5-22H22Z" fill={WOOD_DARK} />
        <path d="M22 6h46v6H22Z" fill={WOOD} />
        <path d="M40 36h10v128H40Z" fill={WOOD} />
        <path d="M46 36h4v128h-4Z" fill={WOOD_DARK} />
        <path d="M39 150h12l2 42H37Z" fill={STEEL_DARK} />
        <path
          d="M23 280v-76q0-12 12-12h20q12 0 12 12v76M37.700 280v-88M52.300 280v-88"
          fill="none"
          stroke={STEEL}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path
          d="M20 278h6l-3 14ZM34.700 278h6l-3 14ZM49.300 278h6l-3 14ZM64 278h6l-3 14Z"
          fill={STEEL}
        />
      </symbol>
      <symbol id="gc-rake" viewBox="0 0 90 320">
        <path d="M40.500 6q4.500-5 9 0v258h-9Z" fill={WOOD} />
        <path d="M46 4q2 0 3.500 2v258H46Z" fill={WOOD_DARK} />
        <path d="M39 246h12v36H39Z" fill={STEEL_DARK} />
        <path d="M4 278h82v9H4Z" fill={STEEL} />
        <path
          d={Array.from(
            { length: 14 },
            (_, i) => `M${n(5 + i * 5.92)} 286h3.200l-.8 22h-1.600Z`,
          ).join("")}
          fill={STEEL}
        />
      </symbol>
      <symbol id="gc-hoe" viewBox="0 0 90 320">
        <path d="M40.500 6q4.500-5 9 0v244h-9Z" fill={WOOD} />
        <path d="M46 4q2 0 3.500 2v244H46Z" fill={WOOD_DARK} />
        <path d="M39 232h12v26H39Z" fill={STEEL_DARK} />
        <path
          d="M45 254Q43 272 21 276V300M45 254Q47 272 69 276V300"
          fill="none"
          stroke={STEEL}
          strokeWidth={6}
        />
        <path d="M14 296h62l-4 13H18Z" fill={STEEL} />
      </symbol>
      <symbol id="gc-can" viewBox="0 0 170 130">
        <path
          d="M60 48Q66 6 100 8C160 12 158 76 126 98"
          fill="none"
          stroke="#f2f1e6"
          strokeWidth={8}
        />
        <path d="M58 104L20 42l9-6L66 74Z" fill="#cfd4c4" />
        <path d="M9 45l26-17 4 7-24 18Z" fill={WOOD_DARK} />
        <path d="M56 46h72v70q0 6-6 6H62q-6 0-6-6Z" fill="#f2f1e6" />
        <path d="M100 46h28v70q0 6-6 6h-22Z" fill="#cfd4c4" />
        <path d="M52 42h80v8H52Z" fill="#cfd4c4" />
      </symbol>
      <symbol id="gc-snips" viewBox="0 0 170 130">
        <g transform="translate(85 66) rotate(-62) scale(0.8) translate(-85 -68)">
          <path d="M80 62Q98 54 112 57Q142 62 164 82q-26 0-46-4Q96 82 82 76Z" fill={STEEL_DARK} />
          <path d="M80 70Q100 78 116 68Q138 52 158 48Q140 34 114 44Q94 52 78 58Z" fill={STEEL} />
          <path d="M92 58Q60 34 10 40q-8 1-7 8t9 6Q52 50 80 74Z" fill={GRIP} />
          <path d="M92 72Q62 98 14 96q-8 0-8-7t8-7Q50 82 78 58Z" fill="#9d0f61" />
          <circle cx="87" cy="65" r="7" fill={STEEL} />
          <circle cx="87" cy="65" r="2.500" fill={WOOD_DARK} />
        </g>
      </symbol>
      <symbol id="gc-trowel" viewBox="0 0 170 130">
        <g transform="rotate(-28 85 65)">
          <path d="M8 57q-6 8 0 16h44l6-4v-8l-6-4Z" fill={WOOD} />
          <path d="M8 65h50v4l-6 4H8q-3-4-3-8Z" fill={WOOD_DARK} />
          <path d="M56 61h22v8H56Z" fill={STEEL_DARK} />
          <path d="M76 48h44q26 2 44 17q-18 15-44 17H76Z" fill={STEEL} />
          <path d="M76 65h88q-18 15-44 17H76Z" fill={STEEL_DARK} fillOpacity={0.6} />
          <path d="M92 76v6M104 76v6M116 76v6M128 75v6" stroke="#5a6350" strokeWidth={1.5} />
        </g>
      </symbol>
      <symbol id="gc-twine" viewBox="0 0 170 130">
        <path d="M48 22h74v90H48Z" fill={WOOD} />
        <path d="M96 22h26v90H96Z" fill={WOOD_DARK} />
        <path
          d="M48 34l74-10M48 46l74-10M48 58l74-10M48 70l74-10M48 82l74-10M48 94l74-10M48 106l74-10"
          stroke="#9a7240"
          strokeWidth={2}
        />
        <path d="M42 14h86v9H42ZM42 111h86v9H42Z" fill="#f2f1e6" />
        <path d="M122 98q22 2 20 26" fill="none" stroke={WOOD} strokeWidth={3} />
      </symbol>
    </>
  );
}

export function Sprite() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      {PLANTS.map((p) => (
        <symbol
          key={p.id}
          id={`gc-${p.id}`}
          viewBox={`${-p.wide / 2} ${-p.tall} ${p.wide} ${p.tall}`}
          overflow="visible"
        >
          {ART[p.id]()}
        </symbol>
      ))}
      <Rosette />
      <Blooms />
      <Tools />
    </svg>
  );
}
