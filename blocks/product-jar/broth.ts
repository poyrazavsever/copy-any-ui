/** What moves inside the jar: chili flakes, seeds and crisp shallots turning in hot oil. */

/** The jar is drawn on a sheet of this size; the canvas covers it exactly. */
export const SHEET = { w: 600, h: 720 };
export const INSIDE =
  "M158 150 L158 162 C158 184 105 184 105 234 L105 608 Q105 652 154 658 Q300 678 446 658 Q495 652 495 608 L495 234 C495 184 442 184 442 162 L442 150Z";

const TOP = 204;
const LOW = 652;
const R = 196;

type Bit = {
  turn: number;
  far: number;
  home: number;
  speed: number;
  beat: number;
  phase: number;
  spin: number;
  size: number;
  kind: number;
};
type Bubble = { x: number; y: number; r: number; v: number; sway: number; pop: number };

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
}

/** Each kind of bit is painted once and stamped from then on. */
function stamps() {
  const rnd = seeded(77);
  return Array.from({ length: 18 }, (_, k) => {
    const c = document.createElement("canvas");
    c.width = 96;
    c.height = 96;
    const g = c.getContext("2d");
    if (!g) return c;
    g.translate(48, 48);
    const blob = (w: number, h: number, n: number, rough: number) => {
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const d = 1 - rough * rnd();
        g.lineTo(Math.cos(a) * w * d, Math.sin(a) * h * d);
      }
      g.closePath();
    };
    if (k < 9) {
      // Chili flakes: thin red skin, lit from one side.
      const tone = [
        ["#e2411a", "#8c1207"],
        ["#c92a10", "#6d0c05"],
        ["#f0602a", "#a81a0a"],
      ][k % 3];
      const f = g.createLinearGradient(-30, -30, 24, 30);
      f.addColorStop(0, tone[0]);
      f.addColorStop(1, tone[1]);
      blob(40, 20 + rnd() * 12, 7, 0.42);
      g.fillStyle = f;
      g.fill();
      g.strokeStyle = "rgb(255 170 110 / 0.5)";
      g.lineWidth = 2;
      g.stroke();
      g.beginPath();
      g.moveTo(-22, -2);
      g.quadraticCurveTo(0, -10, 22, 2);
      g.strokeStyle = "rgb(60 4 0 / 0.4)";
      g.lineWidth = 3;
      g.stroke();
    } else if (k < 12) {
      // Seeds: flat discs with a paler rim.
      const f = g.createRadialGradient(-6, -8, 2, 0, 0, 26);
      f.addColorStop(0, "#ffe19a");
      f.addColorStop(0.7, "#eba640");
      f.addColorStop(1, "#b8641a");
      g.beginPath();
      g.ellipse(0, 0, 24, 20, 0.4, 0, 7);
      g.fillStyle = f;
      g.fill();
      g.beginPath();
      g.ellipse(1, 1, 12, 9, 0.4, 0, 7);
      g.strokeStyle = "rgb(140 70 10 / 0.5)";
      g.lineWidth = 3;
      g.stroke();
    } else if (k < 16) {
      // Shallots and garlic, fried gold.
      const f = g.createLinearGradient(-20, -30, 20, 30);
      f.addColorStop(0, k % 2 ? "#ffcf72" : "#e59a3c");
      f.addColorStop(1, k % 2 ? "#c67a22" : "#8a430f");
      blob(38, 26, 9, 0.35);
      g.fillStyle = f;
      g.fill();
      g.beginPath();
      g.moveTo(-26, 4);
      g.quadraticCurveTo(-4, -16, 26, -2);
      g.moveTo(-18, 14);
      g.quadraticCurveTo(4, 0, 22, 10);
      g.strokeStyle = "rgb(110 46 4 / 0.45)";
      g.lineWidth = 3;
      g.stroke();
    } else {
      // Sichuan pepper husks.
      g.beginPath();
      g.arc(0, 0, 24, 0.5, 5.9);
      g.lineTo(4, 0);
      g.closePath();
      g.fillStyle = k % 2 ? "#4a1a10" : "#6b2214";
      g.fill();
      g.strokeStyle = "rgb(255 160 110 / 0.35)";
      g.lineWidth = 2.5;
      g.stroke();
    }
    return c;
  });
}

export function broth(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d");
  if (!g) return null;
  const rnd = seeded(4021);
  const art = stamps();
  const inside = new Path2D(INSIDE);
  const bits: Bit[] = Array.from({ length: 860 }, () => {
    const u = rnd();
    const kind = rnd();
    return {
      turn: rnd() * Math.PI * 2,
      far: 0.35 + 0.65 * Math.sqrt(rnd()),
      home: TOP + 14 + (LOW - TOP - 18) * u ** 0.8,
      speed: 0.6 + rnd() * 0.8,
      beat: 0.5 + rnd() * 1.1,
      phase: rnd() * 7,
      spin: rnd() * 7,
      size: 16 + rnd() * 17,
      kind: Math.floor(
        kind < 0.56
          ? rnd() * 9
          : kind < 0.72
            ? 9 + rnd() * 3
            : kind < 0.93
              ? 12 + rnd() * 4
              : 16 + rnd() * 2,
      ),
    };
  });
  const bubbles: Bubble[] = [];
  let clock = 0;
  let owed = 0;

  const oil = g.createLinearGradient(0, TOP, 0, LOW);
  oil.addColorStop(0, "#d8481a");
  oil.addColorStop(0.35, "#a52409");
  oil.addColorStop(1, "#4d0b03");
  const depth = g.createLinearGradient(105, 0, 495, 0);
  depth.addColorStop(0, "rgb(50 4 0 / 0.5)");
  depth.addColorStop(0.2, "rgb(50 4 0 / 0)");
  depth.addColorStop(0.8, "rgb(50 4 0 / 0)");
  depth.addColorStop(1, "rgb(50 4 0 / 0.58)");

  return {
    resize(width: number) {
      const ratio = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round((width * ratio * SHEET.h) / SHEET.w);
    },
    /** `heat` 0 to 1, `stir` extra turning speed, `tip` how far the surface leans, in pixels. */
    draw(dt: number, heat: number, stir: number, tip: number) {
      clock += dt * (0.5 + heat * 2.6);
      const k = canvas.width / SHEET.w;
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, SHEET.w, SHEET.h);
      g.save();
      g.clip(inside);

      const wave = (x: number) =>
        TOP + tip * ((x - 300) / R) + Math.sin(x * 0.05 + clock * 3) * heat * heat * 3.5;
      const surface = (sag: number) => {
        g.beginPath();
        for (let i = 0; i <= 40; i++) {
          const x = 100 + i * 10;
          g.lineTo(x, wave(x) + sag * Math.sqrt(Math.max(0, 1 - ((x - 300) / 200) ** 2)));
        }
      };
      surface(-13);
      g.lineTo(500, LOW + 30);
      g.lineTo(100, LOW + 30);
      g.closePath();
      g.fillStyle = oil;
      g.fill();
      g.save();
      g.clip();

      const pace = 0.05 + heat ** 1.4 * 1.5 + stir;
      const lift = 3 + heat ** 1.3 * 62;
      for (const b of bits) b.turn += dt * pace * b.speed;
      const shown = bits
        .map((b) => ({ b, z: Math.cos(b.turn) * b.far }))
        .filter((e) => e.z > -0.35)
        .sort((a, b) => a.z - b.z);
      let veil = 0;
      for (const { b, z } of shown) {
        // A little more oil in front of whatever is further back.
        if (veil < 2 && z > veil * 0.35) {
          veil++;
          g.setTransform(k, 0, 0, k, 0, 0);
          g.fillStyle = "rgb(110 16 2 / 0.22)";
          g.fillRect(100, TOP - 20, 400, 520);
        }
        const x = 300 + Math.sin(b.turn) * b.far * R;
        const y = Math.min(
          LOW + 4,
          Math.max(TOP + 6, b.home + Math.sin(clock * b.beat + b.phase) * lift - heat * 16),
        );
        const a = b.spin + Math.sin(clock * b.beat * 0.7 + b.phase) * (0.12 + heat * 1.4);
        const size = (b.size * (0.86 + z * 0.3)) / 48;
        // Bits near the glass wall are seen from the side.
        const lean = Math.max(0.55, Math.cos(b.turn));
        g.setTransform(k, 0, 0, k, 0, 0);
        g.translate(x, y + z * 9);
        g.scale(size * lean, size);
        g.rotate(a);
        g.drawImage(art[b.kind], -48, -48);
      }
      g.setTransform(k, 0, 0, k, 0, 0);

      owed += dt * (0.8 + heat ** 1.3 * 46);
      while (owed > 1) {
        owed--;
        if (bubbles.length > 90) continue;
        const q = Math.random();
        bubbles.push({
          x: 118 + Math.random() * 364,
          y: LOW + 8,
          r: 2 + q * q * (4 + heat * 8),
          v: 50 + heat * 210 + q * 50,
          sway: Math.random() * 7,
          pop: 0,
        });
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        const lid = wave(b.x) + 6;
        if (b.y > lid) b.y = Math.max(lid, b.y - b.v * dt);
        else b.pop += dt * 5;
        if (b.pop > 1) {
          bubbles.splice(i, 1);
          continue;
        }
        const x = b.x + Math.sin(b.y * 0.04 + b.sway) * 5;
        g.globalAlpha = 1 - b.pop;
        g.beginPath();
        g.arc(x, b.y, b.r * (1 + b.pop * 0.7), 0, 7);
        g.fillStyle = "rgb(255 150 70 / 0.24)";
        g.fill();
        g.strokeStyle = "rgb(255 205 150 / 0.8)";
        g.lineWidth = 1.2;
        g.stroke();
        g.beginPath();
        g.arc(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.24, 0, 7);
        g.fillStyle = "rgb(255 246 230 / 0.95)";
        g.fill();
      }
      g.globalAlpha = 1;
      g.restore();

      // The top of the oil: a bright, thin disc.
      surface(-13);
      for (let i = 40; i >= 0; i--) {
        const x = 100 + i * 10;
        g.lineTo(x, wave(x) + 13 * Math.sqrt(Math.max(0, 1 - ((x - 300) / 200) ** 2)));
      }
      g.closePath();
      g.fillStyle = "rgb(236 98 36 / 0.82)";
      g.fill();
      surface(13);
      g.strokeStyle = "rgb(255 190 120 / 0.85)";
      g.lineWidth = 2;
      g.stroke();
      g.fillStyle = depth;
      g.fillRect(100, TOP - 24, 400, 520);
      g.restore();
    },
  };
}
