import {
  COACH,
  clearness,
  type Land,
  LENGTH,
  reach,
  SEAT,
  seats,
  stretchAt,
  stretches,
  sunAt,
  windows,
} from "./sun";

/** Land that passes for every minute of the journey. */
const PACE = 74;
const HALF = COACH.wide / 2 + COACH.wall;

const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

const ground: Record<Land, string> = {
  sea: "#8fbccb",
  lake: "#9cc4c8",
  meadow: "#b9cb95",
  pines: "#82a07c",
  wheat: "#e2cb8a",
  town: "#d8d2c4",
  tunnel: "#4a4c58",
};

/** Fits a canvas to its box and returns a context, or null when nothing can be drawn. */
function open(canvas: HTMLCanvasElement) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const g = canvas.getContext("2d");
  if (!g || !w || !h) return null;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, w, h);
  return { g, w, h, dpr };
}

/** The land from above. `unit` is the size of one coach unit in CSS pixels. */
export function drawLand(canvas: HTMLCanvasElement, t: number, unit: number, upright: boolean) {
  const o = open(canvas);
  if (!o) return;
  const { g, w, h, dpr } = o;
  const k = unit * dpr;
  g.translate(w / 2, h / 2);
  if (upright) g.rotate(-Math.PI / 2);
  g.scale(k, k);
  const long = (upright ? h : w) / 2 / k + 2;
  const wide = (upright ? w : h) / 2 / k + 2;
  const x = (minute: number) => (minute - t) * PACE;

  const sun = sunAt(t);
  const cast = Math.min(34, 9 / Math.tan(sun.alt));
  const sx = -sun.x * cast;
  const sy = -sun.y * cast;

  g.fillStyle = ground.meadow;
  g.fillRect(-long, -wide, long * 2, wide * 2);
  for (const side of [-1, 1]) {
    stretches.forEach((stretch, i) => {
      const land = side < 0 ? stretch.left : stretch.right;
      const from = x(stretch.from);
      const to = x(stretches[i + 1]?.from ?? LENGTH + 40);
      if (to < -long - 60 || from > long + 60 || land === "tunnel") return;
      g.save();
      g.beginPath();
      // Edges lean a little, the way field borders do.
      g.moveTo(from + side * 14, side * (HALF - 60));
      g.lineTo(to + side * 14, side * (HALF - 60));
      g.lineTo(to - side * 26, side * wide);
      g.lineTo(from - side * 26, side * wide);
      g.closePath();
      g.fillStyle = ground[land];
      g.fill();
      g.clip();
      const a = Math.floor((Math.max(from, -long) - 60 - x(0)) / 26);
      const b = Math.ceil((Math.min(to, long) + 60 - x(0)) / 26);
      const water = land === "sea" || land === "lake";
      if (water) {
        g.fillStyle = "#eadfc0";
        g.beginPath();
        g.moveTo((a - 1) * 26 + x(0), side * (HALF - 60));
        for (let n = a - 1; n <= b + 1; n++)
          g.lineTo(n * 26 + x(0), side * (HALF + 13 + Math.sin(n * 0.55) * 3 + hash(n) * 3));
        g.lineTo((b + 1) * 26 + x(0), side * (HALF - 60));
        g.fill();
      }
      if (land === "wheat") {
        g.strokeStyle = "#cfb46c";
        g.lineWidth = 2;
        g.beginPath();
        for (let y = HALF - 50; y < wide + 60; y += 9) {
          g.moveTo(Math.max(from, -long) - 60, side * y);
          g.lineTo(Math.min(to, long) + 60, side * y);
        }
        g.stroke();
      }
      for (let n = a; n <= b; n++) {
        const px = n * 26 + x(0);
        for (let r = 0; r < 4; r++) {
          const seed = n * 7 + r * 131 + side * 53;
          const p = hash(seed);
          const px2 = px + hash(seed + 3) * 22;
          const y = side * (HALF + 14 + r * 32 + hash(seed + 5) * 16);
          if (Math.abs(y) > wide + 30) continue;
          if (water) {
            if (p > 0.55) continue;
            g.strokeStyle = "rgb(255 255 255 / .5)";
            g.lineWidth = 1.8;
            g.lineCap = "round";
            g.beginPath();
            g.moveTo(px2, y + side * 14);
            g.quadraticCurveTo(px2 + 7, y + side * 14 - 4, px2 + 14 + p * 16, y + side * 14);
            g.stroke();
          } else if (land === "pines" || (land === "meadow" && p < 0.1)) {
            const size = 9 + hash(seed + 9) * 8;
            g.fillStyle = "rgb(38 62 58 / .3)";
            g.beginPath();
            g.ellipse(px2 + sx / 2, y + sy / 2, size, size, 0, 0, 7);
            g.ellipse(px2 + sx, y + sy, size * 0.8, size * 0.8, 0, 0, 7);
            g.fill();
            g.fillStyle = land === "pines" ? (p > 0.5 ? "#4d7359" : "#5b8163") : "#7f9f5f";
            g.beginPath();
            g.arc(px2, y, size, 0, 7);
            g.fill();
            g.fillStyle = "rgb(255 238 178 / .22)";
            g.beginPath();
            g.arc(px2 + sun.x * size * 0.3, y + sun.y * size * 0.3, size * 0.55, 0, 7);
            g.fill();
          } else if (land === "town" && n % 2 === 0 && p < 0.8) {
            const len = 24 + hash(seed + 2) * 16;
            const dep = 20 + hash(seed + 4) * 6;
            g.fillStyle = "rgb(60 56 66 / .24)";
            g.beginPath();
            g.moveTo(px, y);
            g.lineTo(px + len, y);
            g.lineTo(px + len + sx * 0.7, y + dep + sy * 0.7);
            g.lineTo(px + sx * 0.7, y + dep + sy * 0.7);
            g.fill();
            const roof = p > 0.45 ? ["#c98f74", "#b57a61"] : ["#a9a7a6", "#949294"];
            g.fillStyle = sun.y < 0 ? roof[0] : roof[1];
            g.fillRect(px, y, len, dep / 2);
            g.fillStyle = sun.y < 0 ? roof[1] : roof[0];
            g.fillRect(px, y + dep / 2, len, dep / 2);
          }
        }
      }
      g.restore();
    });
  }

  // The track bed, its sleepers and two rails.
  g.fillStyle = "#bdb6ab";
  g.fillRect(-long, -112, long * 2, 224);
  g.fillStyle = "#94897d";
  const first = Math.floor((-long - x(0)) / 37);
  for (let n = first; n * 37 + x(0) < long; n++) g.fillRect(n * 37 + x(0), -98, 15, 196);
  for (const y of [-74, 74]) {
    g.fillStyle = "#6f6a6c";
    g.fillRect(-long, y - 5, long * 2, 10);
    g.fillStyle = "#ece8e2";
    g.fillRect(-long, y - 2, long * 2, 3);
  }

  // Rock over everything where the tunnel is.
  stretches.forEach((stretch, i) => {
    if (stretch.left !== "tunnel") return;
    const from = x(stretch.from);
    const to = x(stretches[i + 1].from);
    if (to < -long || from > long) return;
    g.fillStyle = "#4a4c58";
    g.beginPath();
    g.moveTo(from, -HALF);
    g.lineTo(from, HALF);
    g.lineTo(from + 46, wide);
    g.lineTo(to - 46, wide);
    g.lineTo(to, HALF);
    g.lineTo(to, -HALF);
    g.lineTo(to - 46, -wide);
    g.lineTo(from + 46, -wide);
    g.fill();
    g.fillStyle = "#6d6f7b";
    g.fillRect(from, -HALF, 12, HALF * 2);
    g.fillRect(to - 12, -HALF, 12, HALF * 2);
  });

  // Afternoon turning to evening.
  const warm = Math.min(1, Math.max(0, (t - 60) / 120));
  g.fillStyle = `rgb(255 150 70 / ${0.16 * warm})`;
  g.fillRect(-long, -wide, long * 2, wide * 2);
}

/** Light inside the coach, laid over seats and floor with the hard-light blend. */
export function drawLight(canvas: HTMLCanvasElement, t: number, upright: boolean) {
  const o = open(canvas);
  if (!o) return;
  const { g, w, h } = o;
  if (upright) {
    g.translate(0, h);
    g.rotate(-Math.PI / 2);
    g.scale(h / COACH.long, w / COACH.wide);
  } else g.scale(w / COACH.long, h / COACH.wide);

  const clear = clearness(t);
  const dark = stretchAt(t).left === "tunnel";
  g.fillStyle = dark ? "rgb(88 80 84)" : "rgb(108 107 113)";
  g.fillRect(0, 0, COACH.long, COACH.wide);

  if (dark) {
    // Ceiling lamps take over.
    for (let i = 0; i < 6; i++) {
      const cx = 120 + i * 200;
      const lamp = g.createRadialGradient(cx, 168, 4, cx, 168, 150);
      lamp.addColorStop(0, "rgb(190 158 112 / .85)");
      lamp.addColorStop(1, "rgb(190 158 112 / 0)");
      g.fillStyle = lamp;
      g.fillRect(cx - 150, 0, 300, COACH.wide);
    }
    return;
  }

  const low = Math.min(1, Math.max(0, t / LENGTH));
  g.fillStyle = `rgb(${196 + low * 8} ${176 - low * 24} ${128 - low * 36})`;
  const layers = [0.46, 0.51, 0.56, 0.61, 0.66];
  for (const z of layers) {
    const { s, near, far } = reach(t, z);
    const wall = s.y < 0 ? 0 : COACH.wide;
    g.globalAlpha = 0.36 * clear;
    g.beginPath();
    for (const win of windows) {
      g.moveTo(win.a + near[0], wall + near[1]);
      g.lineTo(win.b + near[0], wall + near[1]);
      g.lineTo(win.b + far[0], wall + far[1]);
      g.lineTo(win.a + far[0], wall + far[1]);
      g.closePath();
    }
    g.fill();
  }

  // Backrests throw a short shadow of their own.
  const s = sunAt(t);
  const len = Math.min(46, 17 / Math.tan(s.alt));
  g.globalAlpha = 0.5;
  g.fillStyle = "rgb(108 107 113)";
  for (const seat of seats) {
    const bx = seat.x + (seat.back ? 1 : -1) * (SEAT.long / 2 - 9);
    const front = seat.back ? -s.x < 0 : -s.x > 0;
    if (!front) continue;
    const top = seat.y - SEAT.wide / 2 + 3;
    const bottom = seat.y + SEAT.wide / 2 - 3;
    g.beginPath();
    g.moveTo(bx, top);
    g.lineTo(bx - s.x * len, top - s.y * len);
    g.lineTo(bx - s.x * len, bottom - s.y * len);
    g.lineTo(bx, bottom);
    g.fill();
  }
  g.globalAlpha = 1;
}
