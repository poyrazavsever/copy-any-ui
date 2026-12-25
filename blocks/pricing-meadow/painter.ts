// The meadow, painted with one bristle brush. The same strokes are made twice, once with the
// morning colours and once with the evening ones, so the light can change without anything moving.

export type Box = { x: number; y: number; w: number; h: number };
export type Ground = { w: number; h: number; horizon: number; cards: Box[]; track: Box };
export type Hour = 0 | 1;

/** Each pigment: [morning, evening]. */
const PIGMENTS = {
  skyTop: ["#a9bcc4", "#b9a5bd"],
  skyMid: ["#c9d3d0", "#dcb9b4"],
  skyLow: ["#ecdfcb", "#f5cc9f"],
  cloud: ["#f3ece0", "#f7d9b8"],
  cloudShade: ["#b4bfc6", "#b79cb4"],
  glow: ["#fbeed4", "#ffe2ab"],
  hill: ["#a3b4ab", "#a18da0"],
  hillFar: ["#bccac5", "#c0a5ae"],
  tree: ["#7f9688", "#786a80"],
  treeLight: ["#9fb09a", "#a98984"],
  mist: ["#dfe0d3", "#ecc4a4"],
  sage: ["#a9b083", "#a98f68"],
  straw: ["#d5bf86", "#e0a864"],
  ochre: ["#c79c55", "#c6803f"],
  rose: ["#d3a694", "#cb8473"],
  olive: ["#7b8a4a", "#6f683f"],
  leaf: ["#5f8449", "#53653f"],
  bright: ["#a3b95b", "#b29a4b"],
  teal: ["#3f6d60", "#3a4d58"],
  deep: ["#2f5140", "#2d3a42"],
  shade: ["#254238", "#29303e"],
  white: ["#faf5e6", "#f6dcc0"],
  butter: ["#f0cd5c", "#eeb04c"],
  blue: ["#6f86c4", "#6c69a8"],
  mauve: ["#b49cc2", "#a681a8"],
  blush: ["#eebfae", "#eba58b"],
} as const;
type Pigment = keyof typeof PIGMENTS;
const NAMES = Object.keys(PIGMENTS) as Pigment[];

export function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const grid = (() => {
  const r = dice(5);
  return Float32Array.from({ length: 4096 }, r);
})();
function drift(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [fx, fy] = [x - i, y - j];
  const at = (a: number, b: number) => grid[((a & 63) + (b & 63) * 64) & 4095];
  const [u, v] = [fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)];
  const top = at(i, j) + (at(i + 1, j) - at(i, j)) * u;
  const low = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * u;
  return top + (low - top) * v;
}

const CELL_W = 72;
const CELL_H = 24;
const SHAPES = 3;
const TONES = 4;

const mixHex = (hex: string, k: number) => {
  const c = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  const to = k > 0 ? [255, 246, 224] : [38, 48, 66];
  return c.map((v, i) => Math.round(v + (to[i] - v) * Math.abs(k)));
};

/** Every pigment in four tones and three stroke shapes, ready to stamp. */
function brushes(hour: Hour) {
  const cv = document.createElement("canvas");
  cv.width = CELL_W * SHAPES * TONES;
  cv.height = CELL_H * NAMES.length;
  const ctx = cv.getContext("2d") as CanvasRenderingContext2D;
  const px = ctx.createImageData(cv.width, cv.height);
  NAMES.forEach((name, row) => {
    for (let col = 0; col < SHAPES * TONES; col++) {
      const r = dice(col % SHAPES);
      const rgb = mixHex(PIGMENTS[name][hour], [-0.12, 0, 0.1, 0.22][Math.floor(col / SHAPES)]);
      for (let y = 0; y < CELL_H; y++) {
        const edge = Math.abs((y + 0.5) / CELL_H - 0.5) * 2;
        const load = 0.55 + 0.45 * r();
        const from = 3 + 9 * r() + edge * edge * 12;
        const to = CELL_W - 3 - 16 * r() - edge * edge * 14;
        const lift = (r() - 0.5) * 26;
        for (let x = 0; x < CELL_W; x++) {
          const a =
            Math.min(1, Math.max(0, (x - from) / 4)) *
            Math.min(1, Math.max(0, (to - x) / 10)) *
            (1 - edge ** 6) *
            (load - (x / CELL_W) * 0.22);
          const i = ((row * CELL_H + y) * cv.width + col * CELL_W + x) * 4;
          px.data[i] = rgb[0] + lift;
          px.data[i + 1] = rgb[1] + lift;
          px.data[i + 2] = rgb[2] + lift;
          px.data[i + 3] = a * 255;
        }
      }
    }
  });
  ctx.putImageData(px, 0, 0);
  return cv;
}

function easel(g: Ground, hour: Hour, scale: number, seed: number) {
  const cv = document.createElement("canvas");
  cv.width = Math.round(g.w * scale);
  cv.height = Math.round(g.h * scale);
  const ctx = cv.getContext("2d") as CanvasRenderingContext2D;
  const stamp = brushes(hour);
  const r = dice(seed);
  /** One touch of the brush, centred on x, y. */
  const dab = (
    p: Pigment,
    x: number,
    y: number,
    len: number,
    wide: number,
    angle: number,
    alpha = 1,
  ) => {
    const col = Math.floor(r() * SHAPES * TONES);
    const [c, s] = [Math.cos(angle) * scale, Math.sin(angle) * scale];
    ctx.setTransform(c, s, -s, c, x * scale, y * scale);
    ctx.globalAlpha = alpha;
    ctx.drawImage(
      stamp,
      col * CELL_W,
      NAMES.indexOf(p) * CELL_H,
      CELL_W,
      CELL_H,
      -len / 2,
      -wide / 2,
      len,
      wide,
    );
  };
  const pick = <T>(list: readonly T[]) => list[Math.floor(r() * list.length)];
  const daisy = (x: number, y: number, size: number, petal: Pigment, heart: Pigment) => {
    const turn = r() * 3;
    const squash = 0.55 + r() * 0.4;
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = turn + (i / n) * Math.PI * 2;
      dab(
        petal,
        x + Math.cos(a) * size * 0.62,
        y + Math.sin(a) * size * 0.62 * squash,
        size * 1.1,
        size * 0.5,
        Math.atan2(Math.sin(a) * squash, Math.cos(a)),
      );
    }
    dab(heart, x, y, size * 0.85, size * 0.6, 0);
    dab(heart, x, y - size * 0.05, size * 0.6, size * 0.45, 0.4);
  };
  return { cv, ctx, r, dab, pick, daisy };
}

export function paintMeadow(g: Ground, hour: Hour, scale: number): HTMLCanvasElement {
  const { cv, ctx, r, dab, pick, daisy } = easel(g, hour, scale, 11);
  const { w, h, horizon } = g;
  const up = -Math.PI / 2;
  const wash = ctx.createLinearGradient(0, 0, 0, horizon * scale);
  wash.addColorStop(0, PIGMENTS.skyTop[hour]);
  wash.addColorStop(0.55, PIGMENTS.skyMid[hour]);
  wash.addColorStop(1, PIGMENTS.skyLow[hour]);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, cv.width, (horizon + 30) * scale);

  // Sky: long flat strokes, clouds where the drift is high, warm light low on the right.
  const sky = Math.round((w * horizon) / 210);
  for (let i = 0; i < sky; i++) {
    const [x, y] = [r() * w, r() * (horizon + 10)];
    const t = y / horizon + (r() - 0.5) * 0.35;
    const c = drift(x / 210 + 3, y / 62);
    const near = Math.hypot((x - w * 0.7) / (w * 0.3 + 120), (y - horizon) / (horizon * 0.75));
    let p: Pigment = t < 0.35 ? "skyTop" : t < 0.72 ? "skyMid" : "skyLow";
    if (c > 0.62) p = "cloud";
    else if (c < 0.3 && t < 0.7) p = "cloudShade";
    if (near < 0.75 && r() > near) p = "glow";
    dab(p, x, y, 60 + r() * 110, 12 + r() * 20, (r() - 0.5) * 0.3 - 0.05, 0.34 + r() * 0.3);
  }

  // Hills, a hedge line and a row of poplars standing in the mist.
  for (let x = -20; x < w + 20; x += 5) {
    const far = horizon - 24 - 20 * drift(x / 260 + 9, 2);
    const y0 = far + r() * (horizon - far);
    dab("hillFar", x, y0, 26 + r() * 30, 9, (r() - 0.5) * 0.4, 0.6);
    const near = horizon - 6 - 22 * drift(x / 150 + 30, 7) ** 1.5;
    dab("hill", x, near + r() * 12, 14 + r() * 16, 8, up + (r() - 0.5) * 1.6, 0.6);
  }
  const poplar = (x: number, tall: number) => {
    for (let i = 0; i < tall * 1.5; i++) {
      const t = r();
      const half = Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.13)) ** 0.8 * tall * 0.115;
      const dx = (r() * 2 - 1) * half;
      dab(
        dx > half * 0.1 ? "treeLight" : "tree",
        x + dx,
        horizon + 4 - t * tall,
        9 + r() * 10,
        4 + r() * 3,
        up + dx * 0.03 + (r() - 0.5) * 0.5,
        0.42 + 0.2 * r(),
      );
    }
  };
  const unit = Math.min(1, 0.55 + w / 3200);
  for (const [x, t] of [
    [0.045, 118],
    [0.075, 142],
    [0.108, 126],
    [0.142, 96],
    [0.9, 84],
    [0.925, 104],
    [0.955, 92],
  ])
    poplar(x * w, t * unit);
  for (let x = -20; x < w + 20; x += 9)
    dab("mist", x, horizon + 4 + (r() - 0.5) * 26, 70 + r() * 90, 10 + r() * 10, 0, 0.3);

  // The field, from far to near. Every stroke is larger than the one behind it.
  const depth = h - horizon;
  for (let y = horizon + 2; y < h - 26; ) {
    const d = (y - horizon) / depth;
    const near = Math.min(1, d * 1.7);
    const gap = 3.2 + 15 * near;
    for (let x = -10 + r() * gap; x < w + 10; x += gap * (0.6 + r() * 0.8)) {
      const yy = y + (r() - 0.5) * gap;
      if (yy > h - 62 + 34 * drift(x / 40, 50)) continue; // ragged lower edge
      const c = drift(x / (70 + 260 * near) + 40, d * 9 + 3);
      const c2 = drift(x / (40 + 150 * near) + 11, d * 14 + 20);
      const mass: Pigment =
        near < 0.22
          ? pick(c > 0.5 ? ["straw", "ochre", "rose", "sage"] : ["sage", "sage", "straw", "olive"])
          : near < 0.6
            ? pick(
                c > 0.55 ? ["olive", "ochre", "straw", "leaf"] : ["olive", "leaf", "teal", "sage"],
              )
            : pick(
                c > 0.55 ? ["leaf", "olive", "teal", "bright"] : ["teal", "deep", "leaf", "shade"],
              );
      dab(
        mass,
        x,
        yy,
        12 + 74 * near + r() * 20 * near,
        5 + 9 * near,
        near < 0.12 ? (r() - 0.5) * 0.5 : up + (r() - 0.5) * (0.9 - 0.45 * near),
        0.86,
      );
      if (r() < 0.62 * near + 0.1)
        dab(
          pick(
            c2 > 0.52 ? ["bright", "straw", "leaf", "bright"] : ["teal", "leaf", "olive", "sage"],
          ),
          x + (r() - 0.5) * gap,
          yy - 12 * near,
          16 + 100 * near * (0.5 + r() * 0.7),
          1.6 + 3 * near,
          up + (r() - 0.5) * 0.5,
          0.9,
        );
      // Small flowers grow in drifts of one colour.
      if (r() < (c2 > 0.48 ? 0.5 : 0.14) * (1.15 - near * 0.8)) {
        const kind: Pigment =
          c2 > 0.66
            ? "white"
            : c > 0.62
              ? pick(["butter", "blush", "straw"])
              : c < 0.36
                ? pick(["blue", "mauve", "blue"])
                : pick(["white", "blush", "white", "butter"]);
        const size = 1.6 + 7.2 * near;
        const [fx, fy] = [x + (r() - 0.5) * gap, yy - 8 - 30 * near];
        if (near > 0.42 && kind === "white") daisy(fx, fy, size, "white", "butter");
        else if (near > 0.42 && kind === "blue") daisy(fx, fy, size * 0.9, "blue", "mauve");
        else {
          dab(kind, fx, fy, size * 2.4, size * 1.5, (r() - 0.5) * 1.4);
          if (near > 0.2) dab(kind, fx + size * 0.4, fy - size * 0.3, size * 1.5, size, r() * 3);
        }
      }
    }
    y += 2.4 + 13 * near;
  }
  return cv;
}

/** Grass and daisies in front of the cards, on a clear ground. */
export function paintFront(g: Ground, hour: Hour, scale: number): HTMLCanvasElement {
  const { cv, ctx, r, pick, daisy } = easel(g, hour, scale, 23);
  const { w, h, cards } = g;
  const foot = Math.max(...cards.map((c) => c.y + c.h));
  const last = cards.filter((c) => c.y + c.h > foot - 40);
  // How high a blade may reach here: only the hem of a card is ever covered.
  const limit = (x: number) =>
    last.some((c) => x > c.x - 6 && x < c.x + c.w + 6) ? foot - 26 : foot - 150;
  const blade = (x: number, y: number, tall: number, lean: number, wide: number, p: Pigment) => {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.globalAlpha = 0.94;
    const rgb = mixHex(PIGMENTS[p][hour], (r() - 0.5) * 0.3);
    ctx.fillStyle = `rgb(${rgb.join()})`;
    ctx.beginPath();
    ctx.moveTo(x - wide / 2, y);
    ctx.quadraticCurveTo(x - wide / 2 + lean * 0.2, y - tall * 0.6, x + lean, y - tall);
    ctx.quadraticCurveTo(x + wide / 2 + lean * 0.25, y - tall * 0.55, x + wide / 2, y);
    ctx.fill();
  };
  const layers: [number, Pigment[]][] = [
    [46, ["deep", "teal", "shade", "leaf"]],
    [34, ["leaf", "olive", "teal", "deep"]],
    [20, ["bright", "leaf", "straw", "olive"]],
  ];
  for (const [rise, colours] of layers) {
    for (let x = -10; x < w + 10; x += 4.4) {
      const y = h - rise - 22 * drift(x / 30, rise);
      const roof = limit(x);
      const tall = Math.min(y - roof - r() * 22, 46 + r() * 150);
      if (tall < 14) continue;
      const lean = (r() - 0.45) * tall * 0.34;
      blade(x + (r() - 0.5) * 5, y, tall * (0.6 + 0.4 * r()), lean, 3 + r() * 4, pick(colours));
    }
  }
  for (let x = 8; x < w; x += 34 + r() * 54) {
    const roof = limit(x) + 12;
    const y = Math.max(roof, h - 84 - r() * 120);
    blade(x, h - 40, h - 40 - y, 2, 2.6, "leaf");
    const blue = drift(x / 120, 90) < 0.42;
    daisy(x + 2, y, 8 + r() * 5, blue ? "blue" : "white", blue ? "mauve" : "butter");
  }
  return cv;
}

export const ATLAS = { size: 160, open: 5, bud: 5, stem: 6, cols: 7 };

/** Five poppy heads, a bud and a stroke of stem, side by side. */
export function paintPoppies(): HTMLCanvasElement {
  const S = ATLAS.size;
  const cv = document.createElement("canvas");
  cv.width = S * ATLAS.cols;
  cv.height = S;
  const ctx = cv.getContext("2d") as CanvasRenderingContext2D;
  const r = dice(77);
  const reds = ["#d8371c", "#cc2f19", "#e24524", "#b82416", "#ea5a31"];
  const stroke = (
    colour: string,
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    wide: number,
  ) => {
    ctx.strokeStyle = colour;
    ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const o = (i - 2) * wide * 0.2;
      ctx.lineWidth = wide * (0.24 + r() * 0.3);
      ctx.globalAlpha = 0.5 + r() * 0.4;
      ctx.beginPath();
      ctx.moveTo(x0 + o * 0.5, y0 + o * 0.3);
      ctx.quadraticCurveTo(
        cx + o,
        cy + o * 0.5,
        x1 + o * (0.9 + r() * 0.3),
        y1 - Math.abs(o) * 0.4,
      );
      ctx.stroke();
    }
  };
  // squash: how far it is tipped towards us, cup: how closed the petals are.
  const heads = [
    { squash: 0.72, cup: 0.25, turn: 0.2 },
    { squash: 0.5, cup: 0.55, turn: 0.9 },
    { squash: 0.86, cup: 0.1, turn: 1.7 },
    { squash: 0.34, cup: 0.85, turn: 0.5 },
    { squash: 0.6, cup: 0.4, turn: 2.4 },
  ];
  heads.forEach((k, n) => {
    const [ox, oy] = [S * (n + 0.5), S * 0.52];
    const R = S * 0.4;
    ctx.save();
    ctx.beginPath();
    ctx.rect(S * n, 0, S, S);
    ctx.clip();
    for (const front of [false, true])
      for (let i = 0; i < 46; i++) {
        const a = k.turn + (i / 46) * Math.PI * 2;
        const down = Math.sin(a);
        if (down > 0 !== front) continue;
        const petal = 0.86 + 0.14 * Math.abs(Math.cos(a * 2 + k.turn));
        const len = R * petal * (0.92 + r() * 0.12);
        const x1 = ox + Math.cos(a) * len * (1 - k.cup * 0.15);
        const y1 =
          oy + down * len * k.squash - (front ? R * k.cup * 0.95 * down : R * k.cup * 0.35);
        const base = oy + (front ? R * k.cup * 0.42 : 0);
        const edge = Math.abs(Math.cos(a * 2 + k.turn)) < 0.25;
        const c = edge ? reds[3] : front ? reds[Math.floor(r() * 3)] : reds[r() < 0.5 ? 1 : 4];
        stroke(c, ox, base, (ox + x1) / 2, (base + y1) / 2 - R * 0.06, x1, y1, R * 0.42);
      }
    // light catching the far petals
    for (let i = 0; i < 9; i++) {
      const a = -0.5 - i * 0.27;
      const x = ox + Math.cos(a) * R * 0.74;
      const y = oy + Math.sin(a) * R * 0.74 * k.squash - R * k.cup * 0.33;
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = "#ff9a6c";
      ctx.lineWidth = R * 0.06;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * R * 0.16, y + Math.sin(a) * R * 0.16 * k.squash);
      ctx.stroke();
    }
    if (k.cup < 0.7) {
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = "#2a1a26";
      ctx.beginPath();
      ctx.ellipse(ox, oy - R * k.cup * 0.1, R * 0.23, R * 0.23 * k.squash, 0, 0, 7);
      ctx.fill();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const q = R * (0.27 + r() * 0.08);
        ctx.beginPath();
        ctx.arc(
          ox + Math.cos(a) * q,
          oy - R * k.cup * 0.1 + Math.sin(a) * q * k.squash,
          R * 0.028,
          0,
          7,
        );
        ctx.fill();
      }
      ctx.fillStyle = "#93a06a";
      ctx.beginPath();
      ctx.ellipse(ox, oy - R * k.cup * 0.1 - 2, R * 0.09, R * 0.08 * k.squash, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  });
  // bud
  const bx = S * 5.5;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    stroke(
      i % 6 === 0 ? "#d8371c" : ["#6f8a4c", "#587540", "#8fa35d"][i % 3],
      bx,
      S * 0.62,
      bx + Math.cos(a) * S * 0.12,
      S * 0.5,
      bx + Math.cos(a) * S * 0.08,
      S * (0.5 - 0.2 * Math.abs(Math.sin(a))),
      S * 0.09,
    );
  }
  // stem: a loose vertical stroke
  ctx.globalAlpha = 1;
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = ["#5d7d45", "#456637", "#83994f"][i % 3];
    ctx.fillRect(S * 6.12 + (i / 26) * S * 0.76, 0, S * 0.05, S);
  }
  return cv;
}
