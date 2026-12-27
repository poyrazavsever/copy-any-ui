import {
  type Body,
  LANE,
  MID,
  makeWorld,
  onLane,
  path,
  SPOTS,
  START,
  standing,
  type Throw,
  tilt,
} from "./physics";
import { drawn, linked } from "./ready";
import { type Colours, makeScene, type Scene } from "./scene";
import { makeSound } from "./sound";
import { ballShape, type Eye, FOUL, HOME, laneAt, pinShape, see } from "./view";

/*
 * Runs the lane: the throw, the wait for the last pin, sweeping up and setting up. It only draws
 * while something moves. Without WebGL the drawn still is moved instead, so the game stays whole.
 */

type Parts = {
  stage: HTMLElement;
  still: SVGSVGElement;
  word: HTMLElement;
  guide: SVGPathElement;
  grip: HTMLElement;
};
type Calls = {
  /** The pins that stand after a throw. */
  done: (up: boolean[]) => void;
  /** True while the ball lies ready. */
  ready: (yes: boolean) => void;
};
type Move = { body: Body; begin: number; time: number; run: (t: number) => void };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const SLOW = 2.9;
const FAST = 7.4;
export const speedOf = (power: number) => mix(SLOW, FAST, power);

/** A CSS colour as linear light. */
function linear(text: string) {
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!c) return [0.5, 0.5, 0.5];
  c.fillStyle = text;
  c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => (v / 255) ** 2.2);
}

export type Lane = ReturnType<typeof makeLane>;

export function makeLane({ stage, still, word, guide, grip }: Parts, calls: Calls) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const world = makeWorld();
  const sound = makeSound();
  let up = Array<boolean>(9).fill(true);
  let phase: "ready" | "held" | "rolling" | "setting" = "ready";
  let scene: Scene | null = null;
  let frame = 0;
  let last = 0;
  let since = 0;
  let pace = 1;
  let ended = false;
  let ballSeen = true;
  let moves: Move[] = [];
  let after: (() => void) | null = null;
  let heldAt = { x: 0, z: START };
  let ratio = Math.min(2, devicePixelRatio);
  let slowFrames = 0;
  /* How far the camera has gone towards the pin it watches, and where that pin is. */
  let close = 0;
  let follow = 0;
  let linger = 0;
  /* Seconds the world still runs after the count, so that nothing stops in mid air. */
  let tail = 0;
  let star = { x: 0, y: 0.2, z: 0 };

  let size = { w: 1, h: 1, u: 1, x: 0, y: 0 };
  const measure = () => {
    const a = stage.getBoundingClientRect();
    const b = still.getBoundingClientRect();
    size = {
      w: a.width,
      h: a.height,
      u: b.width / 1400,
      x: b.left - a.left + b.width / 2,
      y: b.top - a.top,
    };
  };
  const home = (): Eye => ({ ...HOME, f: HOME.f * size.u, cx: size.x, cy: size.y });

  const eyeNow = (): Eye => {
    const base = home();
    const e = { ...base, z: 13 - follow * 1.1 - close * 4.2, y: 2.2 - close * 0.95 };
    e.x = star.x * close * 0.5;
    e.f = base.f * (1 + close * 0.42);
    /* The foot of the king stays put, or the watched pin comes to the middle. */
    const foot = see(base, 0, 0, 0);
    const now = see({ ...e, cx: 0, cy: 0 }, 0, 0, 0);
    const pin = see({ ...e, cx: 0, cy: 0 }, star.x, star.y, star.z);
    e.cx = mix(foot.x - now.x, size.w / 2 - pin.x, close);
    e.cy = mix(foot.y - now.y + follow * 8 * size.u, size.h * 0.52 - pin.y, close);
    return e;
  };

  const flat = () => {
    const e = HOME;
    world.pins.forEach((b, i) => {
      const g = still.querySelector<SVGGElement>(`[data-pin="${i}"]`);
      if (!g) return;
      g.style.display = b.gone || b.p[1] < LANE.sink ? "none" : "";
      const s = pinShape(e, b);
      const [shade, body, band] = g.children;
      shade.setAttribute("cx", `${s.shade.x}`);
      shade.setAttribute("cy", `${s.shade.y}`);
      shade.setAttribute("rx", `${s.shade.rx}`);
      shade.setAttribute("ry", `${s.shade.ry}`);
      body.setAttribute("d", s.body);
      band.setAttribute("d", s.band);
    });
    const g = still.querySelector<SVGGElement>("[data-ball]");
    if (!g) return;
    const s = ballShape(e, world.ball.p);
    g.style.display = ballSeen ? "" : "none";
    g.setAttribute("transform", `translate(${s.x} ${s.y}) scale(${s.r / 100})`);
    /* Far things first: the ball goes between the pins it has passed. */
    const next = [...still.querySelectorAll<SVGGElement>("[data-pin]")]
      .sort(
        (a, b) => world.pins[+(a.dataset.pin ?? 0)].p[2] - world.pins[+(b.dataset.pin ?? 0)].p[2],
      )
      .find((el) => world.pins[+(el.dataset.pin ?? 0)].p[2] > world.ball.p[2]);
    const layer = g.parentNode;
    if (layer && g.nextElementSibling !== (next ?? null)) layer.insertBefore(g, next ?? null);
  };

  const paint = () => {
    if (close > 0.12) stage.dataset.close = "";
    else delete stage.dataset.close;
    const eye = scene ? eyeNow() : home();
    /* The word hangs on the back wall and moves with it. */
    const base = home();
    const k = (v: Eye) => v.f / (v.z - LANE.wall);
    const s = k(eye) / k(base);
    const tx = eye.cx - eye.x * k(eye) - base.cx * s;
    const ty = eye.cy + (eye.y - base.y) * k(eye) - base.cy * s;
    word.style.transform = Math.abs(s - 1) < 1e-4 ? "" : `translate(${tx}px, ${ty}px) scale(${s})`;
    const b = see(base, world.ball.p[0], world.ball.p[1], world.ball.p[2]);
    if (phase === "ready" || phase === "held")
      grip.style.transform = `translate(${b.x}px, ${b.y}px)`;
    if (!scene) {
      flat();
      return;
    }
    const things = world.pins.filter((p) => !p.gone).concat(ballSeen ? world.ball : []);
    scene.draw(eye, things, size.w, size.h);
  };

  /** The pin everybody holds their breath for: it leans, and nothing else is undecided. */
  const watched = () => {
    if (world.ball.p[2] > -0.1 && Math.hypot(...world.ball.v) > 0.4) return null;
    const live = world.pins.filter((b) => !b.gone && b.awake && onLane(b));
    if (live.some((b) => tilt(b) > 0.9 && tilt(b) < 1.3 && Math.hypot(...b.w) > 2)) return null;
    const leaning = live.filter((b) => tilt(b) > 0.05 && tilt(b) < 0.9 && b.p[1] > 0.11);
    return leaning.length === 1 ? leaning[0] : null;
  };

  const finish = () => {
    up = world.pins.map((b, i) => up[i] && standing(b));
    sound.rolling(0);
    phase = "setting";
    tail = 1.2;
    calls.done(up);
  };

  const begin = () => {
    if (!frame && !ended) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  function tick(time: number) {
    frame = 0;
    const real = (time - last) / 1000;
    const dt = Math.min(0.06, real);
    last = time;
    let busy = false;
    if (phase === "rolling") {
      busy = true;
      const pin = watched();
      linger = pin && scene ? 0.5 : Math.max(0, linger - dt);
      const near = linger > 0;
      if (pin && scene) {
        const far = Math.hypot(pin.p[0] - star.x, pin.p[2] - star.z);
        if (close < 0.02 || far < 0.3) star = { x: pin.p[0], y: 0.2, z: pin.p[2] };
      }
      pace = mix(pace, near ? 0.34 : 1, 1 - Math.exp(-dt * (near ? 9 : 5)));
      close = mix(close, near ? 1 : 0, 1 - Math.exp(-dt * (near ? 3.4 : 2.2)));
      follow = mix(follow, 1, 1 - Math.exp(-dt * 1.7));
      since += dt * pace;
      for (const k of world.run(dt * pace)) sound.knock(k.kind, k.force, k.x);
      const b = world.ball;
      sound.rolling(b.p[2] > LANE.back && b.p[1] > 0 ? Math.hypot(...b.v) : 0);
      if ((since > 0.7 && world.still()) || since > 7) finish();
    } else {
      pace = 1;
      const back = 1 - Math.exp(-dt * 4);
      close = close < 0.002 ? 0 : mix(close, 0, back);
      follow = follow < 0.002 ? 0 : mix(follow, 0, back);
      busy = close > 0 || follow > 0 || tail > 0;
      if (tail > 0) {
        tail -= dt;
        world.run(dt);
      }
      if (phase === "setting") for (const b of world.pins) if (b.p[1] < 0) b.gone = true;
    }
    for (const m of moves) {
      const t = clamp((time - m.begin) / m.time, 0, 1);
      if (time >= m.begin) m.run(t);
    }
    moves = moves.filter((m) => time < m.begin + m.time);
    if (moves.length) busy = true;
    else if (after) {
      const go = after;
      after = null;
      go();
      busy = busy || moves.length > 0;
    }
    paint();
    /* On a slow machine the picture gets coarser before it gets jerky. */
    if (scene && real > 0.03 && real < 0.5) slowFrames++;
    else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 7 && ratio > 0.8) {
      slowFrames = 0;
      ratio = Math.max(0.75, ratio * 0.72);
      resize();
    }
    if ((busy || phase === "held") && !frame) frame = requestAnimationFrame(tick);
  }

  const resize = () => {
    measure();
    if (scene) {
      const c = scene.gl.canvas as HTMLCanvasElement;
      c.width = Math.round(size.w * ratio);
      c.height = Math.round(size.h * ratio);
    }
    paint();
  };

  const move = (body: Body, wait: number, time: number, run: (t: number) => void) =>
    moves.push({ body, begin: performance.now() + wait, time, run });

  /** A new ball rolls up to the line. */
  const fetch = (wait: number) => {
    const ready = () => {
      phase = "ready";
      ballSeen = true;
      world.rest(0);
      calls.ready(true);
    };
    if (calm.matches) {
      ready();
      return;
    }
    ballSeen = false;
    const ball = world.ball;
    move(ball, wait, 620, (t) => {
      ballSeen = true;
      world.rest(0, START + 3 * (1 - t) ** 3);
      const a = (START - ball.p[2]) / 0.115;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      ball.r = [1, 0, 0, 0, c, -s, 0, s, c];
    });
    after = ready;
  };

  const upright = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const throwBall = (t: Throw, z = START) => {
    if (phase !== "ready" && phase !== "held") return;
    calls.ready(false);
    guide.setAttribute("d", "");
    phase = "rolling";
    since = 0;
    linger = 0;
    pace = 1;
    world.roll(t, z);
    if (calm.matches) {
      for (let s = 0; s < 7 && !(s > 0.7 && world.still()); s += 1 / 30) world.run(1 / 30);
      ballSeen = false;
      finish();
      paint();
      return;
    }
    begin();
  };

  /* ---------- the flick ---------- */

  let trail: { x: number; y: number; t: number }[] = [];
  const point = (e: PointerEvent) => {
    const box = stage.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top, t: performance.now() };
  };
  const release = () => {
    if (phase !== "held") return;
    const now = performance.now();
    const recent = trail.filter((p) => now - p.t < 130);
    const [a, b] = [recent[0], recent[recent.length - 1]];
    const rise = a && b ? a.y - b.y : 0;
    const time = a && b ? Math.max(12, b.t - a.t) : 1;
    /* A flick across a third of the stage in a tenth of a second is full speed. */
    const quick = rise / time / size.h;
    if (!a || !b || rise < 14 || quick < 0.00035) {
      phase = "ready";
      world.rest(clamp(heldAt.x, -0.45, 0.45));
      calls.ready(true);
      begin();
      return;
    }
    const power = clamp((quick - 0.0004) / 0.0032, 0, 1) ** 0.7;
    const e = home();
    const mid = recent[recent.length >> 1];
    const slope = (p: { x: number; y: number }, q: { x: number; y: number }) => {
      const [u, v] = [laneAt(e, p.x, p.y), laneAt(e, q.x, q.y)];
      return (v.x - u.x) / Math.max(0.05, u.z - v.z);
    };
    const whole = clamp(slope(a, b), -0.25, 0.25);
    const bend = recent.length > 4 ? slope(mid, b) - slope(a, mid) : 0;
    throwBall(
      {
        x: heldAt.x,
        aim: heldAt.x + whole * heldAt.z,
        spin: clamp(bend * 2.4, -1, 1),
        speed: speedOf(power),
      },
      heldAt.z,
    );
  };
  const down = (e: PointerEvent) => {
    if (phase !== "ready" || e.button) return;
    phase = "held";
    grip.setPointerCapture(e.pointerId);
    heldAt = { x: world.ball.p[0], z: START };
    trail = [point(e)];
    guide.setAttribute("d", "");
    begin();
  };
  const drag = (e: PointerEvent) => {
    if (phase !== "held") return;
    const p = point(e);
    trail.push(p);
    if (trail.length > 60) trail.shift();
    const at = laneAt(home(), p.x, p.y);
    const old = world.ball.p[2];
    heldAt = {
      x: clamp(at.x, -0.5, 0.5),
      z: clamp(at.z, FOUL + 0.12, START + 0.3),
    };
    world.rest(heldAt.x, heldAt.z);
    const a = (START - heldAt.z) / 0.115;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    world.ball.r = [1, 0, 0, 0, c, -s, 0, s, c];
    /* Whoever forgets to let go: the ball leaves the hand at the line. */
    if (at.z < FOUL - 0.5 && old < START) release();
  };
  const cancel = () => {
    if (phase !== "held") return;
    phase = "ready";
    world.rest(0);
    calls.ready(true);
  };
  grip.addEventListener("pointerdown", down);
  grip.addEventListener("pointermove", drag);
  grip.addEventListener("pointerup", release);
  grip.addEventListener("pointercancel", cancel);

  /* ---------- the start ---------- */

  measure();
  paint();
  const watch = new ResizeObserver(resize);
  watch.observe(stage);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  (async () => {
    const style = getComputedStyle(stage);
    const read = (name: string) => linear(style.getPropertyValue(name).trim());
    const colours: Colours = {
      floor: read("--sec-floor"),
      wall: read("--sec-bg"),
      line: read("--sec-fg"),
      pin: read("--sec-pin"),
      band: read("--sec-accent"),
      ball: read("--sec-ball"),
      stripe: read("--sec-stripe"),
      woodA: read("--sec-wood"),
      woodB: read("--sec-grain"),
    };
    const made = makeScene(canvas, colours);
    if (!made || !(await linked(made.gl, made.programs)) || ended) return made?.end();
    try {
      made.build();
    } catch (error) {
      console.warn(error);
      return made.end();
    }
    scene = made;
    resize();
    if (!(await drawn(made.gl)) || ended) {
      scene = null;
      return;
    }
    still.before(canvas);
    paint();
    stage.dataset.live = "";
    canvas.addEventListener("webglcontextlost", () => {
      scene = null;
      delete stage.dataset.live;
      canvas.remove();
      paint();
    });
  })();

  const sleep = () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      sound.rolling(0);
    } else if (phase !== "ready") {
      for (const m of moves) m.begin = Math.max(m.begin, performance.now() - m.time);
      begin();
    }
  };
  document.addEventListener("visibilitychange", sleep);

  return {
    throwBall,
    sound,
    /** The line the ball would take, or none. */
    aim(t: Throw | null) {
      if (phase !== "ready") return;
      if (!t) {
        guide.setAttribute("d", "");
        return;
      }
      const d = path(t)
        .filter(([, z], i) => i % 4 === 0 && z < START - 0.35)
        .map(([x, z]) => see(HOME, x, 0, z))
        .map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
      guide.setAttribute("d", `M${d.join("L")}`);
    },
    /** Sweeps up and sets these pins. `anew` lets a whole set come down from above. */
    rack(next: boolean[], anew: boolean) {
      phase = "setting";
      tail = 0;
      calls.ready(false);
      guide.setAttribute("d", "");
      moves = [];
      after = null;
      const before = up;
      up = [...next];
      if (calm.matches) {
        world.set(up);
        fetch(0);
        paint();
        return;
      }
      let wait = 0;
      world.pins.forEach((b, i) => {
        b.awake = false;
        if (b.gone) return;
        if (before[i] && !anew) {
          /* Nudged pins step back onto their spots. */
          const [x, z] = [b.p[0], b.p[2]];
          b.r = [...upright];
          move(b, 260, 320, (t) => {
            const e = t * t * (3 - 2 * t);
            b.p = [
              mix(x, SPOTS[i][0], e),
              MID + Math.sin(Math.PI * t) * 0.03,
              mix(z, SPOTS[i][1], e),
            ];
          });
          return;
        }
        const from = [...b.p];
        wait = 420;
        move(b, 0, 400, (t) => {
          b.p = [from[0], from[1], from[2] - (from[2] + 2.3) * t * t];
          if (b.p[2] < LANE.back) b.p[1] = from[1] - (LANE.back - b.p[2]) * 0.8;
          if (t === 1) b.gone = true;
        });
      });
      if (anew) {
        const fresh = () => {
          world.set(up);
          world.pins.forEach((b, i) => {
            if (b.gone) return;
            const [x, z] = SPOTS[i];
            b.p = [x, 2.4, z];
            let landed = false;
            move(b, i * 45, 560, (t) => {
              const fall = t < 0.62 ? 1 - (t / 0.62) ** 2 : 0;
              const hop = t >= 0.62 ? Math.sin(((t - 0.62) / 0.38) * Math.PI) * 0.035 : 0;
              if (t >= 0.62 && !landed) {
                landed = true;
                sound.knock("lane", 0.25, x);
              }
              b.p = [x, MID + fall * 2.2 + hop, z];
            });
          });
          fetch(280);
        };
        if (wait) after = fresh;
        else fresh();
      } else fetch(wait + 60);
      begin();
    },
    end() {
      ended = true;
      cancelAnimationFrame(frame);
      watch.disconnect();
      document.removeEventListener("visibilitychange", sleep);
      grip.removeEventListener("pointerdown", down);
      grip.removeEventListener("pointermove", drag);
      grip.removeEventListener("pointerup", release);
      grip.removeEventListener("pointercancel", cancel);
      scene?.end();
      scene = null;
      canvas.remove();
      delete stage.dataset.live;
      sound.end();
    },
  };
}
