import {
  ATLAS,
  dice,
  type Ground,
  type Hour,
  paintFront,
  paintMeadow,
  paintPoppies,
} from "./painter";

const VERT = `attribute vec4 a; uniform vec2 uSize; varying vec2 vUv; varying vec2 vPx;
void main(){ vUv = a.zw; vPx = a.xy; gl_Position = vec4(a.x / uSize.x * 2. - 1., 1. - a.y / uSize.y * 2., 0., 1.); }`;

// The painting: two hours mixed, moved by the wind, lit from the side so the strokes stand up.
const PAINT = `precision highp float;
uniform sampler2D uDay, uDusk; uniform vec2 uSize, uTexel; uniform float uHour, uTime, uHorizon;
uniform vec3 uGust[4]; varying vec2 vUv; varying vec2 vPx;
vec4 at(vec2 u){ return mix(texture2D(uDay, u), texture2D(uDusk, u), uHour); }
float lum(vec4 c){ return dot(c.rgb, vec3(.35, .5, .15)); }
void main(){
  float near = clamp((vPx.y - uHorizon) / (uSize.y - uHorizon), 0., 1.);
  float g = 0.;
  for (int i = 0; i < 4; i++){ float k = (vPx.x - uGust[i].x) / uGust[i].z; g += uGust[i].y * exp(-k * k); }
  float ripple = sin(vPx.x * .045 + vPx.y * .06 - uTime * 6.) * .5 + sin(vPx.x * .11 - uTime * 9. + vPx.y * .02) * .3;
  vec2 u = vUv - vec2(g * (.65 + .5 * ripple) * near * 15. / uSize.x, -abs(g) * near * 2. * ripple / uSize.y);
  vec4 c = at(u);
  vec4 p = at(u - uTexel), q = at(u + uTexel);
  c.rgb += (lum(p) - lum(q)) * .42 * step(.98, min(p.a, q.a));
  c.rgb *= 1. + g * .1 * near * (.6 + ripple);
  gl_FragColor = c;
}`;

const SPRITE = `precision mediump float;
uniform sampler2D uAtlas; uniform float uHour; varying vec2 vUv; varying vec2 vPx;
void main(){ vec4 c = texture2D(uAtlas, vUv);
  c.rgb *= mix(vec3(1.), vec3(.93, .80, .86), uHour);
  gl_FragColor = c; }`;

type Poppy = {
  x: number;
  y: number;
  tall: number;
  size: number;
  head: number;
  lean: number;
  front: boolean;
  /** 0 in the ground, 1 grown */
  g: number;
  gv: number;
  wait: number;
  /** sideways bend */
  b: number;
  bv: number;
};

export const MOST = 120;

/**
 * One fixed place for each of the 120 poppies: spread out, larger towards the front, and never
 * hidden by a card, so the flowers you see are the people you counted.
 */
function plant(g: Ground): Poppy[] {
  const r = dice(31);
  const top = g.horizon + (g.w < 700 ? 40 : 50);
  const foot = Math.max(...g.cards.map((c) => c.y + c.h));
  const phone = g.w < 700;
  const out: Poppy[] = [];
  const at = () => {
    // Some stand in front, at the feet of the cards.
    const front = r() < 0.2;
    const y = front ? foot + 30 + r() * (g.h - foot - 78) : top + (foot - top) * r() ** 1.15;
    const near = Math.min(1, (y - g.horizon) / (phone ? 420 : 560));
    const size = front
      ? (phone ? 17 : 24) + r() * 4
      : (phone ? 6 : 8) + (phone ? 15 : 25) * near ** 0.9;
    const tall = size * (1.7 + r() * 1.3) + (front ? 10 : 0);
    return { x: size * 1.2 + r() * (g.w - size * 2.4), y, near, size, tall, front };
  };
  for (let i = 0; i < MOST; i++) {
    let best = at();
    let score = -1;
    for (let k = 0; k < 160; k++) {
      const c = at();
      const hy = c.y - c.tall;
      const covered = [...g.cards, g.track].some(
        (b, n) =>
          c.x + c.size * 1.25 > b.x &&
          c.x - c.size * 1.25 < b.x + b.w &&
          hy + c.size * 0.9 > b.y - (n < g.cards.length ? 26 : 0) &&
          hy - c.size * 0.9 < b.y + b.h - (c.front ? 16 : 0),
      );
      if (covered || hy < g.horizon + 6 || (c.front && hy + c.size > g.h - 50)) continue;
      let gap = 1e9;
      for (const p of out)
        gap = Math.min(gap, Math.hypot(p.x - c.x, (p.y - p.tall - hy) * 1.25) / (p.size + c.size));
      if (gap > score) {
        score = gap;
        best = c;
      }
    }
    out.push({
      ...best,
      head: Math.floor(r() * ATLAS.open),
      lean: (r() - 0.42) * 0.7,
      g: 0,
      gv: 0,
      wait: 0,
      b: 0,
      bv: 0,
    });
  }
  return out;
}

type Gust = { x: number; amp: number; wide: number; speed: number; life: number };

export function createField(back: HTMLCanvasElement, front: HTMLCanvasElement, calm: boolean) {
  const gl = back.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
  const over = front.getContext("2d");
  if (!gl || !over) return null;

  const build = (fs: string) => {
    const p = gl.createProgram() as WebGLProgram;
    for (const [t, src] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const s = gl.createShader(t) as WebGLShader;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "a");
    gl.linkProgram(p);
    return { p, at: (n: string) => gl.getUniformLocation(p, n) };
  };
  const activate = gl.useProgram.bind(gl);
  const paint = build(PAINT);
  const sprite = build(SPRITE);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const texture = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const load = (t: WebGLTexture | null, src: HTMLCanvasElement) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  };
  const tex = [texture(), texture(), texture(), texture()]; // meadow day, dusk, front day, dusk
  const atlas = texture();
  load(atlas, paintPoppies());

  let g: Ground = { w: 1, h: 1, horizon: 0, cards: [], track: { x: 0, y: 0, w: 0, h: 0 } };
  let dpr = 1;
  let scale = 1;
  let flowers: Poppy[] = [];
  let count = 0;
  let hour = 0;
  let hourTo = 0;
  let time = 0;
  let raf = 0;
  let last = 0;
  let seen = true;
  let painted: [boolean, boolean] = [false, false];
  let later = 0;
  const gusts: Gust[] = [];
  const hand: Gust = { x: 0, amp: 0, wide: 130, speed: 0, life: 0 };

  const paintHour = (k: Hour) => {
    if (painted[k]) return;
    painted[k] = true;
    load(tex[k], paintMeadow(g, k, scale));
    load(tex[2 + k], paintFront(g, k, scale));
    if (!painted[1 - k]) {
      load(tex[1 - k], paintBlank);
      load(tex[3 - k], paintBlank);
    }
  };
  const paintBlank = document.createElement("canvas");
  paintBlank.width = 1;
  paintBlank.height = 1;

  const blow = (x: number) => {
    const all = [hand, ...gusts];
    let v = 0;
    for (const q of all) v += q.amp * Math.exp(-(((x - q.x) / q.wide) ** 2));
    return v;
  };

  const quads = (front_: boolean) => {
    const v: number[] = [];
    const S = ATLAS.cols;
    const inset = 0.004;
    const quad = (p: number[][], u0: number, u1: number, v0: number, v1: number) => {
      const [a, b, c, d] = p;
      v.push(a[0], a[1], u0, v0, b[0], b[1], u1, v0, c[0], c[1], u1, v1);
      v.push(a[0], a[1], u0, v0, c[0], c[1], u1, v1, d[0], d[1], u0, v1);
    };
    const rows = flowers.filter((f) => f.front === front_ && f.g > 0.01).sort((a, b) => a.y - b.y);
    for (const f of rows) {
      const rise = Math.min(1.08, f.g * 1.15);
      const tall = f.tall * rise;
      const bend = f.lean + f.b + (1 - Math.min(1, f.g)) * 0.7;
      const wide = Math.max(1.1, f.size * 0.085);
      let [px, py, pa] = [f.x, f.y, 0];
      const n = 7;
      for (let i = 1; i <= n; i++) {
        const a = bend * (i / n) ** 1.4;
        const x = px + (Math.sin(a) * tall) / n;
        const y = py - (Math.cos(a) * tall) / n;
        const [c0, s0, c1, s1] = [Math.cos(pa), Math.sin(pa), Math.cos(a), Math.sin(a)];
        quad(
          [
            [px - c0 * wide, py - s0 * wide],
            [px + c0 * wide, py + s0 * wide],
            [x + c1 * wide, y + s1 * wide],
            [x - c1 * wide, y - s1 * wide],
          ],
          (ATLAS.stem + 0.2) / S,
          (ATLAS.stem + 0.8) / S,
          0.1,
          0.9,
        );
        [px, py, pa] = [x, y, a];
      }
      const bloom = Math.min(1.12, Math.max(0, (f.g - 0.5) / 0.5));
      const head = (cell: number, k: number, squeeze: number) => {
        const q = f.size * 1.32 * k;
        const [c, s] = [Math.cos(pa * 0.8), Math.sin(pa * 0.8)];
        const put = (dx: number, dy: number) => [
          px + (dx * c * squeeze - dy * s) * q,
          py + (dx * s * squeeze + dy * c) * q,
        ];
        quad(
          [put(-1, -1.05), put(1, -1.05), put(1, 0.95), put(-1, 0.95)],
          cell / S + inset,
          (cell + 1) / S - inset,
          0.01,
          0.99,
        );
      };
      if (bloom < 0.55) head(ATLAS.bud, 0.55 * Math.min(1, f.g * 3), 1);
      if (bloom > 0.05) head(f.head, 0.3 + 0.7 * bloom, 0.45 + 0.55 * Math.min(1, bloom));
    }
    return new Float32Array(v);
  };

  const pass = (front_: boolean) => {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const drawSprites = () => {
      const v = quads(front_);
      if (!v.length) return;
      activate(sprite.p);
      gl.uniform2f(sprite.at("uSize"), g.w, g.h);
      gl.uniform1f(sprite.at("uHour"), hour);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.uniform1i(sprite.at("uAtlas"), 0);
      gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, v.length / 4);
    };
    const drawPaint = () => {
      activate(paint.p);
      gl.uniform2f(paint.at("uSize"), g.w, g.h);
      gl.uniform2f(paint.at("uTexel"), 0.8 / g.w, 1 / g.h);
      gl.uniform1f(paint.at("uHour"), hour);
      gl.uniform1f(paint.at("uTime"), time % 1000);
      gl.uniform1f(paint.at("uHorizon"), g.horizon);
      const q = [hand, ...gusts].slice(0, 4);
      const data = new Float32Array(12);
      for (let i = 0; i < 4; i++) data.set(q[i] ? [q[i].x, q[i].amp, q[i].wide] : [0, 0, 1], i * 3);
      gl.uniform3fv(paint.at("uGust"), data);
      const o = front_ ? 2 : 0;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tex[o + 1]);
      gl.uniform1i(paint.at("uDusk"), 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex[o]);
      gl.uniform1i(paint.at("uDay"), 0);
      const [w, h] = [g.w, g.h];
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([0, 0, 0, 0, w, 0, 1, 0, w, h, 1, 1, 0, 0, 0, 0, w, h, 1, 1, 0, h, 0, 1]),
        gl.DYNAMIC_DRAW,
      );
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    drawPaint();
    drawSprites();
  };

  let band = { y: 0, h: 1 };
  const draw = () => {
    if (g.w < 2) return;
    gl.viewport(0, 0, back.width, back.height);
    pass(true);
    over.clearRect(0, 0, front.width, front.height);
    over.drawImage(
      back,
      0,
      Math.round(band.y * dpr),
      front.width,
      front.height,
      0,
      0,
      front.width,
      front.height,
    );
    pass(false);
  };

  const step = (dt: number) => {
    time += dt;
    const turn = hourTo - hour;
    hour = Math.abs(turn) < 0.004 ? hourTo : hour + turn * Math.min(1, dt * 2.6);
    hand.amp *= Math.exp(-dt * 2.4);
    if (Math.abs(hand.amp) < 0.004) hand.amp = 0;
    for (const q of gusts) {
      q.x += q.speed * dt;
      q.life -= dt;
    }
    for (let i = gusts.length - 1; i >= 0; i--) if (gusts[i].life <= 0) gusts.splice(i, 1);
    let still = true;
    flowers.forEach((f, i) => {
      const want = i < count ? 1 : 0;
      if (f.wait > 0) f.wait -= dt;
      else {
        f.gv += ((want - f.g) * 95 - f.gv * (want ? 12.5 : 19)) * dt;
        f.g = Math.max(0, f.g + f.gv * dt);
      }
      f.bv += ((blow(f.x) * (0.5 + f.size / 60) - f.b) * 60 - f.bv * 4.6) * dt;
      f.b += f.bv * dt;
      if (Math.abs(f.gv) < 0.004 && Math.abs(want - f.g) < 0.002) {
        f.g = want;
        f.gv = 0;
      } else still = false;
      if (f.g > 0 && (Math.abs(f.bv) > 0.004 || Math.abs(f.b) > 0.002)) still = false;
    });
    return still && hour === hourTo && hand.amp === 0 && gusts.length === 0;
  };

  const frame = (now: number) => {
    raf = 0;
    let dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    let still = false;
    while (dt > 0) {
      still = step(Math.min(dt, 0.012));
      dt -= 0.012;
    }
    draw();
    if (!still && seen) raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    if (raf || !seen || !flowers.length) return;
    last = performance.now() - 12;
    raf = requestAnimationFrame(frame);
  };
  const settle = () => {
    flowers.forEach((f, i) => {
      f.g = i < count ? 1 : 0;
    });
    hour = hourTo;
    draw();
  };

  return {
    size(next: Ground, ratio: number) {
      const grown = flowers.map((f) => f.g);
      g = next;
      dpr = ratio;
      scale = Math.min(ratio, 1.5, 2600 / g.w, 4000 / g.h);
      back.width = Math.round(g.w * dpr);
      back.height = Math.round(g.h * dpr);
      const foot = Math.max(...g.cards.map((c) => c.y + c.h));
      band = { y: Math.max(0, foot - 210), h: 0 };
      band.h = g.h - band.y;
      front.width = back.width;
      front.height = Math.round(band.h * dpr);
      front.style.top = `${band.y}px`;
      front.style.height = `${band.h}px`;
      painted = [false, false];
      const first: Hour = hourTo ? 1 : 0;
      hour = first;
      paintHour(first);
      flowers = plant(g);
      flowers.forEach((f, i) => {
        f.g = grown[i] ?? 0;
        f.wait = grown.length ? 0 : 0.15 + i * 0.016;
      });
      window.clearTimeout(later);
      later = window.setTimeout(() => paintHour(first ? 0 : 1), 700);
      if (calm) settle();
      else {
        draw();
        wake();
      }
    },
    people(n: number) {
      const before = count;
      count = n;
      if (calm) return settle();
      const span = Math.abs(n - before);
      const each = Math.min(0.022, 0.5 / Math.max(1, span));
      for (let i = Math.min(n, before); i < Math.max(n, before); i++)
        if (flowers[i]) flowers[i].wait = (n > before ? i - before : before - 1 - i) * each;
      // A breath of wind follows the hand: to the right when more come, to the left when they go.
      if (before && span && gusts.length < 3) {
        const right = n > before;
        gusts.push({
          x: right ? -160 : g.w + 160,
          amp: (right ? 1 : -1) * Math.min(0.5, 0.22 + span * 0.02),
          wide: 90 + g.w * 0.08,
          speed: ((right ? 1 : -1) * (g.w + 400)) / 1.7,
          life: 1.75,
        });
      }
      wake();
    },
    time(k: Hour) {
      hourTo = k;
      paintHour(k);
      if (calm) return settle();
      if (flowers.length && gusts.length < 3)
        gusts.push({
          x: k ? g.w + 200 : -200,
          amp: k ? -0.42 : 0.42,
          wide: 160 + g.w * 0.1,
          speed: ((k ? -1 : 1) * (g.w + 500)) / 2.2,
          life: 2.3,
        });
      wake();
    },
    stir(x: number, speed: number) {
      if (calm) return;
      hand.x = x;
      hand.amp = Math.max(-0.55, Math.min(0.55, hand.amp + speed * 0.0022));
      wake();
    },
    show(on: boolean) {
      seen = on;
      if (on) wake();
    },
    end() {
      seen = false;
      window.clearTimeout(later);
      cancelAnimationFrame(raf);
    },
  };
}

export type Field = NonNullable<ReturnType<typeof createField>>;
