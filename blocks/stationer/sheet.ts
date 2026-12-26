/*
 * One sheet of paper, bent and wrapped. The sheet is a chain of narrow strips; every strip has a
 * heading in the plane of the table, and the picture is what a camera far above would see.
 * Drawn with a 2D canvas: seen from far away each strip is a plain slanted picture.
 */

export type Colours = { paper: string; edge: string; ink: string; shade: string; font: string };

export type Scene = {
  print: HTMLCanvasElement;
  /** Sheet size on the page and the middle of the tray, in page pixels. */
  w: number;
  h: number;
  x: number;
  y: number;
  /** Where the finished notebook stands and how much bigger it is than the sheet. */
  bookX: number;
  bookY: number;
  bookScale: number;
  colours: Colours;
};

/** When each part of the move ends, in milliseconds. */
export const TIMES = { lay: 1000, rest: 1250, lift: 2450, wrap: 3700, label: 4050 };

const STRIPS = 72;
/** The spine as a part of the whole width; the rest is shared by the two covers. */
const SPINE = 0.072;
const REST_YAW = 0.52;
const REST_PITCH = 0.3;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const outQuart = (t: number) => 1 - (1 - t) ** 4;
const outBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Point = [number, number, number];

export function drawSheet(g: CanvasRenderingContext2D, scene: Scene, ms: number, spin: number) {
  const { w, h, print, colours } = scene;
  const lay = span(ms, 0, TIMES.lay);
  const lift = inOut(span(ms, TIMES.rest, TIMES.lift));
  const wrap = inOut(span(ms, TIMES.lift - 250, TIMES.wrap - 100));
  const turn = inOut(span(ms, TIMES.lift - 150, TIMES.wrap));
  const label = outBack(span(ms, TIMES.wrap - 80, TIMES.label));

  /* Headings, from the edge of the back cover to the edge of the front cover. */
  const step = w / STRIPS;
  const cover = (w * (1 - SPINE)) / 2;
  const head = new Float32Array(STRIPS);
  for (let i = 0; i < STRIPS; i++) {
    const u = (i + 0.5) * step;
    if (ms < TIMES.rest) {
      /* Face down: it touches the water at the left first and rolls out to the right. */
      const s = w - u;
      const touch = mix(-0.25 * w, 1.5 * w, inOut(lay));
      head[i] = Math.PI - Math.min(1.25, Math.max(0, (s - touch) / (w * 0.42)));
    } else {
      /* Peeled from the left and turned over, print side up. */
      const s = w - u;
      const front = mix(-0.02 * w, 1.62 * w, lift);
      const peeled = Math.max(0, Math.min(1, (front - s) / (w * 0.6)));
      head[i] = Math.PI * (1 - peeled * peeled * (3 - 2 * peeled));
      const corner = w * 0.02;
      const bend =
        clamp((cover - u) / corner + 0.5) + clamp((cover + w * SPINE - u) / corner + 0.5);
      head[i] += (Math.PI / 2) * bend * wrap;
    }
  }

  /* From headings to points, then so that the part we look at stays in the middle. */
  const px = new Float32Array(STRIPS + 1);
  const pz = new Float32Array(STRIPS + 1);
  for (let i = 0; i < STRIPS; i++) {
    px[i + 1] = px[i] + Math.cos(head[i]) * step;
    pz[i + 1] = pz[i] + Math.sin(head[i]) * step;
  }
  const lead = Math.round(STRIPS * (0.5 + SPINE / 2));
  const lastX = px[STRIPS];
  const lastZ = pz[STRIPS];
  /* Lying down, the left edge of the tray side is fixed; closed, the middle of the book is. */
  const flatX = lastX + w / 2;
  let peelX = (Math.min(...px) + Math.max(...px)) / 2;
  if (ms < TIMES.rest) peelX = flatX;
  else peelX = mix(px[0] - w / 2, peelX, clamp(lift * 1.6));
  const thick = SPINE * w;
  const bookX = (px[lead] + lastX) / 2;
  const bookZ = lastZ - thick / 2;
  const cx = mix(peelX, bookX, wrap);
  const cz = mix(ms < TIMES.rest ? lastZ : pz[0], bookZ, wrap);

  const yaw = REST_YAW * turn + spin;
  const pitch = REST_PITCH * turn;
  const size = mix(1 + 0.05 * Math.sin(Math.PI * lift), scene.bookScale, turn);
  const enter = 1 - outQuart(clamp(lay * 1.25));
  const ox = mix(scene.x, scene.bookX, turn);
  const oy = mix(scene.y, scene.bookY, turn) - enter * h * 1.5;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const place = (x: number, y: number, z: number): Point => {
    const a = (x - cx) * cosY + (z - cz) * sinY;
    const b = -(x - cx) * sinY + (z - cz) * cosY;
    return [ox + a * size, oy + (y * cosP + b * sinP) * size, b * cosP - y * sinP];
  };

  const top = -h / 2;
  const heads = Array.from({ length: STRIPS + 1 }, (_, i) => place(px[i], top, pz[i]));
  const feet = Array.from({ length: STRIPS + 1 }, (_, i) => place(px[i], -top, pz[i]));

  /* The shadow lies further away the higher the paper is. */
  const flat = ms < TIMES.rest ? lay : 1 - lift;
  shadow(g, [...heads, ...feet], colours.shade, mix(34, 5, clamp(flat * 1.1 - 0.1)) * (1 + turn));

  type Part = { layer: number; z: number; draw: () => void };
  const parts: Part[] = [];

  /* Once it is a book the order is known: the far cover, the pages, then what faces us. */
  const facing = Math.cos(yaw) > 0;
  const layerOf = (i: number, printed: boolean) => {
    if (turn === 0) return 0;
    if (i >= lead) return facing ? 2 : 0;
    if (i < STRIPS * (0.5 - SPINE / 2) - 1) return facing ? 0 : 2;
    return printed ? 3 : 0;
  };

  const slice = print.width / STRIPS;
  for (let i = 0; i < STRIPS; i++) {
    const a = heads[i];
    const b = heads[i + 1];
    const c = feet[i];
    const face = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const printed = face > 0;
    const light = Math.cos(head[i] - yaw);
    parts.push({
      layer: layerOf(i, printed),
      z: (a[2] + b[2] + c[2] + feet[i + 1][2]) / 4,
      draw: () => {
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (len < 0.02) return;
        /* A hair wider than it is, so that no gap shows between two strips. */
        const k = (len + 0.9) / len;
        g.setTransform(
          ((b[0] - a[0]) * k) / step,
          ((b[1] - a[1]) * k) / step,
          (c[0] - a[0]) / h,
          (c[1] - a[1]) / h,
          a[0],
          a[1],
        );
        if (printed) g.drawImage(print, i * slice, 0, slice, print.height, 0, 0, step, h);
        else {
          g.fillStyle = colours.paper;
          g.fillRect(0, 0, step, h);
          /* Wet paper lets a little of the pattern through. */
          const soaked = ms < TIMES.rest ? span(ms, 500, TIMES.rest) : 1 - turn;
          if (soaked > 0) {
            g.globalAlpha = 0.13 * soaked;
            g.drawImage(print, i * slice, 0, slice, print.height, 0, 0, step, h);
          }
        }
        /* Light comes from the upper left: strips that turn away get darker. */
        const dark = printed ? 0.5 * (1 - Math.max(0, light)) : 0.3 * (1 - Math.abs(light));
        g.globalAlpha = Math.min(0.42, dark);
        g.fillStyle = colours.shade;
        g.fillRect(0, 0, step, h);
        g.globalAlpha = 1;
      },
    });
  }

  if (turn > 0) {
    /* The pages slide in from the side while the covers close round them. */
    const away = (1 - inOut(span(ms, TIMES.lift + 100, TIMES.wrap - 100))) * cover * 1.5;
    const x0 = px[lead] + w * 0.008 + away;
    const x1 = lastX - w * 0.012 + away;
    const z1 = lastZ - w * 0.003;
    const z0 = lastZ - thick + w * 0.003;
    const y0 = top + h * 0.018;
    const y1 = -y0;
    const quad = (p: Point[], lines: "x" | "y" | "none", tone: number) => {
      const [a, b, , d] = p;
      if ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) <= 0) return;
      parts.push({
        layer: 1,
        z: p.reduce((n, q) => n + q[2], 0) / 4,
        draw: () => {
          g.setTransform(b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1], a[0], a[1]);
          g.fillStyle = colours.paper;
          g.fillRect(0, 0, 1, 1);
          g.fillStyle = colours.edge;
          for (let i = 1; i < 9; i++)
            if (lines === "x") g.fillRect(i / 9, 0, 0.022, 1);
            else if (lines === "y") g.fillRect(0, i / 9, 1, 0.022);
          g.globalAlpha = tone;
          g.fillStyle = colours.shade;
          g.fillRect(0, 0, 1, 1);
          g.globalAlpha = 1;
        },
      });
    };
    quad([place(x1, y0, z1), place(x1, y0, z0), place(x1, y1, z0), place(x1, y1, z1)], "x", 0.1);
    quad([place(x0, y0, z0), place(x1, y0, z0), place(x1, y0, z1), place(x0, y0, z1)], "y", 0.02);
    if (away > 0)
      quad([place(x0, y0, z1), place(x1, y0, z1), place(x1, y1, z1), place(x0, y1, z1)], "none", 0);
  }

  parts.sort((a, b) => a.layer - b.layer || a.z - b.z);
  for (const p of parts) p.draw();

  if (label > 0 && Math.cos(yaw) > 0.05) {
    const lw = cover * 0.5;
    const lh = h * 0.15;
    const midX = px[lead] + cover * 0.5;
    const at = place(midX, top + h * 0.27, lastZ);
    const right = place(midX + 1, top + h * 0.27, lastZ);
    const down = place(midX, top + h * 0.27 + 1, lastZ);
    g.setTransform(
      (right[0] - at[0]) * label,
      (right[1] - at[1]) * label,
      (down[0] - at[0]) * label,
      (down[1] - at[1]) * label,
      at[0],
      at[1],
    );
    g.fillStyle = colours.paper;
    g.fillRect(-lw / 2, -lh / 2, lw, lh);
    g.strokeStyle = colours.ink;
    g.lineWidth = h * 0.0022;
    g.strokeRect(-lw / 2 + h * 0.012, -lh / 2 + h * 0.012, lw - h * 0.024, lh - h * 0.024);
    g.fillStyle = colours.ink;
    g.font = `${h * 0.05}px ${colours.font}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("One of one", 0, h * 0.003);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
}

function shadow(g: CanvasRenderingContext2D, points: Point[], colour: string, depth: number) {
  const hull = outline(points.map((p) => [p[0], p[1]]));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.save();
  g.globalAlpha = 0.34;
  g.shadowColor = colour;
  g.shadowBlur = depth * 1.5;
  g.shadowOffsetX = 5000 + depth * 0.3;
  g.shadowOffsetY = depth * 0.8;
  g.fillStyle = colour;
  g.beginPath();
  for (const [x, y] of hull) g.lineTo(x - 5000, y);
  g.closePath();
  g.fill();
  g.restore();
}

/** The outer line round a set of points (Andrew's monotone chain). */
function outline(points: number[][]) {
  const sorted = points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: number[][]) => {
    const line: number[][] = [];
    for (const p of list) {
      while (line.length > 1) {
        const [a, b] = line.slice(-2);
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        line.pop();
      }
      line.push(p);
    }
    line.pop();
    return line;
  };
  return [...half(sorted), ...half([...sorted].reverse())];
}
