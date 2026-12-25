import {
  AHEAD,
  apart,
  BEHIND,
  flock,
  flowers,
  houses,
  type Kind,
  plants,
  ponds,
  RADIUS,
  ROUND,
  type World,
} from "./world";

/* Everything you see on the planet, drawn by hand on a canvas. Feet are at 0,0 and up is minus y. */

type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const rad = (d: number) => (d * Math.PI) / 180;
export const kinds = ["#ee4e3c", "#ffbd1f", "#6b55d9"];
const kindsDark = ["#c23327", "#dd9100", "#4c39b0"];

function shape(c: C, fill: string, d: string) {
  c.fillStyle = fill;
  c.fill(path(d));
}
const paths = new Map<string, Path2D>();
function path(d: string) {
  let p = paths.get(d);
  if (!p) {
    p = new Path2D(d);
    paths.set(d, p);
  }
  return p;
}
function ball(c: C, fill: string, x: number, y: number, rx: number, ry = rx, turn = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, TAU);
  c.fill();
}
function line(c: C, stroke: string, width: number, d: string) {
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.stroke(path(d));
}

/** The three signs, so nobody has to rely on colour: a heart, a star and a moon. */
export const signs = [
  "M0 7C-9 1-8-7-3.6-7-1.4-7 0-5 0-4 0-5 1.4-7 3.6-7 8-7 9 1 0 7Z",
  "M0-8 2.4-2.8 8-2.2 3.8 1.6 5 7.2 0 4.4-5 7.2-3.8 1.6-8-2.2-2.4-2.8Z",
  "M3-7.4A7.6 7.6 0 1 0 7.4 3 6.4 6.4 0 0 1 3-7.4Z",
];

export function envelope(c: C, kind: Kind) {
  shape(c, kindsDark[kind], "M-15-8Q-15-11-12-11H12Q15-11 15-8V9Q15 12 12 12H-12Q-15 12-15 9Z");
  shape(
    c,
    kinds[kind],
    "M-15-9Q-15-11.500-12-11.500H12Q15-11.500 15-9V7.500Q15 10 12 10H-12Q-15 10-15 7.500Z",
  );
  c.save();
  c.translate(0, -0.6);
  c.scale(0.86, 0.86);
  shape(c, "#fffaf0", signs[kind]);
  c.restore();
}

/* ---------- plants and animals ---------- */

function plant(c: C, type: string, clock: number) {
  if (type === "round") {
    shape(c, "#7a4b34", "M-4 4-3-34H3L4 4Z");
    ball(c, "#1f7d5c", 0, -54, 27, 29);
    ball(c, "#1f7d5c", -17, -42, 15);
    ball(c, "#1f7d5c", 18, -41, 14);
    ball(c, "#3aa56f", -5, -60, 20, 20);
    ball(c, "#6cc67d", -10, -67, 9, 8, -0.5);
  } else if (type === "pine") {
    shape(c, "#6a4030", "M-4 4V-14H4V4Z");
    shape(c, "#12604f", "M-25-10Q0-3 25-10L0-52Z");
    shape(c, "#17715a", "M-20-32Q0-26 20-32L0-72Z");
    shape(c, "#218a68", "M-15-54Q0-49 15-54L0-92Z");
    shape(c, "#47b183", "M-15-54Q-9-51-4-51.500L0-92Z");
  } else if (type === "poplar") {
    shape(c, "#7a4b34", "M-3 4V-18H3V4Z");
    shape(c, "#4f9a4c", "M0-106C16-78 17-40 11-20 6-10-6-10-11-20-17-40-16-78 0-106Z");
    shape(c, "#82c25d", "M0-106C4-80 2-38-3-13-7-14-10-17-11-20-17-40-16-78 0-106Z");
  } else if (type === "bush") {
    ball(c, "#1f7d5c", -9, -8, 14, 13);
    ball(c, "#1f7d5c", 9, -7, 13, 11);
    ball(c, "#3aa56f", -10, -11, 9, 8);
    ball(c, "#ff8f7a", -13, -13, 2.4);
    ball(c, "#ff8f7a", -5, -8, 2.4);
    ball(c, "#ff8f7a", 10, -11, 2.4);
  } else if (type === "mill") {
    shape(c, "#f4e3c3", "M-24 5-15-86H15L24 5Z");
    shape(c, "#dcc096", "M5 5V-86H15L24 5Z");
    shape(c, "#24476b", "M-19-84Q-16-108 0-110 16-108 19-84Z");
    shape(c, "#24476b", "M-7 5V-14Q-7-21 0-21T7-14V5Z");
    ball(c, "#24476b", 0, -52, 5);
    c.save();
    c.translate(0, -90);
    c.rotate(clock * 0.9 + 0.4);
    for (let i = 0; i < 4; i++) {
      c.rotate(TAU / 4);
      shape(c, "#8a5a3c", "M-1.500 0H1.500V-62H-1.500Z");
      shape(c, "#fff8e8", "M1.500-14H15V-60H1.500Z");
      line(c, "#dcc096", 1.4, "M1.500-25.500H15M1.500-37H15M1.500-48.500H15M8.200-14V-60");
    }
    ball(c, "#ee4e3c", 0, 0, 5);
    c.restore();
  }
}

function sheep(c: C, clock: number, up: number, still: boolean) {
  const chew = still ? Math.max(0, Math.sin(clock * 1.3)) * 3 : -6;
  line(c, "#38304a", 4, "M-10-10V3M-3-9V3M7-9V3M13-10V3");
  for (const [x, y, r] of [
    [-13, -20, 11],
    [-4, -27, 12],
    [8, -26, 11],
    [15, -18, 9],
    [2, -15, 13],
    [-7, -14, 11],
  ])
    ball(c, "#fffaf0", x, y - up * 0, r);
  ball(c, "#e6dccf", 2, -10, 15, 5);
  // The head looks at the runner, who always comes from the left.
  ball(c, "#38304a", -24, -19 + chew, 7, 9, 0.5);
  ball(c, "#38304a", -17, -26 + chew, 5, 2.6, 0.5);
  ball(c, "#fffaf0", -26, -21 + chew, 1.7);
  ball(c, "#fffaf0", -18, -31 + chew * 0.6, 6);
}

/* ---------- buildings ---------- */

const pane = (lit: boolean, dusk: number) => (lit || dusk > 0.62 ? "#ffe38a" : "#24476b");

function house(c: C, kind: Kind, form: number, lit: boolean, dusk: number) {
  const roof = kinds[kind];
  const deep = kindsDark[kind];
  const glass = pane(lit, dusk);
  if (form === 0) {
    shape(c, "#c9a57e", "M14-72H25V-40H14Z");
    shape(c, "#fff3dc", "M-34 6V-42H34V6Z");
    shape(c, "#e9d3ad", "M12 6V-42H34V6Z");
    shape(c, deep, "M-43-38 0-78 43-38 38-33 0-68-38-33Z");
    shape(c, "#fff3dc", "M-31-39.500 0-68 31-39.500Z");
    shape(c, roof, "M-43-39 0-79 43-39 37-34.500 0-69-37-34.500Z");
    ball(c, glass, 0, -47, 6);
    shape(c, deep, "M-24 6V-20Q-24-29-15.500-29T-7-20V6Z");
    shape(c, glass, "M5-27H25V-11H5Z");
    line(c, "#fff3dc", 2, "M15-27V-11M5-19H25");
  } else if (form === 1) {
    shape(c, "#c9a57e", "M-19-104H-10V-78H-19Z");
    shape(c, "#f7d7c4", "M-24 6V-72H24V6Z");
    shape(c, "#e2b39e", "M10 6V-72H24V6Z");
    shape(c, roof, "M-31-68-14-103H14L31-68Z");
    shape(c, deep, "M10-68 6-103H14L31-68Z");
    shape(c, glass, "M-15-59H-4V-43H-15ZM4-59H15V-43H4ZM4-31H15V-15H4Z");
    line(c, "#f7d7c4", 1.6, "M-15-51H-4M4-51H15M4-23H15");
    shape(c, deep, "M-16 6V-22Q-16-31-9.500-31T-3-22V6Z");
  } else {
    // A round hut with a hat for a roof.
    shape(c, "#fff3dc", "M-30 6Q-34-20-27-40H27Q34-20 30 6Z");
    shape(c, "#e9d3ad", "M12 6Q17-20 13-40H27Q34-20 30 6Z");
    shape(c, roof, "M-40-36Q-14-46-5-92 0-97 5-92 14-46 40-36 20-28 0-28T-40-36Z");
    shape(c, deep, "M8-28.300Q14-50 3-94 5-92 5-92 14-46 40-36 24-29 8-28.300Z");
    shape(c, deep, "M-10 6V-13Q-10-23 0-23T10-13V6Z");
    ball(c, glass, -19, -17, 5);
    ball(c, glass, 20, -17, 5);
  }
}

function mailbox(c: C, kind: Kind, near: boolean, bump: number, wrong: number) {
  const hop = Math.sin(Math.min(1, bump * 1.4) * Math.PI) * 9;
  c.save();
  shape(c, "#7a4b34", "M-3 4V-28H3V4Z");
  c.translate(0, -26 - hop);
  c.rotate(Math.sin(wrong * 24) * wrong * 0.24);
  c.scale(1 + bump * 0.1, 1 - bump * 0.06);
  shape(c, kindsDark[kind], "M-17 1V-17Q-17-32-2-32H6Q20-32 20-17V1Z");
  shape(c, kinds[kind], "M-17 1V-17Q-17-32-2-32T13-17V1Z");
  c.save();
  c.translate(-2, -15);
  c.scale(1.02, 1.02);
  shape(c, "#fffaf0", signs[kind]);
  c.restore();
  // The flag goes up when a letter thrown now would arrive.
  c.translate(17, -13);
  c.rotate(near ? 0 : 1.75);
  shape(c, "#fffaf0", "M-1.500 1V-29H11V-19H1.500V1Z");
  c.restore();
}

/* ---------- the postwoman ---------- */

function leg(c: C, x: number, phase: number, lift: number, air: boolean) {
  const swing = air ? 8 : Math.cos(phase) * 13;
  const up = air ? 9 : Math.max(0, Math.sin(phase)) * 12 * lift;
  const fx = x + swing;
  const fy = -up;
  c.strokeStyle = "#f07a1c";
  c.lineWidth = 4.4;
  c.beginPath();
  c.moveTo(x, -23);
  c.quadraticCurveTo(x + swing * 0.2 - 3, -11 - up * 0.6, fx, fy - 2);
  c.stroke();
  c.fillStyle = "#f07a1c";
  c.beginPath();
  c.moveTo(fx - 4, fy - 5);
  c.lineTo(fx + 11, fy + 0.5);
  c.quadraticCurveTo(fx + 3, fy + 2.5, fx - 5, fy + 1);
  c.fill();
}

function goose(c: C, w: World, asleep: boolean) {
  const air = w.h > 2;
  const go = Math.min(1, Math.abs(w.speed) / 20);
  const bob = air || w.swim ? 0 : Math.abs(Math.sin(w.stride)) * 5 * go;
  c.save();
  c.translate(0, w.swim ? 25 + Math.sin(w.clock * 6) * 1.5 : 0);
  c.scale(1 - w.squash * 0.7, 1 + w.squash);
  const tilt = air ? Math.max(-0.3, Math.min(0.22, -w.vh / 2200)) : 0.05 * go;
  c.rotate(tilt);
  if (!w.swim) {
    leg(c, 5, w.stride + Math.PI, go, air);
    leg(c, -5, w.stride, go, air);
  }
  c.translate(0, -bob);
  const nod = Math.sin(w.stride * 2) * 2.4 * go;
  const drop = asleep ? 10 : 0;

  // The far wing only shows when she flies.
  if (w.flap > 0.06) {
    c.save();
    c.translate(0, -46);
    c.rotate(-0.5 - w.flap * (0.8 + Math.sin(w.clock * 34) * 0.5));
    shape(c, "#d9dbe6", "M4 4Q-14-2-26-36-6-34 12-12 14 0 4 4Z");
    c.restore();
  }

  // Body, tail and neck.
  shape(
    c,
    "#fffdf8",
    "M-39-51Q-35-39-27-32-20-17 0-17 25-17 28-37 30-54 12-56-6-57-20-49-30-45-39-51Z",
  );
  shape(c, "#dfe0ea", "M-27-32Q-20-17 0-17 25-17 28-37 20-25 0-25-18-25-27-32Z");
  c.strokeStyle = "#fffdf8";
  c.lineWidth = 14;
  c.beginPath();
  c.moveTo(16, -43);
  c.bezierCurveTo(25, -57, 15, -66, 22 + nod, -84 + drop);
  c.stroke();

  // The bag.
  line(c, "#24476b", 4, "M20-56Q6-44-7-33");
  shape(c, "#24476b", "M-20-38Q-20-41-17-41H4Q7-41 7-38V-22Q7-17 2-17H-15Q-20-17-20-22Z");
  shape(c, "#36638f", "M-20-38Q-20-41-17-41H4Q7-41 7-38V-32Q-6-25-20-32Z");
  ball(c, "#ffbd1f", -6.5, -29, 2.6);

  c.save();
  c.translate(-2, -46);
  c.rotate(-w.flap * (1.15 + Math.sin(w.clock * 34) * 0.55) + Math.abs(w.toss) * -0.9);
  shape(c, "#eceef5", "M12-3Q8 11-12 10-24 9-33 1-22 1-16-4-2-10 12-3Z");
  c.restore();

  // Head, beak, letter and cap.
  c.save();
  c.translate(23 + nod, -87 + drop);
  c.rotate(w.toss * 0.5 + (asleep ? 0.35 : 0));
  ball(c, "#fffdf8", 0, 0, 11.5, 11);
  if (w.fresh > 0.02 && !asleep) {
    c.save();
    c.translate(29, 6);
    c.scale(w.fresh * 0.98, w.fresh * 0.98);
    c.rotate(0.14 + nod * 0.03);
    envelope(c, w.kind);
    c.restore();
  }
  shape(c, "#f07a1c", "M8-4Q20-3 25 2 19 6 9 6Z");
  line(c, "#c9540a", 1.2, "M10 1.600Q18 1 23 2");
  if (asleep) line(c, "#24304a", 1.8, "M1-1Q3.500 1.500 6-1");
  else ball(c, "#24304a", 4, -2, 2.1);
  ball(c, "#ffc2ad", 1.5, 4, 2.6, 1.8);
  shape(c, "#24476b", "M-12-5Q-13-17 0-19 12-18 11-7 0-11-12-5Z");
  shape(c, "#16304c", "M-1-9.500Q9-11 19-6 12-4.500 9-4.500 4-8-1-9.500Z");
  ball(c, "#ffbd1f", 5, -13, 2.4);
  c.restore();
  c.restore();
}

/* ---------- the planet itself, painted once ---------- */

export function paintPlanet(size: number, dpr: number) {
  const el = document.createElement("canvas");
  el.width = el.height = Math.ceil(size * dpr);
  const c = el.getContext("2d");
  if (!c) return el;
  c.scale((size * dpr) / 640, (size * dpr) / 640);
  c.translate(320, 320);
  c.lineCap = c.lineJoin = "round";
  const spot = (deg: number, r: number) =>
    [Math.sin(rad(deg)) * r, -Math.cos(rad(deg)) * r] as const;

  c.save();
  c.beginPath();
  c.arc(0, 0, RADIUS, 0, TAU);
  c.fillStyle = "#58b368";
  c.fill();
  c.clip();

  // Fields run from the road down towards the quiet middle, each with its own rows.
  const fields: [number, number, string, string][] = [
    [-4, 24, "#7cc65f", ""],
    [24, 36, "#3f9f68", ""],
    [50, 78, "#f2cf5b", "#dcb23a"],
    [78, 100, "#7cc65f", ""],
    [100, 128, "#3f9f68", "#2f8a5b"],
    [142, 158, "#a8d468", ""],
    [158, 184, "#ef9f5a", "#d9823c"],
    [184, 219, "#7cc65f", ""],
    [234, 252, "#f2cf5b", "#dcb23a"],
    [252, 282, "#3f9f68", ""],
    [282, 309, "#a8d468", "#8cbd4f"],
    [321, 356, "#3f9f68", "#2f8a5b"],
  ];
  for (const [a, b, fill, rows] of fields) {
    c.beginPath();
    c.arc(0, 0, RADIUS + 4, rad(a - 90), rad(b - 90));
    c.arc(0, 0, 150, rad(b - 90), rad(a - 90), true);
    c.fillStyle = fill;
    c.fill();
    if (!rows) continue;
    c.strokeStyle = rows;
    c.lineWidth = 3;
    for (let r = 206; r < 290; r += 13) {
      c.beginPath();
      c.arc(0, 0, r, rad(a - 90 + 1.6), rad(b - 90 - 1.6));
      c.stroke();
    }
  }

  // Ponds, seen from the side: a bowl of water with a sandy rim.
  for (const p of ponds) {
    for (const [grow, deep, fill] of [
      [1.6, 62, "#f3dca2"],
      [0, 50, "#2f9fc4"],
      [-2.4, 26, "#5cc3d8"],
    ] as const) {
      const h = p.half + grow;
      const [x1, y1] = spot(p.at - h, RADIUS + 2);
      const [x2, y2] = spot(p.at + h, RADIUS + 2);
      const [q1, r1] = spot(p.at - h * 0.8, RADIUS - deep);
      const [q2, r2] = spot(p.at + h * 0.8, RADIUS - deep);
      c.beginPath();
      c.moveTo(x1, y1);
      c.bezierCurveTo(q1, r1, q2, r2, x2, y2);
      c.arc(0, 0, RADIUS + 2, rad(p.at + h - 90), rad(p.at - h - 90), true);
      c.fillStyle = fill;
      c.fill();
    }
  }

  // The road she runs on, and a footpath that wanders.
  for (let i = 0; i < ponds.length; i++) {
    const a = ponds[i].at + ponds[i].half + 1.6;
    const n = ponds[(i + 1) % ponds.length];
    const b = n.at - n.half - 1.6 + (i === ponds.length - 1 ? 360 : 0);
    c.beginPath();
    c.arc(0, 0, RADIUS - 3, rad(a - 90), rad(b - 90));
    c.lineCap = "butt";
    c.lineWidth = 11;
    c.strokeStyle = "#f8e4b4";
    c.stroke();
    c.beginPath();
    c.arc(0, 0, RADIUS - 10, rad(a - 90), rad(b - 90));
    c.lineWidth = 4;
    c.strokeStyle = "#e0bd7c";
    c.stroke();
    c.lineCap = "round";
  }

  // The middle stays calm: that is where the words go.
  c.beginPath();
  for (let d = 0; d <= 360; d += 2) {
    const r = 204 + Math.sin(rad(d * 5)) * 5 + Math.sin(rad(d * 3 + 40)) * 6;
    const [x, y] = spot(d, r);
    if (d) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.fillStyle = "#1d6a55";
  c.fill();
  for (let i = 0; i < 26; i++) {
    const d = i * 13.85 + Math.sin(i * 7) * 4;
    const r = 212 + ((i * 37) % 26);
    const [x, y] = spot(d, r);
    c.save();
    c.translate(x, y);
    c.rotate(rad(d));
    const z = 0.34 + ((i * 13) % 5) * 0.03;
    c.scale(z, z);
    plant(c, ["round", "pine", "round", "bush"][i % 4], 0);
    c.restore();
  }
  c.restore();
  return el;
}

/* ---------- sky ---------- */

type Rgb = [number, number, number];
const skies: [number, Rgb, Rgb][] = [
  [0, [126, 208, 208], [246, 240, 205]],
  [0.42, [150, 205, 196], [255, 226, 158]],
  [0.68, [242, 142, 104], [255, 209, 122]],
  [0.86, [138, 72, 128], [250, 140, 110]],
  [1, [31, 32, 84], [104, 70, 138]],
];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const blend = (a: Rgb, b: Rgb, t: number) =>
  `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t))).join(" ")})`;
const smooth = (t: number, a: number, b: number) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

function cloud(c: C) {
  ball(c, "#fffdf6", -34, 0, 24, 17);
  ball(c, "#fffdf6", -8, -12, 30, 26);
  ball(c, "#fffdf6", 26, -3, 27, 20);
  c.fillRect(-36, -2, 64, 19);
}

export type View = { width: number; height: number; dpr: number; x: number; y: number; r: number };

export function paint(c: C, w: World, v: View, planet: HTMLCanvasElement, over: boolean) {
  const t = w.time / ROUND;
  const { width: W, height: H, x: cx, y: cy } = v;
  const k = v.r / RADIUS;
  c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
  c.lineCap = c.lineJoin = "round";

  let i = 0;
  while (i < skies.length - 2 && t > skies[i + 1][0]) i++;
  const [t0, a0, b0] = skies[i];
  const [t1, a1, b1] = skies[i + 1];
  const u = Math.min(1, (t - t0) / (t1 - t0));
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, blend(a0, a1, u));
  sky.addColorStop(0.85, blend(b0, b1, u));
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);

  // Stars come out in the last quarter.
  const night = smooth(t, 0.74, 1);
  if (night > 0) {
    for (let n = 0; n < 90; n++) {
      const x = ((n * 0.61803 + 0.13) % 1) * W;
      const y = ((n * 0.38197 * 1.7 + 0.05) % 1) * H;
      c.globalAlpha = night * (0.35 + ((n * 17) % 10) / 16);
      ball(c, "#fff6d8", x, y, n % 9 ? 1.3 : 2.4);
    }
    c.globalAlpha = 1;
  }

  // The sun goes down behind the planet, the moon comes up on the other side.
  const wide = Math.min(W * 0.36, v.r * 1.75);
  const e = smooth(t, 0, 0.92);
  const sx = cx + mix(wide, v.r * 0.55, e);
  const sy = mix(cy - v.r * 1.05, cy + v.r * 0.25, e);
  c.globalAlpha = 0.28;
  ball(c, "#fff3c4", sx, sy, v.r * 0.4);
  c.globalAlpha = 1;
  ball(c, blend([255, 246, 208], [255, 118, 74], smooth(t, 0.3, 0.8)), sx, sy, v.r * 0.27);
  // Clouds drift around the planet more slowly than the ground.
  c.globalAlpha = mix(0.92, 0.2, smooth(t, 0.4, 1));
  for (const [a, r, z] of [
    [-58, 1.62, 0.9],
    [38, 1.75, 0.7],
    [105, 1.55, 1],
    [168, 1.7, 0.8],
    [236, 1.6, 0.75],
  ]) {
    const d = rad(a - w.at * 0.32);
    c.save();
    c.translate(cx + Math.sin(d) * r * v.r, cy - Math.cos(d) * r * v.r);
    c.rotate(d);
    c.scale(z * k, z * k);
    cloud(c);
    c.restore();
  }
  c.globalAlpha = 1;

  c.save();
  c.translate(cx, cy);
  c.scale(k, k);

  const stand = (at: number, sink: number, draw: () => void) => {
    c.save();
    c.rotate(rad(at - w.at));
    c.translate(0, -RADIUS + sink);
    draw();
    c.restore();
  };

  for (const p of plants)
    stand(p.at, 4, () => {
      const z = p.size ?? 1;
      c.scale(z, z);
      plant(c, p.type, w.clock);
    });
  houses.forEach((h, n) => {
    stand(h.at, 4, () => house(c, h.kind, h.shape, w.boxes[n].lit, t));
  });

  c.save();
  c.rotate(rad(-w.at));
  c.drawImage(planet, -320, -320, 640, 640);
  c.restore();

  for (const f of flowers)
    stand(f, 0, () => {
      line(c, "#2f8a5b", 2, "M0 2V-8M7 2V-5");
      ball(c, f % 2 ? "#fffaf0" : "#ff8f7a", 0, -9, 3.4);
      ball(c, f % 2 ? "#ffbd1f" : "#fffaf0", 7, -6, 2.6);
    });
  flock.forEach((a, n) => {
    const o = w.sheep[n];
    stand(a, 4, () => {
      c.translate(0, -o.h);
      c.rotate(o.h * 0.006);
      sheep(c, w.clock + n, 0, !o.rest);
    });
  });
  houses.forEach((h, n) => {
    const d = apart(h.box, w.at);
    const near = (d > AHEAD[0] && d < AHEAD[1]) || (d > BEHIND[0] && d < BEHIND[1]);
    stand(h.box, 3, () => mailbox(c, h.kind, near, w.boxes[n].bump, w.boxes[n].wrong));
  });

  // Shade away from the light, deeper as the day goes.
  const shade = c.createLinearGradient(120, -RADIUS, -120, RADIUS);
  shade.addColorStop(0.2, "rgb(18 32 78 / 0)");
  shade.addColorStop(1, `rgb(18 32 78 / ${mix(0.26, 0.5, t).toFixed(3)})`);
  c.beginPath();
  c.arc(0, 0, RADIUS + 1, 0, TAU);
  c.fillStyle = shade;
  c.fill();
  if (t > 0.55) {
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = `rgb(34 28 92 / ${(smooth(t, 0.55, 1) * 0.32).toFixed(3)})`;
    c.fillRect(-cx / k, -cy / k, W / k, H / k);
    c.globalCompositeOperation = "source-over";
  }

  // The moon stays out of that shade.
  if (night > 0) {
    c.save();
    c.translate(-(wide * 1.02) / k, mix(RADIUS * 0.2, -RADIUS * (W < H ? 1.28 : 0.72), night));
    c.scale(RADIUS * 0.025, RADIUS * 0.025);
    c.globalAlpha = night;
    shape(c, "#fff3cf", signs[2]);
    c.restore();
  }

  // Lamps in the windows after sunset.
  const glow = smooth(t, 0.62, 0.9);
  houses.forEach((h, n) => {
    const on = Math.max(glow, w.boxes[n].lit ? 0.35 : 0);
    if (!on) return;
    stand(h.at, 4, () => {
      const g = c.createRadialGradient(0, -30, 2, 0, -30, 62);
      g.addColorStop(0, `rgb(255 214 112 / ${(on * 0.3).toFixed(3)})`);
      g.addColorStop(1, "rgb(255 214 112 / 0)");
      c.fillStyle = g;
      c.fillRect(-62, -92, 124, 124);
    });
  });

  for (const l of w.letters) {
    if (l.landed > 8) continue;
    const a = mix(l.from, l.to, l.t);
    const h = mix(l.h0, l.h1, l.t) + 4 * 58 * l.t * (1 - l.t);
    c.globalAlpha = Math.min(1, (2.2 - l.landed) * 3);
    stand(a, 0, () => {
      c.translate(0, -h);
      c.rotate(l.landed ? 0.2 : (l.to > l.from ? 1 : -1) * l.t * 6.2);
      c.scale(0.98, l.landed ? 0.6 : 0.98);
      envelope(c, l.kind);
    });
    c.globalAlpha = 1;
  }

  stand(w.at, 3, () => {
    const s = 1 - Math.min(0.6, w.h / 220);
    if (!w.swim) ball(c, "rgb(60 50 30 / 0.25)", 0, 1, 26 * s, 4 * s);
    c.translate(0, -w.h);
    c.scale(1.12, 1.12);
    if (w.swim) {
      // Only the part above the water shows.
      c.beginPath();
      c.rect(-90, -200, 180, 204);
      c.clip();
    }
    goose(c, w, over);
  });

  for (const p of w.specks) {
    const f = p.life / p.full;
    stand(p.a, 0, () => {
      c.translate(0, -p.h);
      c.globalAlpha = Math.min(1, f * 1.8);
      if (p.look === "dust") ball(c, "#f8e4b4", 0, 0, 5 * p.size * (1.5 - f));
      else if (p.look === "drop") ball(c, "#8fdcea", 0, 0, 3.4 * p.size, 4.6 * p.size);
      else if (p.look === "wool") ball(c, "#fffaf0", 0, 0, 4.6 * p.size);
      else {
        c.scale(p.size, p.size);
        c.rotate((p.a % 1) - 0.5);
        shape(c, kinds[p.kind], signs[p.kind]);
      }
      c.globalAlpha = 1;
    });
  }
  c.restore();
}
