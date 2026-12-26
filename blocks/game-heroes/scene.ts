/* The dolls in three dimensions: own meshes, own paint, own light. Draws only while something moves. */
import { type ColourId, heroes } from "./heroes";
import {
  ballMesh,
  halves,
  type Mesh,
  outline,
  type Peg,
  pegs,
  RINGS,
  STAND,
  STRIDE,
  standMesh,
  WAIST,
} from "./lathe";
import { type Colours, paintSkin, SKIN } from "./paint";
import { drawn, linked } from "./ready";
import { dollFrag, dollVert, floorFrag, floorVert } from "./shaders";

type Mat = Float32Array;
type Doll = {
  x: number;
  y: number;
  z: number;
  size: number;
  yaw: number;
  tilt: number;
  /** Squash, 1 is none. */
  press: number;
  /** The upper half, relative to the lower one. */
  twist: number;
  topX: number;
  topY: number;
  topTilt: number;
  out: boolean;
};
type Place = Pick<Doll, "x" | "y" | "z" | "size">;
type Hop = { doll: number; from: Place; to: Place; t: number; long: number; high: number };
type Hooks = {
  /** A doll was opened by hand or by the button, and this hero stands there now. */
  arrived: (hero: number, opened: number) => void;
  sound: (what: "pop" | "click" | "land" | "creak") => void;
  live: () => void;
};

const EYE: [number, number, number] = [0, 2.45, 11.5];
const LOOK: [number, number, number] = [0, 1.62, 0];
/** Units of the scene that fit into the height of the canvas. */
const TALL = 5.05;

const nested = [1, 0.86, 0.73, 0.62, 0.52, 0.43];
const onStand = [1, 0.97, 0.96, 0.92, 0.92, 0.9];
const floor: [number, number][] = [
  [-1.84, -1.6],
  [1.8, -1.5],
  [2.84, -2.0],
  [2.36, -0.6],
  [1.66, 0.12],
  [-1.55, 0.1],
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const part = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const outBack = (t: number, k = 1.6) => 1 + (k + 1) * (t - 1) ** 3 + k * (t - 1) ** 2;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const linear = (hex: string): [number, number, number] => {
  const n = Number.parseInt(hex.trim().slice(1), 16);
  return [16, 8, 0].map((s) => (((n >> s) & 255) / 255) ** 2.2) as [number, number, number];
};

function multiply(a: Mat, b: Mat): Mat {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] =
        a[r] * b[c * 4] +
        a[r + 4] * b[c * 4 + 1] +
        a[r + 8] * b[c * 4 + 2] +
        a[r + 12] * b[c * 4 + 3];
  return o;
}
const move = (x: number, y: number, z: number): Mat =>
  new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const scale = (x: number, y: number, z: number): Mat =>
  new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
const aroundY = (a: number): Mat => {
  const [s, c] = [Math.sin(a), Math.cos(a)];
  return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
};
const aroundZ = (a: number): Mat => {
  const [s, c] = [Math.sin(a), Math.cos(a)];
  return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
};
function lookAt(e: number[], t: number[]): Mat {
  const f = [e[0] - t[0], e[1] - t[1], e[2] - t[2]];
  const fl = Math.hypot(f[0], f[1], f[2]);
  const z = f.map((v) => v / fl);
  const xl = Math.hypot(z[2], z[0]);
  const x = [z[2] / xl, 0, -z[0] / xl];
  const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  const d = (a: number[]) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
  return new Float32Array([
    x[0],
    y[0],
    z[0],
    0,
    x[1],
    y[1],
    z[1],
    0,
    x[2],
    y[2],
    z[2],
    0,
    d(x),
    d(y),
    d(z),
    1,
  ]);
}

export function makeScene(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  start: { current: number; opened: number; colours: ColourId[] },
  hooks: Hooks,
) {
  const found = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });
  if (!found) return null;
  const gl = found;
  const css = getComputedStyle(host);
  const value = (n: string) => css.getPropertyValue(n).trim();
  const palette: Colours = {
    ultramarine: value("--sec-ultramarine"),
    mint: value("--sec-mint"),
    rose: value("--sec-rose"),
    cherry: value("--sec-cherry"),
    cream: value("--sec-cream"),
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const compile = (vs: string, fs: string) => {
    const p = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const s = gl.createShader(type);
      if (!s) continue;
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    return p;
  };
  const dollProgram = compile(dollVert, dollFrag);
  const floorProgram = compile(floorVert, floorFrag);
  const enter = (p: WebGLProgram) => gl.useProgram.call(gl, p);
  const spots = new Map<string, WebGLUniformLocation | null>();
  const at = (p: WebGLProgram, n: string) => {
    const key = (p === dollProgram ? "d" : "f") + n;
    if (!spots.has(key)) spots.set(key, gl.getUniformLocation(p, n));
    return spots.get(key) ?? null;
  };

  const load = (m: Mesh) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, m.data, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.index, gl.STATIC_DRAW);
    let from = 0;
    [3, 3, 2, 2].forEach((n, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, STRIDE * 4, from * 4);
      from += n;
    });
    return { vao, count: m.index.length };
  };
  const bodies = heroes.map((h) => halves(h.id).map(load));
  const lines = heroes.map((h) => outline(h.id));
  const standShape = load(standMesh());
  const ball = load(ballMesh());
  const plane = load({
    data: new Float32Array(
      [
        [-14, -12],
        [14, -12],
        [14, 5],
        [-14, 5],
      ].flatMap(([x, z]) => [x, 0, z, 0, 1, 0, 0, 0, 1, 0]),
    ),
    index: new Uint16Array([0, 1, 2, 0, 2, 3]),
  });

  /* Skins are painted when a doll is about to be seen, not before. */
  const brush = document.createElement("canvas");
  const skins: (WebGLTexture | null)[] = heroes.map(() => null);
  const painted: (ColourId | null)[] = heroes.map(() => null);
  let wanted = [...start.colours];
  const smoothing = gl.getExtension("EXT_texture_filter_anisotropic");
  const skin = (i: number) => {
    if (painted[i] === wanted[i]) return;
    paintSkin(brush, heroes[i].id, wanted[i], lines[i], palette);
    skins[i] ??= gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, skins[i]);
    if (!painted[i]) gl.texStorage2D(gl.TEXTURE_2D, 9, gl.SRGB8_ALPHA8, SKIN.w, SKIN.h);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, brush);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (smoothing) gl.texParameterf(gl.TEXTURE_2D, smoothing.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    painted[i] = wanted[i];
  };

  /* ---------- state ---------- */
  let { current, opened } = start;
  const home = (i: number): Place => ({ x: floor[i][0], y: 0, z: floor[i][1], size: nested[i] });
  const podium = (i: number): Place => ({ x: 0, y: STAND, z: 0, size: onStand[i] });
  const dolls: Doll[] = heroes.map((_, i) => ({
    ...(i === current ? podium(i) : home(i)),
    yaw: 0,
    tilt: 0,
    press: 1,
    twist: 0,
    topX: 0,
    topY: 0,
    topTilt: 0,
    out: i <= opened,
  }));
  const fill = [...heroes[current].stats] as number[];
  let hops: Hop[] = [];
  let opening: { t: number; from: number; hit: number } | null = null;
  let nesting: { t: number; k: number } | null = null;
  let queue: number | null = null;
  let cheer = -1;
  let speed = 0;
  let look = 0;
  let held: { id: number; x: number; top: boolean; time: number } | null = null;
  let frame = 0;
  let last = 0;
  let seen = true;
  let ready = false;
  let dead = false;
  let shift = 0;

  const busy = () => opening !== null || nesting !== null;

  function hop(doll: number, to: Place, high: number, long = 0.62) {
    hops = hops.filter((h) => h.doll !== doll);
    const { x, y, z, size } = dolls[doll];
    hops.push({ doll, from: { x, y, z, size }, to, t: 0, long, high });
  }

  function choose(i: number) {
    if (busy()) {
      queue = i;
      return;
    }
    if (i > opened) {
      queue = i;
      open();
      return;
    }
    if (i === current) return;
    const old = current;
    current = i;
    speed = 0;
    dolls[old].yaw = wrap(dolls[old].yaw);
    dolls[old].twist = 0;
    hop(old, home(old), 0.5);
    hop(i, podium(i), 0.75);
    hooks.arrived(i, opened);
    wake();
  }

  function open(twist = 0) {
    if (busy() || opened >= heroes.length - 1) return;
    if (current !== opened) {
      queue ??= opened + 1;
      choose(opened);
      return;
    }
    skin(opened + 1);
    opening = { t: Math.abs(twist) > 0.9 ? 0.3 : 0, from: twist, hit: 0 };
    speed = 0;
    wake();
  }

  function putBack() {
    if (busy() || !opened) return;
    nesting = { t: -0.42, k: opened };
    speed = 0;
    hop(current, home(current), 0.35, 0.4);
    wake();
  }

  const wrap = (a: number) => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;

  /** One doll opens and the next one steps out: everything as a function of the time. */
  function openStep(dt: number) {
    if (!opening) return;
    const o = opening;
    const outer = dolls[opened];
    const inner = dolls[opened + 1];
    const before = o.t;
    o.t += dt;
    const t = o.t;
    const crossed = (m: number) => before < m && t >= m;
    const slot = home(opened);
    const stood = podium(opened);
    outer.yaw = mix(outer.yaw, 0, 1 - Math.exp(-dt * 14));
    outer.twist =
      t < 0.34 ? mix(o.from, 1.5, ease(part(t, 0, 0.34))) : 1.5 * (1 - ease(part(t, 1.35, 1.62)));
    if (crossed(0.36)) {
      hooks.sound("pop");
      inner.out = true;
      inner.yaw = -0.5;
    }
    /* The lid flies up and to the side, then finds its other half again. */
    const up = part(t, 0.34, 0.72);
    const back = ease(part(t, 0.92, 1.42));
    outer.topY = (outBack(up, 0.9) * 1.85 - ease(part(t, 0.72, 0.95)) * 0.1) * (1 - back);
    outer.topX = -Math.sin(ease(part(t, 0.36, 0.9)) * 1.57) * 1.15 * (1 - back);
    outer.topTilt = 0.42 * ease(part(t, 0.38, 0.8)) * (1 - ease(part(t, 0.95, 1.35)));
    /* The shell slides back to its place on the floor. */
    const go = ease(part(t, 0.82, 1.32));
    outer.x = mix(stood.x, slot.x, go);
    outer.z = mix(stood.z, slot.z, go);
    outer.y = mix(stood.y, slot.y, part(t, 0.86, 1.2) ** 2);
    outer.size = mix(stood.size, slot.size, go);
    outer.press =
      1 -
      0.09 * Math.sin(part(t, 0.34, 0.56) * Math.PI) -
      0.07 * Math.sin(part(t, 1.42, 1.62) * Math.PI);
    /* The next one rises out of it and drops onto the stand. */
    const rise = outBack(part(t, 0.4, 0.84), 1.1);
    const fall = part(t, 0.94, 1.2);
    const to = podium(opened + 1);
    inner.size = mix(nested[opened + 1] * 0.98, to.size, ease(part(t, 0.55, 1.15)));
    inner.x = 0;
    inner.z = 0.05;
    inner.y = STAND + (0.08 + rise * 1.12) * (1 - fall * fall);
    inner.yaw = -0.5 * (1 - ease(part(t, 0.6, 1.2)));
    inner.press =
      1 -
      0.13 * Math.sin(part(t, 1.19, 1.36) * Math.PI) +
      0.05 * Math.sin(part(t, 1.36, 1.56) * Math.PI);
    if (crossed(1.19)) hooks.sound("land");
    if (crossed(1.42)) hooks.sound("click");
    if (crossed(0.62)) hooks.arrived(opened + 1, opened + 1);
    if (t >= 1.64) {
      Object.assign(outer, { ...slot, yaw: 0, twist: 0, topX: 0, topY: 0, topTilt: 0, press: 1 });
      Object.assign(inner, { ...to, z: 0, yaw: 0, press: 1 });
      opened += 1;
      current = opened;
      opening = null;
      next();
    }
  }

  /** Everybody back in, the smallest first. */
  function nestStep(dt: number) {
    if (!nesting) return;
    const n = nesting;
    n.t += dt;
    if (n.t < 0) return;
    const inner = dolls[n.k];
    const outer = dolls[n.k - 1];
    const t = n.t / 0.46;
    const a = home(n.k);
    const b = home(n.k - 1);
    const go = ease(part(t, 0, 0.6));
    inner.x = mix(a.x, b.x, go);
    inner.z = mix(a.z, b.z, go);
    inner.y = Math.sin(part(t, 0, 0.68) * Math.PI) * 1.25 + 0.05;
    inner.size = mix(a.size, a.size * 0.96, go);
    outer.topY = 2.3 * (ease(part(t, 0, 0.4)) - ease(part(t, 0.62, 0.95)));
    outer.press = 1 - 0.08 * Math.sin(part(t, 0.9, 1) * Math.PI);
    if (t >= 1) {
      hooks.sound("click");
      inner.out = false;
      Object.assign(outer, { topY: 0, press: 1 });
      n.t = 0;
      n.k -= 1;
      if (n.k === 0) {
        nesting = null;
        opened = 0;
        current = 0;
        hop(0, podium(0), 0.6);
        hooks.arrived(0, 0);
        next();
      }
    }
  }

  function next() {
    if (queue === null) return;
    const q = queue;
    if (q > opened) open();
    else {
      queue = null;
      if (q !== current) choose(q);
    }
  }

  function step(real: number) {
    const dt = queue !== null && busy() ? real * 1.9 : real;
    let moving = busy();
    openStep(dt);
    nestStep(dt);
    for (const h of hops) {
      h.t = Math.min(1, h.t + dt / h.long);
      const d = dolls[h.doll];
      const go = ease(h.t);
      d.x = mix(h.from.x, h.to.x, go);
      d.z = mix(h.from.z, h.to.z, go) + Math.sin(go * Math.PI) * (h.high ? 0.5 : 0);
      d.size = mix(h.from.size, h.to.size, go);
      d.y = mix(h.from.y, h.to.y, go) + Math.sin(h.t * Math.PI) * h.high;
      d.yaw = mix(d.yaw, 0, 0.12);
      d.press = 1 - 0.09 * Math.sin(part(h.t, 0.88, 1) * Math.PI);
      if (h.t === 1) {
        d.press = 1;
        if (h.high) hooks.sound("land");
      }
      moving = true;
    }
    const landed = hops.length > 0;
    hops = hops.filter((h) => h.t < 1);
    if (landed && !hops.length && queue !== null && !busy()) next();

    const d = dolls[current];
    if (!busy() && !hops.some((h) => h.doll === current)) {
      if (cheer >= 0) {
        cheer += dt / 0.95;
        const j = clamp(cheer);
        d.yaw = Math.PI * 2 * ease(j);
        d.y = STAND + Math.abs(Math.sin(j * Math.PI * 2)) * (j < 0.5 ? 0.55 : 0.2);
        d.press =
          1 -
          0.1 * (Math.sin(part(j, 0.46, 0.56) * Math.PI) + Math.sin(part(j, 0.94, 1) * Math.PI));
        if (cheer >= 1) {
          cheer = -1;
          Object.assign(d, { yaw: 0, y: STAND, press: 1 });
          hooks.sound("land");
        }
        moving = true;
      } else if (!held) {
        /* It turns out its own momentum, then rolls back to look at you. */
        d.yaw += speed * dt;
        const slow = Math.abs(speed) < 2.6;
        const away = wrap(d.yaw - look);
        if (slow) speed += (-26 * away - 7.5 * speed) * dt;
        else speed *= Math.exp(-dt * 1.5);
        d.twist *= Math.exp(-dt * 16);
        if (Math.abs(away) + Math.abs(speed) + Math.abs(d.twist) > 0.004) moving = true;
        else {
          speed = 0;
          d.twist = 0;
          d.yaw = look;
        }
      } else moving = true;
    }
    heroes[opening ? opened + (opening.t > 0.62 ? 1 : 0) : current].stats.forEach((v, i) => {
      const gap = v - fill[i];
      if (Math.abs(gap) < 0.01) fill[i] = v;
      else {
        fill[i] += gap * (1 - Math.exp(-dt * (9 - i * 1.4)));
        moving = true;
      }
    });
    return moving;
  }

  /* ---------- drawing ---------- */
  const view = lookAt(EYE, LOOK);
  let proj = scale(1, 1, 1);
  let box = { w: 1, h: 1 };

  function draw() {
    if (!ready || dead) return;
    const w = canvas.width;
    const h = canvas.height;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    enter(floorProgram);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniformMatrix4fv(at(floorProgram, "view"), false, view);
    gl.uniformMatrix4fv(at(floorProgram, "proj"), false, proj);
    const blobs = new Float32Array(32);
    blobs.set([0, 0, 1.06, 0]);
    dolls.forEach((d, i) => {
      if (d.out && !(d.y > STAND - 0.2 && Math.hypot(d.x, d.z) < 0.5))
        blobs.set([d.x, d.z, 0.7 * d.size, d.y], (i + 1) * 4);
    });
    gl.uniform4fv(at(floorProgram, "blob"), blobs);
    gl.uniform3fv(at(floorProgram, "dark"), [0.46, 0.09, 0.05]);
    gl.bindVertexArray(plane.vao);
    gl.drawElements(gl.TRIANGLES, plane.count, gl.UNSIGNED_SHORT, 0);

    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    const p = dollProgram;
    enter(p);
    gl.uniformMatrix4fv(at(p, "view"), false, view);
    gl.uniformMatrix4fv(at(p, "proj"), false, proj);
    gl.uniform3fv(at(p, "eye"), EYE);
    gl.uniform3fv(at(p, "wood"), linear(value("--sec-wood")));
    gl.uniform3fv(at(p, "room"), linear(value("--sec-bg")));
    gl.uniform4fv(at(p, "fill"), fill);
    gl.uniform3fv(
      at(p, "ring"),
      [palette.ultramarine, palette.rose, palette.mint, palette.cream].flatMap(linear),
    );
    const mesh = (m: { vao: WebGLVertexArrayObject; count: number }, model: Mat, kind: number) => {
      gl.uniform1i(at(p, "kind"), kind);
      gl.uniformMatrix4fv(at(p, "model"), false, model);
      gl.bindVertexArray(m.vao);
      gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
    };
    gl.uniform1f(at(p, "shade"), 1);
    gl.uniform3f(at(p, "stretch"), 1, 1, 1);
    mesh(standShape, scale(1, 1, 1), 2);
    dolls.forEach((d, i) => {
      if (!d.out) return;
      skin(i);
      const wide = 1 / Math.sqrt(d.press);
      const place = multiply(
        move(d.x, d.y, d.z),
        multiply(aroundZ(d.tilt), scale(d.size * wide, d.size * d.press, d.size * wide)),
      );
      gl.bindTexture(gl.TEXTURE_2D, skins[i]);
      gl.uniform3f(at(p, "stretch"), 1, 1, 1);
      mesh(bodies[i][0], multiply(place, aroundY(d.yaw)), 0);
      const lid = multiply(
        multiply(place, move(d.topX, d.topY + WAIST, 0)),
        multiply(aroundZ(d.topTilt), multiply(aroundY(d.yaw + d.twist), move(0, -WAIST, 0))),
      );
      mesh(bodies[i][1], lid, 0);
      for (const e of pegs[heroes[i].id] as Peg[]) {
        gl.uniform3fv(at(p, "tint"), linear(e.colour));
        gl.uniform3f(at(p, "stretch"), ...e.size);
        mesh(ball, multiply(lid, multiply(move(...e.at), aroundZ(e.lean ?? 0))), 1);
      }
    });
  }

  /** Lay the buttons over the dolls they belong to. */
  function follow() {
    dolls.forEach((d, i) => {
      const e = host.querySelector<HTMLElement>(`[data-doll="${i}"]`);
      if (!e) return;
      const on = (x: number, y: number) => {
        const v = [0, 1, 2, 3].map(
          (r) => view[r] * x + view[r + 4] * y + view[r + 8] * d.z + view[r + 12],
        );
        const c = [0, 1, 3].map(
          (r) => proj[r] * v[0] + proj[r + 4] * v[1] + proj[r + 8] * v[2] + proj[r + 12] * v[3],
        );
        return [(c[0] / c[2] / 2 + 0.5) * box.w, (0.5 - c[1] / c[2] / 2) * box.h];
      };
      const [l, b] = on(d.x - 0.74 * d.size, d.y);
      const [r, t] = on(d.x + 0.74 * d.size, d.y + 2.5 * d.size);
      e.style.cssText = `left:${l.toFixed(1)}px;top:${t.toFixed(1)}px;width:${(r - l).toFixed(1)}px;height:${(b - t).toFixed(1)}px`;
    });
  }

  function measure() {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    box = { w: r.width, h: r.height };
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    shift = (Number.parseFloat(value("--cx")) / 100 - 0.5) * 2;
    const far = Math.hypot(EYE[1] - LOOK[1], EYE[2]);
    const f = far / (TALL / 2);
    const [n, z] = [4, 40];
    proj = new Float32Array([
      (f * r.height) / r.width,
      0,
      0,
      0,
      0,
      f,
      0,
      0,
      -shift,
      0,
      (z + n) / (n - z),
      -1,
      0,
      0,
      (2 * z * n) / (n - z),
      0,
    ]);
    follow();
    draw();
  }

  function tick(now: number) {
    frame = 0;
    if (dead) return;
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    const more = step(dt);
    follow();
    draw();
    if (more && seen) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (dead) return;
    if (still.matches) {
      /* No movement: run the whole thing at once and show where it ends. */
      for (let i = 0; i < 1500 && step(0.03); i++);
      follow();
      draw();
      return;
    }
    if (frame || !seen) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  /* ---------- hand ---------- */
  const grip = host.querySelector<HTMLElement>("[data-doll-grip]");
  function press(e: PointerEvent) {
    if (busy() || e.button || !grip) return;
    const r = grip.getBoundingClientRect();
    const top = (e.clientY - r.top) / r.height < 0.6;
    held = {
      id: e.pointerId,
      x: e.clientX,
      top: top && current === opened && opened < heroes.length - 1,
      time: e.timeStamp,
    };
    speed = 0;
    grip.setPointerCapture(e.pointerId);
    wake();
  }
  function drag(e: PointerEvent) {
    if (!held) {
      if (e.pointerType === "mouse" && !still.matches) {
        const r = host.getBoundingClientRect();
        look = clamp((e.clientX - r.left - (shift / 2 + 0.5) * r.width) / r.width, -0.5, 0.5) * 0.7;
        wake();
      }
      return;
    }
    if (e.pointerId !== held.id) return;
    const dx = e.clientX - held.x;
    const dt = Math.max(4, e.timeStamp - held.time) / 1000;
    held.x = e.clientX;
    held.time = e.timeStamp;
    const d = dolls[current];
    if (held.top) {
      const was = Math.abs(d.twist);
      d.twist += dx * 0.0085;
      if (Math.floor(was / 0.3) !== Math.floor(Math.abs(d.twist) / 0.3)) hooks.sound("creak");
      if (Math.abs(d.twist) > 1.1) {
        held = null;
        open(d.twist);
      }
    } else {
      d.yaw += dx * 0.011;
      speed = mix(speed, (dx * 0.011) / dt, 0.4);
    }
    if (still.matches) draw();
  }
  function release(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    if (e.timeStamp - held.time > 90) speed = 0;
    speed = clamp(speed, -22, 22);
    held = null;
    wake();
  }
  const leave = () => {
    look = 0;
    if (!held) wake();
  };
  grip?.addEventListener("pointerdown", press);
  host.addEventListener("pointermove", drag);
  host.addEventListener("pointerleave", leave);
  grip?.addEventListener("pointerup", release);
  grip?.addEventListener("pointercancel", release);

  const size = new ResizeObserver(measure);
  const watch = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && ready) wake();
  });
  const lost = (e: Event) => {
    e.preventDefault();
    dead = true;
    host.dataset.live = "false";
  };
  canvas.addEventListener("webglcontextlost", lost);

  follow();
  linked(gl, [dollProgram, floorProgram]).then(async (ok) => {
    if (!ok || dead) return;
    ready = true;
    size.observe(host);
    watch.observe(host);
    measure();
    if ((await drawn(gl)) && !dead) {
      host.dataset.live = "true";
      hooks.live();
    }
  });

  return {
    choose,
    open: () => open(),
    putBack,
    spin(v: number) {
      if (busy()) return;
      speed = clamp(speed + v, -14, 14);
      wake();
    },
    cheer() {
      if (busy() || cheer >= 0) return;
      cheer = 0;
      speed = 0;
      wake();
    },
    /** New paint swings into view with a quick turn. */
    colours(next: ColourId[]) {
      const fresh = next[current] !== wanted[current];
      wanted = [...next];
      if (fresh && !busy()) speed = 11;
      wake();
      if (!frame) draw();
    },
    ringHeights: RINGS,
    stop() {
      dead = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      watch.disconnect();
      grip?.removeEventListener("pointerdown", press);
      host.removeEventListener("pointermove", drag);
      host.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("webglcontextlost", lost);
    },
  };
}

export type Scene = NonNullable<ReturnType<typeof makeScene>>;
