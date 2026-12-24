import { fragment, vertex } from "./shader";

export type Mode = "rest" | "listen" | "think" | "answer";
export type Orb = {
  mode: (next: Mode) => void;
  /** A tap on the glass, from below by default. */
  tap: (strength?: number, angle?: number) => void;
  beat: () => void;
  /** Turns the light towards an angle; null lets it go back. */
  look: (angle: number | null) => void;
  stop: () => void;
};

/** Half the canvas, in radii of the ball. The CSS uses the same number. */
const REACH = 2.5;
const REST_ANGLE = 0.12;

const looks: Record<
  Mode,
  { flow: number; spin: number; twist: number; wave: number; bright: number }
> = {
  rest: { flow: 0.34, spin: 0.05, twist: 0.25, wave: 0, bright: 1 },
  listen: { flow: 0.75, spin: 0.16, twist: 0.6, wave: 0.12, bright: 1.12 },
  think: { flow: 0.9, spin: 1.9, twist: 2.7, wave: 0, bright: 1.18 },
  answer: { flow: 1.25, spin: 0.1, twist: 0.1, wave: 1, bright: 1.08 },
};

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => Number.parseInt(hex.trim().slice(i, i + 2), 16) / 255);

export function createOrb(canvas: HTMLCanvasElement): Orb | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type) as WebGLShader;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  };
  const program = gl.createProgram() as WebGLProgram;
  compile(gl.VERTEX_SHADER, vertex);
  compile(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);

  const at = new Map<string, WebGLUniformLocation | null>();
  const u = (name: string) => {
    if (!at.has(name)) at.set(name, gl.getUniformLocation(program, name));
    return at.get(name) as WebGLUniformLocation | null;
  };
  const css = getComputedStyle(canvas);
  for (const [name, prop] of [
    ["uDeep", "--orb-deep"],
    ["uMid", "--orb-mid"],
    ["uPale", "--orb-pale"],
    ["uTint", "--orb-tint"],
  ])
    gl.uniform3fv(u(name), rgb(css.getPropertyValue(prop)));
  gl.uniform1f(u("uReach"), REACH);

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const now = { ...looks.rest };
  const hits = Array.from({ length: 5 }, () => ({ angle: 0, born: -9, force: 0 }));
  let goal: Mode = "rest";
  let flow = 2.1;
  let spin = 0;
  let pulse = 0;
  let push = 0;
  let angle = REST_ANGLE;
  let aim: number | null = null;
  let last = 0;
  let frame = 0;
  let seen = true;

  const paint = (time: number) => {
    gl.uniform2f(u("uSize"), canvas.width, canvas.height);
    gl.uniform1f(u("uFlow"), flow);
    gl.uniform1f(u("uSpin"), spin);
    gl.uniform1f(u("uTwist"), now.twist);
    gl.uniform1f(u("uWave"), now.wave);
    gl.uniform1f(u("uPulse"), pulse);
    gl.uniform1f(u("uBright"), now.bright);
    gl.uniform2f(u("uLight"), Math.cos(angle), Math.sin(angle));
    gl.uniform3fv(
      u("uHits"),
      hits.flatMap((h) => [h.angle, Math.min(9, time - h.born), h.force]),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const step = (ms: number) => {
    const time = ms / 1000;
    const dt = Math.min(0.05, time - last);
    last = time;
    const to = looks[goal];
    const ease = 1 - Math.exp(-dt * 3.2);
    for (const key of Object.keys(now) as (keyof typeof now)[])
      now[key] += (to[key] - now[key]) * ease;
    flow += now.flow * dt;
    spin += now.spin * dt;
    // When the veil settles it takes the short way back to where it hangs best.
    if (goal !== "think") spin -= Math.sin(spin) * dt * 1.4;
    if (goal === "think") angle -= dt * 3.4;
    else {
      const off = (aim ?? REST_ANGLE) - angle;
      angle += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * 3.6));
    }
    push *= Math.exp(-dt * 7);
    pulse += (push - pulse) * (1 - Math.exp(-dt * 14));
    paint(time);
    frame = requestAnimationFrame(step);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (still.matches) {
      Object.assign(now, looks[goal], { twist: Math.min(looks[goal].twist, 1.2) });
      angle = aim ?? REST_ANGLE;
      paint(0);
    } else if (seen && !document.hidden) {
      last = performance.now() / 1000;
      frame = requestAnimationFrame(step);
    }
  };

  const fit = new ResizeObserver(() => {
    const dense = Math.min(devicePixelRatio, 2);
    const side = Math.round(Math.min(1500, canvas.clientWidth * dense));
    if (!side || side === canvas.width) return;
    canvas.width = side;
    canvas.height = side;
    gl.viewport(0, 0, side, side);
    run();
  });
  fit.observe(canvas);
  const watch = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    run();
  });
  watch.observe(canvas);
  document.addEventListener("visibilitychange", run);
  still.addEventListener("change", run);

  return {
    mode(next) {
      goal = next;
      if (still.matches) run();
    },
    tap(force = 1, from = -Math.PI / 2) {
      hits.pop();
      hits.unshift({ angle: from, born: performance.now() / 1000, force });
    },
    beat() {
      push = Math.min(1.5, push + 0.55);
    },
    look(to) {
      aim = to;
      if (still.matches) run();
    },
    stop() {
      cancelAnimationFrame(frame);
      fit.disconnect();
      watch.disconnect();
      document.removeEventListener("visibilitychange", run);
      still.removeEventListener("change", run);
    },
  };
}
