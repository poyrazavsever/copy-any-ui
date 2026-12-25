/*
 * The view, drawn as white shapes on black, one sheet per layer. Units: the scene is WIDE by TALL,
 * y counts up from the bottom, and the ground the links stand on begins at GROUND.
 */

export const WIDE = 1840;
export const TALL = 700;
export const GROUND = 110;
export const TOWER = { x: 470, foot: GROUND + 40, deck: GROUND + 268 };
/** Where the search light hangs. */
export const LAMP = { x: TOWER.x + 63, y: TOWER.deck + 47 };

type Pen = CanvasRenderingContext2D;
type Dice = () => number;

function dice(seed: number): Dice {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A line through fixed points with smaller and smaller cracks in it. */
function ridge(points: [number, number][], rough: number, r: Dice) {
  let line = points;
  let size = rough;
  for (let round = 0; round < 6; round++) {
    const next: [number, number][] = [line[0]];
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1];
      const [bx, by] = line[i];
      const at = 0.4 + r() * 0.2;
      next.push([ax + (bx - ax) * at, ay + (by - ay) * at + (r() - 0.5) * size], [bx, by]);
    }
    line = next;
    size *= 0.52;
  }
  return line;
}

function land(c: Pen, line: [number, number][]) {
  c.beginPath();
  c.moveTo(line[0][0], 0);
  for (const [x, y] of line) c.lineTo(x, y);
  c.lineTo(line[line.length - 1][0], 0);
  c.fill();
  return (x: number) => {
    const i = Math.max(
      1,
      line.findIndex((p) => p[0] >= x),
    );
    const [ax, ay] = line[i - 1];
    const [bx, by] = line[i];
    return ay + ((by - ay) * (x - ax)) / (bx - ax || 1);
  };
}

/** One conifer: drooping boughs, widest near the ground, each with a torn lower edge. */
function conifer(c: Pen, x: number, foot: number, h: number, r: Dice, thin = false) {
  const reach = h * (thin ? 0.15 : 0.19) * (0.85 + r() * 0.3);
  const rows = Math.round(Math.min(thin ? 22 : 30, 7 + h / (thin ? 8 : 6)));
  const lean = (r() - 0.5) * h * 0.02;
  c.beginPath();
  c.moveTo(x - h * 0.011, foot - 8);
  c.lineTo(x + lean, foot + h);
  c.lineTo(x + h * 0.011, foot - 8);
  c.fill();
  for (let i = 1; i <= rows; i++) {
    const t = i / rows;
    const y = foot + h * (1 - t * (thin ? 0.78 : 0.93));
    const mid = x + lean * (1 - t);
    for (const side of [-1, 1]) {
      if (thin && r() < 0.16) continue;
      const w = reach * t ** 0.8 * (0.62 + r() * 0.5) * side;
      const drop = Math.abs(w) * (0.28 + r() * 0.3);
      const fat = (h / rows) * (thin ? 0.8 : 1.75);
      c.beginPath();
      c.moveTo(mid, y + fat * 0.7);
      c.quadraticCurveTo(mid + w * 0.55, y + fat * 0.1, mid + w, y - drop);
      const twigs = h > 60 ? 5 : 2;
      for (let k = 1; k <= twigs; k++) {
        const u = 1 - k / (twigs + 0.6);
        c.lineTo(mid + w * (u + 0.09), y - drop * u ** 1.4 + fat * 0.12);
        c.lineTo(mid + w * u, y - drop * u ** 1.4 - fat * (0.45 + r() * 0.7));
      }
      c.lineTo(mid, y - fat * 0.9);
      c.fill();
    }
  }
}

/** A leaf tree: a bare foot and a crown whose edge is torn by the leaves. */
function leafy(c: Pen, x: number, foot: number, h: number, r: Dice, slim: boolean) {
  const wide = h * (slim ? 0.13 : 0.27) * (0.9 + r() * 0.25);
  const tall = h * (slim ? 0.45 : 0.33);
  const mid = foot + h - tall;
  c.beginPath();
  c.moveTo(x - h * 0.016, foot - 8);
  c.lineTo(x - h * 0.007, mid);
  c.lineTo(x + h * 0.007, mid);
  c.lineTo(x + h * 0.016, foot - 8);
  c.fill();
  if (!slim)
    for (const s of [-1, 1]) {
      c.lineWidth = h * 0.012;
      c.beginPath();
      c.moveTo(x, foot + h * 0.26);
      c.lineTo(x + s * wide * 0.6, mid - tall * 0.3);
      c.stroke();
    }
  const teeth = Math.round(Math.min(70, 16 + h * 0.36));
  const waves = [r() * 6, r() * 6, r() * 6];
  c.beginPath();
  for (let i = 0; i <= teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const lumps = slim
      ? 1 + 0.06 * Math.sin(a * 5 + waves[0])
      : 1 + 0.09 * Math.sin(a * 4 + waves[0]) + 0.07 * Math.sin(a * 7 + waves[1]);
    const k = lumps * (i % 2 ? 1 : 0.9 + r() * 0.07);
    // Poplars are pointed at the top, oaks are flat below.
    const px = Math.cos(a) * wide * k * (slim ? 1 - Math.max(0, Math.sin(a)) * 0.45 : 1);
    const py = Math.sin(a) * tall * k * (!slim && Math.sin(a) < 0 ? 0.74 : 1);
    if (i) c.lineTo(x + px, mid + py);
    else c.moveTo(x + px, mid + py);
  }
  c.fill();
}

function wood(
  c: Pen,
  at: (x: number) => number,
  count: number,
  size: [number, number],
  r: Dice,
  bias: (x: number) => number = () => 1,
) {
  for (let i = 0; i < count; i++) {
    const x = ((i + r() * 0.9) / count) * WIDE;
    const h = (size[0] + (size[1] - size[0]) * r() ** 1.6) * bias(x / WIDE);
    const kind = r();
    if (h < 8) continue;
    if (kind < 0.36) conifer(c, x, at(x) - 6, h, r, kind < 0.08);
    else if (kind < 0.62) leafy(c, x, at(x) - 6, h * 0.94, r, true);
    else leafy(c, x, at(x) - 6, h * 0.72, r, false);
  }
}

/** How wide the glass drum is at a given height above its floor. */
const drum = (up: number) => 33 + up * 0.3;

function tower(c: Pen) {
  const { x, foot, deck } = TOWER;
  const line = (a: number, b: number, d: number, e: number, w: number) => {
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(a, b);
    c.lineTo(d, e);
    c.stroke();
  };
  c.lineCap = "round";
  // Four legs that spread like roots, held by three rings.
  for (const [low, high, w] of [
    [-78, -17, 7],
    [78, 17, 7],
    [-34, -7, 5],
    [34, 7, 5],
  ]) {
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x + low, foot - 46);
    c.quadraticCurveTo(x + high * 1.15, foot + 60, x + high, deck);
    c.stroke();
  }
  for (const [y, half] of [
    [foot + 38, 37],
    [foot + 104, 24],
    [foot + 166, 20],
  ]) {
    c.lineWidth = 3.4;
    c.beginPath();
    c.ellipse(x, y, half, 4.5, 0, 0, 7);
    c.stroke();
  }
  // The stair winds around them.
  const turns = 5.5;
  const top = deck - 4;
  let before: [number, number] | null = null;
  for (let i = 0; i <= 150; i++) {
    const t = i / 150;
    const a = t * turns * Math.PI * 2;
    const y = foot - 10 + (top - foot + 10) * t;
    const px = x + Math.cos(a) * 31;
    const near = Math.sin(a) > 0;
    if (i % 2 === 0) line(x + Math.cos(a) * 9, y, px, y, near ? 2.6 : 1.5);
    if (before) line(before[0], before[1] + 12, px, y + 12, near ? 2.4 : 1.3);
    if (i % 4 === 0) line(px, y, px, y + 12, 1.1);
    before = [px, y];
  }
  // A glass drum, wider at the top, under a thin round roof.
  c.beginPath();
  c.moveTo(x - 15, deck - 16);
  c.lineTo(x - drum(0), deck);
  c.lineTo(x - drum(13), deck + 13);
  c.lineTo(x + drum(13), deck + 13);
  c.lineTo(x + drum(0), deck);
  c.lineTo(x + 15, deck - 16);
  c.fill();
  c.lineCap = "butt";
  for (let i = 0; i <= 6; i++) {
    const s = i / 3 - 1;
    line(x + drum(10) * s, deck + 10, x + drum(58) * s, deck + 58, i % 6 ? 2.6 : 4);
  }
  c.save();
  c.globalAlpha = 0.5;
  c.beginPath();
  c.moveTo(x - drum(12), deck + 12);
  c.lineTo(x - drum(57), deck + 57);
  c.lineTo(x + drum(57), deck + 57);
  c.lineTo(x + drum(12), deck + 12);
  c.fill();
  c.restore();
  c.beginPath();
  c.moveTo(x - 80, deck + 60);
  c.quadraticCurveTo(x, deck + 92, x + 80, deck + 60);
  c.quadraticCurveTo(x, deck + 50, x - 80, deck + 60);
  c.fill();
  c.fillRect(x - 9, deck + 72, 18, 12);
  line(x, deck + 80, x, deck + 128, 2);
  c.beginPath();
  c.moveTo(x, deck + 127);
  c.quadraticCurveTo(x + 14, deck + 130, x + 27, deck + 121);
  c.quadraticCurveTo(x + 13, deck + 119, x, deck + 112);
  c.fill();
  // The search light hangs from the edge of the roof.
  line(LAMP.x, deck + 62, LAMP.x, LAMP.y, 2.4);
  c.beginPath();
  c.arc(LAMP.x, LAMP.y, 6.5, 0, 7);
  c.fill();
}

function panes(c: Pen) {
  const { x, deck } = TOWER;
  const at = (s: number, up: number) => x + drum(up) * s;
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i / 3 - 1 + 0.035, (i + 1) / 3 - 1 - 0.035];
    c.beginPath();
    c.moveTo(at(a, 14), deck + 14);
    c.lineTo(at(a, 55), deck + 55);
    c.lineTo(at(b, 55), deck + 55);
    c.lineTo(at(b, 14), deck + 14);
    c.fill();
  }
}

const G = GROUND;
/** From the horizon to the edge of the ground. The order is the order of the shader's layers. */
export const sheets: ((c: Pen) => void)[] = [
  (c) => {
    const r = dice(11);
    land(
      c,
      ridge(
        [
          [-20, G + 330],
          [140, G + 312],
          [330, G + 262],
          [520, G + 226],
          [700, G + 252],
          [880, G + 246],
          [1050, G + 300],
          [1190, G + 382],
          [1270, G + 408],
          [1440, G + 412],
          [1530, G + 372],
          [1650, G + 304],
          [1870, G + 262],
        ],
        26,
        r,
      ),
    );
  },
  (c) => {
    const r = dice(23);
    land(
      c,
      ridge(
        [
          [-20, G + 214],
          [160, G + 236],
          [380, G + 196],
          [620, G + 172],
          [860, G + 214],
          [1080, G + 262],
          [1240, G + 236],
          [1430, G + 192],
          [1640, G + 222],
          [1870, G + 196],
        ],
        22,
        r,
      ),
    );
  },
  (c) => {
    const r = dice(5);
    const at = land(
      c,
      ridge(
        [
          [-20, G + 168],
          [260, G + 128],
          [620, G + 140],
          [980, G + 102],
          [1400, G + 146],
          [1870, G + 172],
        ],
        18,
        r,
      ),
    );
    wood(c, at, 150, [34, 92], r);
  },
  (c) => {
    const r = dice(42);
    const at = land(
      c,
      ridge(
        [
          [-20, G + 128],
          [130, G + 140],
          [250, G + 78],
          [600, G + 62],
          [980, G + 52],
          [1360, G + 58],
          [1500, G + 108],
          [1640, G + 124],
          [1870, G + 96],
        ],
        20,
        r,
      ),
    );
    wood(c, at, 74, [70, 190], r, (u) => (Math.abs(u - 0.255) < 0.036 ? 0.4 : 1));
  },
  tower,
  (c) => {
    const r = dice(77);
    const at = land(
      c,
      ridge(
        [
          [-20, G + 96],
          [190, G + 70],
          [420, G + 26],
          [900, G + 14],
          [1380, G + 24],
          [1660, G + 74],
          [1870, G + 88],
        ],
        14,
        r,
      ),
    );
    wood(c, at, 46, [70, 190], r, (u) => (Math.abs(u - 0.255) < 0.05 ? 0.42 : 1));
  },
  (c) => {
    const r = dice(130);
    const at = land(
      c,
      ridge(
        [
          [-20, G + 24],
          [400, G + 2],
          [920, G - 8],
          [1440, G + 2],
          [1870, G + 26],
        ],
        8,
        r,
      ),
    );
    wood(c, at, 30, [48, 205], r, (u) => 0.3 + Math.min(1, Math.abs(u - 0.42) * 1.9) ** 1.4 * 1.1);
  },
  panes,
];
