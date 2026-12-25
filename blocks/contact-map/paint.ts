import { flatShot, lens, type Shot } from "./camera";
import { blocks, bridges, door, HIGH, type House, middle, type Point, parks, water } from "./city";
import type { Way } from "./plan";

export const LOW = 1.06;
export type Colors = Record<
  | "road"
  | "land"
  | "park"
  | "water"
  | "wall"
  | "shade"
  | "roof"
  | "shadow"
  | "tree"
  | "fg"
  | "muted"
  | "accent"
  | "light"
  | "bg"
  | "house"
  | "house-shade",
  string
>;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - (1 - clamp(t)) ** 3;
/** Past the goal and back, for the lit house. */
const spring = (t: number) => {
  const k = clamp(t) - 1;
  return 1 + 2.4 * k ** 3 + 1.4 * k ** 2;
};
const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

type Shape = { p: Point[]; x: number; y: number; r: number };
const shape = (p: Point[]): Shape => {
  const [x, y] = middle(p);
  return { p, x, y, r: Math.max(...p.map((q) => Math.hypot(q[0] - x, q[1] - y))) };
};
const flatBlocks = blocks.map(shape);
const flatParks = parks.map(shape);
/** All shapes run the same way round, so a side knows what is outside. */
const ordered = (p: Point[]) => {
  const turn = p.reduce((n, [x, y], i) => {
    const q = p[(i + 1) % p.length];
    return n + x * q[1] - q[0] * y;
  }, 0);
  return turn > 0 ? p : [...p].reverse();
};
const names: { text: string; at: Point; big?: boolean }[] = [
  { text: "Ropewalk", at: [-300, 95] },
  { text: "Saint Orla", at: [-420, -215] },
  { text: "Millgate", at: [-90, -215] },
  { text: "Far Bank", at: [395, 200] },
];
const [DX, DY] = middle(door);
const SUN: Point = [0.62, 0.42];

export type Scene = {
  houses: (Shape & { high: number; far: number })[];
  trees: Point[];
};
export const scene = (houses: House[], trees: Point[]): Scene => ({
  houses: houses.map((h) => ({ ...shape(ordered(h.p)), high: h.high, far: h.far })),
  trees,
});

export function makePainter(
  canvas: HTMLCanvasElement,
  colors: Colors,
  font: string,
  station: Point,
) {
  const g = canvas.getContext("2d");
  if (!g) return null;
  const [dark, light] = [rgb(colors.shade), rgb(colors.wall)];
  // Twelve steps between the wall in the sun and the wall in the shade.
  const walls = Array.from(
    { length: 13 },
    (_, i) => `rgb(${dark.map((v, j) => Math.round(v + ((light[j] - v) * i) / 12)).join(" ")})`,
  );
  const [warm, dim] = [rgb(colors.house), rgb(colors["house-shade"])];
  const lamplit = (sun: number) =>
    `rgb(${dim.map((v, j) => Math.round(v + (warm[j] - v) * sun)).join(" ")})`;
  const home = shape(ordered(door));

  return (shot: Shot, way: Way | null, part: number, all: Scene | null, w: number, h: number) => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const eye = lens(shot, w, h);
    const low = clamp(shot.pitch / LOW);
    const base = flatShot(w, h).zoom;

    const trace = (p: Point[], up = 0) => {
      let open = false;
      for (const [x, y] of p) {
        const q = eye.at(x, y, up);
        if (!q.scale) continue;
        if (open) g.lineTo(q.x, q.y);
        else g.moveTo(q.x, q.y);
        open = true;
      }
      if (open) g.closePath();
    };
    const visible = (s: Shape, high = 0) => {
      const q = eye.at(s.x, s.y);
      const r = (s.r + high) * shot.zoom * q.scale * 1.1;
      return q.scale > 0 && q.x > -r && q.x < w + r && q.y > -r && q.y < h + r;
    };
    const fill = (shapes: Shape[], color: string) => {
      g.beginPath();
      for (const s of shapes) if (visible(s)) trace(s.p);
      g.fillStyle = color;
      g.fill();
    };

    /* the ground */
    g.fillStyle = colors.road;
    g.fillRect(0, 0, w, h);
    fill(flatBlocks, colors.land);
    fill(flatParks, colors.park);
    g.fillStyle = colors.water;
    g.beginPath();
    trace(water.filter(([x, y]) => eye.at(x, y).scale > 0));
    g.fill();
    g.beginPath();
    for (const b of bridges) trace(b);
    g.fillStyle = colors.road;
    g.fill();
    g.strokeStyle = colors.muted;
    g.lineWidth = 1;
    g.stroke();

    /* what stands up, from the back to the front */
    const up = (far: number) => ease(low * 1.9 - 0.25 - far / 620);
    const homeUp = spring((low - 0.5) / 0.5) * HIGH;
    const list =
      all && low > 0.03 ? all.houses.filter((s) => visible(s, 40) && up(s.far) > 0.01) : [];
    const shadow = (s: Shape, high: number) => {
      const [sx, sy] = [SUN[0] * high * 0.8, SUN[1] * high * 0.8];
      s.p.forEach(([ax, ay], i) => {
        const [bx, by] = s.p[(i + 1) % s.p.length];
        if ((by - ay) * SUN[0] - (bx - ax) * SUN[1] <= 0) return;
        g.beginPath();
        trace([
          [ax, ay],
          [bx, by],
          [bx + sx, by + sy],
          [ax + sx, ay + sy],
        ]);
        g.fill();
      });
      g.beginPath();
      trace(s.p.map(([x, y]): Point => [x + sx, y + sy]));
      g.fill();
    };
    g.fillStyle = colors.shadow;
    for (const s of list) shadow(s, s.high * up(s.far));
    if (homeUp > 0.5) shadow(home, homeUp);

    /* the way */
    const line = way ? along(way.line, part) : null;
    const draw = (color: string, wide: number, alpha: number) => {
      if (!line || !way) return;
      const split =
        way.foot < 1 && part > way.foot
          ? along(way.line, way.foot).points.length
          : line.points.length;
      g.strokeStyle = color;
      g.globalAlpha = alpha;
      g.lineJoin = "round";
      g.lineCap = "round";
      const stroke = (p: Point[]) => {
        g.beginPath();
        let open = false;
        for (const [x, y] of p) {
          const q = eye.at(x, y);
          if (q.scale && open) g.lineTo(q.x, q.y);
          else if (q.scale) g.moveTo(q.x, q.y);
          open = q.scale > 0;
        }
        g.stroke();
      };
      g.lineWidth = wide;
      stroke(line.points.slice(0, split));
      if (split < line.points.length) {
        g.setLineDash([0.1, wide * 1.9]);
        stroke(line.points.slice(split - 1));
        g.setLineDash([]);
      }
      g.globalAlpha = 1;
    };
    const wide = 5 + 3 * low;
    draw(colors.road, wide + 4, 1 - low * 0.4);
    draw(colors.accent, wide, 1);

    const prism = (s: Shape, high: number, ours: boolean, distant = false) => {
      const n = s.p.length;
      const feet = s.p.map(([x, y]) => ({ ...eye.at(x, y) }));
      const tops = s.p.map(([x, y]) => ({ ...eye.at(x, y, high) }));
      if (feet.some((q) => !q.scale)) return;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const [a, b, c, d] = [feet[i], feet[j], tops[j], tops[i]];
        // Seen from outside only when the corners run the right way round on the screen.
        if ((b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x) <= 0) continue;
        const [ex, ey] = [s.p[j][0] - s.p[i][0], s.p[j][1] - s.p[i][1]];
        const lit = -(ey * SUN[0] - ex * SUN[1]) / (Math.hypot(ex, ey) || 1);
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.lineTo(c.x, c.y);
        g.lineTo(d.x, d.y);
        g.closePath();
        const tone = walls[Math.round(clamp(lit * 0.6 + 0.5) * 12)];
        g.fillStyle = ours ? lamplit(clamp(lit * 0.6 + 0.5)) : tone;
        g.fill();
        // A hair of outline closes the seams; far away nobody sees them.
        if (!distant) {
          g.strokeStyle = g.fillStyle;
          g.lineWidth = 0.6;
          g.stroke();
        }
        if (ours) windows(s.p[i], s.p[j], high);
      }
      g.beginPath();
      tops.forEach((q, i) => {
        if (i) g.lineTo(q.x, q.y);
        else g.moveTo(q.x, q.y);
      });
      g.closePath();
      g.fillStyle = ours ? colors.house : colors.roof;
      g.fill();
    };
    /** Four floors of lit windows, and a door where the way ends. */
    const windows = (a: Point, b: Point, high: number) => {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const spot = (along: number, z: number) =>
        eye.at(a[0] + ((b[0] - a[0]) * along) / long, a[1] + ((b[1] - a[1]) * along) / long, z);
      const pane = (from: number, to: number, z0: number, z1: number) => {
        g.beginPath();
        [
          [from, z0],
          [to, z0],
          [to, z1],
          [from, z1],
        ].forEach(([u, z], i) => {
          const q = spot(u, z);
          if (i) g.lineTo(q.x, q.y);
          else g.moveTo(q.x, q.y);
        });
        g.closePath();
        g.fill();
      };
      const front = Math.max(a[0], b[0]) > DX + 12 && Math.min(a[0], b[0]) > DX + 12;
      const across = Math.max(2, Math.round(long / 5.4));
      const step = long / (across + 0.35);
      const floor = high / 4.3;
      g.fillStyle = colors.light;
      for (let f = 0; f < 4; f++)
        for (let i = 0; i < across; i++) {
          const from = step * (i + 0.35);
          if (front && f === 0 && i === Math.floor(across / 2)) {
            g.fillStyle = colors.accent;
            pane(from, from + step * 0.65, 0, floor * 0.86);
            g.fillStyle = colors.light;
          } else pane(from, from + step * 0.65, floor * (f + 0.32), floor * (f + 0.86));
        }
    };
    // The lit house is long, so its middle says little: a house is in front of it when one of the
    // sides that look at us has that house on its outer side.
    const [ex, ey] = eye.from;
    const outside = ([x, y]: Point, i: number) => {
      const [p, q] = [home.p[i], home.p[(i + 1) % home.p.length]];
      return (x - p[0]) * (q[1] - p[1]) - (y - p[1]) * (q[0] - p[0]) > -1;
    };
    const faces = home.p.map((_, i) => i).filter((i) => outside([ex, ey], i));
    const front = (s: Shape) => faces.some((i) => s.p.every((q) => outside(q, i)));
    const plant = ([x, y]: Point) => {
      const tall = up(Math.hypot(x, y)) * 7;
      const q = eye.at(x, y, tall);
      if (tall < 0.4 || !q.scale || q.x < -20 || q.x > w + 20 || q.y > h + 20) return;
      g.fillStyle = colors.tree;
      g.beginPath();
      g.arc(q.x, q.y, 4.2 * shot.zoom * q.scale, 0, 7);
      g.fill();
    };
    const items = [
      ...list.map((s) => ({
        near: eye.near(s.x, s.y),
        late: s.far < 160 && front(s),
        draw: () => prism(s, s.high * up(s.far), false, s.far > 260),
      })),
      ...(low > 0.03 && all ? all.trees : []).map((at) => ({
        near: eye.near(...at),
        late: false,
        draw: () => plant(at),
      })),
    ].sort((m, n) => m.near - n.near);
    const mine = eye.near(home.x, home.y);
    for (const item of items) if (!item.late && item.near <= mine + 60) item.draw();
    if (homeUp > 0.5) prism(home, homeUp, true);
    for (const item of items) if (item.late || item.near > mine + 60) item.draw();
    if (low < 0.55) {
      g.beginPath();
      trace(home.p);
      g.fillStyle = colors.house;
      if (homeUp <= 0.5) g.fill();
    }
    // Houses may stand in front of the way; it still shines through.
    draw(colors.accent, wide, low * 0.32);

    /* the far end dissolves into the page */
    if (low > 0.02) {
      const fog = g.createLinearGradient(0, 0, 0, h * 0.42);
      fog.addColorStop(0, colors.bg);
      fog.addColorStop(1, `${colors.bg}00`);
      g.globalAlpha = low;
      g.fillStyle = fog;
      g.fillRect(0, 0, w, h * 0.42);
      g.globalAlpha = 1;
    }

    /* names, station, traveller, pin */
    const small = w < 700;
    const write = (
      text: string,
      x: number,
      y: number,
      px: number,
      color: string,
      side: CanvasTextAlign,
    ) => {
      g.font = `600 ${px}px ${font}`;
      g.textAlign = side;
      g.lineJoin = "round";
      g.lineWidth = 4;
      g.strokeStyle = colors.bg;
      g.strokeText(text, x, y);
      g.fillStyle = color;
      g.fillText(text, x, y);
    };
    if (low < 0.5) {
      g.globalAlpha = 1 - low * 2;
      if (!small)
        for (const n of names) {
          const q = eye.at(...n.at);
          write(n.text, q.x, q.y, 14, colors.muted, "center");
        }
      g.globalAlpha = 1;
    }
    {
      const q = eye.at(...station);
      if (q.scale && low < 0.6) {
        g.globalAlpha = 1 - low / 0.6;
        g.beginPath();
        g.arc(q.x, q.y, 8, 0, 7);
        g.fillStyle = colors.bg;
        g.fill();
        g.lineWidth = 5;
        g.strokeStyle = colors.fg;
        g.stroke();
        write("Central Station", q.x, q.y + 30, 15, colors.fg, "center");
        g.globalAlpha = 1;
      }
      for (const [i, stop] of (way?.stops ?? []).entries()) {
        const p = eye.at(...stop);
        if (!p.scale || part < [0.35, 0.65, 0.9][i]) continue;
        g.beginPath();
        g.arc(p.x, p.y, 5, 0, 7);
        g.fillStyle = colors.bg;
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = colors.accent;
        g.stroke();
      }
    }
    if (line && part < 1) {
      const q = eye.at(...line.head);
      g.beginPath();
      g.arc(q.x, q.y, 9, 0, 7);
      g.fillStyle = colors.accent;
      g.fill();
      g.lineWidth = 3.5;
      g.strokeStyle = colors.bg;
      g.stroke();
    }
    const q = eye.at(DX, DY, homeUp + (low > 0.5 ? 3 : 0));
    const k = clamp(base * (small ? 1.5 : 1), 0.8, 1.5);
    g.setTransform(dpr * k, 0, 0, dpr * k, q.x * dpr, q.y * dpr);
    g.fillStyle = colors.house;
    g.fill(PIN);
    g.beginPath();
    g.arc(0, -36, 6.5, 0, 7);
    g.fillStyle = colors.bg;
    g.fill();
  };
}

const PIN =
  typeof Path2D === "undefined"
    ? (null as never)
    : new Path2D("M0 0C-5-13-18-20-18-36a18 18 0 1 1 36 0C18-20 5-13 0 0z");

/** The first `part` of a line, and where it ends. */
export function along(line: Point[], part: number) {
  const long = line.slice(1).map((q, i) => Math.hypot(q[0] - line[i][0], q[1] - line[i][1]));
  let left = long.reduce((a, b) => a + b, 0) * clamp(part);
  const points = [line[0]];
  for (let i = 0; i < long.length; i++) {
    if (left <= long[i]) {
      const t = long[i] ? left / long[i] : 0;
      points.push([
        line[i][0] + (line[i + 1][0] - line[i][0]) * t,
        line[i][1] + (line[i + 1][1] - line[i][1]) * t,
      ]);
      break;
    }
    left -= long[i];
    points.push(line[i + 1]);
  }
  return { points, head: points[points.length - 1] };
}
