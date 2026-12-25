/*
 * Twelve prints. Each one is a rule that takes an edition number from 1 to 50 and gives back one path
 * for every ink, on a sheet of 400 by 560.
 */

export type Print = {
  name: string;
  rule: string;
  price: number;
  /** The number it hangs in the shop with. */
  start: number;
  paper: string;
  inks: string[];
  /** Inks on dark paper cover it instead of mixing with it. */
  dark?: boolean;
  draw: (n: number) => string[];
};

export const EDITION = 50;

const W = 400;
const H = 560;
const f = (v: number) => String(Math.round(v * 10) / 10);
const rect = (x: number, y: number, w: number, h: number) =>
  `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}z`;
const disc = (x: number, y: number, r: number) =>
  `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0z`;
const pill = (x: number, y: number, w: number, h: number) => {
  const r = Math.min(w, h) / 2;
  return `M${f(x + r)} ${f(y)}h${f(w - r * 2)}a${f(r)} ${f(r)} 0 0 1 0 ${f(r * 2)}h${f(r * 2 - w)}a${f(r)} ${f(r)} 0 0 1 0 ${f(-r * 2)}z`;
};
const poly = (...p: number[]) => {
  let d = "";
  for (let i = 0; i < p.length; i += 2) d += `${i ? "L" : "M"}${f(p[i])} ${f(p[i + 1])}`;
  return `${d}z`;
};
const row = (n: number, make: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => make(i)).join("");
const TURN = Math.PI * 2;

const NIGHT = "#1c2352";
const CORAL = "#ff5d48";
const BUTTER = "#ffcf5a";
const MOSS = "#1f7a5c";
const LILAC = "#b9a0f2";
const SKY = "#8ecbf2";
const ROSE = "#f9a9c0";
const PAPER = "#f6f1e6";

export const PRINTS: Print[] = [
  {
    name: "Moon shelf",
    rule: "Twelve moons, each a little older than the last. The number sets the first.",
    price: 90,
    start: 9,
    paper: NIGHT,
    inks: ["#39427f", BUTTER],
    dark: true,
    draw(n) {
      const r = 58;
      let base = "";
      let lit = "";
      for (let i = 0; i < 12; i++) {
        const x = 66 + (i % 3) * 134;
        const y = 70 + Math.floor(i / 3) * 140;
        const age = (n / EDITION + i * 0.055) % 1;
        base += disc(x, y, r);
        const k = Math.cos(age * TURN);
        const side = age < 0.5 ? 1 : 0;
        lit += `M${x} ${y - r}A${r} ${r} 0 0 ${side} ${x} ${y + r}A${f(Math.max(0.1, Math.abs(k) * r))} ${r} 0 0 ${k > 0 === (side === 1) ? 0 : 1} ${x} ${y - r}z`;
      }
      return [base, lit];
    },
  },
  {
    name: "Slow slice",
    rule: "One circle, cut into fourteen strips. The number is how far they slide.",
    price: 120,
    start: 21,
    paper: PAPER,
    inks: [CORAL, SKY],
    draw(n) {
      const h = H / 14;
      const strips = row(14, (i) => {
        const a = Math.abs((i + 0.5) * h - H / 2);
        if (a > 188) return "";
        const w = Math.sqrt(188 * 188 - a * a);
        const off = Math.sin(i * 0.72 + n * 0.31) * Math.min(W / 2 - w, 20 + n * 1.4);
        return rect(W / 2 - w + off, i * h, w * 2, h - 5);
      });
      return [strips, disc(W / 2 + Math.cos(n * 0.4) * 80, H / 2 + Math.sin(n * 0.4) * 160, 118)];
    },
  },
  {
    name: "Tide table",
    rule: "Fourteen rows of water. The number says what time it is.",
    price: 70,
    start: 14,
    paper: ROSE,
    inks: [MOSS, CORAL],
    draw(n) {
      let sea = "";
      let sand = "";
      for (let i = 0; i < 14; i++) {
        const w = 200 + 158 * Math.sin(i * 0.46 + n * 0.29) * Math.cos(n * 0.13 + 0.4);
        sea += pill(0, i * 40 + 4, w, 32);
        sand += pill(w + 8, i * 40 + 4, W - w - 8, 32);
      }
      return [sea, sand];
    },
  },
  {
    name: "Fiftieths",
    rule: "Fifty rays, one for each print. Yours are the long ones.",
    price: 140,
    start: 33,
    paper: BUTTER,
    inks: [NIGHT, CORAL],
    draw(n) {
      const ray = (i: number, a: number, b: number) => {
        const t = (i / EDITION) * TURN - Math.PI / 2;
        const g = 0.044;
        const at = (r: number, o: number) => [
          W / 2 + Math.cos(t + o) * r,
          H / 2 + Math.sin(t + o) * r,
        ];
        return poly(...at(a, -g), ...at(b, -g), ...at(b, g), ...at(a, g));
      };
      return [
        row(n, (i) => ray(i, 74, 196)),
        row(EDITION - n, (i) => ray(i + n, 74, 116)) + disc(W / 2, H / 2, 46),
      ];
    },
  },
  {
    name: "Double comb",
    rule: "Two combs that never touch. The number moves the gap.",
    price: 80,
    start: 5,
    paper: PAPER,
    inks: [NIGHT, LILAC],
    draw(n) {
      const w = W / 10;
      const cut = (i: number) =>
        H / 2 + 200 * Math.sin(i * 0.62 + n * 0.37) * (0.45 + 0.5 * Math.abs(Math.cos(n * 0.21)));
      return [
        row(10, (i) => rect(i * w + 3, 0, w - 6, cut(i) - 9)),
        row(10, (i) => rect(i * w + 3, cut(i) + 9, w - 6, H - cut(i) - 9)),
      ];
    },
  },
  {
    name: "Orchard",
    rule: "Trees shrink near the sun. The number moves the sun.",
    price: 90,
    start: 40,
    paper: SKY,
    inks: [MOSS, CORAL],
    draw(n) {
      const a = (n / EDITION) * TURN * 2;
      const x = W / 2 + Math.cos(a) * (40 + n * 1.7);
      const y = H / 2 + Math.sin(a) * (60 + n * 2.6);
      let trees = "";
      for (let j = 0; j < 11; j++)
        for (let i = 0; i < 8; i++) {
          const tx = 25 + i * 50;
          const ty = 26 + j * 50.8;
          const d = Math.hypot(tx - x, ty - y);
          if (d > 74) trees += disc(tx, ty, Math.min(23.5, 3 + (d - 74) * 0.115));
        }
      return [trees, disc(x, y, 62)];
    },
  },
  {
    name: "Late stairs",
    rule: "Climb from left to right. The number counts the steps, and lifts the ball.",
    price: 70,
    start: 27,
    paper: PAPER,
    inks: [MOSS, BUTTER, CORAL],
    draw(n) {
      const s = 4 + ((n - 1) % 7);
      const w = W / s;
      const h = (H - 170) / s;
      const at = Math.floor(((n - 1) / EDITION) * s);
      const r = Math.min(56, w * 0.49);
      return [
        row(s, (i) => rect(i * w, H - (i + 1) * h, w / 2, (i + 1) * h)),
        row(s, (i) => rect(i * w + w / 2, H - (i + 1) * h, w / 2, (i + 1) * h)),
        disc(Math.min(W - r, Math.max(r, at * w + w / 2)), H - (at + 1) * h - r, r),
      ];
    },
  },
  {
    name: "Four doors",
    rule: "Each door opens up or down. The number is the key.",
    price: 110,
    start: 18,
    paper: LILAC,
    inks: [NIGHT, CORAL],
    draw(n) {
      let a = "";
      let b = "";
      for (let i = 0; i < 4; i++) {
        const x = (i % 2) * 202;
        const y = (i >> 1) * 282;
        const down = (n >> i) & 1;
        const rings = 2 + ((n + i * 3) % 4);
        for (let k = 0; k < rings * 2; k++) {
          const g = (k * 99) / (rings * 2);
          const r = 99 - g;
          const low = down ? y : y + 278;
          const edge = down ? y + 278 - g - r : y + g + r;
          const d = `M${f(x + g)} ${low}V${f(edge)}A${f(r)} ${f(r)} 0 0 ${down ? 0 : 1} ${f(x + g + r * 2)} ${f(edge)}V${low}z`;
          if (i % 3) b += d;
          else a += d;
        }
      }
      return [a, b];
    },
  },
  {
    name: "Leaning stack",
    rule: "Seven stones in a new order every time. None has fallen yet.",
    price: 80,
    start: 36,
    paper: NIGHT,
    inks: [ROSE, CORAL, SKY],
    dark: true,
    draw(n) {
      const out = ["", "", ""];
      let x = W / 2;
      for (let i = 0; i < 7; i++) {
        const w = 130 + ((n * 37 + i * 71) % 190);
        x = Math.min(W - w / 2, Math.max(w / 2, x + Math.sin(n * 1.7 + i * 2.1) * 46));
        out[(i * 2 + n) % 3] += pill(x - w / 2, H - (i + 1) * 80 + 2, w, 76);
      }
      return out;
    },
  },
  {
    name: "Folded kites",
    rule: "Every square is folded once. The number chooses the corner.",
    price: 100,
    start: 11,
    paper: PAPER,
    inks: [CORAL, NIGHT],
    draw(n) {
      const out = ["", ""];
      for (let j = 0; j < 7; j++)
        for (let i = 0; i < 5; i++) {
          const x = i * 80;
          const y = j * 80;
          const k = Math.abs(((i - 2) * (n % 7) + (j - 3) * (1 + (n % 4)) + n) % 4);
          const p = [x, y, x + 80, y, x + 80, y + 80, x, y + 80];
          p.splice(k * 2, 2);
          out[(i + j + (n % 2)) % 2] += poly(...p);
        }
      return out;
    },
  },
  {
    name: "Loose weave",
    rule: "Five bands down, seven across. The number says who goes over.",
    price: 110,
    start: 7,
    paper: BUTTER,
    inks: [MOSS, ROSE],
    dark: true,
    draw(n) {
      const over = (i: number, j: number) =>
        (i * (1 + (n % 3)) + j * (1 + ((n >> 1) % 3)) + n) % 3 !== 0;
      let down = "";
      let across = "";
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 7; j++) {
          const x = i * 82 + 8;
          const y = j * 81 + 10;
          const v = over(i, j);
          down += v ? rect(x, y - 10, 56, 74) : rect(x, y - 10, 56, 4) + rect(x, y + 60, 56, 4);
          across += v ? rect(x - 8, y, 4, 54) + rect(x + 60, y, 4, 54) : rect(x - 8, y, 72, 54);
          down += rect(x, y + 64, 56, j < 6 ? 7 : 0);
          across += rect(x + 64, y, i < 4 ? 10 : 0, 54);
        }
      return [down, across];
    },
  },
  {
    name: "Open fan",
    rule: "Two fans share a sheet. The number adds blades.",
    price: 130,
    start: 24,
    paper: PAPER,
    inks: [NIGHT, CORAL, BUTTER],
    draw(n) {
      const m = 3 + Math.floor(n / 6);
      const open = (Math.PI / 2) * (0.72 + 0.28 * Math.abs(Math.sin(n * 0.5)));
      const blade = (x: number, y: number, a: number, w: number, r: number) =>
        `M${x} ${y}L${f(x + Math.cos(a) * r)} ${f(y + Math.sin(a) * r)}A${r} ${r} 0 0 1 ${f(x + Math.cos(a + w) * r)} ${f(y + Math.sin(a + w) * r)}z`;
      const w = open / (m * 2 - 1);
      return [
        row(m, (i) => blade(0, H, -Math.PI / 2 + i * 2 * w, w, 392)),
        row(m, (i) => blade(W, 0, Math.PI / 2 + i * 2 * w, w, 392)),
        disc(74 + n * 1.2, 74, 74),
      ];
    },
  },
];
