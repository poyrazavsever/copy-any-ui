import { type Heron, type Joint, STRINGS } from "./body";

/** Every wooden part, turned once on a small canvas and then only moved. */

type Ctx = CanvasRenderingContext2D;
type Sprite = { image: HTMLCanvasElement; x: number; y: number; w: number; h: number };
type Tone = [string, string, string];

const MAPLE: Tone = ["#f8e3b8", "#d8a565", "#7a4a24"];
const CORAL: Tone = ["#ff9a72", "#e4532f", "#7c2114"];
const SLATE: Tone = ["#7f9bb0", "#3f5a70", "#182632"];

/** A turned part seen from the side: radii along its length, light from above. */
function turned(c: Ctx, length: number, radii: number[], tone: Tone, rings: number[] = []) {
  const most = Math.max(...radii);
  const n = radii.length - 1;
  const edge = (side: number) =>
    radii.map((r, i) => [(i / n) * length, r * side] as [number, number]);
  const top = edge(-1);
  const bottom = edge(1).reverse();
  c.beginPath();
  c.moveTo(top[0][0], top[0][1]);
  const run = (pts: [number, number][]) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const mid = (x0 + x1) / 2;
      c.bezierCurveTo(mid, y0, mid, y1, x1, y1);
    }
  };
  run(top);
  c.quadraticCurveTo(length + radii[n] * 0.7, 0, length, radii[n]);
  run(bottom);
  c.quadraticCurveTo(-radii[0] * 0.7, 0, 0, -radii[0]);
  c.closePath();
  const g = c.createLinearGradient(0, -most, 0, most);
  g.addColorStop(0, tone[1]);
  g.addColorStop(0.24, tone[0]);
  g.addColorStop(0.55, tone[1]);
  g.addColorStop(1, tone[2]);
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  grain(c, 0, length, most, tone[2]);
  for (const at of rings) {
    const x = at * length;
    c.lineWidth = 1.6;
    c.strokeStyle = tone[2];
    c.globalAlpha = 0.6;
    c.beginPath();
    c.ellipse(x, 0, most * 0.16, most, 0, -Math.PI / 2, Math.PI / 2);
    c.stroke();
    c.strokeStyle = tone[0];
    c.globalAlpha = 0.55;
    c.beginPath();
    c.ellipse(x + 1.8, 0, most * 0.16, most, 0, -Math.PI / 2, Math.PI / 2);
    c.stroke();
  }
  c.restore();
}

function grain(c: Ctx, from: number, to: number, reach: number, color: string) {
  c.save();
  c.strokeStyle = color;
  c.lineWidth = 0.7;
  for (let i = 0; i < 9; i++) {
    const y = -reach + ((i + 0.5) / 9) * reach * 2;
    c.globalAlpha = 0.1 + 0.08 * ((i * 7) % 3);
    c.beginPath();
    c.moveTo(from - 20, y);
    c.bezierCurveTo(
      from + (to - from) * 0.3,
      y + 3 * Math.sin(i * 2.1),
      from + (to - from) * 0.6,
      y - 4 * Math.cos(i * 1.7),
      to + 20,
      y * 0.7,
    );
    c.stroke();
  }
  c.restore();
}

function pin(c: Ctx, x: number, y: number, r = 4.2) {
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.5, 0, x, y, r);
  g.addColorStop(0, "#fff0c4");
  g.addColorStop(0.5, "#c08f3e");
  g.addColorStop(1, "#4d3110");
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
}

const PARTS: Record<string, { box: [number, number, number, number]; draw: (c: Ctx) => void }> = {
  body: {
    box: [-112, -74, 312, 150],
    draw: (c) => {
      const p = new Path2D(
        "M-101 4C-101-40-58-62-6-58C62-53 118-24 176-6C188-2 190 8 178 12C132 26 84 60 6 62C-62 63-101 42-101 4Z",
      );
      const g = c.createLinearGradient(-10, -62, 14, 64);
      g.addColorStop(0, "#e8bd7e");
      g.addColorStop(0.2, "#fbe8c0");
      g.addColorStop(0.5, "#dba866");
      g.addColorStop(0.82, "#97602f");
      g.addColorStop(1, "#63391a");
      c.fillStyle = g;
      c.fill(p);
      c.save();
      c.clip(p);
      // Grain of a block that was turned along its length.
      c.strokeStyle = "#7a4a24";
      c.lineWidth = 1;
      for (let i = 0; i < 9; i++) {
        c.globalAlpha = 0.16 + 0.05 * (i % 3);
        c.beginPath();
        c.ellipse(-24, 4, 26 + i * 22, 6 + i * 8.5, 0.05, 0, 7);
        c.stroke();
      }
      c.globalAlpha = 1;
      // The painted tail.
      c.beginPath();
      c.moveTo(118, -60);
      c.quadraticCurveTo(104, 0, 122, 60);
      c.lineTo(210, 60);
      c.lineTo(210, -60);
      c.closePath();
      const t = c.createLinearGradient(0, -30, 0, 34);
      t.addColorStop(0, "#5d7b91");
      t.addColorStop(0.45, "#3f5a70");
      t.addColorStop(1, "#16222c");
      c.fillStyle = t;
      c.fill();
      c.restore();
      pin(c, 0, 58, 5);
    },
  },
  thigh: {
    box: [-14, -20, 166, 40],
    draw: (c) => {
      turned(c, 137, [9, 16, 15, 11, 8, 7, 10, 8], MAPLE, [0.78, 0.86]);
      pin(c, 0, 0);
    },
  },
  shin: {
    box: [-16, -18, 166, 36],
    draw: (c) => {
      turned(c, 133, [11, 9, 6, 5.5, 5.5, 6, 9, 7], MAPLE, [0.1, 0.84]);
      pin(c, 0, 0);
    },
  },
  foot: {
    box: [-34, -18, 112, 32],
    draw: (c) => {
      const p = new Path2D(
        "M-26 6C-14-2-10-12 2-12C18-12 34-4 66 1C73 3 72 9 65 9H-22C-29 9-31 9-26 6Z",
      );
      const g = c.createLinearGradient(0, -12, 0, 10);
      g.addColorStop(0, CORAL[0]);
      g.addColorStop(0.45, CORAL[1]);
      g.addColorStop(1, CORAL[2]);
      c.fillStyle = g;
      c.fill(p);
      c.strokeStyle = CORAL[2];
      c.globalAlpha = 0.55;
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(20, -2);
      c.lineTo(64, 5);
      c.stroke();
      c.globalAlpha = 1;
      pin(c, 0, -2, 3.6);
    },
  },
  neck1: {
    box: [-14, -26, 90, 52],
    draw: (c) => turned(c, 57, [12, 21, 22, 19, 11], MAPLE, [0.5]),
  },
  neck2: {
    box: [-14, -26, 90, 52],
    draw: (c) => turned(c, 56, [11, 17, 18, 16, 10], MAPLE, [0.5]),
  },
  neck3: { box: [-14, -26, 90, 52], draw: (c) => turned(c, 57, [10, 15, 16, 14, 9], MAPLE, [0.5]) },
  neck4: { box: [-14, -26, 90, 52], draw: (c) => turned(c, 57, [9, 13, 14, 13, 8], MAPLE, [0.5]) },
  head: {
    box: [-140, -44, 286, 84],
    draw: (c) => {
      // Crest: two painted rods.
      for (const [y, a, l] of [
        [-10, -0.05, 112],
        [-3, -0.2, 88],
      ]) {
        c.save();
        c.translate(-16, y);
        c.rotate(Math.PI + a);
        turned(c, l, [5, 6, 5, 3, 1.2], SLATE);
        c.restore();
      }
      c.save();
      c.translate(22, 1);
      turned(c, 112, [13, 11, 8, 5, 1.6], CORAL, [0.03]);
      c.strokeStyle = CORAL[2];
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(6, 2.5);
      c.lineTo(104, 1);
      c.stroke();
      c.restore();
      const g = c.createRadialGradient(-6, -15, 2, 0, 0, 36);
      g.addColorStop(0, "#fff0cd");
      g.addColorStop(0.42, "#e2b476");
      g.addColorStop(1, "#85522a");
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(2, -1, 33, 25, 0.06, 0, 7);
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = "#3f5a70";
      c.beginPath();
      c.ellipse(-12, -26, 36, 15, 0.12, 0, 7);
      c.fill();
      c.restore();
      c.fillStyle = "#fbe8c0";
      c.beginPath();
      c.arc(12, -3, 7.6, 0, 7);
      c.fill();
      c.fillStyle = "#160f0c";
      c.beginPath();
      c.arc(13, -3, 5.2, 0, 7);
      c.fill();
      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(11.4, -5, 1.6, 0, 7);
      c.fill();
    },
  },
  arm: {
    box: [-34, -44, 166, 92],
    draw: (c) => {
      const p = new Path2D(
        "M-26-4C-24-30 6-38 42-34C78-30 108-18 116 0C106 24 64 40 24 36C-8 32-28 18-26-4Z",
      );
      const g = c.createLinearGradient(20, -38, 30, 40);
      g.addColorStop(0, SLATE[0]);
      g.addColorStop(0.38, "#4d6a80");
      g.addColorStop(1, SLATE[2]);
      c.fillStyle = g;
      c.fill(p);
      c.save();
      c.clip(p);
      c.strokeStyle = "#16242f";
      c.lineWidth = 2;
      for (const r of [44, 70, 96]) {
        c.globalAlpha = 0.6;
        c.beginPath();
        c.ellipse(-24, 0, r, r * 0.86, 0, -1.2, 1.2);
        c.stroke();
      }
      c.restore();
      pin(c, 0, 0, 5);
    },
  },
  feathers: {
    box: [-20, -34, 160, 84],
    draw: (c) => {
      const each: [number, number, number][] = [
        [0.3, 104, 12],
        [0.13, 122, 13],
        [-0.05, 132, 14],
      ];
      for (const [a, l, r] of each) {
        c.save();
        c.rotate(a);
        turned(c, l, [r * 0.7, r, r, r * 0.86, r * 0.3], SLATE);
        c.fillStyle = "#e9c48c";
        c.globalAlpha = 0.9;
        c.beginPath();
        c.ellipse(l * 0.97, 0, 7, 4.4, 0, 0, 7);
        c.fill();
        c.restore();
      }
    },
  },
  bar: {
    box: [-190, -30, 380, 60],
    draw: (c) => {
      c.save();
      c.rotate(-0.62);
      c.translate(-46, 0);
      turned(c, 92, [6, 7, 7, 7, 6], ["#c99a63", "#8d5c31", "#3b2210"]);
      c.restore();
      c.save();
      c.translate(-172, 0);
      turned(
        c,
        344,
        [7, 10, 9, 9, 10, 9, 9, 10, 7],
        ["#e9bf85", "#ab7440", "#4b2c15"],
        [0.04, 0.96],
      );
      c.restore();
      for (const s of STRINGS) pin(c, s.at[0], s.at[1], 3);
    },
  },
};

export type Carved = Record<string, Sprite> & { far: Record<string, Sprite> };

/** Turns all parts at the size they are shown. `scale` is device pixels per puppet unit. */
export function carve(scale: number): Carved {
  const make = (dim: boolean) => {
    const out: Record<string, Sprite> = {};
    for (const [name, { box, draw }] of Object.entries(PARTS)) {
      const image = document.createElement("canvas");
      image.width = Math.ceil(box[2] * scale);
      image.height = Math.ceil(box[3] * scale);
      const c = image.getContext("2d");
      if (!c) continue;
      c.scale(scale, scale);
      c.translate(-box[0], -box[1]);
      draw(c);
      if (dim) {
        // The far side of the puppet gets less light.
        c.globalCompositeOperation = "source-atop";
        c.fillStyle = "rgba(22, 12, 12, 0.5)";
        c.fillRect(...box);
      }
      out[name] = { image, x: box[0], y: box[1], w: box[2], h: box[3] };
    }
    return out;
  };
  return { ...make(false), far: make(true) } as Carved;
}

/** Draws the whole puppet in puppet units. */
export function drawHeron(c: Ctx, heron: Heron, parts: Carved, stringColor: string, thin: number) {
  const j = heron.joints;
  const put = (part: Sprite, x: number, y: number, angle: number, flip = 1) => {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(1, flip);
    c.drawImage(part.image, part.x, part.y, part.w, part.h);
    c.restore();
  };
  const along = (part: Sprite, a: Joint, b: Joint, flip = 1, dx = 0) =>
    put(part, j[a].x + dx, j[a].y, Math.atan2(j[b].y - j[a].y, j[b].x - j[a].x), flip);
  const strings = (far: boolean) => {
    c.strokeStyle = stringColor;
    c.lineWidth = thin;
    c.globalAlpha = far ? 0.4 : 0.78;
    for (const s of STRINGS) {
      if (!!s.far !== far) continue;
      const o = heron.anchor(s.at);
      const p = j[s.joint];
      const loose = Math.max(0, (heron.length[s.joint] ?? 0) - Math.hypot(p.x - o.x, p.y - o.y));
      const bend = Math.min(26, Math.sqrt(loose) * 5) * (s.joint.startsWith("knee") ? -1 : 1);
      c.beginPath();
      c.moveTo(o.x, o.y);
      c.quadraticCurveTo((o.x + p.x) / 2 + bend, (o.y + p.y) / 2 + bend * 0.4, p.x, p.y);
      c.stroke();
    }
    c.globalAlpha = 1;
  };

  strings(true);
  const f = parts.far;
  along(f.feathers, "elbowB", "tipB", 1, -14);
  along(f.arm, "back", "elbowB", 1, -14);
  along(f.shin, "kneeB", "heelB", 1, -10);
  along(f.foot, "heelB", "toeB", -1, -10);
  along(f.thigh, "hip", "kneeB", 1, -10);

  along(parts.neck1, "chest", "n1");
  const tilt = Math.atan2(j.rump.y - j.back.y, j.rump.x - j.back.x) - Math.atan2(20, 120);
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  // The middle of the body, seen from its strings.
  const mx = (j.back.x + j.rump.x) / 2;
  const my = (j.back.y + j.rump.y) / 2;
  put(parts.body, mx - 15 * cos - 32 * sin, my - 15 * sin + 32 * cos, tilt);
  along(parts.neck2, "n1", "n2");
  along(parts.neck3, "n2", "n3");
  along(parts.neck4, "n3", "head");
  along(parts.head, "head", "beak", -1);

  along(parts.shin, "kneeA", "heelA");
  along(parts.foot, "heelA", "toeA", -1);
  along(parts.thigh, "hip", "kneeA");
  along(parts.feathers, "elbowA", "tipA");
  along(parts.arm, "back", "elbowA");
  strings(false);
  put(parts.bar, heron.bar.x, heron.bar.y, heron.bar.tilt);
}
