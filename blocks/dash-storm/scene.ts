import { at, FIRST, type Place } from "./places";
import { clouds, corner, glass, land, noise, scene } from "./shaders";

type Vec = [number, number, number];

/** Everything the picture depends on. It eases from one hour to the next. */
type Air = {
  hour: number;
  cover: number;
  rain: number;
  bolts: number;
  wind: number;
};

export const airAt = (p: Place, hour: number): Air => ({
  hour,
  cover: at(p.cloud, hour),
  rain: Math.min(1, Math.sqrt(at(p.rain, hour) / 12)),
  bolts: at(p.bolts, hour),
  wind: at(p.wind, hour) / 52,
});

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: Vec, b: Vec, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Vec;

/** Colours of the sky by height of the sun, then pulled towards violet under thick cloud. */
function lightAt(a: Air) {
  const high = Math.sin((Math.PI * (a.hour - 6.2)) / 14.3);
  const day = smooth(0.12, 0.62, high);
  const up = smooth(-0.24, 0.1, high);
  const night = 1 - up;
  const dark = smooth(0.55, 0.95, a.cover) * (0.28 + 0.72 * clamp(a.rain + a.bolts));

  let zenith = mix(mix([0.03, 0.045, 0.11], [0.16, 0.2, 0.36], up), [0.13, 0.3, 0.52], day);
  let rim = mix(mix([0.1, 0.13, 0.24], [0.9, 0.55, 0.42], up), [0.72, 0.78, 0.86], day);
  let sun = mix(mix([0.18, 0.21, 0.34], [1.05, 0.6, 0.44], up), [0.98, 0.9, 0.75], day);
  let fill = mix(mix([0.07, 0.09, 0.17], [0.34, 0.29, 0.4], up), [0.42, 0.5, 0.64], day);
  zenith = mix(zenith, mix([0.03, 0.04, 0.09], [0.3, 0.32, 0.56], up), dark * 0.9);
  rim = mix(rim, mix([0.08, 0.1, 0.18], [0.86, 0.66, 0.6], up), dark * 0.85);
  sun = mix(sun, mix([0.13, 0.15, 0.25], [1.6, 1.26, 1.12], up), dark * 0.8);
  fill = mix(fill, mix([0.05, 0.07, 0.13], [0.3, 0.33, 0.56], up), dark * 0.85);
  const warm = mix(mix([0.13, 0.15, 0.26], [1.1, 0.5, 0.3], up), [0.55, 0.5, 0.36], day);
  const glow = mix(warm, mix([0.06, 0.07, 0.13], [1.0, 0.62, 0.46], up), dark);

  // From the left edge in the morning to the right edge at night; the storm lets it in from the right.
  const turn = ((a.hour - 13.3) / 8.5) * 0.82;
  const side = turn + (0.62 - turn) * dark;
  const lift = Math.max(high, night > 0.6 ? 0.42 : 0.03) * (0.85 - 0.4 * dark);
  const reach = 1 / Math.hypot(side, lift, 0.8);
  return {
    zenith,
    rim,
    sun,
    fill,
    glow,
    dark,
    night: night * (1 - a.cover * 0.8),
    // Clouds are lit from the side and a little from behind you, so their folds show.
    lamp: [(side || 0.1) / 1.05, 0.62 / 1.05, -0.5 / 1.05] as Vec,
    way: [side * reach, lift * reach, 0.8 * reach] as Vec,
  };
}

type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type Program = { run: WebGLProgram; at: (n: string) => WebGLUniformLocation | null };

export type Weather = {
  /** `feet` is how far below the horizon the first words stand; the field is in shade from there. */
  resize: (w: number, h: number, horizon: number, feet: number) => void;
  /** Eases to this weather. `now` jumps. */
  set: (p: Place, hour: number, now?: boolean) => void;
  play: (on: boolean) => void;
  stop: () => void;
};

export function weather(canvas: HTMLCanvasElement, calm: boolean, ready: () => void) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const deep = !!(
    gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float")
  );

  const compile = (kind: number, text: string) => {
    const sh = gl.createShader(kind) as WebGLShader;
    gl.shaderSource(sh, text);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost())
      throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
    return sh;
  };
  const program = (text: string): Program => {
    const run = gl.createProgram() as WebGLProgram;
    gl.attachShader(run, compile(gl.VERTEX_SHADER, corner));
    gl.attachShader(run, compile(gl.FRAGMENT_SHADER, text));
    gl.bindAttribLocation(run, 0, "p");
    gl.linkProgram(run);
    const known = new Map<string, WebGLUniformLocation | null>();
    return {
      run,
      at: (n) => {
        if (!known.has(n)) known.set(n, gl.getUniformLocation(run, n));
        return known.get(n) ?? null;
      },
    };
  };

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const pNoise = program(noise);
  const pClouds = program(clouds);
  const pLand = program(land);
  const pScene = program(scene);
  const pGlass = program(glass);

  const target = (w: number, h: number, fine: boolean, mips = false): Target => {
    const tex = gl.createTexture() as WebGLTexture;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (fine && deep)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer() as WebGLFramebuffer;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fbo, w, h };
  };
  const drop = (t?: Target) => {
    if (!t) return;
    gl.deleteTexture(t.tex);
    gl.deleteFramebuffer(t.fbo);
  };

  // A block of noise that repeats, made once on the card.
  const SIZE = 64;
  const block = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, block);
  gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA8, SIZE, SIZE, SIZE);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const press = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, press);
  // biome-ignore lint/correctness/useHookAtTopLevel: this is WebGL, not React
  gl.useProgram(pNoise.run);
  gl.viewport(0, 0, SIZE, SIZE);
  gl.uniform1f(pNoise.at("uSize"), SIZE);
  for (let z = 0; z < SIZE; z++) {
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, block, 0, z);
    gl.uniform1f(pNoise.at("uSlice"), z);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  gl.deleteFramebuffer(press);

  let w = 0;
  let h = 0;
  let horizon = 0;
  let focal = 0;
  let feet = 100;
  let sharp = 1;
  let ground: Target | undefined;
  let whole: Target | undefined;
  let sky: [Target, Target] | undefined;
  let painted = 0;
  let frames = 0;
  let time = 30;
  let last = 0;
  let id = 0;
  let on = false;
  let told = false;
  let slow = 0;
  let detail = 1;
  let settle = 0;
  let spin = 0.5;
  let air: Air | undefined;
  let want: Air | undefined;
  const drift: Vec = [3.1, 0, 1.4];
  const strike = { x: 0.44, seed: 4.2, age: 9, wait: 1.1, power: 0 };

  const use = (p: Program, to: Target | null) => {
    // biome-ignore lint/correctness/useHookAtTopLevel: this is WebGL, not React
    gl.useProgram(p.run);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to?.fbo ?? null);
    gl.viewport(0, 0, to?.w ?? canvas.width, to?.h ?? canvas.height);
    gl.uniform2f(p.at("uSize"), to?.w ?? canvas.width, to?.h ?? canvas.height);
    gl.uniform2f(p.at("uView"), w, h);
    gl.uniform1f(p.at("uHorizon"), horizon);
    gl.uniform1f(p.at("uFocal"), focal);
    gl.uniform1f(p.at("uTime"), time);
  };
  const tex = (p: Program, name: string, unit: number, t?: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(t ? gl.TEXTURE_2D : gl.TEXTURE_3D, t ?? block);
    gl.uniform1i(p.at(name), unit);
  };
  const v3 = (p: Program, name: string, v: Vec) => gl.uniform3f(p.at(name), ...v);
  const f = (p: Program, name: string, v: number) => gl.uniform1f(p.at(name), v);
  const fill = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

  const makeSky = () => {
    for (const t of sky ?? []) drop(t);
    const cw = Math.round(Math.min(w * 0.55, 860) * detail);
    const ch = Math.round((cw / w) * h);
    sky = [target(cw, ch, true), target(cw, ch, true)];
    frames = 0;
  };

  const resize = (nw: number, nh: number, nHorizon: number, nFeet: number) => {
    feet = nFeet;
    if (!nw || !nh || (nw === w && nh === h && Math.abs(nHorizon - horizon) < 1)) return;
    w = nw;
    h = nh;
    horizon = nHorizon;
    focal = Math.max(horizon * 1.9, w * 0.8);
    sharp = Math.min(devicePixelRatio, 1.5, Math.sqrt(2.6e6 / (w * h)));
    canvas.width = Math.round(w * sharp);
    canvas.height = Math.round(h * sharp);
    drop(ground);
    drop(whole);
    ground = target(canvas.width, canvas.height, false);
    whole = target(canvas.width, canvas.height, false, true);
    painted = 0;
    settle = 26;
    makeSky();
    wake();
  };

  /** The land takes a while, so it is painted in strips over a few frames. */
  const STRIPS = 10;
  const paintLand = () => {
    if (!ground || painted >= STRIPS) return;
    use(pLand, ground);
    f(pLand, "uScale", sharp);
    const from = Math.floor((ground.h * painted) / STRIPS);
    const to = Math.ceil((ground.h * (painted + 1)) / STRIPS);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, from, ground.w, to - from);
    fill();
    gl.disable(gl.SCISSOR_TEST);
    painted++;
  };

  const draw = (dt: number) => {
    if (!air || !want || !sky || !whole || !ground) return;
    const soft = dt ? 1 - Math.exp(-dt * 4.5) : 1;
    let moving = 0;
    for (const k of Object.keys(air) as (keyof Air)[]) {
      const gap = want[k] - air[k];
      moving = Math.max(moving, Math.abs(gap) * (k === "hour" ? 0.4 : 1));
      air[k] += gap * soft;
    }
    time += dt;
    spin += dt * (0.12 + air.wind * 2.3);
    const blow = 0.02 + air.wind * 0.13;
    drift[0] -= blow * dt;
    drift[1] -= dt * 0.006;
    drift[2] += blow * dt * 0.35;

    // One strike, a second softer beat, then a long wait: never more than two flashes in a second.
    strike.age += dt;
    if (calm) strike.power = air.bolts > 0.3 ? 0.8 : 0;
    else {
      const a = strike.age;
      strike.power = Math.exp(-a * 5.5) + (a > 0.42 ? 0.55 * Math.exp(-(a - 0.42) * 3.2) : 0);
      if (strike.age > strike.wait && air.bolts > 0.12 && Math.random() < air.bolts + 0.2) {
        strike.age = 0;
        strike.wait = 3.4 + Math.random() * 4.5;
        strike.seed = Math.random() * 90;
        strike.x = 0.36 + Math.random() * 0.36;
        strike.power = 1;
      }
    }
    const flash = strike.power * clamp(air.bolts * 1.6);
    const boltX = strike.x * w;

    const l = lightAt(air);
    const past = sky[frames % 2];
    const next = sky[(frames + 1) % 2];
    use(pClouds, next);
    tex(pClouds, "uNoise", 0);
    tex(pClouds, "uPast", 1, past.tex);
    f(pClouds, "uTurn", frames % 64);
    f(pClouds, "uKeep", frames < 2 ? 0 : calm ? 1 - 1 / Math.min(frames, 24) : 0.86);
    f(pClouds, "uCover", -0.22 + 1.08 * Math.min(air.cover, 0.61 + 0.04 * air.rain));
    f(pClouds, "uDark", l.dark);
    f(pClouds, "uFlash", flash);
    v3(pClouds, "uSun", l.way);
    v3(pClouds, "uLamp", l.lamp);
    v3(pClouds, "uSunlight", l.sun);
    v3(pClouds, "uSkylight", l.fill);
    v3(pClouds, "uHaze", l.rim);
    v3(pClouds, "uDrift", drift);
    v3(pClouds, "uBolt", [((boltX - w / 2) / focal) * 7, 1.6, 7]);
    fill();
    frames++;
    paintLand();

    use(pScene, whole);
    tex(pScene, "uNoise", 0);
    tex(pScene, "uClouds", 1, next.tex);
    tex(pScene, "uLand", 2, ground.tex);
    f(pScene, "uRain", air.rain);
    f(pScene, "uWind", air.wind);
    f(pScene, "uFlash", flash);
    f(pScene, "uDark", l.dark);
    f(pScene, "uCover", air.cover);
    f(pScene, "uNight", l.night);
    f(pScene, "uSeed", strike.seed);
    f(pScene, "uBoltX", boltX);
    f(pScene, "uSpin", spin);
    f(pScene, "uBlink", calm ? 1 : 0.5 + 0.5 * Math.sin(time * 2.4));
    f(pScene, "uMill", w < 700 ? 1.5 : 1);
    v3(pScene, "uSun", l.way);
    v3(pScene, "uZenith", l.zenith);
    v3(pScene, "uRim", l.rim);
    v3(pScene, "uGlow", l.glow);
    v3(pScene, "uSunlight", l.sun);
    v3(pScene, "uSkylight", l.fill);
    v3(pScene, "uDrift", drift);
    fill();

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, whole.tex);
    gl.generateMipmap(gl.TEXTURE_2D);
    use(pGlass, null);
    tex(pGlass, "uScene", 0, whole.tex);
    f(pGlass, "uRain", air.rain);
    f(pGlass, "uFeet", feet);
    f(pGlass, "uShade", 0.55 + 0.45 * smooth(0, 0.4, 1 - l.dark));
    fill();

    if (!told && painted >= STRIPS && frames > 8) {
      told = true;
      ready();
    }
    if (moving > 0.003) settle = Math.max(settle, 26);
  };

  const tick = (now: number) => {
    const gap = (now - last) / 1000 || 0.016;
    last = now;
    // A machine that cannot keep up gets smaller clouds, twice at most.
    slow = slow * 0.95 + (gap > 0.026 && gap < 0.4 ? 0.05 : 0);
    if (told && slow > 0.7 && detail > 0.5) {
      detail *= 0.7;
      slow = 0;
      makeSky();
    }
    draw(calm ? 0 : Math.min(0.04, gap));
    if (calm) settle--;
    id = on && (!calm || settle > 0) ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (!on || id) return;
    last = performance.now();
    id = requestAnimationFrame(tick);
  };

  const api: Weather = {
    resize,
    set: (p, hour, now) => {
      want = airAt(p, clamp(hour, FIRST, 22));
      if (!air || now) air = { ...want };
      if (calm) frames = 0;
      settle = 30;
      wake();
    },
    play: (next) => {
      on = next;
      if (on) wake();
      else {
        cancelAnimationFrame(id);
        id = 0;
      }
    },
    stop: () => {
      on = false;
      cancelAnimationFrame(id);
      drop(ground);
      drop(whole);
      for (const t of sky ?? []) drop(t);
      gl.deleteTexture(block);
      gl.deleteBuffer(quad);
      for (const p of [pNoise, pClouds, pLand, pScene, pGlass]) gl.deleteProgram(p.run);
    },
  };
  return api;
}
