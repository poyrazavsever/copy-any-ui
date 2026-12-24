import {
  BLUR_FRAG,
  BRIGHT_FRAG,
  DUST_FRAG,
  DUST_VERT,
  FINAL_FRAG,
  FULL_VERT,
  ROOM_FRAG,
  TUBE_FRAG,
  TUBE_VERT,
} from "./shaders";

const COUNT = 58;
const LONG = 84;
const ROUND = 18;
const CAP = 7;
const DUST = 90;

type V3 = [number, number, number];
type Layout = { path: V3[]; tight: number; wide: number; thick: number };

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Numbers that look random but are the same on every visit. */
const chance = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * Where the bundle hangs. The view is two high, and as wide as the window makes it.
 * On upright screens it ends above the headline, which starts at `floor`.
 */
function hang(aspect: number, floor: number): Layout {
  if (aspect > 1) {
    const a = Math.min(aspect, 2.1);
    return {
      path: [
        [a * 0.98, 1.62, 1.15],
        [a * 0.5, 1.0, 0.75],
        [a * 0.17, 0.45, 0.2],
        [a * 0.13, -0.42, 0],
      ],
      tight: 0.3,
      wide: 0.44,
      thick: 0.046,
    };
  }
  const k = 0.5 + aspect * 0.32;
  const wide = 0.42 * k;
  const end = Math.max(-0.2, floor + 0.05 + wide * 0.62);
  return {
    path: [
      [aspect * 0.98, 1.5, 0.9],
      [aspect * 0.72, 1.12, 0.6],
      [aspect * 0.36, end + 0.54, 0.15],
      [aspect * 0.32, end, 0],
    ],
    tight: 0.3 * k,
    wide,
    thick: 0.05 * k,
  };
}

function rgb(value: string): V3 {
  const c = document.createElement("canvas").getContext("2d");
  if (!c) return [0.75, 0.75, 0.75];
  c.fillStyle = value;
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

export function createBundle(canvas: HTMLCanvasElement, dark: string, lit: string) {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const program = (vert: string, frag: string) => {
    const p = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vert],
      [gl.FRAGMENT_SHADER, frag],
    ] as const) {
      const sh = gl.createShader(type) as WebGLShader;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    const places = new Map<string, WebGLUniformLocation | null>();
    return {
      use: () => gl.useProgram(p),
      at: (name: string) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(p, name));
        return places.get(name) as WebGLUniformLocation | null;
      },
    };
  };

  const tube = program(TUBE_VERT, TUBE_FRAG);
  const dust = program(DUST_VERT, DUST_FRAG);
  const room = program(FULL_VERT, ROOM_FRAG);
  const bright = program(FULL_VERT, BRIGHT_FRAG);
  const blur = program(FULL_VERT, BLUR_FRAG);
  const final = program(FULL_VERT, FINAL_FRAG);

  /* ---------- one fibre as a mesh, drawn many times ---------- */

  const mesh: number[] = [];
  for (let i = 0; i <= LONG + CAP; i++)
    for (let j = 0; j <= ROUND; j++) {
      const u = i <= LONG ? 1 - (1 - i / LONG) ** 1.25 : 1;
      mesh.push(u, (j / ROUND) * Math.PI * 2, i <= LONG ? 0 : ((i - LONG) / CAP) * (Math.PI / 2));
    }
  const index: number[] = [];
  for (let i = 0; i < LONG + CAP; i++)
    for (let j = 0; j < ROUND; j++) {
      const a = i * (ROUND + 1) + j;
      const b = a + ROUND + 1;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }

  const seeds = new Float32Array(COUNT * 4);
  const kinds = new Float32Array(COUNT * 2);
  for (let i = 0; i < COUNT; i++) {
    // An even spread over the disc, a little shaken.
    const r = Math.sqrt((i + 0.5) / COUNT);
    seeds.set([i * 2.39996 + chance(i, 1) * 0.5, r, 0.86 + chance(i, 2) * 0.2, i], i * 4);
    const stray = i % 7 === 3 ? 0.07 + chance(i, 3) * 0.1 : i % 11 === 5 ? -0.09 : 0;
    // Four in ten are graphite, the others brown to olive gold.
    kinds.set([stray, Math.max(0, chance(i, 4) * 1.5 - 0.5)], i * 2);
  }

  const live = new Float32Array(COUNT * 7);
  const buffer = (
    data: AllowSharedBufferSource,
    kind: number = gl.ARRAY_BUFFER,
    use: number = gl.STATIC_DRAW,
  ) => {
    const b = gl.createBuffer();
    gl.bindBuffer(kind, b);
    gl.bufferData(kind, data, use);
    return b;
  };
  const attribute = (at: number, size: number, stride = 0, offset = 0, each = 0) => {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset);
    gl.vertexAttribDivisor(at, each);
  };

  const tubes = gl.createVertexArray();
  gl.bindVertexArray(tubes);
  buffer(new Float32Array(mesh));
  attribute(0, 3);
  buffer(seeds);
  attribute(1, 4, 0, 0, 1);
  buffer(kinds);
  attribute(2, 2, 0, 0, 1);
  const liveBuffer = buffer(live, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
  attribute(3, 4, 28, 0, 1);
  attribute(4, 3, 28, 16, 1);
  buffer(new Uint16Array(index), gl.ELEMENT_ARRAY_BUFFER);

  const specks = new Float32Array(DUST * 5);
  const dusts = gl.createVertexArray();
  gl.bindVertexArray(dusts);
  const dustBuffer = buffer(specks, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
  attribute(0, 4, 20, 0);
  attribute(1, 1, 20, 16);
  const empty = gl.createVertexArray();

  /* ---------- pictures between the passes ---------- */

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
  const colour = gl.createRenderbuffer();
  const depth = gl.createRenderbuffer();
  const drawn = gl.createFramebuffer();
  const target = () => ({ map: texture(), frame: gl.createFramebuffer(), w: 1, h: 1 });
  const scene = target();
  const small = [target(), target()];
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));

  let width = 0;
  let height = 0;
  let ratio = 1;
  let aspect = 1.6;
  let limit = 1.6;
  let layout = hang(aspect, 0);
  const colours = { dark: rgb(dark), lit: rgb(lit) };

  /** `top` is where the headline starts, as a share of the height. */
  function resize(top: number) {
    ratio = Math.min(devicePixelRatio || 1, limit);
    const w = Math.max(2, Math.round(canvas.clientWidth * ratio));
    const h = Math.max(2, Math.round(canvas.clientHeight * ratio));
    layout = hang(w / h, 1 - top * 2);
    if (!gl || (w === width && h === height)) return;
    width = canvas.width = w;
    height = canvas.height = h;
    aspect = w / h;
    gl.bindRenderbuffer(gl.RENDERBUFFER, colour);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, w, h);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, drawn);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colour);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    for (const [t, tw, th] of [
      [scene, w, h],
      [small[0], w >> 2, h >> 2],
      [small[1], w >> 2, h >> 2],
    ] as const) {
      t.w = Math.max(1, tw);
      t.h = Math.max(1, th);
      gl.bindTexture(gl.TEXTURE_2D, t.map);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, t.w, t.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.map, 0);
    }
  }

  /* ---------- how it moves ---------- */

  const fibres = Array.from({ length: COUNT }, (_, i) => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    glow: 0,
    flash: 0,
    pulses: [9, 9, 9],
    rest: 0,
    tip: [0, 0, 0] as V3,
    loose: 0.6 + chance(i, 6) * 0.8,
  }));
  type Speck = { p: V3; v: V3; age: number; life: number; big: number };
  const flying: Speck[] = [];
  const hand = { x: 9, y: 9, vx: 0, vy: 0, on: false };
  let clock = 0;
  let turn = 0;
  let wait = 0.5;

  const centre = (t: number): V3 => {
    const q = 1 - t;
    const b = [q * q * q, 3 * q * q * t, 3 * q * t * t, t * t * t];
    return [0, 1, 2].map((k) => layout.path.reduce((s, p, i) => s + p[k] * b[i], 0)) as V3;
  };

  /** The end of a fibre: the same sums as in the vertex shader. */
  function tipOf(i: number): V3 {
    const [angle, r, t] = seeds.subarray(i * 4, i * 4 + 3);
    const stray = kinds[i * 2];
    const c = centre(t);
    const a = centre(t - 0.02);
    const b = centre(t + 0.02);
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const dx = (b[0] - a[0]) / d;
    const dy = (b[1] - a[1]) / d;
    const l = Math.hypot(dx, dy);
    const w = (layout.tight + (layout.wide - layout.tight) * smooth(0.25, 1, t)) * r;
    const turned = angle + 1.5 * t;
    const off = Math.cos(turned) * w + stray * t * t;
    const f = fibres[i];
    return [
      c[0] + (-dy / l) * off + f.x,
      c[1] + (dx / l) * off + f.y,
      c[2] + Math.sin(turned) * w * 1.1,
    ];
  }

  function send(i: number, from = 0) {
    const f = fibres[i];
    f.pulses[f.pulses.indexOf(Math.max(...f.pulses))] = from;
  }

  function shed(tip: V3, k: number) {
    if (flying.length >= DUST) flying.shift();
    const a = chance(k, 11);
    const b = chance(k, 12);
    flying.push({
      p: [tip[0], tip[1] - 0.04, tip[2] + 0.06],
      v: [(a - 0.5) * 0.24, -0.1 - b * 0.24, (chance(k, 13) - 0.5) * 0.2],
      age: 0,
      life: 0.9 + a * 1.3,
      big: 4 + b * 7,
    });
  }

  // A few specks hang in the air from the start.
  for (let k = 0; k < 16; k++)
    flying.push({
      p: [chance(k, 21) * 1.5 - 0.35, chance(k, 22) * 1.25 - 0.35, chance(k, 23) * 1.2],
      v: [(chance(k, 24) - 0.5) * 0.03, -0.012 - chance(k, 25) * 0.03, 0],
      age: chance(k, 26) * 5,
      life: 8 + chance(k, 27) * 9,
      big: 4 + chance(k, 28) * 7,
    });

  function move(dt: number) {
    clock += dt;
    wait -= dt;
    if (wait < 0) {
      turn += 1;
      send(Math.floor(chance(turn, 31) * COUNT));
      wait = 0.12 + chance(turn, 32) * 0.3;
    }
    const reach = layout.wide * 0.62;
    fibres.forEach((f, i) => {
      const tip = tipOf(i);
      f.tip = tip;
      const k = 5 / (5 - tip[2]);
      const dx = hand.x - tip[0] * k;
      const dy = hand.y - tip[1] * k;
      const far = Math.hypot(dx, dy);
      const near = hand.on ? Math.exp(-((far / reach) ** 2)) : 0;
      // The air moves them a little, the hand a little more.
      const wind = Math.sin(clock * 0.62 + tip[0] * 2.2 + i * 0.13) * 0.022 * f.loose;
      const ax = (wind + dx * near * 0.42 + hand.vx * near * 0.09 - f.x) * 26 - f.vx * 5.4;
      const ay =
        (Math.sin(clock * 0.47 + i) * 0.008 + dy * near * 0.26 + hand.vy * near * 0.05 - f.y) * 26 -
        f.vy * 5.4;
      f.vx += ax * dt;
      f.vy += ay * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.rest -= dt;
      if (near > 0.5 && f.rest < 0) {
        send(i, 0.12);
        f.rest = 0.55 + chance(i + turn, 33) * 0.5;
      }
      f.flash *= Math.exp(-dt * 3.2);
      f.glow += (near * 0.75 - f.glow) * (1 - Math.exp(-dt * 6));
      for (let n = 0; n < 3; n++) {
        const was = f.pulses[n];
        if (was > 1.2) continue;
        f.pulses[n] = was + dt * (0.62 + was * 0.75);
        if (was < 1 && f.pulses[n] >= 1) {
          f.flash = 1;
          turn += 1;
          shed(tip, turn);
          if (near > 0.5) shed(tip, turn + 500);
        }
      }
    });
    hand.vx *= Math.exp(-dt * 7);
    hand.vy *= Math.exp(-dt * 7);
    for (let i = flying.length - 1; i >= 0; i--) {
      const s = flying[i];
      s.age += dt;
      for (const n of [0, 1, 2]) s.p[n] += s.v[n] * dt;
      s.p[0] += Math.sin(clock * 1.1 + s.big * 5) * 0.012 * dt;
      if (s.age < s.life) continue;
      flying.splice(i, 1);
      // The still ones come back somewhere else.
      if (s.life > 7) {
        turn += 1;
        const [x, y] = layout.path[3];
        flying.push({
          ...s,
          age: 0,
          p: [
            x + (chance(turn, 41) - 0.4) * 1.5,
            y + chance(turn, 42) * 1.3 + 0.05,
            chance(turn, 43),
          ],
        });
      }
    }
  }

  function full(p: ReturnType<typeof program>, map: WebGLTexture | null, x: number, y: number) {
    if (!gl) return;
    p.use();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.uniform1i(p.at("uMap"), 0);
    gl.uniform2f(p.at("uStep"), x, y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function draw() {
    if (!gl) return;
    fibres.forEach((f, i) => {
      live.set([f.x, f.y, 0, Math.min(1.35, f.glow + f.flash), ...f.pulses], i * 7);
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, drawn);
    gl.viewport(0, 0, width, height);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(empty);
    room.use();
    gl.uniform3fv(room.at("uDark"), colours.dark);
    gl.uniform3fv(room.at("uLit"), colours.lit);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    tube.use();
    gl.uniform3fv(tube.at("uPath"), layout.path.flat());
    gl.uniform3f(tube.at("uShape"), layout.tight, layout.wide, layout.thick);
    gl.uniform3fv(tube.at("uTip"), layout.path[3]);
    gl.uniform1f(tube.at("uSize"), layout.wide);
    gl.uniform1f(tube.at("uAspect"), aspect);
    gl.bindVertexArray(tubes);
    gl.bindBuffer(gl.ARRAY_BUFFER, liveBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, live);
    gl.drawElementsInstanced(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0, COUNT);

    flying.forEach((s, i) => {
      const light = Math.min(1, s.age * 3, (s.life - s.age) * 1.2);
      specks.set([...s.p, light, s.big], i * 5);
    });
    dust.use();
    gl.uniform1f(dust.at("uAspect"), aspect);
    gl.uniform1f(dust.at("uPixel"), (height / 900) * 1.25);
    gl.bindVertexArray(dusts);
    gl.bindBuffer(gl.ARRAY_BUFFER, dustBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, specks);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.drawArrays(gl.POINTS, 0, flying.length);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, drawn);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, scene.frame);
    gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    gl.bindVertexArray(empty);
    const [a, b] = small;
    gl.viewport(0, 0, a.w, a.h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, a.frame);
    full(bright, scene.map, 2 / width, 2 / height);
    for (const wide of [1, 2.2]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.frame);
      full(blur, a.map, wide / a.w, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, a.frame);
      full(blur, b.map, 0, wide / a.h);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    final.use();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, a.map);
    gl.uniform1i(final.at("uBloom"), 1);
    gl.uniform2f(final.at("uPx"), 1 / width, 1 / height);
    gl.uniform1f(final.at("uBlur"), height * 0.0155);
    full(final, scene.map, 0, 0);
  }

  // Start with light already on its way.
  for (let i = 0; i < 12; i++) fibres[(i * 17) % COUNT].pulses[0] = 0.16 + chance(i, 51) * 0.7;

  return {
    resize,
    draw,
    move,
    /** The pointer in the picture, from 0 to 1 both ways. */
    point(x: number, y: number) {
      const px = (x * 2 - 1) * aspect;
      const py = 1 - y * 2;
      if (hand.on) {
        hand.vx += (px - hand.x) * 6;
        hand.vy += (py - hand.y) * 6;
      }
      Object.assign(hand, { x: px, y: py, on: true });
    },
    leave() {
      hand.on = false;
    },
    /** A press sends light down every fibre, nearest first. */
    burst() {
      fibres.forEach((f, i) => {
        const far = Math.hypot(hand.x - f.tip[0], hand.y - f.tip[1]);
        send(i, Math.max(-1.2, 0.3 - far * 0.55));
      });
    },
    /** For slow computers: fewer pixels. */
    ease(top: number) {
      if (limit <= 0.75) return;
      limit = Math.max(0.75, Math.min(ratio, limit) * 0.8);
      resize(top);
    },
  };
}
