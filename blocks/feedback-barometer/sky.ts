// The weather behind the dial, drawn from one number: 0 is a storm, 1 is very dry.

type Rgb = [number, number, number];

const hex = (h: string): Rgb => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16)) as Rgb;
const row = (list: string[]) => list.map(hex);

const top = row(["#1f2740", "#4d6785", "#86aed0", "#3f9fe6", "#ff9d3c"]);
const low = row(["#59637f", "#a3b6c6", "#dde9f0", "#cfeefc", "#ffe9b8"]);
const cloudDark = row(["#343d59", "#6d8299", "#b9cbd9", "#d5ebf8", "#fff1d2"]);
const cloudLight = row(["#4d5878", "#8ea2b5", "#eef4f8", "#ffffff", "#fffaf0"]);
const sunny = row(["#ffe9b0", "#ffe9b0", "#fff0c4", "#ffe27a", "#fffbe6"]);

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function mix(list: Rgb[], v: number): Rgb {
  const at = Math.max(0, Math.min(1, v)) * 4;
  const i = Math.min(3, Math.floor(at));
  const t = smooth(0, 1, at - i);
  return list[i].map((c, k) =>
    Math.round(Math.sqrt((1 - t) * c ** 2 + t * list[i + 1][k] ** 2)),
  ) as Rgb;
}

const css = (c: Rgb, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

/** Puffs of one cloud: x, y, radius, on a flat base at y = 0. */
const shapes = [
  [
    [-150, -34, 34],
    [-104, -62, 56],
    [-34, -104, 82],
    [52, -84, 72],
    [118, -48, 48],
    [160, -26, 26],
  ],
  [
    [-120, -28, 28],
    [-78, -60, 50],
    [-8, -78, 64],
    [62, -50, 50],
    [108, -26, 26],
  ],
  [
    [-190, -30, 30],
    [-140, -66, 54],
    [-66, -92, 74],
    [16, -128, 92],
    [100, -86, 70],
    [160, -50, 48],
    [204, -24, 24],
  ],
];

const cut = (list: number[][]) => {
  const p = new Path2D();
  const left = list[0][0] - list[0][2];
  const right = list[list.length - 1][0] + list[list.length - 1][2];
  for (const [x, y, r] of list) {
    p.moveTo(x + r, y);
    p.arc(x, y, r, 0, Math.PI * 2);
  }
  // The flat base joins the first and the last puff.
  const a = list[0][2];
  const b = list[list.length - 1][2];
  p.roundRect(left, -2 * Math.min(a, b), right - left, 2 * Math.min(a, b), Math.min(a, b));
  p.rect(left + a, -a - 10, right - left - a - b, a + 10);
  return p;
};

/** Cut on the first draw: the server has no Path2D. */
let puffs: Path2D[] | undefined;

/**
 * Where a cloud lives (x from the dial's centre, y from the top, in heights of the sky), its size,
 * and between which readings it hangs there. Outside of those the wind has taken it.
 */
type Cloud = {
  shape: number;
  x: number;
  y: number;
  size: number;
  from: number;
  to: number;
  pace: number;
};
const clouds: Cloud[] = [
  { shape: 2, x: -0.72, y: 0.2, size: 1.15, from: -1, to: 0.36, pace: 0.5 },
  { shape: 0, x: 0.7, y: 0.17, size: 1.25, from: -1, to: 0.32, pace: 0.6 },
  { shape: 1, x: -0.2, y: 0.12, size: 1.3, from: -1, to: 0.2, pace: 0.4 },
  { shape: 0, x: -0.6, y: 0.47, size: 1.5, from: -1, to: 0.62, pace: 0.8 },
  { shape: 2, x: 0.66, y: 0.52, size: 1.45, from: -1, to: 0.68, pace: 0.9 },
  { shape: 1, x: 0.86, y: 0.76, size: 1.3, from: 0.28, to: 0.9, pace: 1.2 },
  { shape: 2, x: -0.78, y: 0.86, size: 1.5, from: -1, to: 0.86, pace: 1.3 },
  { shape: 0, x: 0.5, y: 1.02, size: 1.9, from: -1, to: 0.45, pace: 1.5 },
];

/** Fixed scatter, so the same storm looks the same twice. */
const scatter = (i: number) => {
  const n = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return n - Math.floor(n);
};

const bolt = [
  [0, 0],
  [-26, 74],
  [2, 70],
  [-34, 168],
  [-8, 162],
  [-52, 286],
  [34, 138],
  [6, 142],
  [36, 62],
  [12, 66],
  [30, 0],
];

export function skyColours(v: number) {
  return {
    top: css(mix(top, v)),
    low: css(mix(low, v)),
    glow: css(mix(low, v), 0.24 + 0.36 * smooth(0.1, 0.6, v)),
  };
}

/** `time` in seconds, `strike` 0 to 1 while a bolt is lit. */
export function drawSky(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  v: number,
  time: number,
  strike: number,
) {
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, css(mix(top, v)));
  sky.addColorStop(1, css(mix(low, v)));
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);

  puffs ??= shapes.map(cut);
  const unit = Math.min(h, w * 1.35) / 900;
  // On a narrow screen the clouds move in, so there is still weather beside the dial.
  const wide = Math.max(w * 0.62, Math.min(w / 1.62, h));

  // The sun climbs out from behind the dial.
  const up = smooth(0.38, 0.98, v);
  if (up > 0) {
    const x = w / 2 + wide * (0.3 + 0.36 * up);
    const y = h * (0.46 - 0.27 * up);
    const r = (64 + 62 * up) * unit;
    const sun = mix(sunny, v);
    const rings = smooth(0.7, 1, v);
    for (let i = 3; i > 0; i--) {
      const swell = 1 + 0.035 * Math.sin(time * 0.9 - i * 1.1);
      c.fillStyle = css(sun, 0.16 * (0.35 + 0.65 * rings));
      c.beginPath();
      c.arc(x, y, r * (1 + i * (0.42 + 0.34 * rings)) * swell, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = css(sun);
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  const dark = mix(cloudDark, v);
  const light = mix(cloudLight, v);
  const lit = (a: Rgb): Rgb => a.map((k) => Math.round(k + (225 - k) * strike * 0.32)) as Rgb;

  const wet = smooth(0.44, 0.2, v);
  const heavy = smooth(0.2, 0, v);

  const shaped = puffs;
  clouds.forEach((k, i) => {
    const gone = Math.max(
      smooth(k.to - 0.1, k.to + 0.12, v),
      smooth(k.from + 0.1, k.from - 0.12, v),
    );
    if (gone >= 1) return;
    const side = Math.sign(k.x);
    const drift = Math.sin(time * 0.11 * k.pace + i * 1.9) * 0.022;
    const x = w / 2 + (k.x + drift) * wide + side * gone * gone * (w * 0.5 + 420 * unit);
    const grow = k.size * unit * (1 + 0.28 * heavy);
    c.save();
    c.translate(x, h * k.y + 60 * unit);
    c.scale(grow * (i % 2 ? -1 : 1), grow);
    c.fillStyle = css(lit(dark));
    c.fill(shaped[k.shape]);
    c.clip(shaped[k.shape]);
    c.translate(i % 2 ? 26 : -26, -26);
    c.fillStyle = css(lit(light));
    c.fill(shaped[k.shape]);
    c.restore();
  });

  if (strike > 0) {
    c.save();
    // Beside the dial, or under it on a phone.
    if (w < 720) c.translate(w * 0.24, h - 250 * unit);
    else c.translate(w / 2 - wide * 0.63, h * 0.2 + 60 * unit);
    c.scale(1.5 * unit, 1.5 * unit);
    c.fillStyle = `rgba(255, 236, 170, ${Math.min(1, strike * 1.6)})`;
    c.beginPath();
    for (const [bx, by] of bolt) c.lineTo(bx, by);
    c.fill();
    c.restore();
  }

  if (wet > 0) {
    const slant = 0.12 + 0.3 * heavy;
    const drops = Math.round(Math.min(230, (w * h) / 7000) * (0.45 + 0.55 * heavy));
    c.lineCap = "round";
    c.strokeStyle = `rgba(233, 242, 250, ${0.5 * wet})`;
    for (let size = 0; size < 2; size++) {
      c.lineWidth = (size ? 2.2 : 1.3) * Math.max(0.8, unit);
      c.beginPath();
      for (let i = size; i < drops; i += 2) {
        const fast = 0.75 + scatter(i + 40) * 0.5 + size * 0.3;
        const y = ((scatter(i) + time * fast) % 1.15) * h - h * 0.1;
        const x = ((scatter(i + 900) * 1.4 + 1 - (y / h) * slant * 0.6) % 1.4) * w - w * 0.1;
        const long = (16 + 16 * size + 14 * heavy) * unit;
        c.moveTo(x, y);
        c.lineTo(x - slant * long, y + long);
      }
      c.stroke();
    }
  }
}
