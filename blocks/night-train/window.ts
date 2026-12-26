/*
 * The view from the berth. The land is drawn into a picture of its own, then the compartment is
 * painted around it. The train has a speed in metres a second, and every layer of the land moves
 * past at exactly the pace its distance asks for.
 */
import { clamp, DAWN, DUSK, type Night, nightAt } from "./night";
import { makeRain } from "./rain";
import { drawn, linked } from "./ready";
import { dropFrag, dropVert, fullVert, landFrag, roomFrag } from "./shaders";

/** Metres to each layer of the land. The window shows 0.8 m of height for every metre of distance. */
const DEPTHS = [20000, 5000, 1600, 450, 110, 9];
const VIEW = 0.8;
const SPEED = 23;
/** Seconds without a hand before the train waits at a signal and the page comes to rest. */
const PATIENCE = 40;

type Hooks = {
  live: () => void;
  /** Called with every step of the glide through the night. */
  hour: (h: number) => void;
  blind: (at: number) => void;
};
export type Station = { at: number; name: string };

const linear = (hex: string) => {
  const n = Number.parseInt(hex.trim().slice(1), 16);
  return [16, 8, 0].map((s) => (((n >> s) & 255) / 255) ** 2.2);
};

/** One moth, wings open, in a box from -1 to 1. */
export const MOTH =
  "M0-.5C.1-.72.24-.86.4-.92.34-.78.22-.6.13-.42.42-.62.78-.66 1-.5.98-.16.78.12.46.16.62.3.6.56.38.72.2.6.1.36.07.12L0 .62-.07.12C-.1.36-.2.6-.38.72-.6.56-.62.3-.46.16-.78.12-.98-.16-1-.5-.78-.66-.42-.62-.13-.42-.22-.6-.34-.78-.4-.92-.24-.86-.1-.72 0-.5Z";

export function makeWindow(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  start: { hour: number; stations: Station[] },
  hooks: Hooks,
) {
  const found = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!found) return null;
  const gl = found;
  if (!gl.getExtension("EXT_color_buffer_float")) return null;
  gl.getExtension("OES_texture_float_linear");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const css = getComputedStyle(host);
  const value = (n: string) => css.getPropertyValue(n).trim();

  const build = (vs: string, fs: string) => {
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
  const land = build(fullVert, landFrag);
  const wet = build(dropVert, dropFrag);
  const room = build(fullVert, roomFrag);
  const places = new Map<WebGLProgram, Map<string, WebGLUniformLocation | null>>();
  let now: WebGLProgram = land;
  const enter = (p: WebGLProgram) => {
    now = p;
    gl.useProgram.call(gl, p);
  };
  const at = (n: string) => {
    const m = places.get(now) ?? new Map<string, WebGLUniformLocation | null>();
    places.set(now, m);
    if (!m.has(n)) m.set(n, gl.getUniformLocation(now, n));
    return m.get(n) ?? null;
  };
  const one = (n: string, v: number) => gl.uniform1f(at(n), v);
  const two = (n: string, v: number[]) => gl.uniform2f(at(n), v[0], v[1]);
  const three = (n: string, v: number[]) => gl.uniform3f(at(n), v[0], v[1], v[2]);

  /* One triangle that covers everything, and one square for each drop. */
  const full = gl.createVertexArray();
  gl.bindVertexArray(full);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const squares = gl.createVertexArray();
  gl.bindVertexArray(squares);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const many = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, many);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(1, 1);

  const picture = () => {
    const tex = gl.createTexture();
    const fbo = gl.createFramebuffer();
    return { tex, fbo, w: 0, h: 0 };
  };
  const view = picture();
  const drops = picture();
  const shape = (
    p: ReturnType<typeof picture>,
    w: number,
    h: number,
    mips: boolean,
    float: boolean,
  ) => {
    if (p.w === w && p.h === h) return;
    p.w = w;
    p.h = h;
    gl.bindTexture(gl.TEXTURE_2D, p.tex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      float ? gl.R11F_G11F_B10F : gl.RGBA8,
      w,
      h,
      0,
      float ? gl.RGB : gl.RGBA,
      float ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
      null,
    );
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, p.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, p.tex, 0);
  };

  /* Words and cloth are drawn with the page's own font. */
  const paper = document.createElement("canvas");
  const pen = paper.getContext("2d");
  const board = gl.createTexture();
  const cloth = gl.createTexture();
  const send = (tex: WebGLTexture, wrap: number) => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  };
  if (pen) {
    paper.width = paper.height = 256;
    pen.translate(128, 132);
    pen.scale(40, 40);
    pen.fill(new Path2D(MOTH));
    send(cloth, gl.REPEAT);
  }
  let written = "";
  const write = (name: string) => {
    if (!pen || written === name) return;
    written = name;
    paper.width = 1024;
    paper.height = 198;
    pen.font = `400 104px ${css.fontFamily}`;
    pen.fontStretch = "expanded";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillStyle = "#fff";
    pen.fillText(name, 512, 104, 940);
    send(board, gl.CLAMP_TO_EDGE);
  };

  /* ---------- state ---------- */
  let hour = start.hour;
  let goal = start.hour;
  let speed = SPEED;
  let rush = 0;
  const way = DEPTHS.map((d, i) => [0.4, 2.2, 5.3, 1.2, 3.4, 1][i] + 0 * d);
  let stopAt: Station | null = null;
  /** Metres to the platform sign: positive ahead, negative behind. */
  let ahead = 1e4;
  let brake = { v: 0, way: 1 };
  let blind = 0;
  let pull = 0;
  let blindSpeed = 0;
  let flutter = 0;
  let held = false;
  let lampOn = true;
  let lamp = nightAt(hour).lamp;
  let time = 0;
  let quiet = 0;
  let frame = 0;
  let last = 0;
  let seen = true;
  let ready = false;
  let dead = false;
  let quality = 1;
  const slow = { frames: 0, sum: 0 };
  let size = { w: 1, h: 1, dpr: 1 };
  let pane = [0, 0, 1, 1];
  let round = 40;
  let shelf = [0, 50, 5];
  let foot = [0, 0, 200];
  const rain = makeRain(1.6);
  let gust = 1;

  const station = (h: number) => start.stations.find((s) => Math.abs(s.at - h) < 0.02) ?? null;

  function step(dt: number) {
    quiet += dt;
    time += dt;
    /* Through the hours. */
    const gap = goal - hour;
    const glide = 1 - Math.exp(-dt * 5);
    const before = hour;
    hour = Math.abs(gap) < 0.002 ? goal : hour + gap * glide;
    if (hour !== before) hooks.hour(hour);
    const pass = Math.abs(hour - before) / Math.max(dt, 1e-3);
    rush += (Math.min(9, pass * 6) - rush) * (1 - Math.exp(-dt * 6));

    /* Along the line: brakes for a station, waits at a signal when nobody is there. */
    const here = station(goal);
    if (here !== stopAt && Math.abs(gap) < 0.05) {
      if (here) {
        write(here.name);
        stopAt = here;
        /* An even brake: from this speed to nothing over this many metres. */
        const v = Math.max(speed, 8);
        ahead = v * 1.15;
        brake = { v, way: ahead };
      } else stopAt = null;
    }
    const rest = quiet > PATIENCE;
    const wish = stopAt || rest ? 0 : SPEED;
    if (stopAt) {
      speed = brake.v * Math.sqrt(Math.max(0, ahead) / brake.way);
      if (ahead < 0.01) speed = 0;
    } else speed += (wish - speed) * (1 - Math.exp(-dt * (rest ? 0.8 : 0.9)));
    if (rest && speed < 0.05) speed = 0;
    const move = speed * (1 + rush) * dt;
    DEPTHS.forEach((d, i) => {
      way[i] += move / (VIEW * d);
    });
    if (stopAt) ahead -= speed * dt;
    else if (ahead > -400) ahead -= move;

    /* The blind: a spring roller. Let go of it with a tug and it flies up. */
    if (!held) {
      blindSpeed += (190 * (pull - blind) - (pull === 0 ? 13 : 24) * blindSpeed) * dt;
      blind += blindSpeed * dt;
      if (blind < 0) {
        blind = 0;
        if (blindSpeed < -1) flutter = Math.min(1, -blindSpeed / 5);
        blindSpeed *= -0.28;
      }
    }
    flutter = Math.max(Math.min(1, Math.abs(blindSpeed) * 0.22), flutter * Math.exp(-dt * 4));
    hooks.blind(blind);

    const n = nightAt(hour);
    const wanted = lampOn ? Math.max(n.lamp, 0.86 * blind * (1 - n.day)) : 0;
    lamp += (wanted - lamp) * (1 - Math.exp(-dt * 6));
    gust += (speed / SPEED - gust) * (1 - Math.exp(-dt * 2));
    if (n.rain > 0.02 || rain.wet) rain.step(Math.min(dt, 0.03), n.rain, gust);

    const moving =
      speed > 0 ||
      hour !== goal ||
      Math.abs(blindSpeed) > 0.004 ||
      Math.abs(blind - pull) > 0.001 ||
      Math.abs(lamp - wanted) > 0.004 ||
      flutter > 0.01 ||
      (n.rain > 0.02 && !rest);
    return moving || held;
  }

  /* ---------- drawing ---------- */
  const WIND = [-0.55, -0.32];
  function draw() {
    if (!ready || dead) return;
    const n: Night = nightAt(hour);
    const aspect = pane[2] / pane[3];
    gl.disable(gl.BLEND);
    if (blind < 0.995 || !view.w) {
      const h = Math.round(Math.min(900, pane[3] * size.dpr));
      shape(view, Math.round(h * aspect), h, true, true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, view.fbo);
      gl.viewport(0, 0, view.w, view.h);
      enter(land);
      gl.bindVertexArray(full);
      one("aspect", aspect);
      one("pixel", 1 / h);
      three("top", n.top);
      three("mid", n.mid);
      three("low", n.low);
      three("land", n.land);
      three("lampLight", linear(value("--lamp")));
      one("stars", n.stars);
      one("peaks", n.peaks);
      one("forest", n.forest);
      one("water", n.water);
      one("day", n.day);
      one("sunlight", n.sunlight);
      one("moonlight", n.moonlight * Math.max(0, 1 - n.rain * 1.3));
      two("moon", [n.moon[0] * aspect * 0.62 + aspect * 0.1, n.moon[1]]);
      two("sun", [n.sun[0] * aspect * 0.62, n.sun[1]]);
      gl.uniform1fv(at("way"), way);
      one("smear", ((speed * (1 + rush)) / (VIEW * DEPTHS[5])) * 0.022);
      one("station", ahead > -40 && ahead < 60 ? ahead / 8 : 99);
      one("time", time);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, board);
      gl.uniform1i(at("board"), 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindTexture(gl.TEXTURE_2D, view.tex);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    const water = rain.data();
    shape(
      drops,
      Math.round(Math.min(640, pane[3] * size.dpr) * aspect),
      Math.round(Math.min(640, pane[3] * size.dpr)),
      false,
      false,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, drops.fbo);
    gl.viewport(0, 0, drops.w, drops.h);
    gl.clearColor(0.5, 0.5, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (water.count) {
      enter(wet);
      one("aspect", aspect);
      two("wind", [WIND[0] * gust - 0.001, WIND[1]]);
      gl.bindVertexArray(squares);
      gl.bindBuffer(gl.ARRAY_BUFFER, many);
      gl.bufferData(gl.ARRAY_BUFFER, water.data.subarray(0, water.count * 4), gl.DYNAMIC_DRAW);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, water.count);
      gl.disable(gl.BLEND);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    enter(room);
    gl.bindVertexArray(full);
    two("size", [size.w, size.h]);
    one("dpr", size.dpr);
    gl.uniform4f(at("pane"), pane[0], pane[1], pane[2], pane[3]);
    one("round_", round);
    three("shelf", shelf);
    three("lamp", foot);
    [view.tex, drops.tex, cloth].forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(at(["view", "drops", "cloth"][i]), i);
    });
    three("wall", linear(value("--sec-bg")));
    three("brass", linear(value("--brass")));
    three("glow", linear(value("--lamp")));
    three("linen", linear(value("--linen")));
    one("power", lamp);
    one("day", n.day);
    one("sunlight", n.sunlight);
    one("blind", blind);
    one("flutter", flutter);
    one("time", time % 60);
    one("wet", 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function measure() {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2) * quality;
    size = { w: r.width, h: r.height, dpr };
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    const part = (n: string) => {
      const b = host.querySelector(`[data-part="${n}"]`)?.getBoundingClientRect();
      return b ? [b.left - r.left, b.top - r.top, b.width, b.height] : [0, 0, 1, 1];
    };
    pane = part("pane");
    round = Math.min(pane[2], pane[3]) * 0.13;
    const s = part("shelf");
    shelf = [s[1], s[3], Math.max(5, s[3] * 0.12)];
    const l = part("lamp");
    foot = [l[0] + l[2] / 2, l[1] + l[3], l[3]];
    rain.fit(pane[2] / pane[3]);
    draw();
  }

  function tick(stamp: number) {
    frame = 0;
    if (dead) return;
    const gap = stamp - last;
    last = stamp;
    slow.frames++;
    slow.sum += Math.min(gap, 200);
    if (slow.frames === 40) {
      if (slow.sum / 40 > 27 && quality > 0.5) {
        quality *= 0.75;
        measure();
      }
      slow.frames = 0;
      slow.sum = 0;
    }
    const more = step(Math.min(0.034, Math.max(0.001, gap / 1000)));
    draw();
    if (more && seen) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (dead || !ready) return;
    if (calm.matches) {
      settle();
      return;
    }
    if (frame || !seen) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  /** Without movement: the picture of this hour, standing still. */
  function settle() {
    hour = goal;
    hooks.hour(hour);
    stopAt = station(goal);
    if (stopAt) write(stopAt.name);
    ahead = stopAt ? 0 : 1e4;
    speed = 0;
    if (!held) blind = pull;
    hooks.blind(blind);
    const n = nightAt(hour);
    lamp = lampOn ? Math.max(n.lamp, 0.86 * blind * (1 - n.day)) : 0;
    rain.dry();
    for (let i = 0; i < (n.rain > 0.02 ? 140 : 0); i++) rain.step(0.03, n.rain, 1);
    draw();
  }

  const stir = () => {
    quiet = 0;
    if (!calm.matches) wake();
  };
  document.addEventListener("pointermove", stir, { passive: true });
  document.addEventListener("keydown", stir);
  document.addEventListener("scroll", stir, { passive: true });
  const fit = new ResizeObserver(measure);
  const watch = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  });
  const lost = (e: Event) => {
    e.preventDefault();
    dead = true;
    host.dataset.live = "false";
  };
  canvas.addEventListener("webglcontextlost", lost);

  linked(gl, [land, wet, room]).then(async (ok) => {
    if (!ok || dead) return;
    ready = true;
    fit.observe(host);
    watch.observe(host);
    measure();
    if ((await drawn(gl)) && !dead) {
      host.dataset.live = "true";
      hooks.live();
      wake();
    }
  });

  return {
    to(h: number) {
      goal = clamp(h, DUSK, DAWN);
      stir();
      if (calm.matches) settle();
    },
    /** The hand holds the bar of the blind. */
    hold(v: number) {
      held = true;
      blindSpeed = 0;
      blind = clamp(v);
      stir();
      if (calm.matches) {
        hooks.blind(blind);
        draw();
      }
    },
    /** Let go: it stays, or runs all the way up or down. */
    release(v: number, tug: number) {
      held = false;
      pull = v;
      blindSpeed = tug;
      stir();
      if (calm.matches) settle();
    },
    lamp(v: boolean) {
      lampOn = v;
      stir();
      if (calm.matches) settle();
    },
    look: () => ({ hour, speed, blind, ahead, quality, running: frame !== 0 }),
    stop() {
      dead = true;
      cancelAnimationFrame(frame);
      fit.disconnect();
      watch.disconnect();
      document.removeEventListener("pointermove", stir);
      document.removeEventListener("keydown", stir);
      document.removeEventListener("scroll", stir);
      canvas.removeEventListener("webglcontextlost", lost);
    },
  };
}
export type Window = NonNullable<ReturnType<typeof makeWindow>>;
