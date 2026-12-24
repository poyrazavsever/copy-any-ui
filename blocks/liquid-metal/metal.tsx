"use client";

import { useEffect, useRef } from "react";
import s from "./liquid-metal.module.css";
import { fragment, vertex } from "./shaders";

/** A sphere made of six bent squares, so the triangles stay even and there are no poles. */
function ball(n: number) {
  const points: number[] = [];
  const index: number[] = [];
  const sides: ((a: number, b: number) => [number, number, number])[] = [
    (a, b) => [1, a, b],
    (a, b) => [-1, b, a],
    (a, b) => [b, 1, a],
    (a, b) => [a, -1, b],
    (a, b) => [a, b, 1],
    (a, b) => [b, a, -1],
  ];
  for (const side of sides) {
    const at = points.length / 3;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= n; j++) {
        const [x, y, z] = side(
          Math.tan(((i / n) * 2 - 1) * (Math.PI / 4)),
          Math.tan(((j / n) * 2 - 1) * (Math.PI / 4)),
        );
        const l = Math.hypot(x, y, z);
        points.push(x / l, y / l, z / l);
        if (i < n && j < n) {
          const k = at + i * (n + 1) + j;
          index.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2);
        }
      }
  }
  return { points: new Float32Array(points), index: new Uint16Array(index) };
}

/** Column-major rotation around y, then x. */
const turn = (y: number, x: number) => {
  const [cy, sy, cx, sx] = [Math.cos(y), Math.sin(y), Math.cos(x), Math.sin(x)];
  return [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
};

const REACH = { x: 1.48 * 0.95, y: 0.84 * 0.95 };
const HALF = 1.62;

export function Metal() {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = ref.current;
    const canvas = el?.querySelector("canvas");
    if (!el || !canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) return;

    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(program);

    const { points, index } = ball(72);
    const buffers = [gl.createBuffer(), gl.createBuffer()];
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    const dir = gl.getAttribLocation(program, "aDir");
    gl.enableVertexAttribArray(dir);
    gl.vertexAttribPointer(dir, 3, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const u = {
      time: at("uTime"),
      poke: at("uPoke"),
      swell: at("uSwell"),
      ripple: at("uRipple"),
      turn: at("uTurn"),
      view: at("uView"),
    };

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const ripples = new Float32Array([1, 0, 0, 9, 1, 0, 0, 9, 1, 0, 0, 9, 1, 0, 0, 9]);
    let nextRipple = 0;
    let time = 0;
    let swell = 0;
    let swellV = 0;
    let wantSwell = 0;
    let held = false;
    let yaw = 0;
    let pitch = 0;
    const want = { x: 0, y: 0 };
    const poke = [0.4, 0.3, 0.86];
    let sharp = Math.min(2, window.devicePixelRatio || 1);
    let slow = 0;
    let frames = 0;
    let raf = 0;
    let last = 0;
    let visible = true;

    const size = () => {
      canvas.width = Math.round(canvas.clientWidth * sharp);
      canvas.height = Math.round(canvas.clientHeight * sharp);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    /** The spot on the sphere that faces a point on the canvas, given in the drawing's own units. */
    const facing = (x: number, y: number) => {
      const nx = x / REACH.x;
      const ny = y / REACH.y;
      const l = Math.hypot(nx, ny);
      const k = l > 0.94 ? 0.94 / l : 1;
      const v = [nx * k, ny * k, Math.sqrt(1 - Math.min(0.89, (l * k) ** 2))];
      const m = turn(yaw, pitch);
      const o = [0, 1, 2].map((i) => m[i * 3] * v[0] + m[i * 3 + 1] * v[1] + m[i * 3 + 2] * v[2]);
      const h = Math.hypot(o[0], o[1], o[2]);
      return { spot: o.map((c) => c / h), out: Math.max(0, l - 1) };
    };

    const draw = () => {
      const aspect = canvas.width / canvas.height;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // Wanders around the pose it was designed in instead of drifting away from it.
      gl.uniform1f(u.time, 1.5 * Math.sin(time * 0.3) + 0.6 * Math.sin(time * 0.47));
      gl.uniform3f(u.poke, poke[0], poke[1], poke[2]);
      gl.uniform1f(u.swell, swell);
      gl.uniform4fv(u.ripple, ripples);
      gl.uniformMatrix3fv(u.turn, false, turn(yaw, pitch));
      gl.uniform2f(u.view, HALF, HALF / aspect);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    };

    const target = { spot: [...poke], out: 1 };
    const tick = (now: number) => {
      const gap = now - last;
      const dt = Math.min(0.034, gap / 1000 || 0.016);
      last = now;
      // Too slow three times in a row of sixty frames: draw fewer pixels.
      if (gap > 21 && gap < 200) slow++;
      if (++frames === 60) {
        if (slow > 18 && sharp > 0.8) {
          sharp = Math.max(0.75, sharp * 0.8);
          size();
        }
        frames = 0;
        slow = 0;
      }
      time += dt;
      const ease = 1 - Math.exp(-dt * 7);
      for (let i = 0; i < 3; i++) poke[i] += (target.spot[i] - poke[i]) * ease;
      const l = Math.hypot(poke[0], poke[1], poke[2]) || 1;
      for (let i = 0; i < 3; i++) poke[i] /= l;
      const goal = held ? -0.55 : wantSwell;
      swellV += ((goal - swell) * 70 - swellV * 8) * dt;
      swell += swellV * dt;
      const lean = 1 - Math.exp(-dt * 3);
      yaw += (want.x * 0.22 - yaw) * lean;
      pitch += (want.y * 0.14 - pitch) * lean;
      for (let i = 3; i < 16; i += 4) ripples[i] += dt;
      draw();
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (calm.matches) {
        stop();
        draw();
        return;
      }
      if (raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const locate = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = ((e.clientX - box.left) / box.width) * 2 - 1;
      const y = 1 - ((e.clientY - box.top) / box.height) * 2;
      return { x: x * HALF, y: (y * HALF * box.height) / box.width };
    };
    const move = (e: PointerEvent) => {
      const p = locate(e);
      Object.assign(target, facing(p.x, p.y));
      wantSwell = Math.max(0.12, 1 - target.out * 0.75);
      want.x = Math.max(-1, Math.min(1, p.x / 2.4));
      want.y = Math.max(-1, Math.min(1, -p.y / 1.8));
    };
    const leave = () => {
      wantSwell = 0;
      want.x = 0;
      want.y = 0;
      held = false;
    };
    const splash = (spot: number[]) => {
      ripples.set([...spot, 0], nextRipple * 4);
      nextRipple = (nextRipple + 1) % 4;
    };
    const down = (e: PointerEvent) => {
      if (calm.matches) return;
      move(e);
      for (let i = 0; i < 3; i++) poke[i] = target.spot[i];
      held = true;
      splash(target.spot);
    };
    const up = (e: PointerEvent) => {
      if (held) splash([...poke]);
      held = false;
      if (e.pointerType !== "mouse") leave();
    };
    // Enter and Space have no pointer: the ripple starts in the middle.
    const click = (e: MouseEvent) => {
      if (e.detail === 0 && !calm.matches) splash(facing(0.2, 0.1).spot);
    };

    const root = el.closest("section") ?? el;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      visible ? start() : stop();
    });
    const ro = new ResizeObserver(() => {
      size();
      if (!raf) draw();
    });
    const hide = () => (document.hidden ? stop() : start());
    const lost = (e: Event) => {
      e.preventDefault();
      stop();
      delete el.dataset.live;
    };
    io.observe(el);
    ro.observe(canvas);
    root.addEventListener("pointermove", move as EventListener);
    root.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down);
    el.addEventListener("click", click);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", leave);
    document.addEventListener("visibilitychange", hide);
    calm.addEventListener("change", start);
    canvas.addEventListener("webglcontextlost", lost);
    size();
    draw();
    el.dataset.live = "";
    start();
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      root.removeEventListener("pointermove", move as EventListener);
      root.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("click", click);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", leave);
      document.removeEventListener("visibilitychange", hide);
      calm.removeEventListener("change", start);
      canvas.removeEventListener("webglcontextlost", lost);
      for (const b of buffers) gl.deleteBuffer(b);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <button type="button" className={s.metal} ref={ref} aria-label="Press the metal">
      {/* biome-ignore lint/performance/noImgElement: static block */}
      <img src="/blocks/liquid-metal/metal.webp" width={1600} height={1280} alt="" />
      <canvas />
    </button>
  );
}
