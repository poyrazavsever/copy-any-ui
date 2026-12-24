export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Moves [value, speed] towards a goal; true once it has come to rest. */
export function spring(v: number[], to: number, stiff: number, damp: number, dt: number) {
  const n = 4;
  for (let i = 0; i < n; i++) {
    v[1] += ((to - v[0]) * stiff - v[1] * damp) * (dt / n);
    v[0] += v[1] * (dt / n);
  }
  if (Math.abs(to - v[0]) > 0.05 || Math.abs(v[1]) > 0.5) return false;
  v[0] = to;
  v[1] = 0;
  return true;
}

export type Flow = { from: number | "pipe"; to: number | "pipe"; size: number };

type Stream = Flow & { t: number; hit: boolean };
type Bar = { level: number[]; to: number; tint: number[]; wave: number[]; speed: number[] };

const N = 26;
const FALL = 0.4;

/** Three glasses of liquid. Money arrives from the pipe above, leaves through it, or is poured across. */
export function glasses(
  canvas: HTMLCanvasElement,
  labels: () => (HTMLElement | null)[],
  colours: { rest: number[]; picked: number[] },
) {
  const ctx = canvas.getContext("2d");
  const bars: Bar[] = [0, 1, 2].map(() => ({
    level: [0, 0],
    to: 0,
    tint: [0, 0],
    wave: Array(N).fill(0),
    speed: Array(N).fill(0),
  }));
  const wanted = [0, 0, 0];
  let streams: Stream[] = [];
  let picked = 0;
  let w = 0;
  let h = 0;
  let frame = 0;
  let last = 0;
  const gap = 8;
  const head = 34;
  const wide = () => (w - gap * 2) / 3;
  const tall = (part: number) => 14 + Math.max(0, part) * (h - head - 14);
  const top = (i: number) => h - bars[i].level[0];
  const mid = (i: number) => i * (wide() + gap) + wide() / 2;

  const colour = (t: number) =>
    `rgb(${colours.rest.map((c, i) => Math.round(c + (colours.picked[i] - c) * t)).join(" ")})`;

  const splash = (i: number, force: number, at = 0.5) => {
    const b = bars[i];
    for (let j = 0; j < N; j++) {
      const d = (j / (N - 1) - at) * 6;
      b.speed[j] += force * Math.exp(-d * d);
    }
  };

  const place = (end: number | "pipe") => (end === "pipe" ? [w / 2, -6] : [mid(end), top(end)]);

  const draw = () => {
    if (!ctx || w < 40) return;
    ctx.clearRect(0, 0, w, h);
    const bw = wide();
    for (let i = 0; i < 3; i++) {
      const b = bars[i];
      const x0 = i * (bw + gap);
      const y0 = top(i);
      const r = Math.max(0, Math.min(16, b.level[0] / 2, bw / 2));
      ctx.fillStyle = colour(b.tint[0]);
      ctx.beginPath();
      ctx.moveTo(x0, h - r);
      let high = h;
      for (let px = 0; px <= bw; px += 2) {
        const f = (Math.min(px, bw) / bw) * (N - 1);
        const j = Math.min(N - 2, Math.floor(f));
        const wave = b.wave[j] + (b.wave[j + 1] - b.wave[j]) * (f - j);
        const edge = Math.min(px, bw - px);
        const round = edge < r ? r - Math.sqrt(r * r - (r - edge) ** 2) : 0;
        const y = Math.min(h - r, y0 + round - wave);
        high = Math.min(high, y);
        ctx.lineTo(x0 + px, y);
      }
      ctx.lineTo(x0 + bw, h - r);
      ctx.arcTo(x0 + bw, h, x0 + bw - r, h, r);
      ctx.lineTo(x0 + r, h);
      ctx.arcTo(x0, h, x0, h - r, r);
      ctx.fill();
      const label = labels()[i];
      if (label) label.style.transform = `translateY(${Math.max(0, y0 - 28).toFixed(1)}px)`;
    }
    for (const m of streams) {
      const [ax, ay] = place(m.from);
      const [bx, by] = place(m.to);
      const over = m.from !== "pipe" && m.to !== "pipe" ? Math.min(ay, by) * 0.72 : 0;
      ctx.fillStyle = colour(1);
      for (let q = 0; q <= 44; q++) {
        // The head leaves first and falls faster; the tail thins out behind it.
        const f = q / 44;
        const t = (m.t - f * 0.3) / FALL;
        if (t < 0 || t > 1) continue;
        const e = m.to === "pipe" ? 1 - (1 - t) ** 1.7 : t ** 1.5;
        const y = ay + (by - ay) * e - over * 4 * e * (1 - e) * 0.5;
        const x = ax + (bx - ax) * (m.to === "pipe" ? t * t : t);
        const rad = m.size * (1 - f * 0.75) * (0.9 + 0.1 * Math.sin(q * 0.75 + m.t * 30));
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, 7);
        ctx.fill();
      }
    }
  };

  const step = (now: number) => {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    let rest = streams.length === 0;
    for (const m of streams) {
      m.t += dt;
      if (!m.hit && m.t > FALL) {
        m.hit = true;
        if (m.to !== "pipe") {
          bars[m.to].to = wanted[m.to];
          splash(m.to, -m.size * 26);
        }
      }
    }
    streams = streams.filter((m) => m.t < FALL + 0.3);
    bars.forEach((b, i) => {
      rest = spring(b.level, tall(b.to), 70, 9.5, dt) && rest;
      rest = spring(b.tint, i === picked ? 1 : 0, 60, 15, dt) && rest;
      let loud = 0;
      for (let turn = 0; turn < 3; turn++) {
        const q = dt / 3;
        let sum = 0;
        for (let j = 0; j < N; j++) {
          const l = b.wave[Math.max(0, j - 1)];
          const r = b.wave[Math.min(N - 1, j + 1)];
          b.speed[j] += ((l + r - 2 * b.wave[j]) * 2600 - b.wave[j] * 30 - b.speed[j] * 2.6) * q;
        }
        for (let j = 0; j < N; j++) {
          b.wave[j] += b.speed[j] * q;
          sum += b.wave[j];
        }
        for (let j = 0; j < N; j++) {
          b.wave[j] = Math.max(-26, Math.min(26, b.wave[j] - sum / N));
          loud = Math.max(loud, Math.abs(b.wave[j]), Math.abs(b.speed[j]) / 40);
        }
      }
      if (loud > 0.12) rest = false;
      else if (rest) {
        b.wave.fill(0);
        b.speed.fill(0);
      }
    });
    draw();
    frame = rest || document.hidden ? 0 : requestAnimationFrame(step);
  };

  const wake = () => {
    if (calm() || !w) {
      bars.forEach((b, i) => {
        b.to = wanted[i];
        b.level = [tall(b.to), 0];
        b.tint = [i === picked ? 1 : 0, 0];
      });
      streams = [];
      draw();
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  };

  const size = () => {
    const box = canvas.getBoundingClientRect();
    const first = !w;
    w = canvas.clientWidth || box.width;
    h = canvas.clientHeight || box.height;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    bars.forEach((b, i) => {
      b.to = wanted[i];
      b.level = [tall(b.to), 0];
      if (first) b.tint = [i === picked ? 1 : 0, 0];
    });
    draw();
  };
  const back = () => !document.hidden && wake();
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  document.addEventListener("visibilitychange", back);

  return {
    set(levels: number[], pick: number, flow?: Flow, stir = 0) {
      picked = pick;
      for (let i = 0; i < 3; i++) {
        const change = levels[i] - wanted[i];
        wanted[i] = levels[i];
        // A glass that is about to be poured into waits for the stream.
        if (flow?.to !== i) bars[i].to = levels[i];
        if (change && flow?.to !== i) splash(i, Math.sign(-change) * -170, flow ? 0.5 : 0.15);
        else if (stir) splash(i, stir * (i - 1 || 0.6), 0.1);
      }
      if (flow && !calm()) {
        // Only one stream per direction, so quick presses do not pile up.
        streams = streams.filter((m) => m.t > 0.1).slice(-2);
        streams.push({ ...flow, t: 0, hit: false });
      }
      wake();
    },
    stop() {
      ro.disconnect();
      document.removeEventListener("visibilitychange", back);
      cancelAnimationFrame(frame);
    },
  };
}

/** The thin pipe over the three cards; a swell runs through it from the card that changed. */
export function pipe(
  path: SVGPathElement,
  svg: SVGSVGElement,
  knots: () => (HTMLElement | null)[],
) {
  let frame = 0;
  let t = 1;
  let from = 0;
  let to = 1;
  const w = () => svg.clientWidth;
  const draw = () => {
    if (!w()) return; // hidden on narrow screens
    const a = w() / 6;
    const z = a * 5;
    const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    const at = from + (to - from) * e;
    const x = a + (z - a) * at;
    const swell = 7.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.6;
    let up = "";
    let down = "";
    for (let px = a; px <= z + 0.1; px += (z - a) / 120) {
      const d = (px - x) / 17;
      const half = 1 + (t < 1 ? swell * Math.exp(-d * d) : 0);
      up += `L${px.toFixed(1)} ${(14 - half).toFixed(2)}`;
      down = `L${px.toFixed(1)} ${(14 + half).toFixed(2)}${down}`;
    }
    path.setAttribute("d", `M${up.slice(1)}${down}Z`);
    knots().forEach((k, i) => {
      if (!k) return;
      const near = t < 1 ? Math.exp(-(((at - i / 2) * 9) ** 2)) : 0;
      k.style.transform = `scale(${(1 + near * 0.4).toFixed(3)})`;
    });
  };
  const ro = new ResizeObserver(draw);
  ro.observe(svg);
  return {
    run(start: number, end: number) {
      if (calm() || Math.abs(start - end) < 0.01) return;
      from = start;
      to = end;
      t = 0;
      cancelAnimationFrame(frame);
      let last = performance.now();
      const step = (now: number) => {
        t = Math.min(1, t + (now - last) / 1000 / (0.32 + 0.3 * Math.abs(to - from)));
        last = now;
        draw();
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    },
    stop() {
      ro.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
