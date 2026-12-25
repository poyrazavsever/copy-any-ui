/*
 * The greenhouse behind the glass, painted once per window size on a 2D canvas. Colours stay in the
 * darker half so that the pale words in front can always be read.
 */

type Ink = CanvasRenderingContext2D;
type Tone = { light: string; dark: string; vein: string };

const deep: Tone = { light: "#3f7a4b", dark: "#1c4a31", vein: "#8db07a" };
const fresh: Tone = { light: "#5a8640", dark: "#35682f", vein: "#b9cf8a" };
const dusky: Tone = { light: "#4c5a45", dark: "#26352c", vein: "#9a7a62" };

const sheet = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};

/** Blur without ctx.filter, which not every browser has: small and back again, a few times. */
export function soften(from: HTMLCanvasElement, times: number) {
  let now = from;
  for (let i = 0; i < times; i++) {
    const half = sheet(now.width / 2, now.height / 2);
    const g = half.getContext("2d") as Ink;
    g.imageSmoothingQuality = "high";
    g.drawImage(now, 0, 0, half.width, half.height);
    now = half;
  }
  for (let i = 0; i < times; i++) {
    const big = sheet(now.width * 2, now.height * 2);
    const g = big.getContext("2d") as Ink;
    g.imageSmoothingQuality = "high";
    g.globalAlpha = 1;
    g.drawImage(now, 0, 0, big.width, big.height);
    // A second pass, half a step aside, takes the squares out.
    g.globalAlpha = 0.5;
    g.drawImage(now, 1, 1, big.width, big.height);
    now = big;
  }
  return now;
}

/** Fills the current path like a leaf that is folded a little along its middle: one half in the light. */
function flesh(g: Ink, w: number, tone: Tone) {
  g.save();
  g.clip();
  const across = g.createLinearGradient(0, -w, 0, w);
  across.addColorStop(0, tone.light);
  across.addColorStop(0.47, tone.dark);
  across.addColorStop(0.5, tone.light);
  across.addColorStop(1, tone.dark);
  g.fillStyle = across;
  g.fillRect(-w, -w * 2, w * 12, w * 4);
}

/** A plain long leaf from 0,0 to the right. */
function blade(g: Ink, long: number, w: number, tone: Tone, veins = 9) {
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(long * 0.12, -w * 0.95, long * 0.6, -w * 1.25, long, 0);
  g.bezierCurveTo(long * 0.6, w * 1.25, long * 0.12, w * 0.95, 0, 0);
  flesh(g, w, tone);
  g.strokeStyle = tone.vein;
  g.globalAlpha = 0.3;
  g.lineWidth = Math.max(0.6, w * 0.014);
  g.beginPath();
  for (let i = 1; i < veins; i++) {
    const x = (i / veins) * long * 0.92;
    for (const side of [-1, 1]) {
      g.moveTo(x, 0);
      g.quadraticCurveTo(x + long * 0.07, side * w * 0.5, x + long * 0.17, side * w);
    }
  }
  g.stroke();
  // Sheen: a soft window on the upper half.
  g.globalAlpha = 0.24;
  const shine = g.createLinearGradient(0, -w, 0, 0);
  shine.addColorStop(0.15, "transparent");
  shine.addColorStop(0.45, "#e4f0c8");
  shine.addColorStop(0.75, "transparent");
  g.fillStyle = shine;
  g.fillRect(long * 0.14, -w, long * 0.62, w);
  g.globalAlpha = 0.9;
  g.strokeStyle = tone.vein;
  g.lineWidth = Math.max(1, w * 0.045);
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(long * 0.98, 0);
  g.stroke();
  g.restore();
}

/** The big one with the cuts. Grows from 0,0 to the right. */
function split(g: Ink, long: number, tone: Tone) {
  const w = long * 0.5;
  const back = 0.17;
  /** Half the width at a share of the length; the heart reaches a little behind the stalk. */
  const half = (x: number) =>
    w * Math.max(0, Math.sin(Math.PI * Math.min(1, (x + back) / (1.04 + back)) ** 0.6)) ** 0.56;
  g.beginPath();
  for (const side of [-1, 1])
    for (let i = 0; i <= 90; i++) {
      const x = -back + ((1.04 + back) * (side < 0 ? i : 90 - i)) / 90;
      g.lineTo(x * long, side * half(x));
    }
  flesh(g, w, tone);

  // Ribs bow towards the tip. The flesh swells a little between them.
  const ribs = [-0.02, 0.09, 0.21, 0.34, 0.47, 0.6, 0.73];
  const rib = (at: number, side: number, reach = 1) => {
    const end = at + (at < 0 ? -0.05 : 0.17) * (1 - at * 0.35);
    const y = side * half(end) * reach;
    g.beginPath();
    g.moveTo(at * long, 0);
    g.quadraticCurveTo((at + (end - at) * 0.25) * long, y * 0.55, end * long, y);
    g.stroke();
  };
  // Light and shade both fade out where they meet the middle rib.
  const fade = (colour: string) => {
    const f = g.createLinearGradient(0, -w, 0, w);
    f.addColorStop(0.12, colour);
    f.addColorStop(0.47, `${colour}00`);
    f.addColorStop(0.53, `${colour}00`);
    f.addColorStop(0.88, colour);
    return f;
  };
  const [shade, light] = [fade("#08301f"), fade("#d8e8a8")];
  for (const side of [-1, 1])
    for (const at of ribs) {
      g.lineCap = "butt";
      for (let thick = 0.09; thick > 0.004; thick -= 0.009) {
        g.globalAlpha = 0.026;
        g.strokeStyle = shade;
        g.lineWidth = long * thick;
        rib(at, side);
        g.globalAlpha = side < 0 ? 0.042 : 0.024;
        g.strokeStyle = light;
        rib(at + 0.062, side);
      }
      g.lineCap = "round";
      g.globalAlpha = 0.62;
      g.strokeStyle = tone.vein;
      g.lineWidth = Math.max(0.8, long * 0.0045);
      rib(at, side, 0.97);
    }
  g.globalAlpha = 0.95;
  g.lineWidth = Math.max(1.4, long * 0.011);
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(long * 1.03, 0);
  g.stroke();
  g.restore();

  // Now the cuts, from the rim almost to the middle, and the notch where the stalk sits.
  g.globalCompositeOperation = "destination-out";
  const cut = (at: number, side: number, depth: number, open: number) => {
    const end = at + 0.17 * (1 - at * 0.35);
    const rim = side * half(end) * 1.12;
    const [x0, y0] = [(at + (end - at) * (1 - depth) * 0.3) * long, rim * (1 - depth)];
    const [mx, my] = [(at + (end - at) * 0.36) * long, rim * 0.6];
    const o = open * long;
    g.beginPath();
    g.moveTo(x0 - o * 0.22, y0);
    g.quadraticCurveTo(mx - o * 0.35, my, end * long - o * 1.25, rim);
    g.lineTo(end * long + o * 1.25, rim);
    g.quadraticCurveTo(mx + o * 0.35, my, x0 + o * 0.22, y0);
    g.quadraticCurveTo(x0, y0 - side * o * 0.35, x0 - o * 0.22, y0);
    g.fill();
  };
  for (const side of [-1, 1]) {
    ribs.slice(1, -1).forEach((at, i) => {
      cut(at + 0.062, side, [0.58, 0.74, 0.7, 0.76, 0.6][(i + (side > 0 ? 2 : 0)) % 5], 0.032);
    });
    for (const at of [0.17, 0.31, 0.44]) {
      g.beginPath();
      g.ellipse(
        (at + 0.02) * long,
        side * w * 0.13,
        long * 0.021,
        long * 0.0085,
        side * 0.9,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
  }
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(-long * 0.05, -w * 0.05, -long * 0.22, -w * 0.3);
  g.lineTo(-long * 0.22, w * 0.3);
  g.quadraticCurveTo(-long * 0.05, w * 0.05, 0, 0);
  g.fill();
  g.globalCompositeOperation = "source-over";
}

type Leaf = {
  kind: "split" | "blade";
  /** Where the stalk meets the leaf, in shares of the picture; the size is in shares of its unit. */
  x: number;
  y: number;
  long: number;
  turn: number;
  tone: Tone;
  wide?: number;
  /** Where its stalk comes from. */
  from?: [number, number];
};

function put(g: Ink, l: Leaf, w: number, h: number, u: number) {
  const [x, y, long] = [l.x * w, l.y * h, l.long * u];
  if (l.from) {
    const [fx, fy] = [l.from[0] * w, l.from[1] * h];
    g.save();
    g.lineCap = "round";
    for (const [colour, thick] of [
      ["#1d3a26", 0.0145],
      ["#5d8a4c", 0.0065],
    ] as const) {
      g.strokeStyle = colour;
      g.lineWidth = thick * u;
      g.beginPath();
      g.moveTo(fx, fy);
      g.quadraticCurveTo(fx + (x - fx) * 0.15, y + (fy - y) * 0.25, x, y);
      g.stroke();
    }
    g.restore();
  }
  // Every leaf is painted apart, so that its shadow falls on what is behind it.
  const own = sheet(long * 1.5, long * 1.5);
  const o = own.getContext("2d") as Ink;
  o.translate(long * 0.3, long * 0.75);
  if (l.kind === "split") split(o, long, l.tone);
  else blade(o, long, long * (l.wide ?? 0.2), l.tone);
  g.save();
  g.translate(x, y);
  g.rotate((l.turn * Math.PI) / 180);
  g.shadowColor = "rgb(8 28 18 / 0.5)";
  g.shadowBlur = u * 0.035;
  g.shadowOffsetY = u * 0.02;
  g.drawImage(own, -long * 0.3, -long * 0.75);
  g.restore();
}

export function paintPlants(w: number, h: number) {
  const tall = h > w;
  const u = tall ? Math.min(w * 1.35, h * 0.72) : Math.min(h * 1.12, w * 0.72);

  // 1. The house: a wall of light, posts and the plants far away.
  const back = sheet(w / 2, h / 2);
  const b = back.getContext("2d") as Ink;
  b.scale(0.5, 0.5);
  const sky = b.createLinearGradient(0, 0, w * 0.5, h);
  sky.addColorStop(0, "#6f8f79");
  sky.addColorStop(0.45, "#5b7c69");
  sky.addColorStop(1, "#27453a");
  b.fillStyle = sky;
  b.fillRect(0, 0, w, h);
  const sun = b.createRadialGradient(w * 0.74, h * 0.08, 0, w * 0.74, h * 0.08, u * 0.8);
  sun.addColorStop(0, "rgb(206 172 108 / 0.42)");
  sun.addColorStop(1, "rgb(214 178 110 / 0)");
  b.fillStyle = sun;
  b.fillRect(0, 0, w, h);
  b.fillStyle = "rgb(28 56 44 / 0.55)";
  for (const x of tall ? [0.3, 0.86] : [0.2, 0.53, 0.86]) b.fillRect(x * w, 0, u * 0.03, h);
  b.fillRect(0, h * 0.3, w, u * 0.018);
  const far: Leaf[] = Array.from({ length: 26 }, (_, i) => ({
    kind: "blade",
    x: ((i * 0.618) % 1) * 1.1 - 0.05,
    y: 1.02 - ((i * 0.37) % 1) * 0.3,
    long: 0.34 + ((i * 0.29) % 1) * 0.26,
    turn: -90 + (((i * 0.83) % 1) - 0.5) * 120,
    tone: i % 3 ? deep : dusky,
    wide: 0.16,
  }));
  for (const l of far) put(b, l, w, h, u);

  // 2. The plants at the glass.
  const front = sheet(w, h);
  const g = front.getContext("2d") as Ink;
  g.drawImage(soften(back, 3), 0, 0, w, h);
  const leaves: Leaf[] = tall
    ? [
        {
          kind: "blade",
          x: 0.12,
          y: 0.86,
          long: 0.46,
          turn: -118,
          tone: dusky,
          wide: 0.24,
          from: [0.24, 1.1],
        },
        {
          kind: "blade",
          x: 0.2,
          y: 0.95,
          long: 0.42,
          turn: -62,
          tone: dusky,
          wide: 0.24,
          from: [0.24, 1.1],
        },
        { kind: "split", x: 0.86, y: 0.36, long: 0.46, turn: -64, tone: fresh, from: [0.72, 1.1] },
        { kind: "split", x: 0.62, y: 0.52, long: 0.6, turn: -150, tone: deep, from: [0.72, 1.1] },
        { kind: "split", x: 0.8, y: 0.62, long: 0.52, turn: 16, tone: deep, from: [0.72, 1.1] },
      ]
    : [
        {
          kind: "blade",
          x: 0.035,
          y: 0.72,
          long: 0.44,
          turn: -104,
          tone: dusky,
          wide: 0.24,
          from: [0.06, 1.1],
        },
        {
          kind: "blade",
          x: 0.07,
          y: 0.86,
          long: 0.42,
          turn: -46,
          tone: dusky,
          wide: 0.25,
          from: [0.06, 1.1],
        },
        { kind: "split", x: 0.78, y: 0.3, long: 0.46, turn: -58, tone: fresh, from: [0.74, 1.12] },
        { kind: "split", x: 0.87, y: 0.58, long: 0.56, turn: -8, tone: deep, from: [0.75, 1.12] },
        { kind: "split", x: 0.67, y: 0.5, long: 0.66, turn: -157, tone: deep, from: [0.73, 1.12] },
        { kind: "split", x: 0.7, y: 0.84, long: 0.44, turn: 158, tone: fresh, from: [0.74, 1.12] },
      ];
  for (const l of leaves) put(g, l, w, h, u);
  return front;
}
