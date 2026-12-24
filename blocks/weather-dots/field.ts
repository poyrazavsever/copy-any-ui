import { isNight, type Kind, type Week } from "./data";

/** Everything the dots know about the weather. Each number eases on its own, so skies blend. */
export type Air = {
  cloud: number;
  shade: number;
  sun: number;
  rain: number;
  snow: number;
  wind: number;
  fog: number;
  night: number;
  /** Where sun and moon stand on their way across, 0 to 1. */
  arc: number;
};

const skies: Record<Kind, Partial<Air>> = {
  clear: { sun: 1 },
  partly: { sun: 0.9, cloud: 0.62 },
  cloud: { cloud: 1 },
  rain: { cloud: 1, shade: 0.45, rain: 1, wind: 0.12 },
  snow: { cloud: 0.94, shade: 0.2, snow: 1 },
  wind: { wind: 1 },
  fog: { fog: 1 },
};

export function airAt(week: Week, h: number): Air {
  const { rise, set } = week;
  const time = h % 24;
  const night = isNight(week, h);
  const dark = 24 - (set - rise);
  const arc = night ? ((time - set + 24) % 24) / dark : (time - rise) / (set - rise);
  return {
    cloud: 0,
    shade: 0,
    sun: 0,
    rain: 0,
    snow: 0,
    wind: 0,
    fog: 0,
    ...skies[week.kinds[h]],
    night: night ? 1 : 0,
    arc,
  };
}

/** Puffs of the cloud, front to back: x from the middle, y up from the flat bottom, radius. */
const puffs = [
  [0.374, 0.13, 0.13],
  [0.214, 0.232, 0.112],
  [0, 0.27, 0.17],
  [-0.18, 0.24, 0.142],
  [-0.29, 0.185, 0.125],
  [-0.385, 0.118, 0.118],
];

const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const ramp = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
function noise(x: number, y: number) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = ramp(0, 1, x - i);
  const v = ramp(0, 1, y - j);
  const at = (a: number, b: number) => hash(a * 1.31 + b * 57.7);
  const top = at(i, j) * (1 - u) + at(i + 1, j) * u;
  return top * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}

export type Room = {
  w: number;
  h: number;
  /** The free space between the words above and the hours below. */
  top: number;
  bottom: number;
  /** Words the dots keep clear of. */
  words: { x: number; y: number; w: number; h: number }[];
};

const FLOATS = 6;

/** A grid of dots, each on its own spring. Brightness is only ever size, as in print. */
export function dotField(paint: Painter) {
  let room: Room = { w: 1, h: 1, top: 0, bottom: 1, words: [] };
  let cols = 0;
  let rows = 0;
  let pitch = 16;
  let size = 100;
  let baseY = 0;
  let clear = new Float32Array(0);
  let push = new Float32Array(0);
  let glow = new Float32Array(0);
  let data = new Float32Array(0);
  let flakes = new Float32Array(0);
  const round = new Float32Array(puffs.length * 3 + 3);

  /** The words change length with the weather, and the dots move out of their way. */
  const spare = () => {
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = i * pitch;
        const y = j * pitch;
        let c = 1 - ramp(room.bottom - pitch * 2, room.bottom + pitch * 1.5, y);
        for (const b of room.words) {
          const dx = Math.max(b.x - x, 0, x - b.x - b.w);
          const dy = Math.max(b.y - y, 0, y - b.y - b.h);
          c *= ramp(pitch * 1.4, pitch * 3.6, Math.hypot(dx, dy));
        }
        clear[j * cols + i] = c;
      }
  };

  const resize = (next: Room, dpr: number) => {
    const same =
      cols > 0 &&
      next.w === room.w &&
      next.h === room.h &&
      next.top === room.top &&
      next.bottom === room.bottom;
    room = next;
    if (same) return spare();
    const free = room.bottom - room.top;
    size = Math.min(room.w * (room.w < 700 ? 0.88 : 0.68), free * 1.95, 1500);
    pitch = Math.max(6.5, size / 54);
    cols = Math.ceil(room.w / pitch) + 1;
    rows = Math.ceil(room.h / pitch) + 1;
    const n = cols * rows;
    clear = new Float32Array(n);
    spare();
    push = new Float32Array(n * 4);
    glow = new Float32Array(n);
    flakes = new Float32Array(n);
    data = new Float32Array(n * FLOATS);
    paint.resize(room.w, room.h, dpr);
  };

  const draw = (
    air: Air,
    t: number,
    dt: number,
    hand: { x: number; y: number; vx: number; vy: number; breath: number },
    drag: number,
  ) => {
    const mid = room.w / 2;
    const free = room.bottom - room.top;
    const wet = Math.max(air.rain, air.snow);
    const tall = 0.44 * size * (1 - wet * 0.2);
    // Under rain and snow the cloud moves up to leave them room.
    baseY = room.top + free / 2 + tall * 0.5 - wet * free * 0.17 + Math.sin(t * 0.5) * pitch * 0.35;
    baseY += (1 - ramp(0.3, 0.9, air.cloud)) * free * 0.12;
    const drift =
      Math.sin(t * 0.23) * size * 0.012 +
      air.sun * air.cloud * size * 0.1 * (room.w < 700 ? 0.4 : 1);
    const cx = mid + drift;
    const span = size * (0.62 + 0.38 * air.cloud) * (1 - wet * 0.2);

    puffs.forEach(([px, py, pr], i) => {
      // They swell one after another and roll in from the side.
      const grown = ramp(i * 0.05, 0.5 + i * 0.05, air.cloud);
      const breathe = 1 + Math.sin(t * 0.6 + i * 1.9) * 0.025;
      round[i * 3] = cx + (px + (1 - grown) * (px > 0 ? 0.3 : -0.3)) * span;
      round[i * 3 + 1] = baseY - py * span * (0.4 + 0.6 * grown);
      round[i * 3 + 2] = pr * span * grown * breathe;
    });
    const body = ramp(0.2, 0.6, air.cloud);
    const last = puffs.length * 3;
    round[last] = cx - 0.385 * span * body;
    round[last + 1] = cx + 0.374 * span * body;
    round[last + 2] = 0.19 * span * body;

    const disc = size * (air.night > 0.5 ? 0.15 : 0.185);
    const arc = clamp(air.arc, 0.04, 0.96);
    const reach = Math.min(size * 0.42, room.w / 2 - disc * 0.8);
    const sunX = mid + (arc * 2 - 1) * reach - air.cloud * air.sun * size * 0.05;
    const sunY =
      room.top + free * (0.5 + (arc * 2 - 1) ** 2 * 0.16) - air.cloud * air.sun * size * 0.1;
    const edge = 1 + (pitch * 0.55) / disc;
    const day = air.sun * (1 - air.night);
    const moon = air.night * clamp(air.sun);
    const stars = air.night * (1 - air.fog) * (1 - wet);

    flakes.fill(0);
    if (air.snow > 0.02) {
      const count = Math.round((span * free * 0.5) / pitch ** 2 / 13);
      const from = (baseY - pitch) / pitch;
      const fall = room.bottom / pitch - from;
      for (let k = 0; k < count; k++) {
        const pace = 0.05 + hash(k) * 0.06;
        const way = (t * pace + hash(k + 500)) % 1;
        const fx =
          (cx + (hash(k + 90) - 0.5) * span * 1.02) / pitch +
          Math.sin(t * 0.7 + k * 2.1) * 1.3 +
          (way - 0.3) * air.wind * 9;
        const fy = from + way * fall;
        const i = Math.floor(fx);
        const j = Math.floor(fy);
        if (i < 0 || j < 0 || i >= cols - 1 || j >= rows - 1) continue;
        const u = fx - i;
        const v = fy - j;
        const b = air.snow * (0.3 + hash(k + 7) * 0.5);
        const o = j * cols + i;
        flakes[o] += b * (1 - u) * (1 - v);
        flakes[o + 1] += b * u * (1 - v);
        flakes[o + cols] += b * (1 - u) * v;
        flakes[o + cols + 1] += b * u * v;
      }
    }

    const wide = Math.max(90, size * 0.17);
    const still = dt === 0;
    const soft = still ? 1 : 1 - Math.exp(-dt * 16);
    for (let j = 0, n = 0, o = 0; j < rows; j++) {
      const y = j * pitch;
      for (let i = 0; i < cols; i++, n++, o += FLOATS) {
        const x = i * pitch;
        const c = clear[n];
        let v = 0;
        let puff = 0;
        let cut = 0;

        if (air.cloud > 0.01 && y < baseY + 1) {
          for (let k = 0; k < puffs.length; k++) {
            const r = round[k * 3 + 2];
            if (r < 1) continue;
            const nx = (x - round[k * 3]) / r;
            const ny = (round[k * 3 + 1] - y) / r;
            const d = nx * nx + ny * ny;
            if (d > (1 + (pitch * 0.55) / r) ** 2) continue;
            // Light from the upper right, as if every puff were a ball.
            const nz = Math.sqrt(Math.max(0, 1 - d));
            puff = 0.14 + 0.52 * clamp(nx * 0.42 + ny * 0.5 + nz * 0.66);
            break;
          }
          if (!puff && x > round[last] && x < round[last + 1] && y > baseY - round[last + 2])
            puff = 0.34;
          if (puff) {
            const ex = (x - cx) / span;
            const ey = (baseY - y) / span;
            puff *=
              0.04 + air.sun * 0.3 + (1.16 - air.sun * 0.3) * ramp(-0.5, 0.16, ex + ey * 0.12);
            puff *= 0.5 + 0.62 * ramp(0, 0.2, ey);
            puff *= 0.78 + 0.5 * noise(x / 60 + t * 0.12, y / 60 + t * 0.03);
            // Two sizes in turn, the grain of a newspaper picture.
            if ((i + j) & 1) puff *= 0.86;
            puff *= 1 - air.shade * 0.62;
            puff = Math.min(1, puff * 1.12);
          }
        }

        if (!puff) {
          if (day > 0.01) {
            const d = Math.hypot(x - sunX, y - sunY) / disc;
            if (d < edge) {
              v = Math.max(v, day * (0.86 - 0.4 * d * d));
              if (day > 0.5) cut = 2;
            } else {
              const a = Math.atan2(y - sunY, x - sunX);
              const beat = 0.5 + 0.5 * Math.sin(d * 4.6 - t * 1.5);
              const ray = 0.72 + 0.28 * Math.sin(a * 16 + t * 0.35);
              v = Math.max(
                v,
                day * 0.56 * Math.exp((1 - d) * 1.25) * (0.35 + 0.65 * beat) * ray - 0.035,
              );
            }
          }
          if (moon > 0.01) {
            const dx = (x - sunX) / disc;
            const dy = (y - sunY) / disc;
            const d = Math.hypot(dx, dy);
            if (d < edge) {
              const bite = Math.hypot(dx + 0.52, dy + 0.2) - 0.94;
              const crater = 0.68 + 0.5 * noise(dx * 4.2 + 3, dy * 4.2);
              if (bite > -pitch / disc / 2) {
                v = Math.max(v, moon * crater * (0.3 + 0.62 * ramp(-0.1, 0.45, bite)));
                if (moon > 0.5) cut = 3;
              } else v = Math.max(v, moon * 0.035);
            }
          }
          if (
            stars > 0.01 &&
            cut !== 3 &&
            Math.hypot(x - sunX, y - sunY) > disc * 1.1 &&
            hash(n + 3) > 0.976
          ) {
            const shine = 0.5 + 0.5 * Math.sin(t * (0.6 + hash(n)) + n);
            v = Math.max(v, stars * (0.04 + 0.3 * shine * hash(n + 9)));
          }
          if (air.fog > 0.01) {
            const height = ramp(room.top - pitch * 3, room.top + free * 0.4, y);
            const bank = noise(
              x / (size * 0.24) + t * 0.1 * (j % 2 ? 1 : 0.7),
              y / (pitch * 3.1) + 4,
            );
            const veil = noise(x / (size * 0.5) - t * 0.05, y / (size * 0.16) + t * 0.02);
            v = Math.max(v, air.fog * height * ramp(0.28, 0.95, bank * 0.62 + veil * 0.5) * 0.62);
          }
          if (air.wind > 0.2) {
            const force = ramp(0.2, 1, air.wind);
            for (let k = 0; k < 6; k++) {
              const at =
                room.top +
                free * (0.1 + k * 0.155) +
                Math.sin(x / (size * 0.2) - t * 1.1 + k * 1.7) * size * 0.026;
              const off = Math.abs(y - at) / pitch;
              if (off > 1.7) continue;
              const long = size * (0.9 + hash(k) * 0.6);
              const run = ((x - t * size * (0.42 + hash(k + 4) * 0.3)) / long + hash(k + 8)) % 1;
              const pos = run < 0 ? run + 1 : run;
              const gust = ramp(0.25, 0.86, pos) * (1 - ramp(0.93, 0.98, pos));
              v = Math.max(v, force * gust * (1 - off / 1.75) * 0.95);
            }
          }
          if (air.rain > 0.02 && y > baseY - pitch) {
            const lean = Math.round((y - baseY) / pitch / 6);
            const col = i + lean;
            const lane = hash(col + 40);
            const inside = Math.abs((x + lean * pitch - cx) / span);
            if (inside < 0.47 && lane < 0.3 + air.rain * 0.4) {
              const drop = 9 + Math.floor(hash(col + 60) * 9);
              const down = (y - baseY) / pitch;
              let tail = (t * (13 + hash(col) * 9) + hash(col + 80) * 40 - down) % drop;
              if (tail < 0) tail += drop;
              if (tail < 4.5) v = Math.max(v, air.rain * (0.72 - tail * 0.155));
            }
          }
          if (air.snow > 0.02) {
            v = Math.max(v, Math.min(0.8, flakes[n]));
            const hill =
              (1.6 + 1.5 * Math.sin((x / size) * 5.2 + 1) + noise(x / 90, 2) * 1.6) * air.snow;
            const deep = (y - room.bottom) / pitch + hill + 1.4;
            const side = 1 - ramp(0.4, 0.62, Math.abs((x - cx) / span));
            if (deep > 0) v = Math.max(v, side * Math.min(0.66, 0.16 + deep * 0.17));
          }
        }

        const want = (puff || v) * c;
        glow[n] += (want - glow[n]) * soft;

        const p = n * 4;
        if (!still) {
          const dx = x + push[p] - hand.x;
          const dy = y + push[p + 1] - hand.y;
          const d = Math.hypot(dx, dy) || 1;
          let fx = drag * (0.5 + hash(n)) * 60;
          let fy = 0;
          if (d < wide && hand.breath > 0.01) {
            const f = (1 - d / wide) ** 2 * hand.breath;
            fx += (dx / d) * f * 5200 + hand.vx * f * 2.4;
            fy += (dy / d) * f * 5200 + hand.vy * f * 2.4;
          }
          push[p + 2] += (fx - push[p] * 95 - push[p + 2] * 8.5) * dt;
          push[p + 3] += (fy - push[p + 1] * 95 - push[p + 3] * 8.5) * dt;
          push[p] += push[p + 2] * dt;
          push[p + 1] += push[p + 3] * dt;
        }
        data[o] = x + push[p];
        data[o + 1] = y + push[p + 1];
        data[o + 2] = push[p];
        data[o + 3] = push[p + 1];
        data[o + 4] = Math.sqrt(Math.max(0, glow[n])) * pitch * 0.71;
        // A dot that was cloud stays inside the outline until it has faded.
        data[o + 5] = puff ? 1 : cut || (glow[n] > want + 0.02 ? data[o + 5] : 0);
      }
    }
    paint.draw(data, cols * rows, round, baseY + pitch * 0.4, [sunX, sunY, disc]);
  };

  return { resize, draw };
}

export type Painter = {
  resize: (w: number, h: number, dpr: number) => void;
  draw: (data: Float32Array, n: number, round: Float32Array, base: number, disc: number[]) => void;
};

const vert = `
attribute vec2 at, off; attribute vec2 dot_;
uniform vec2 room; uniform float dpr;
varying vec2 home; varying float r, puff;
void main() {
  r = dot_.x; puff = dot_.y; home = at - off;
  gl_Position = vec4(at / room * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  gl_PointSize = (r * 2. + 2.) * dpr;
  if (r < .25) gl_Position.x = 9.;
}`;
const frag = `
precision highp float;
uniform vec3 puffs[${puffs.length}]; uniform vec3 body; uniform float base, dpr; uniform vec3 ink, disc;
varying vec2 home; varying float r, puff;
void main() {
  vec2 p = (gl_PointCoord - .5) * (r * 2. + 2.);
  float a = clamp((r - length(p)) * dpr + .5, 0., 1.);
  if (puff > 1.5) {
    vec2 q = home + p - disc.xy;
    float d = length(q) - disc.z;
    if (puff > 2.5) d = max(d, .94 * disc.z - length(q + vec2(.52, .2) * disc.z));
    a *= clamp(.5 - d * dpr, 0., 1.);
  } else if (puff > .5) {
    // The outline of the cloud cuts through the dots.
    vec2 q = home + p;
    float d = max(max(body.x - q.x, q.x - body.y), base - body.z - q.y);
    for (int i = 0; i < ${puffs.length}; i++) d = min(d, distance(q, puffs[i].xy) - puffs[i].z);
    d = max(d, q.y - base);
    a *= clamp(.5 - d * dpr, 0., 1.);
  }
  gl_FragColor = vec4(ink * a, a);
}`;

export function painterFor(canvas: HTMLCanvasElement, ink: string): Painter {
  const gl = canvas.getContext("webgl", { antialias: false });
  let ratio = 1;
  const fit = (w: number, h: number, dpr: number) => {
    ratio = dpr;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  };
  if (!gl) {
    const pen = canvas.getContext("2d");
    return {
      resize: fit,
      draw(data, n) {
        if (!pen) return;
        pen.setTransform(ratio, 0, 0, ratio, 0, 0);
        pen.clearRect(0, 0, canvas.width, canvas.height);
        pen.fillStyle = ink;
        for (let i = 0; i < n * FLOATS; i += FLOATS) {
          if (data[i + 4] < 0.25) continue;
          pen.beginPath();
          pen.arc(data[i], data[i + 1], data[i + 4], 0, 7);
          pen.fill();
        }
      },
    };
  }

  const program = gl.createProgram() as WebGLProgram;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type) as WebGLShader;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  ["at", "off", "dot_"].forEach((name, i) => {
    const place = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, 2, gl.FLOAT, false, FLOATS * 4, i * 8);
  });
  const u = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    room: u("room"),
    dpr: u("dpr"),
    puffs: u("puffs"),
    body: u("body"),
    base: u("base"),
    ink: u("ink"),
    disc: u("disc"),
  };
  gl.uniform3fv(
    at.ink,
    [1, 3, 5].map((i) => Number.parseInt(ink.slice(i, i + 2), 16) / 255),
  );
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return {
    resize(w, h, dpr) {
      fit(w, h, dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.room, w, h);
      gl.uniform1f(at.dpr, dpr);
    },
    draw(data, n, round, base, disc) {
      gl.uniform3fv(at.disc, disc);
      gl.uniform3fv(at.puffs, round.subarray(0, puffs.length * 3));
      gl.uniform3fv(at.body, round.subarray(puffs.length * 3));
      gl.uniform1f(at.base, base);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, n);
    },
  };
}
