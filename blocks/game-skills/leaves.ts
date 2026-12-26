/* Leaves, blossoms and fruit are painted once and then stamped, so a full tree stays cheap to draw. */

export type Paint = (name: string) => string;

const sheet = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  if (c) draw(c);
  return canvas;
};

/** A leaf that points right, 160 long and 90 wide, held at its stalk on the left. */
export const LEAF = { w: 176, h: 100, stalk: 8, length: 160 };

function leafShape(c: CanvasRenderingContext2D, half: -1 | 0 | 1) {
  c.beginPath();
  c.moveTo(26, 50);
  if (half <= 0) c.bezierCurveTo(46, 2, 104, -4, 168, 50);
  else c.lineTo(168, 50);
  if (half >= 0) c.bezierCurveTo(108, 104, 50, 98, 26, 50);
  c.closePath();
}

const leaf = (base: string, light: number, back: boolean) =>
  sheet(LEAF.w, LEAF.h, (c) => {
    const mix = (to: string, n: number) => `color-mix(in oklab, ${base}, ${to} ${n}%)`;
    c.lineCap = "round";
    c.strokeStyle = mix("#e9f0b4", 30);
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(4, 52);
    c.quadraticCurveTo(16, 47, 30, 50);
    c.stroke();
    for (const half of [-1, 1] as const) {
      const g = c.createLinearGradient(30, 8, 150, 92);
      const lit = half < 0 ? light : light - 20;
      g.addColorStop(0, mix(lit > 0 ? "#f4f7b0" : "#0b3b2a", Math.abs(lit)));
      g.addColorStop(1, mix(lit - 14 > 0 ? "#f4f7b0" : "#0b3b2a", Math.abs(lit - 14)));
      leafShape(c, half);
      c.fillStyle = g;
      c.fill();
    }
    leafShape(c, 0);
    c.clip();
    c.strokeStyle = back ? mix("#0b3b2a", 24) : mix("#f1f6c0", 34);
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(26, 50);
    c.quadraticCurveTo(96, 44, 166, 50);
    c.stroke();
    c.lineWidth = 1.3;
    for (let i = 0; i < 6; i++) {
      const x = 44 + i * 18;
      c.beginPath();
      c.moveTo(x, 48.5);
      c.quadraticCurveTo(x + 14, 34, x + 30, 16);
      c.moveTo(x, 48.5);
      c.quadraticCurveTo(x + 14, 64, x + 28, 84);
      c.stroke();
    }
    /* A thin bright edge where the sun catches the rim. */
    leafShape(c, -1);
    c.strokeStyle = mix("#ffffff", 26);
    c.lineWidth = 2;
    c.stroke();
  });

export const FRUIT = 160;
const R = 62;

const fruit = (base: string) =>
  sheet(FRUIT, FRUIT, (c) => {
    const m = FRUIT / 2;
    const mix = (to: string, n: number) => `color-mix(in oklab, ${base}, ${to} ${n}%)`;
    const g = c.createRadialGradient(m - 20, m - 24, 6, m, m, R * 1.12);
    g.addColorStop(0, mix("#ffffff", 26));
    g.addColorStop(0.32, base);
    g.addColorStop(0.72, mix("#1b0f2c", 16));
    g.addColorStop(0.94, mix("#1b0f2c", 42));
    g.addColorStop(1, mix("#ff9f8c", 26));
    c.fillStyle = g;
    c.beginPath();
    c.arc(m, m, R, 0, 7);
    c.fill();
    /* Light thrown back from the pink wall, then the sun on the skin. */
    c.save();
    c.beginPath();
    c.arc(m, m, R, 0, 7);
    c.clip();
    c.filter = "blur(5px)";
    c.strokeStyle = "rgb(255 190 170 / 0.5)";
    c.lineWidth = 7;
    c.beginPath();
    c.arc(m - 2, m - 2, R - 2, 0.15, 1.5);
    c.stroke();
    c.fillStyle = "rgb(255 255 255 / 0.75)";
    c.beginPath();
    c.ellipse(m - 27, m - 34, 14, 8, -0.7, 0, 7);
    c.fill();
    c.restore();
    c.filter = "blur(1px)";
    c.fillStyle = "rgb(255 255 255 / 0.9)";
    c.beginPath();
    c.ellipse(m - 29, m - 36, 6.5, 3.4, -0.7, 0, 7);
    c.fill();
    c.filter = "none";
    c.strokeStyle = "#4b3a2a";
    c.lineCap = "round";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(m, m - R + 5);
    c.quadraticCurveTo(m + 2, m - R - 6, m + 9, m - R - 12);
    c.stroke();
  });

const blossom = () =>
  sheet(FRUIT, FRUIT, (c) => {
    c.translate(FRUIT / 2, FRUIT / 2);
    for (let i = 0; i < 5; i++) {
      c.save();
      c.rotate((i * Math.PI * 2) / 5 - 0.3);
      const g = c.createLinearGradient(0, 0, 70, 0);
      g.addColorStop(0, "#ffd3d6");
      g.addColorStop(0.5, "#ffffff");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(6, 0);
      c.bezierCurveTo(22, -40, 68, -34, 70, -5);
      c.bezierCurveTo(66, -2, 66, 2, 70, 5);
      c.bezierCurveTo(68, 34, 22, 40, 6, 0);
      c.fill();
      c.restore();
    }
    c.fillStyle = "#f2b53a";
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4;
      const r = 3 + i * 1.5;
      c.beginPath();
      c.arc(Math.cos(a) * r, Math.sin(a) * r, 3.4, 0, 7);
      c.fill();
    }
  });

export function paintAll(v: Paint) {
  const green = v("--sec-leaf");
  const mix = (to: string, n: number) => `color-mix(in oklab, ${green}, ${to} ${n}%)`;
  return {
    leaves: [
      leaf(green, 16, false),
      leaf(mix("#c9d84a", 34), 18, false),
      leaf(mix("#0e5a3e", 42), 10, false),
      leaf(mix("#dfe8a8", 46), 6, true),
      leaf(mix("#0e5a3e", 68), 8, false),
    ],
    fruit: {
      root: fruit(v("--sec-root")),
      blade: fruit(v("--sec-blade")),
      weather: fruit(v("--sec-weather")),
    },
    blossom: blossom(),
  };
}

export type Sheets = ReturnType<typeof paintAll>;
