/**
 * Six materials for a progress bar. Each one gets the front edge in pixels and a clock that slows
 * down and stops when nothing happens, so a resting bar costs nothing.
 */
export type State = {
  /** progress, 0 to 1 */
  v: number;
  /** pixels per second, positive when filling */
  speed: number;
  /** seconds this frame, already slowed down */
  dt: number;
  /** the slowed clock */
  t: number;
  /** 1 while moving, 0 at rest */
  energy: number;
  /** seconds since it reached the end, or -1 */
  done: number;
};
export type Paint = { ground: string; fill: string; deep: string; glow: string };
/** Draws one frame. May return where the text should change colour, when that is not at v. */
export type Material = (ctx: CanvasRenderingContext2D, state: State) => number | undefined;
export type Make = (w: number, h: number, ratio: number, paint: Paint) => Material;

const hash = (a: number, b = 0) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const soft = (t: number) => t * t * (3 - 2 * t);
const noise = (x: number, y: number) => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = soft(x - i);
  const v = soft(y - j);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
};
const rgb = (hex: string) => {
  const n = Number.parseInt(hex.trim().slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const sheet = (w: number, h: number, ratio: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w * ratio));
  c.height = Math.max(1, Math.ceil(h * ratio));
  const g = c.getContext("2d") as CanvasRenderingContext2D;
  g.scale(ratio, ratio);
  return [c, g] as const;
};

/** Piles up at its own slope; loose grains run down the front. At the end somebody rakes it. */
export const sand: Make = (w, h, ratio, paint) => {
  const [grain, g] = sheet(w, h, ratio);
  const image = g.createImageData(grain.width, grain.height);
  const a = rgb(paint.fill);
  const b = rgb(paint.deep);
  const c = rgb(paint.glow);
  for (let y = 0; y < grain.height; y++)
    for (let x = 0; x < grain.width; x++) {
      const px = x / ratio;
      const py = y / ratio;
      // Beds of darker and lighter sand, as poured.
      const bed = Math.sin((py + noise(px / 90, 3) * 46 + px * 0.05) / 7.5);
      const speck = hash(x * 0.731, y * 1.317);
      const t = clamp(0.2 + bed * 0.15 + (speck - 0.5) * 0.5);
      const k = (y * grain.width + x) * 4;
      const light = speck > 0.965 ? 0.75 : 0;
      for (let n = 0; n < 3; n++) image.data[k + n] = mix(mix(a[n], b[n], t), c[n], light);
      image.data[k + 3] = 255;
    }
  g.putImageData(image, 0, 0);

  const slope = 0.62;
  const run = h / slope;
  const step = 3;
  const columns = Math.ceil(w / step) + 2;
  const pile = new Float32Array(columns).fill(-1);
  const grains: number[][] = [];
  let due = 0;

  return (ctx, { v, speed, dt, energy, done }) => {
    const toe = v * (w + run);
    for (let i = 0; i < columns; i++) {
      const x = i * step;
      const raw = (toe - x) * slope;
      // The foot runs out flat, the shoulder is round.
      const lump = (noise(x / 26, 1) - 0.5) * 9 * clamp(raw / 14) * clamp((h - raw) / 18 + 0.2);
      const to = raw < 12 ? (12 * Math.max(0, raw + 12) ** 2) / 576 : raw;
      const goal = clamp(to + lump, 0, h + 2);
      if (pile[i] < 0) pile[i] = goal;
      else pile[i] += (goal - pile[i]) * Math.min(1, dt * (goal > pile[i] ? 7 : 10));
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    let end = 0;
    for (let i = 0; i < columns; i++) {
      ctx.lineTo(i * step, h - pile[i]);
      if (pile[i] > 0.3) end = i;
      else break;
    }
    ctx.lineTo(end * step + step, h);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(grain, 0, 0, w, h);
    // Shade on the face of the pile.
    const face = ctx.createLinearGradient(toe - run, 0, toe - run + h * 0.6, h * 0.9);
    face.addColorStop(0, "rgb(0 0 0 / 0)");
    face.addColorStop(0.6, "rgb(0 0 0 / 0)");
    face.addColorStop(1, "rgb(70 35 0 / 0.2)");
    ctx.fillStyle = face;
    ctx.fillRect(0, 0, w, h);
    if (done >= 0) {
      const reach = soft(clamp(done / 1.5)) * (w + 40);
      ctx.beginPath();
      ctx.rect(0, 0, reach, h);
      ctx.clip();
      for (const [shift, color] of [
        [1.5, paint.glow],
        [0, paint.deep],
      ] as const) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.6;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let y = 7; y < h; y += 9)
          for (let x = 0; x <= reach + 8; x += 8) {
            const at = y + shift + Math.sin(x / 74) * 9 + Math.sin(x / 31 + 2) * 2;
            if (x) ctx.lineTo(x, at);
            else ctx.moveTo(x, at);
          }
        ctx.stroke();
      }
    }
    ctx.restore();

    if (speed > 4 && v < 1) due += dt * clamp(speed * 1.1, 30, 420);
    while (due > 1) {
      due--;
      if (grains.length < 260) {
        const n = due * 7.13 + grains.length + toe;
        grains.push([hash(n) * 0.5, 0.35 + hash(n, 2) * 0.9, hash(n, 3), 0.8 + hash(n, 4) * 1.3]);
      }
    }
    for (let i = grains.length - 1; i >= 0; i--) {
      const q = grains[i];
      q[1] += dt * 1.7;
      q[0] += q[1] * dt;
      if (q[0] > 1.06 + q[2] * 0.16) {
        grains.splice(i, 1);
        continue;
      }
      const x = toe - run + q[0] * run;
      const y = Math.min(h - 1, h - (toe - x) * slope);
      const hop = Math.abs(Math.sin(q[0] * 19 + q[2] * 6)) * 5 * q[2];
      ctx.fillStyle = q[2] > 0.5 ? paint.deep : paint.fill;
      ctx.globalAlpha = energy;
      ctx.fillRect(x, y - hop - q[3], q[3] * 1.5, q[3] * 1.5);
      ctx.globalAlpha = 1;
    }
    return undefined;
  };
};

/** Woven weft by weft: a shuttle runs up and down, the last threads are still loose. */
export const thread: Make = (w, h, ratio, paint) => {
  const cell = h < 90 ? 6 : 7;
  const rows = Math.ceil(h / cell);
  const [cloth, g] = sheet(w, h, ratio);
  const weft = (
    x: number,
    i: number,
    top: number,
    bottom: number,
    target: CanvasRenderingContext2D,
  ) => {
    target.lineCap = "round";
    for (let j = Math.floor(top / cell); j < rows && j * cell < bottom; j++) {
      // A point twill: small diamonds, made only by which thread lies on top.
      const wave = Math.abs(((j + 2) % 12) - 6);
      const on = (i + wave) % 4 < 2;
      const y = j * cell;
      if (!on) continue;
      target.strokeStyle = paint.fill;
      target.lineWidth = cell * 0.86;
      target.beginPath();
      target.moveTo(x, y + 1.4);
      target.lineTo(x, y + cell + 0.4);
      target.stroke();
      target.strokeStyle = paint.glow;
      target.globalAlpha = 0.28;
      target.lineWidth = 1.3;
      target.beginPath();
      target.moveTo(x - 1.2, y + 2);
      target.lineTo(x - 1.2, y + cell - 1.5);
      target.stroke();
      target.globalAlpha = 1;
    }
  };
  g.fillStyle = paint.deep;
  g.fillRect(0, 0, w, h);
  for (let j = 0; j < rows; j++) {
    g.fillStyle = paint.fill;
    g.globalAlpha = 0.62;
    g.fillRect(0, j * cell + 1, w, cell - 2);
    g.globalAlpha = 1;
  }
  for (let i = 0; i <= w / cell; i++) weft(i * cell + cell / 2, i, 0, h, g);

  const loose = Math.min(11, Math.max(5, Math.round(w / cell / 9)));
  return (ctx, { v, t, energy, done }) => {
    const total = w / cell;
    const at = v * (total + loose + 1);
    const packed = Math.max(0, Math.floor(at) - loose);
    const slack = 0.5 + energy * 0.5;
    const spread = clamp((total - packed) / loose);
    const place = (k: number) =>
      (packed + k) * cell + cell / 2 + (k * k * 0.42 * slack + k * 1.2) * spread;
    const front = place(loose) + 9;

    // The warp, strung from end to end and humming near the shuttle.
    ctx.strokeStyle = paint.fill;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let j = 0; j < rows; j++) {
      const y = j * cell + cell / 2;
      ctx.moveTo(packed * cell, y);
      for (let x = packed * cell; x < front + 150; x += 10) {
        const near = Math.exp(-(((x - front - 24) / 46) ** 2));
        ctx.lineTo(x, y + Math.sin(t * 34 + j * 1.7 + x * 0.05) * near * energy * 1.9);
      }
      ctx.lineTo(w, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.drawImage(cloth, 0, 0, packed * cell * ratio, cloth.height, 0, 0, packed * cell, h);

    if (v > 0.004 && v < 0.999) {
      const beat = (at % 1) + (at < 1 ? 1 : 0);
      const upward = Math.floor(at) % 2 === 1;
      const y = upward ? h * (1 - (at % 1)) : h * (at % 1);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let k = 0; k <= loose; k++) {
        if (packed + k > at || packed + k > total) break;
        const last = packed + k === Math.floor(at);
        const x = place(k);
        const loosened = (k / loose) * spread;
        ctx.beginPath();
        const from = last && upward ? y : 0;
        const to = last && !upward ? y : h;
        for (let q = from; q <= to; q += 3) {
          const bow = Math.sin((q / h) * Math.PI) * loosened * 7;
          const over = Math.sin((q / cell) * Math.PI + (packed + k) * Math.PI) * 1.1;
          const px = x + bow + over;
          if (q === from) ctx.moveTo(px, q);
          else ctx.lineTo(px, q);
        }
        ctx.strokeStyle = paint.deep;
        const thick = cell * mix(0.98, 0.66, k / loose);
        ctx.lineWidth = thick + 1.4;
        ctx.stroke();
        ctx.strokeStyle = paint.fill;
        ctx.lineWidth = thick;
        ctx.stroke();
      }
      // The shuttle, with the thread still running off it.
      const sx = place(loose) + 16;
      ctx.strokeStyle = paint.fill;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const px = place(clamp(Math.floor(at) - packed, 0, loose));
      ctx.moveTo(px + Math.sin((y / h) * Math.PI) * 7, y);
      ctx.quadraticCurveTo(px + 13, y + (upward ? 12 : -12), sx, y + (upward ? -4 : 4));
      ctx.stroke();
      ctx.save();
      ctx.translate(sx, clamp(y, 17, h - 17));
      ctx.rotate(Math.sin(beat * Math.PI) * 0.1);
      ctx.fillStyle = paint.deep;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.quadraticCurveTo(13, 0, 0, 22);
      ctx.quadraticCurveTo(-13, 0, 0, -22);
      ctx.fill();
      ctx.fillStyle = paint.ground;
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.6, 9, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    }
    const text = v > 0.98 ? w : front - 14;
    if (done >= 0 && done < 1.4) {
      // Pulled tight: a glint runs through the cloth.
      const x = mix(-160, w + 160, soft(done / 1.4));
      const shine = ctx.createLinearGradient(x - 130, 0, x + 130, 40);
      shine.addColorStop(0, "rgb(255 255 255 / 0)");
      shine.addColorStop(0.5, "rgb(255 235 225 / 0.6)");
      shine.addColorStop(1, "rgb(255 255 255 / 0)");
      ctx.fillStyle = shine;
      ctx.fillRect(0, 0, w, h);
    }
    return text;
  };
};

/** A puddle seen from above. Drops fall ahead of it and the puddle reaches out for them. */
export const rain: Make = (w, h, _ratio, paint) => {
  const blots = Array.from({ length: Math.ceil(w / 17) }, (_, i) => ({
    x: i * 17 + hash(i, 5) * 15,
    y: 8 + hash(i, 6) * (h - 16),
    r: 2.5 + hash(i, 7) ** 2 * 9,
    size: 0,
  }));
  const rings: { x: number; y: number; age: number; big: number }[] = [];
  let due = 0;
  let seed = 1;
  // A few rings to start with, so that a still picture has weather too.
  for (let i = 0; i < 6 + w / 70; i++)
    rings.push({
      x: hash(i, 21),
      y: hash(i, 22) * h,
      age: hash(i, 23) * 1.1,
      big: 0.5 + hash(i, 24),
    });
  for (const r of rings) r.x *= w;

  return (ctx, { v, t, dt, energy, done }) => {
    const x0 = v * (w + 60) - 30;
    const edge = (y: number) => {
      let x =
        x0 +
        Math.sin(y / 15 + 1) * 7 +
        Math.sin(y / 6.3 + t * 1.6) * 1.6 +
        Math.sin(y / 31 + t * 0.8) * 9;
      for (const b of blots) {
        const gap = b.x - x0;
        if (gap < -30 || gap > 34) continue;
        x +=
          (b.r * 1.7 + 5) *
          Math.exp(-(((y - b.y) / (b.r + 7)) ** 2)) *
          clamp(1 - Math.abs(gap) / 34) *
          b.size;
      }
      return x;
    };
    ctx.fillStyle = paint.fill;
    for (const b of blots) {
      const wet = b.x < x0 + 170 * clamp(v * 12) && b.x > x0 - 40 ? 1 : 0;
      b.size += (wet - b.size) * Math.min(1, dt * 12);
      if (b.x > x0 - 40 && b.size > 0.02) {
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.r * b.size * 1.12, b.r * b.size, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "rgb(255 255 255 / 0.55)";
        ctx.beginPath();
        ctx.ellipse(
          b.x - b.r * 0.3,
          b.y - b.r * 0.35,
          b.r * b.size * 0.26,
          b.r * b.size * 0.18,
          -0.6,
          0,
          7,
        );
        ctx.fill();
        ctx.fillStyle = paint.fill;
      }
    }
    if (v < 0.002) return 0;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-9, -9);
    for (let y = -3; y <= h + 3; y += 3) ctx.lineTo(edge(y), y);
    ctx.lineTo(-9, h + 9);
    ctx.closePath();
    const water = ctx.createLinearGradient(0, 0, 0, h);
    water.addColorStop(0, paint.fill);
    water.addColorStop(1, paint.deep);
    ctx.fillStyle = water;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = paint.glow;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 3;
    ctx.stroke();

    due += dt * (6 + w / 78) * energy * clamp(0.25 + x0 / w);
    while (due > 1) {
      due--;
      seed++;
      rings.push({
        x: hash(seed, 31) * Math.max(60, x0),
        y: hash(seed, 32) * h,
        age: -0.14,
        big: 0.45 + hash(seed, 33),
      });
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.age += Math.min(dt, 0.05);
      if (r.age > 1.25) {
        rings.splice(i, 1);
        continue;
      }
      if (r.age < 0) {
        ctx.globalAlpha = 0.8;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(r.x - r.age * 130, r.y + r.age * 520);
        ctx.lineTo(r.x - r.age * 130 + 7, r.y + r.age * 520 - 28);
        ctx.stroke();
        continue;
      }
      for (const lag of [0, 0.2, 0.36]) {
        const age = r.age - lag;
        if (age <= 0) continue;
        const size = 46 * r.big * (1 - (1 - age / 1.25) ** 2);
        ctx.globalAlpha = 0.85 * (1 - r.age / 1.25) ** 1.4 * (1 - lag * 1.6);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, size, size * 0.8, 0, 0, 7);
        ctx.stroke();
      }
    }
    if (done >= 0 && done < 1.8) {
      // The last drop: rings that cross the whole bar.
      for (const lag of [0, 0.12, 0.24, 0.36]) {
        const age = done - lag;
        if (age <= 0) continue;
        ctx.globalAlpha = 0.9 * (1 - done / 1.8);
        ctx.lineWidth = 4 - lag * 6;
        ctx.beginPath();
        ctx.ellipse(w / 2, h / 2, age * w * 0.5, age * w * 0.4, 0, 0, 7);
        ctx.stroke();
      }
    }
    ctx.restore();
    return x0 + 8;
  };
};

/** Glazed tiles turn over one by one, every which way. When all are laid they fall into a pattern. */
export const tiles: Make = (w, h, ratio, paint) => {
  const size = h / (h < 90 ? 3 : 4);
  const columns = Math.ceil(w / size);
  const rows = Math.round(h / size);
  const [front, g] = sheet(size, size, ratio);
  const gap = 0.8;
  g.fillStyle = paint.fill;
  g.fillRect(gap, gap, size - gap * 2, size - gap * 2);
  g.save();
  g.beginPath();
  g.rect(gap, gap, size - gap * 2, size - gap * 2);
  g.clip();
  for (const [r, color] of [
    [0.98, paint.glow],
    [0.66, paint.deep],
    [0.34, paint.glow],
  ] as const) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(0, 0, size * r, 0, 7);
    g.fill();
  }
  g.restore();
  const list = Array.from({ length: columns * rows }, (_, i) => {
    const c = Math.floor(i / rows);
    const r = i % rows;
    return {
      c,
      r,
      at: clamp((c + 0.5 + (hash(c, r) - 0.5) * 3.4) / columns, 0.004, 0.996),
      loose: Math.floor(hash(c, r + 40) * 4) * 90,
      laid: (c % 2 ? (r % 2 ? 0 : 270) : r % 2 ? 90 : 180) as number,
      flip: -1,
      turn: -1,
    };
  });

  return (ctx, { v, dt, done }) => {
    for (const q of list) {
      const to = v >= q.at ? 1 : 0;
      if (q.flip < 0) q.flip = to;
      q.flip = to > q.flip ? Math.min(1, q.flip + dt / 0.42) : Math.max(to, q.flip - dt / 0.3);
      const straight =
        done >= 0 ? soft(clamp((done - 0.25 - (q.c / columns) * 0.9 - q.r * 0.04) / 0.45)) : 0;
      q.turn = q.turn < 0 || done >= 0 ? straight : Math.max(0, q.turn - dt * 3);
      const x = (q.c + 0.5) * size;
      const y = (q.r + 0.5) * size;
      const angle = soft(q.flip) * Math.PI;
      const wide = Math.abs(Math.cos(angle));
      ctx.save();
      ctx.translate(x, y);
      const lift = 1 + Math.sin(angle) * 0.14;
      ctx.scale(Math.max(0.02, wide) * lift, lift);
      if (angle > Math.PI / 2) {
        ctx.fillStyle = paint.deep;
        ctx.fillRect(-size / 2 - 0.3, -size / 2 - 0.3, size + 0.6, size + 0.6);
        const swing = ((q.laid - q.loose + 540) % 360) - 180;
        ctx.rotate(((q.loose + swing * q.turn) * Math.PI) / 180);
        ctx.drawImage(front, -size / 2, -size / 2, size, size);
      } else {
        ctx.fillStyle = paint.fill;
        ctx.globalAlpha = 0.13;
        ctx.fillRect(-size / 2 + gap, -size / 2 + gap, size - gap * 2, size - gap * 2);
      }
      if (wide < 0.98) {
        ctx.globalAlpha = (1 - wide) * 0.4;
        ctx.fillStyle = paint.deep;
        ctx.fillRect(-size / 2, -size / 2, size, size);
      }
      ctx.restore();
    }
    return undefined;
  };
};

/** Soaks into paper along the fibres and keeps creeping for a moment after it stops. */
export const ink: Make = (w, h, _ratio, paint) => {
  const step = 1.5;
  const reach = 74;
  const columns = Math.ceil((reach * 2) / step);
  const rows = Math.ceil(h / step);
  const [band, g] = sheet(columns, rows, 1);
  const image = g.createImageData(columns, rows);
  const [r0, g0, b0] = rgb(paint.fill);
  const [r1, g1, b1] = rgb(paint.glow);
  const wide = Math.ceil(w / step) + columns;
  const field = new Float32Array(wide * rows);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < wide; x++) {
      const px = x * step;
      const py = y * step;
      const body =
        noise(px / 58, py / 30) * 0.56 +
        noise(px / 21 + 9, py / 13) * 0.3 +
        noise(px / 7, py / 6 + 5) * 0.13;
      // Long thin fibres pull the ink forward in feathers.
      const fibre = Math.abs(noise(px / 34 + 40, py / 5.4) - 0.5) * 0.2;
      field[y * wide + x] = (body + fibre - 0.53) * 2.5 + (hash(x, y) - 0.5) * 0.05;
    }
  let creep = 1;

  return (ctx, { v, dt, speed, done }) => {
    creep += ((Math.abs(speed) > 30 ? 0.62 : 1) - creep) * Math.min(1, dt * 2.2);
    const amp = reach * 0.86 * creep;
    const x0 = v * (w + reach * 2) - reach;
    const left = Math.round((x0 - reach) / step);
    ctx.fillStyle = paint.fill;
    if (left > 0) ctx.fillRect(0, 0, left * step + 1, h);
    const data = image.data;
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < columns; x++) {
        const k = (y * columns + x) * 4;
        const at = left + x;
        const rough = at >= 0 && at < wide ? field[y * wide + at] : 0;
        const d = x0 + rough * amp - at * step;
        const solid = clamp(d / 2.6 + 0.5);
        const wash = clamp(d / 22 + 1) ** 2 * 0.42;
        const pale = solid * clamp(1 - d / 30) * 0.4 + (1 - solid);
        data[k] = mix(r0, r1, pale);
        data[k + 1] = mix(g0, g1, pale);
        data[k + 2] = mix(b0, b1, pale);
        data[k + 3] = Math.max(solid, wash) * 255;
      }
    g.putImageData(image, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(band, left * step, 0, columns * step, rows * step);
    if (done >= 0) {
      // Dry: a pen tries itself on the bar.
      const until = soft(clamp(done / 1.6)) * 1.02;
      const roomy = w > 760;
      const from = roomy ? w * 0.24 : w * 0.05;
      const wide = (roomy ? w * 0.77 : w * 0.95) - from;
      ctx.strokeStyle = paint.glow;
      ctx.globalAlpha = roomy ? 1 : 0.55;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      const loops = Math.max(5, Math.round(wide / 62));
      const size = h * 0.24;
      const count = loops * 26;
      for (let i = 0; i <= count * until && i <= count; i++) {
        const a = (i / 26) * Math.PI * 2;
        const fade = Math.sin((i / count) * Math.PI) ** 0.5;
        const px = from + (i / count) * wide + Math.sin(a) * size * 1.05 * fade;
        const py = h * 0.52 - Math.cos(a) * size * fade * (0.8 + noise(i / 30, 7) * 0.5);
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
    return x0;
  };
};

/** A door opening on a dark room: the beam leans, fans out and shows the dust. */
export const light: Make = (w, h, _ratio, paint) => {
  const lean = h * 0.42;
  const dust = Array.from({ length: 46 }, (_, i) => ({
    x: hash(i, 51),
    y: hash(i, 52) * h,
    r: 0.6 + hash(i, 53) * 1.5,
    s: hash(i, 54) * 6,
  }));
  return (ctx, { v, t, done, energy }) => {
    const x0 = v * (w + lean * 2) - lean;
    const slab = (from: number, to: number) => {
      ctx.beginPath();
      ctx.moveTo(from + lean, 0);
      ctx.lineTo(to + lean, 0);
      ctx.lineTo(to - lean, h);
      ctx.lineTo(from - lean, h);
      ctx.closePath();
    };
    if (v < 0.002) return 0;
    // What spills out ahead of the edge.
    const spill = 210;
    const halo = ctx.createLinearGradient(x0, 0, x0 + spill, 0);
    const [r, g, b] = rgb(paint.deep);
    const hot = 0.5 + Math.sin(t * 7) * 0.05 * energy;
    halo.addColorStop(0, `rgb(${r} ${g} ${b} / ${hot})`);
    halo.addColorStop(0.35, `rgb(${r} ${g} ${b} / 0.17)`);
    halo.addColorStop(1, `rgb(${r} ${g} ${b} / 0)`);
    ctx.fillStyle = halo;
    ctx.save();
    ctx.transform(1, 0, (-2 * lean) / h, 1, lean, 0);
    ctx.fillRect(x0 - 2, 0, spill, h);
    ctx.restore();
    for (const d of dust) {
      const ahead = d.x * spill * 0.92;
      const y = (d.y + Math.sin(t * 0.7 + d.s) * 9 + h) % h;
      const x = x0 + lean - (2 * lean * y) / h + ahead + Math.sin(t * 0.5 + d.s * 2) * 8;
      ctx.globalAlpha = (1 - ahead / spill) * (0.5 + Math.sin(t * 3 + d.s) * 0.35);
      ctx.fillStyle = paint.glow;
      ctx.beginPath();
      ctx.arc(x, y, d.r, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // The edge splits a little, as through old glass.
    for (const [from, to, color] of [
      [6, 11, "#8a4be0"],
      [3, 7, "#f0476a"],
      [-1, 4, paint.deep],
    ] as const) {
      ctx.fillStyle = color;
      slab(x0 + from, x0 + to);
      ctx.fill();
    }
    ctx.save();
    slab(-lean * 2, x0);
    ctx.clip();
    const body = ctx.createLinearGradient(x0 - Math.max(420, x0 * 0.9), 0, x0 + lean, 0);
    body.addColorStop(0, paint.fill);
    body.addColorStop(0.72, paint.fill);
    body.addColorStop(1, paint.glow);
    ctx.fillStyle = body;
    ctx.fillRect(0, 0, w, h);
    // Sweeps, always travelling towards the edge.
    for (let i = 0; i < 6; i++) {
      const wide = 26 + hash(i, 61) * 110;
      const span = w + 320;
      const x = ((hash(i, 62) * span + t * (110 + hash(i, 63) * 170)) % span) - 160;
      ctx.globalAlpha = 0.24 + hash(i, 64) * 0.3;
      ctx.fillStyle = paint.glow;
      slab(x, x + wide);
      ctx.fill();
    }
    if (done >= 0) {
      const x = soft(clamp(done / 1.1)) * (w + 700) - 350;
      const sweep = ctx.createLinearGradient(x - 340, 0, x + 60, 0);
      sweep.addColorStop(0, "rgb(255 255 255 / 0)");
      sweep.addColorStop(0.85, "rgb(255 255 255 / 0.95)");
      sweep.addColorStop(1, "rgb(255 255 255 / 0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = sweep;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
    return undefined;
  };
};
