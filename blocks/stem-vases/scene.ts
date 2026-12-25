import { build, DEPTH, dice, JOINTS, PLANTS, RADIUS, TUBES, type V3 } from "./plants";
import {
  backFrag,
  backVert,
  dotFrag,
  dotVert,
  petalFrag,
  petalVert,
  rodFrag,
  rodVert,
  tubeFrag,
  tubeVert,
} from "./shaders";

const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const curve = (a: V3, b: V3, c: V3, t: number): V3 => {
  const u = 1 - t;
  return [0, 1, 2].map((i) => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i]) as V3;
};

type Stem = {
  tube: number;
  base: V3;
  lean: number;
  bend: Float32Array;
  speed: Float32Array;
  tip: Float32Array;
  tipSpeed: Float32Array;
  rest: Float32Array;
  restZ: Float32Array;
  points: V3[];
  shake: Float32Array;
  last: V3;
  pace: V3;
  held: boolean;
  free: boolean;
  drop: boolean;
};

export type Scene = ReturnType<typeof createScene>;

export function createScene(
  canvas: HTMLCanvasElement,
  floor: V3,
  tell: (i: number, x: number, y: number) => void,
) {
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const program = (vert: string, frag: string) => {
    const p = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vert],
      [gl.FRAGMENT_SHADER, frag],
    ] as const) {
      const sh = gl.createShader(type);
      if (!sh) continue;
      gl.shaderSource(sh, text);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    const seen = new Map<string, WebGLUniformLocation | null>();
    return {
      use: () => gl.useProgram(p),
      at: (name: string) => {
        if (!seen.has(name)) seen.set(name, gl.getUniformLocation(p, name));
        return seen.get(name) ?? null;
      },
    };
  };
  const petalP = program(petalVert, petalFrag);
  const dotP = program(dotVert, dotFrag);
  const rodP = program(rodVert, rodFrag);
  const tubeP = program(tubeVert, tubeFrag);
  const backP = program(backVert, backFrag);

  const buffer = (
    data: BufferSource,
    target: number = gl.ARRAY_BUFFER,
    use: number = gl.STATIC_DRAW,
  ) => {
    const b = gl.createBuffer();
    gl.bindBuffer(target, b);
    gl.bufferData(target, data, use);
    return b;
  };
  const layout = (sizes: number[], from: number, each: number) => {
    const stride = sizes.reduce((a, b) => a + b, 0) * 4;
    let off = 0;
    sizes.forEach((n, i) => {
      gl.enableVertexAttribArray(from + i);
      gl.vertexAttribPointer(from + i, n, gl.FLOAT, false, stride, off);
      if (each) gl.vertexAttribDivisor(from + i, each);
      off += n * 4;
    });
  };

  const parts = build();

  // One petal is a small cloth, bent into shape by its shader.
  const petalV = gl.createVertexArray();
  gl.bindVertexArray(petalV);
  const U = 12;
  const V = 14;
  const cloth: number[] = [];
  for (let v = 0; v < V; v++)
    for (let u = 0; u < U; u++)
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 0],
        [1, 1],
        [0, 1],
      ])
        cloth.push(((u + a) / U) * 2 - 1, (v + b) / V);
  buffer(new Float32Array(cloth));
  layout([2], 0, 0);
  buffer(parts.petals);
  layout([4, 4, 4, 3, 3], 1, 1);
  const petalCount = parts.petals.length / 18;

  const dotV = gl.createVertexArray();
  gl.bindVertexArray(dotV);
  buffer(parts.dots);
  layout([1, 3, 1, 3], 0, 0);
  const dotCount = parts.dots.length / 8;

  // Rods: everything thin and round. Heads bring theirs along; stems are laid new in every frame.
  const SIDES = 6;
  const rod = (out: number[], line: V3[], r0: number, r1: number, color: V3, frame: number) => {
    let side: V3 = [0, 0, 1];
    line.forEach((p, i) => {
      const dir = unit(add(line[Math.min(line.length - 1, i + 1)], line[Math.max(0, i - 1)], -1));
      side = unit(add(side, dir, -dot3(side, dir)));
      const other = cross(dir, side);
      const t = i / (line.length - 1);
      const r = r0 + (r1 - r0) * t;
      for (let k = 0; k < SIDES; k++) {
        const a = (k / SIDES) * Math.PI * 2;
        const n = add(
          [side[0] * Math.cos(a), side[1] * Math.cos(a), side[2] * Math.cos(a)],
          other,
          Math.sin(a),
        );
        out.push(...add(p, n, r), ...n, ...color, frame);
      }
    });
  };
  const weave = (rings: number[]) => {
    const index: number[] = [];
    let from = 0;
    for (const n of rings) {
      for (let i = 0; i < n - 1; i++)
        for (let k = 0; k < SIDES; k++) {
          const a = from + i * SIDES + k;
          const b = from + i * SIDES + ((k + 1) % SIDES);
          index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES);
        }
      from += n * SIDES;
    }
    return new Uint16Array(index);
  };
  const rodSizes = [3, 3, 3, 1];
  const stillV = gl.createVertexArray();
  gl.bindVertexArray(stillV);
  const still: number[] = [];
  for (const r of parts.rods)
    rod(
      still,
      [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => curve(r.a, r.b, r.c, t)),
      r.r0,
      r.r1,
      r.color,
      r.frame,
    );
  buffer(new Float32Array(still));
  layout(rodSizes, 0, 0);
  const stillIndex = weave(parts.rods.map(() => 6));
  buffer(stillIndex, gl.ELEMENT_ARRAY_BUFFER);

  const FINE = 3;
  const RINGS = (JOINTS - 1) * FINE + 1;
  const TWIG = 10;
  const liveV = gl.createVertexArray();
  gl.bindVertexArray(liveV);
  const rings = PLANTS.flatMap((p) => [RINGS, ...p.heads.filter((h) => h.branch).map(() => TWIG)]);
  const live = buffer(
    new Float32Array(rings.reduce((a, b) => a + b, 0) * SIDES * 10),
    gl.ARRAY_BUFFER,
    gl.DYNAMIC_DRAW,
  );
  layout(rodSizes, 0, 0);
  const liveIndex = weave(rings);
  buffer(liveIndex, gl.ELEMENT_ARRAY_BUFFER);

  // One tube: outside, rolled edge, inside.
  const tubeV = gl.createVertexArray();
  gl.bindVertexArray(tubeV);
  const shell: number[] = [];
  const ROUND = 96;
  for (const [y0, r0, y1, r1, part] of [
    [0, 1, 1, 1, 0],
    [1, 1, 1, 2, 1],
    [1, 2, 0, 2, 2],
  ])
    for (let i = 0; i < ROUND; i++) {
      const a = (i / ROUND) * Math.PI * 2;
      const b = ((i + 1) / ROUND) * Math.PI * 2;
      shell.push(a, y0, r0, part, b, y0, r0, part, a, y1, r1, part);
      shell.push(b, y0, r0, part, b, y1, r1, part, a, y1, r1, part);
    }
  buffer(new Float32Array(shell));
  layout([4], 0, 0);
  const emptyV = gl.createVertexArray();
  gl.bindVertexArray(null);

  // The flowers on their own, for the steel to reflect.
  const mirror = gl.createTexture();
  const mirrorDepth = gl.createRenderbuffer();
  const mirrorF = gl.createFramebuffer();
  let mw = 1;
  let mh = 1;

  // The camera.
  let width = 1;
  let height = 1;
  let eye: V3 = [0, 3, 14];
  let right: V3 = [1, 0, 0];
  let up: V3 = [0, 1, 0];
  let ahead: V3 = [0, 0, -1];
  let half = 0.2;
  const view = new Float32Array(16);

  const size = (w: number, h: number, ratio: number) => {
    width = w;
    height = h;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const aspect = w / h;
    const wide = aspect > 1;
    const tall = Math.max(wide ? 6.15 : 6.9, (wide ? 6.6 : 5.75) / aspect);
    const feet = wide ? 0.875 : clamp(0.6 + aspect * 0.28, 0.7, 0.82);
    half = Math.tan((13 * Math.PI) / 180);
    const far = tall / 2 / half;
    const aim: V3 = [wide ? -clamp((aspect - 1) * 1.05, 0, 0.62) : -0.08, tall * (feet - 0.5), 0];
    eye = [aim[0], aim[1] + far * 0.135, far];
    ahead = unit(add(aim, eye, -1));
    right = unit(cross(ahead, [0, 1, 0]));
    up = cross(right, ahead);
    const n = 1;
    const f = 60;
    const sx = 1 / (half * aspect);
    const sy = 1 / half;
    const a = (f + n) / (n - f);
    const b = (2 * f * n) / (n - f);
    const tx = -dot3(right, eye);
    const ty = -dot3(up, eye);
    const tz = dot3(ahead, eye);
    for (let i = 0; i < 3; i++) {
      view[i * 4] = right[i] * sx;
      view[i * 4 + 1] = up[i] * sy;
      view[i * 4 + 2] = -ahead[i] * a;
      view[i * 4 + 3] = ahead[i];
    }
    view[12] = tx * sx;
    view[13] = ty * sy;
    view[14] = tz * a + b;
    view[15] = -tz;
    mw = Math.max(2, canvas.width >> 1);
    mh = Math.max(2, canvas.height >> 1);
    gl.bindTexture(gl.TEXTURE_2D, mirror);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, mirrorDepth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, mw, mh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, mirrorF);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mirror, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, mirrorDepth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  const project = (p: V3): [number, number] => {
    const d = add(p, eye, -1);
    const z = dot3(d, ahead) * half;
    return [
      ((dot3(d, right) / (z * (width / height))) * 0.5 + 0.5) * width,
      (0.5 - (dot3(d, up) / z) * 0.5) * height,
    ];
  };
  /** Where the pointer touches a sheet of glass at depth z. */
  const reach = (x: number, y: number, z: number): V3 => {
    const d = add(
      add(ahead, right, ((x / width) * 2 - 1) * half * (width / height)),
      up,
      (1 - (y / height) * 2) * half,
    );
    return add(eye, d, (z - eye[2]) / d[2]);
  };

  // The stems.
  const stems: Stem[] = PLANTS.map((p, n) => {
    const r = dice(n + 31);
    const rest = new Float32Array(JOINTS);
    const restZ = new Float32Array(JOINTS);
    for (let i = 1; i < JOINTS; i++) {
      const u = i / (JOINTS - 1);
      rest[i] = (p.curve / (JOINTS - 1)) * 2 * u + (r() - 0.5) * 0.05;
      restZ[i] = (p.toward / (JOINTS - 1)) * 2 * u + (r() - 0.5) * 0.03;
    }
    return {
      tube: p.tube,
      base: [0, 0, 0],
      lean: 0,
      bend: new Float32Array(JOINTS * 2),
      speed: new Float32Array(JOINTS * 2),
      tip: new Float32Array(p.heads.length * 2),
      tipSpeed: new Float32Array(p.heads.length * 2),
      rest,
      restZ,
      points: Array.from({ length: JOINTS }, () => [0, 0, 0] as V3),
      shake: new Float32Array(p.heads.length),
      last: [0, 0, 0],
      pace: [0, 0, 0],
      held: false,
      free: false,
      drop: false,
    };
  });

  /** Stems in one tube share its mouth. */
  const seat = (i: number) => {
    const s = stems[i];
    const tube = TUBES[s.tube];
    const all = stems.map((_, n) => n).filter((n) => stems[n].tube === s.tube && !stems[n].held);
    const place = all.includes(i) ? all.indexOf(i) - (all.length - 1) / 2 : 0;
    const depth = Math.min(DEPTH, tube.h * 0.8);
    return {
      tube,
      home: [tube.x + place * 0.13, tube.h - depth, tube.z + (place ? 0.06 * (i % 3) : 0)] as V3,
      // At the ends of the row a shared tube leans inwards.
      lean: PLANTS[i].lean + place * 0.26 - (place ? tube.x * 0.05 : 0),
    };
  };

  const lay = (s: Stem, n: number) => {
    const step = PLANTS[n].length / (JOINTS - 1);
    let a = s.lean;
    let b = 0;
    s.points[0] = [...s.base];
    for (let i = 1; i < JOINTS; i++) {
      a += s.bend[i];
      b += s.bend[JOINTS + i];
      s.points[i] = add(
        s.points[i - 1],
        unit([Math.sin(a), Math.cos(a) * Math.cos(b), Math.sin(b)]),
        step,
      );
    }
  };
  stems.forEach((s, n) => {
    const { home, lean } = seat(n);
    s.base = home;
    s.last = [...home];
    s.lean = lean;
    s.bend.set(s.rest);
    s.bend.set(s.restZ, JOINTS);
    lay(s, n);
  });

  const hand = { x: 0, y: 0, vx: 0, vy: 0, on: false, stem: -1, joint: 0, off: [0, 0, 0] as V3 };
  let aimAt = -1;
  const glow = new Float32Array(TUBES.length);

  const nearest = (x: number) => {
    let best = 0;
    TUBES.forEach((t, i) => {
      if (Math.abs(t.x - x) < Math.abs(TUBES[best].x - x)) best = i;
    });
    return best;
  };

  /** Moves everything on by dt seconds. Returns how much is going on. */
  const step = (dt: number, calm: boolean) => {
    let going = 0;
    const p = reach(hand.x, hand.y, 0.15);
    const scale = Math.hypot(...add(reach(hand.x + 1, hand.y, 0.15), p, -1));
    const wind: V3 = [clamp(hand.vx * scale, -9, 9), clamp(-hand.vy * scale, -9, 9), 0];
    aimAt = -1;

    stems.forEach((s, n) => {
      const plant = PLANTS[n];
      const { home, lean, tube } = seat(n);
      const goal: V3 = [...home];
      let quick = 13;
      if (s.held) {
        quick = 24;
        const g = add(s.points[hand.joint], s.base, -1);
        const want = add(add(reach(hand.x, hand.y, s.base[2]), hand.off), g, -1);
        if (!s.free) {
          goal[1] = Math.max(home[1], want[1]);
          if (want[1] > tube.h - 0.05 || Math.abs(want[0] - home[0]) > 0.14) s.free = true;
        }
        if (s.free) {
          const out = s.base[2] > 0.6;
          const clear = clamp((s.base[1] - tube.h + 0.3) / 0.3, 0, 1);
          goal[0] = out ? want[0] : home[0] + (want[0] - home[0]) * clear;
          goal[1] = out ? want[1] : Math.max(want[1], tube.h + 0.12);
          goal[2] = out || clear > 0.95 ? 0.8 : home[2];
          aimAt = nearest(s.base[0]);
        }
      } else if (s.drop) {
        const off = Math.hypot(s.base[0] - home[0], s.base[2] - home[2]);
        const over = s.base[1] > tube.h - 0.04;
        if (off > 0.05) {
          goal[1] = tube.h + 0.14;
          if (!over) {
            goal[0] = s.base[0];
            goal[2] = s.base[2];
          }
        } else if (s.base[1] < home[1] + 0.01) s.drop = false;
      }
      const k = calm ? 1 : 1 - Math.exp(-dt * quick);
      if (calm && !s.held) s.drop = false;
      s.base = calm && !s.held ? [...home] : add(s.base, add(goal, s.base, -1), k);
      s.lean += ((s.held ? plant.lean * 0.4 : lean) - s.lean) * (calm ? 1 : 1 - Math.exp(-dt * 7));

      const pace = add(s.base, s.last, -1).map((v) => v / dt) as V3;
      const jerk = add(pace, s.pace, -1).map((v) => clamp(v / dt, -70, 70)) as V3;
      s.pace = pace;
      s.last = [...s.base];
      going += Math.hypot(...pace);

      if (calm) {
        s.bend.set(s.rest);
        s.bend.set(s.restZ, JOINTS);
        s.tip.fill(0);
        s.shake.fill(0);
      } else {
        // Every point of the stem catches some of the air the pointer moves, and pulls on all joints below.
        const push: V3[] = s.points.map((q, i) => {
          const u = i / (JOINTS - 1);
          const f: V3 = [-jerk[0] * 0.05 * u, -jerk[1] * 0.02 * u, -jerk[2] * 0.03 * u];
          if (hand.on && !s.held && (s.held || q[1] > tube.h - 0.1)) {
            const dx = q[0] - p[0];
            const dy = q[1] - p[1];
            const w = Math.exp(-(dx * dx + dy * dy) / 0.22);
            f[0] += w * (wind[0] * 1.15 + Math.sign(dx || 1) * 1.1);
            f[1] += w * wind[1] * 0.5;
            f[2] -= w * (0.5 + Math.hypot(...wind) * 0.28);
          }
          return f;
        });
        for (let j = 1; j < JOINTS; j++) {
          let tx = 0;
          let tz = 0;
          for (let i = j; i < JOINTS; i++) {
            const l = add(s.points[i], s.points[j - 1], -1);
            tx += l[1] * push[i][0] - l[0] * push[i][1];
            tz += l[1] * push[i][2] - l[2] * push[i][1];
          }
          const inside = !s.held && s.points[j][1] < tube.h - 0.02;
          const u = j / (JOINTS - 1);
          const stiff = inside ? 900 : 170 - 70 * u;
          const slow = inside ? 40 : 3.4;
          for (const [o, t, rest] of [
            [0, tx, s.rest],
            [JOINTS, tz, s.restZ],
          ] as const) {
            const i = o + j;
            const beside = (s.bend[i - 1] - (j > 1 ? rest[j - 1] : s.bend[i - 1])) * 24;
            const force =
              -(s.bend[i] - rest[j]) * stiff - s.speed[i] * slow + (inside ? 0 : t * 1.5 + beside);
            s.speed[i] = clamp(s.speed[i] + force * dt, -7, 7);
            s.bend[i] = clamp(s.bend[i] + s.speed[i] * dt, rest[j] - 0.24, rest[j] + 0.24);
            going += Math.abs(s.speed[i]) * 0.2;
          }
        }
      }
      const before = s.points.map((q) => q);
      lay(s, n);

      // Side branches and heads trail behind the stem that carries them.
      plant.heads.forEach((h, i) => {
        const j = h.branch ? Math.round(h.branch.at * (JOINTS - 1)) : JOINTS - 1;
        const moved = add(s.points[j], before[j], -1);
        for (const o of [0, 1]) {
          const at = i * 2 + o;
          const v = moved[o * 2] / dt;
          const force = -s.tip[at] * 95 - s.tipSpeed[at] * 4.2 - v * 16;
          s.tipSpeed[at] = clamp(s.tipSpeed[at] + force * dt, -6, 6);
          s.tip[at] = calm ? 0 : clamp(s.tip[at] + s.tipSpeed[at] * dt, -0.6, 0.6);
          going += Math.abs(s.tipSpeed[at]) * 0.15;
        }
        const e = Math.min(1, Math.hypot(...moved) / dt / 2.6);
        s.shake[i] += (e - s.shake[i]) * (e > s.shake[i] ? 0.2 : 1 - Math.exp(-dt * 2.6));
        if (calm) s.shake[i] = 0;
        going += s.shake[i] * 0.4;
      });
    });
    glow.forEach((g, i) => {
      const want = i === aimAt ? 1 : 0;
      glow[i] = g + (want - g) * (calm ? 1 : 1 - Math.exp(-dt * 12));
      if (Math.abs(want - glow[i]) > 0.01) going += 0.2;
    });
    return going;
  };

  const frames = new Float32Array(16 * 32);
  const setFrame = (i: number, x: V3, y: V3, z: V3, at: V3, shake: number) =>
    frames.set([...x, shake, ...y, 0, ...z, 0, ...at, 1], i * 16);

  const draw = (time: number) => {
    const out: number[] = [];
    setFrame(0, [1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0], 0);
    let f = 0;
    stems.forEach((s, n) => {
      const plant = PLANTS[n];
      const line: V3[] = [];
      for (let i = 0; i < JOINTS - 1; i++) {
        const [a, b, c, d] = [
          s.points[Math.max(0, i - 1)],
          s.points[i],
          s.points[i + 1],
          s.points[Math.min(JOINTS - 1, i + 2)],
        ];
        for (let k = 0; k < FINE; k++) {
          const t = k / FINE;
          line.push(
            [0, 1, 2].map(
              (q) =>
                b[q] +
                0.5 *
                  t *
                  (c[q] -
                    a[q] +
                    t *
                      (2 * a[q] -
                        5 * b[q] +
                        4 * c[q] -
                        d[q] +
                        t * (3 * (b[q] - c[q]) + d[q] - a[q]))),
            ) as V3,
          );
        }
      }
      line.push([...s.points[JOINTS - 1]]);
      const green: V3 =
        plant.kind === "fennel"
          ? [0.14, 0.23, 0.06]
          : plant.kind === "poppy"
            ? [0.14, 0.2, 0.08]
            : [0.14, 0.21, 0.12];
      rod(out, line, plant.thick, plant.thick * 0.62, green, 0);

      plant.heads.forEach((h, i) => {
        f++;
        const sx = s.tip[i * 2];
        const sz = s.tip[i * 2 + 1];
        const at = h.branch ? Math.round(h.branch.at * (RINGS - 1)) : RINGS - 1;
        let p = line[at];
        let dir = unit(add(line[Math.min(RINGS - 1, at + 1)], line[at - 1], -1));
        if (h.branch) {
          const { up: rise, out: away, side } = h.branch;
          const flat: V3 = [Math.cos(side), 0, Math.sin(side)];
          const end = add(add(add(p, dir, rise), flat, away), [sx, -Math.abs(sx) * 0.2, sz], rise);
          const mid = add(add(p, dir, rise * 0.35), flat, away * 0.75);
          const twig = Array.from({ length: TWIG }, (_, k) => curve(p, mid, end, k / (TWIG - 1)));
          rod(out, twig, plant.thick * 0.72, plant.thick * 0.5, green, 0);
          if (h.kind === "leaf" || h.kind === "feather") {
            const x = unit(add(flat, [sx, 0, sz], 0.6));
            const z = unit(cross(x, [0, 1, 0]));
            setFrame(f, x, unit(add(cross(z, x), dir, 0.5)), z, p, s.shake[i]);
            return;
          }
          p = end;
          dir = unit(add(end, mid, -1));
        }
        const y = unit(add(add(dir, h.face), [sx * 1.4, 0, sz * 1.4]));
        const x = unit(cross(y, Math.abs(y[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1]));
        setFrame(f, x, y, cross(x, y), p, s.shake[i]);
      });
      const [px, py] = project(s.points[Math.round(JOINTS * 0.62)]);
      tell(n, px, py);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, live);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(out));

    const flowers = (h: number) => {
      for (const prog of [petalP, dotP, rodP]) {
        prog.use();
        gl.uniformMatrix4fv(prog.at("view"), false, view);
        gl.uniformMatrix4fv(prog.at("frames[0]"), false, frames);
        gl.uniform3fv(prog.at("eye"), eye);
        gl.uniform1f(prog.at("time"), time % 100);
        gl.uniform1f(prog.at("scale"), h / 2 / half);
      }
      rodP.use();
      gl.bindVertexArray(liveV);
      gl.drawElements(gl.TRIANGLES, liveIndex.length, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(stillV);
      gl.drawElements(gl.TRIANGLES, stillIndex.length, gl.UNSIGNED_SHORT, 0);
      petalP.use();
      gl.bindVertexArray(petalV);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, U * V * 6, petalCount);
      dotP.use();
      gl.bindVertexArray(dotV);
      gl.drawArrays(gl.POINTS, 0, dotCount);
    };

    const studio = (prog: typeof backP) => {
      prog.use();
      gl.uniform3fv(prog.at("tubes[0]"), new Float32Array(TUBES.flatMap((t) => [t.x, t.z, t.h])));
      gl.uniform1f(prog.at("radius"), RADIUS);
      gl.uniform3fv(prog.at("floorColor"), floor);
      gl.uniform3fv(prog.at("eye"), eye);
    };

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, mirrorF);
    gl.viewport(0, 0, mw, mh);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    flowers(mh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, mirror);
    gl.generateMipmap(gl.TEXTURE_2D);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.depthMask(false);
    studio(backP);
    gl.uniform2f(backP.at("size"), canvas.width, canvas.height);
    gl.uniform3fv(backP.at("right"), right.map((v) => v * half * (width / height)) as V3);
    gl.uniform3fv(backP.at("up"), up.map((v) => v * half) as V3);
    gl.uniform3fv(backP.at("ahead"), ahead);
    gl.bindVertexArray(emptyV);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthMask(true);
    studio(tubeP);
    gl.uniformMatrix4fv(tubeP.at("view"), false, view);
    gl.uniform1fv(tubeP.at("glow[0]"), glow);
    gl.bindVertexArray(tubeV);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, shell.length / 4, TUBES.length);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    flowers(canvas.height);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.bindVertexArray(null);
  };

  return {
    size,
    step,
    draw,
    hand,
    tubeOf: (n: number) => stems[n].tube,
    /** The stem under a point of the screen, if there is one within `near` pixels. */
    find(x: number, y: number, near: number) {
      let best = { stem: -1, joint: 0, d: near };
      stems.forEach((s, n) => {
        s.points.forEach((q, i) => {
          if (q[1] < TUBES[s.tube].h - 0.05) return;
          const [px, py] = project(q);
          // Heads are bigger than stems, so they are easier to catch.
          const d = Math.hypot(px - x, py - y) * (i > JOINTS - 3 ? 0.6 : 1);
          if (d < best.d) best = { stem: n, joint: i, d };
        });
      });
      return best;
    },
    grab(stem: number, joint: number) {
      const s = stems[stem];
      hand.stem = stem;
      hand.joint = joint;
      hand.off = add(s.points[joint], reach(hand.x, hand.y, s.base[2]), -1);
      s.held = true;
      s.free = false;
      s.drop = false;
    },
    release() {
      if (hand.stem < 0) return -1;
      const s = stems[hand.stem];
      if (s.free) {
        s.tube = nearest(s.base[0]);
        s.drop = true;
      }
      s.held = false;
      hand.stem = -1;
      return s.tube;
    },
    /** Without a pointer: out of one tube and into another. */
    send(stem: number, tube: number) {
      stems[stem].tube = tube;
      stems[stem].drop = true;
    },
    /** A breath of air, so the stems arrive moving. */
    breathe() {
      stems.forEach((s, n) => {
        for (let i = 4; i < JOINTS; i++) s.speed[i] += 0.35 + 0.1 * (n % 3);
      });
    },
    free: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
