"use client";

import { RotateCw } from "lucide-react";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { back, drop, front } from "./art";
import s from "./membership-card.module.css";
import { fragment, vertex } from "./shader";

const ratio = 1.586;
const rad = Math.PI / 180;
/** How the card stands when nobody touches it, in degrees. */
const rest = { yaw: -14, pitch: 1, roll: 6 };

/** Column-major 3x3 of rotateZ(roll) rotateX(pitch) rotateY(yaw), shared by CSS and the shader. */
function rotation(yaw: number, pitch: number, roll: number) {
  const [cy, sy] = [Math.cos(yaw * rad), Math.sin(yaw * rad)];
  const [cx, sx] = [Math.cos(pitch * rad), Math.sin(pitch * rad)];
  const [cz, sz] = [Math.cos(roll * rad), Math.sin(roll * rad)];
  return [
    cz * cy - sz * sx * sy,
    sz * cy + cz * sx * sy,
    -cx * sy,
    -sz * cx,
    cz * cx,
    sx,
    cz * sy + sz * sx * cy,
    sz * sy - cz * sx * cy,
    cx * cy,
  ];
}

function start(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    return null;
  }
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "at");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const cache = new Map<string, WebGLUniformLocation | null>();
  const place = (name: string) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
    return cache.get(name) ?? null;
  };
  return { gl, place };
}

export function MetalCard() {
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shade = useRef<HTMLSpanElement>(null);
  // Half turns so far: even shows the front, odd the back.
  const [turns, setTurns] = useState(0);
  const m = useRef({
    yaw: rest.yaw as number,
    pitch: rest.pitch as number,
    // The entrance is a push: it leaves from the pose the server rendered, so nothing jumps.
    vYaw: -330,
    vPitch: 0,
    turns: 0,
    aimX: 0,
    aimY: 0,
    drag: null as null | { x: number; y: number; yaw: number; pitch: number; moved: boolean },
    dragged: false,
    toYaw: 0,
    toPitch: 0,
    wake: () => {},
  });

  useEffect(() => {
    const el = canvas.current;
    const box = stage.current;
    const body = card.current;
    if (!el || !box || !body) return;
    const root = box.closest("section") as HTMLElement;
    const k = m.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const view = start(el);
    let frame = 0;
    let seen = false;
    let before = 0;

    if (view) {
      const { gl, place } = view;
      const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const css = getComputedStyle(root);
      const color = (uniform: string, name: string) => {
        if (!probe) return;
        probe.fillStyle = css.getPropertyValue(name);
        probe.fillRect(0, 0, 1, 1);
        const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
        gl.uniform3f(place(uniform), r / 255, g / 255, b / 255);
      };
      color("metalDark", "--sec-metal-1");
      color("metalLight", "--sec-metal-2");
      color("foilDark", "--sec-foil-1");
      color("foilLight", "--sec-foil-2");
      color("glow", "--sec-glow");
      gl.uniform1f(place("ratio"), ratio);
      gl.uniform2f(place("drop"), ...drop);
    } else el.hidden = true;

    const draw = () => {
      const r = rotation(k.yaw, k.pitch, rest.roll);
      const face = r[8] >= 0 ? 1 : -1;
      body.style.transform = `matrix3d(${r[0]},${r[1]},${r[2]},0,${r[3]},${r[4]},${r[5]},0,${r[6]},${r[7]},${r[8]},0,0,0,0,1)`;
      el.style.transform = `translateZ(${face * 3.1}px)`;
      if (shade.current)
        shade.current.style.transform = `translateX(${-r[6] * 34}px) scaleX(${0.24 + 0.76 * Math.abs(r[0])})`;
      if (!view) return;
      const { gl, place } = view;
      gl.uniformMatrix3fv(place("turn"), false, r);
      gl.uniform1f(place("face"), face);
      gl.uniform1i(place("art"), face > 0 ? 0 : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      frame = 0;
      const dt = before ? Math.min(0.032, (now - before) / 1000) : 0.016;
      before = now;
      const d = k.drag;
      // A slow sway keeps the light alive; it stops while the card is held.
      const sway = still.matches ? 0 : Math.sin(now / 1900) * 3.5;
      const toYaw = d?.moved ? k.toYaw : k.turns * 180 + rest.yaw + k.aimX * 17 + sway;
      const toPitch = d?.moved ? k.toPitch : rest.pitch - k.aimY * 13;
      if (still.matches) {
        k.yaw = toYaw;
        k.pitch = toPitch;
      } else {
        const [pull, drag] = d?.moved ? [420, 38] : [46, 10];
        for (let i = 0; i < 2; i++) {
          k.vYaw += ((toYaw - k.yaw) * pull - k.vYaw * drag) * (dt / 2);
          k.yaw += k.vYaw * (dt / 2);
          k.vPitch += ((toPitch - k.pitch) * pull - k.vPitch * drag) * (dt / 2);
          k.pitch += k.vPitch * (dt / 2);
        }
      }
      draw();
      if (seen && !still.matches) frame = requestAnimationFrame(tick);
    };
    k.wake = () => {
      if (!frame && seen) frame = requestAnimationFrame(tick);
    };

    // Art is drawn at the size of the canvas, once the font is there, and again after a resize.
    let gone = false;
    const paint = () => {
      const wide = Math.round(body.offsetWidth * Math.min(2, devicePixelRatio));
      if (!wide || !view) return;
      const { gl, place } = view;
      const tall = Math.round(wide * ratio);
      el.width = wide;
      el.height = tall;
      gl.viewport(0, 0, wide, tall);
      gl.uniform2f(place("texel"), 1 / wide, 1 / tall);
      const family = getComputedStyle(root).fontFamily;
      [front, back].forEach((make, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.deleteTexture(gl.getParameter(gl.TEXTURE_BINDING_2D));
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, make(wide, tall, family));
        for (const [name, value] of [
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        ])
          gl.texParameteri(gl.TEXTURE_2D, name, value);
      });
      draw();
      el.dataset.lit = "";
    };
    const size = new ResizeObserver(paint);
    size.observe(body);
    const family = getComputedStyle(root).fontFamily;
    Promise.all([500, 600].map((w) => document.fonts.load(`${w} 40px ${family}`))).then(() => {
      if (!gone) paint();
    });

    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      before = 0;
      if (seen) k.wake();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    watch.observe(box);

    const aim = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse" || still.matches) return;
      const b = root.getBoundingClientRect();
      k.aimX = ((e.clientX - b.left) / b.width) * 2 - 1;
      k.aimY = ((e.clientY - b.top) / b.height) * 2 - 1;
    };
    const leave = () => {
      k.aimX = 0;
      k.aimY = 0;
    };
    root.addEventListener("pointermove", aim);
    root.addEventListener("pointerleave", leave);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      watch.disconnect();
      root.removeEventListener("pointermove", aim);
      root.removeEventListener("pointerleave", leave);
    };
  }, []);

  const turnTo = (next: number) => {
    m.current.turns = next;
    m.current.wake();
    setTurns(next);
  };

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    const k = m.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    k.dragged = false;
    k.drag = { x: e.clientX, y: e.clientY, yaw: k.yaw, pitch: k.pitch, moved: false };
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const k = m.current;
    const d = k.drag;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    k.toYaw = d.yaw + dx * 0.55;
    k.toPitch = Math.max(-38, Math.min(38, d.pitch - dy * 0.3));
    k.wake();
  };
  const up = () => {
    const k = m.current;
    const moved = k.drag?.moved;
    k.drag = null;
    if (!moved) return;
    k.dragged = true;
    // Lands on the face it was heading for, so a flick turns it over.
    turnTo(Math.round((k.yaw + k.vYaw * 0.22 - rest.yaw) / 180));
  };

  const label = turns % 2 ? "Back of the card" : "Front of the card";

  return (
    <div ref={stage} className={s.stage}>
      <span ref={shade} className={s.shade} aria-hidden="true" />
      <button
        ref={card}
        type="button"
        className={s.card}
        aria-label={`${label}. Turn it over`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => {
          m.current.drag = null;
        }}
        onClick={() => {
          // The click that ends a drag is not a request to turn the card.
          if (m.current.dragged) m.current.dragged = false;
          else turnTo(turns + 1);
        }}
      >
        {[-2.4, -1.2, 0, 1.2, 2.4].map((z) => (
          <span key={z} className={s.edge} style={{ transform: `translateZ(${z}px)` }} />
        ))}
        <canvas ref={canvas} className={s.metal} />
      </button>
      <button type="button" className={s.turn} onClick={() => turnTo(turns + 1)}>
        <RotateCw size={17} />
        Turn it over
      </button>
    </div>
  );
}
