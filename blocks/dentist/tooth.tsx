"use client";

import { useEffect, useRef } from "react";
import s from "./dentist.module.css";
import { abutment, crown, implantHead, implantThread, type Mesh } from "./tooth-model";

const VERTEX = `
attribute vec3 aPos; attribute vec3 aNormal; attribute float aOpen;
uniform mat3 uTurn; uniform vec3 uPlace; uniform vec2 uView;
varying vec3 vNormal; varying float vOpen; varying vec3 vPos;
void main() {
  vec3 p = uTurn * aPos;
  vNormal = uTurn * aNormal; vOpen = aOpen; vPos = aPos;
  float near = 1.0 + p.z * 0.045;
  vec2 px = uPlace.xy + vec2(p.x, -p.y) * uPlace.z * near;
  gl_Position = vec4(px.x / uView.x * 2.0 - 1.0, 1.0 - px.y / uView.y * 2.0, -p.z * 0.2, 1.0);
}`;

/** A small photo studio: a cool room, one big softbox on the left, a strip on the right. */
const FRAGMENT = `
precision highp float;
varying vec3 vNormal; varying float vOpen; varying vec3 vPos;
uniform float uMetal;
float box(float a, float mid, float half_, float soft) {
  float d = abs(a - mid); d = min(d, 6.28318 - d);
  return 1.0 - smoothstep(half_ - soft, half_ + soft, d);
}
vec3 room(vec3 d, float soft) {
  float a = atan(d.x, d.z);
  vec3 c = mix(vec3(0.40, 0.43, 0.47), vec3(0.80, 0.84, 0.89), smoothstep(-0.8, 0.9, d.y));
  float level = smoothstep(-0.75, 0.0, d.y);
  c = mix(c, vec3(0.24, 0.26, 0.29), 0.8 * box(a, 0.35, 0.42, soft));
  c = mix(c, vec3(0.17, 0.19, 0.22), 0.75 * box(a, -2.0, 0.35, soft));
  c += vec3(0.72, 0.73, 0.74) * box(a, -0.72, 0.46, soft) * level;
  c += vec3(0.80, 0.90, 1.0) * box(a, 1.35, 0.2, soft * 0.8) * level;
  c += vec3(0.55, 0.62, 0.70) * smoothstep(0.72, 0.95, d.y);
  return c;
}
void main() {
  vec3 n = normalize(vNormal);
  vec3 v = vec3(0.0, 0.0, 1.0);
  float nv = max(dot(n, v), 0.0);
  vec3 r = reflect(-v, n);
  vec3 c;
  if (uMetal > 0.5) {
    c = room(r, 0.28) * vec3(0.93, 0.95, 0.985);
    c += vec3(0.10, 0.13, 0.17) * pow(1.0 - nv, 2.0);
    c *= mix(0.14, 1.0, vOpen);
    c = c / (1.0 + c * 0.12);
  } else {
    float key = dot(n, normalize(vec3(-0.55, 0.62, 0.62))) * 0.5 + 0.5;
    float fill = dot(n, normalize(vec3(0.85, -0.1, 0.4))) * 0.5 + 0.5;
    vec3 shade = vec3(0.60, 0.685, 0.785);
    c = mix(shade, vec3(0.92, 0.95, 0.98), smoothstep(0.2, 1.0, key));
    c += vec3(0.06, 0.08, 0.10) * fill;
    c *= mix(vec3(0.52, 0.61, 0.72), vec3(1.0), smoothstep(0.05, 0.95, vOpen));
    float gloss = 0.05 + 0.55 * pow(1.0 - nv, 3.5);
    c = mix(c, room(r, 0.35) * 1.08, gloss);
    float window = box(atan(r.x, r.z), -0.72, 0.3, 0.16) * smoothstep(-0.2, 0.1, r.y) * (1.0 - smoothstep(0.5, 0.78, r.y));
    c += vec3(0.30) * window * vOpen;
    float strip = box(atan(r.x, r.z), 1.25, 0.1, 0.1) * smoothstep(-0.5, 0.0, r.y);
    c += vec3(0.20, 0.23, 0.26) * strip;
  }
  gl_FragColor = vec4(min(c, 1.0), 1.0);
}`;

const PARTS = [
  { name: "Crown", note: "Porcelain, mixed to match the tooth next door" },
  { name: "Abutment", note: "The link between tooth and root" },
  { name: "Implant", note: "Titanium. Bone grows onto it in about three months" },
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

/** Yaw, then pitch, as a column-major mat3. */
function turn(yaw: number, pitch: number, roll = 0) {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  const [cr, sr] = [Math.cos(roll), Math.sin(roll)];
  const rows = [
    [cy, 0, sy],
    [sy * sp, cp, -cy * sp],
    [-sy * cp, sp, cy * cp],
  ];
  const x = rows[0].map((k, i) => k * cr - rows[1][i] * sr);
  const y = rows[0].map((k, i) => k * sr + rows[1][i] * cr);
  return new Float32Array([x[0], y[0], rows[2][0], x[1], y[1], rows[2][1], x[2], y[2], rows[2][2]]);
}

/**
 * An implant in its three parts. Scrolling lowers the crown, screws the implant up to meet it and
 * closes the gaps; the pointer turns it. Drawn from code, no model file.
 */
export function Tooth() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = stage.current;
    const el = canvas.current;
    const gl = el?.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!box || !el || !gl) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const labels = [...box.querySelectorAll<HTMLElement>("[data-part]")];

    const program = gl.createProgram();
    for (const [type, code] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(program);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const [uTurn, uPlace, uView, uMetal] = ["uTurn", "uPlace", "uView", "uMetal"].map(uniform);

    const upload = (mesh: Mesh) => {
      const data = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, data);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW);
      const index = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.STATIC_DRAW);
      return { data, index, count: mesh.index.length };
    };
    const buffers = [crown(), abutment(), implantHead(), implantThread()].map(upload);
    const attributes = [
      [gl.getAttribLocation(program, "aPos"), 3, 0],
      [gl.getAttribLocation(program, "aNormal"), 3, 12],
      [gl.getAttribLocation(program, "aOpen"), 1, 24],
    ] as const;
    for (const [at] of attributes) gl.enableVertexAttribArray(at);
    gl.enable(gl.DEPTH_TEST);

    let width = 0;
    let height = 0;
    const measure = () => {
      width = el.clientWidth;
      height = box.clientHeight;
      const ratio = Math.min(devicePixelRatio, 2);
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(uView, width, height);
    };

    const draw = (part: number, rotation: Float32Array, x: number, y: number, unit: number) => {
      const { data, index, count } = buffers[part];
      gl.bindBuffer(gl.ARRAY_BUFFER, data);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
      for (const [at, size, offset] of attributes) {
        gl.vertexAttribPointer(at, size, gl.FLOAT, false, 28, offset);
      }
      gl.uniformMatrix3fv(uTurn, false, rotation);
      gl.uniform3f(uPlace, x, y, unit);
      gl.uniform1f(uMetal, part === 0 ? 0 : 1);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    };

    const aim = { x: 0, y: 0 };
    const now = { x: 0, y: 0, closed: 0 };
    let frame = 0;
    let seen = false;
    let last = 0;

    const paint = (time: number) => {
      const css = getComputedStyle(box);
      const unit = Number.parseFloat(css.getPropertyValue("--unit")) || 195;
      const first = Number.parseFloat(css.getPropertyValue("--first")) || 365;
      const lead = Number.parseFloat(css.getPropertyValue("--lead")) || 0;
      // Apart: small gaps. Closed: the collar carries the crown and sits on the implant.
      const apart = [first, first + 1.8 * unit, first + 3.93 * unit];
      const root = first + 3.2 * unit;
      const closed = [root - 2.31 * unit, root - 1.81 * unit, root];
      const t = now.closed;
      const steps = [ease(Math.min(t * 1.15, 1)), ease(Math.min(t * 1.3, 1)), ease(t)];
      const float = still.matches ? 0 : Math.sin(time / 1500) * 5 * (1 - t);
      const y = apart.map((from, i) => mix(from, closed[i], steps[i]));
      const x = width / 2;
      const sway = still.matches ? 0 : Math.sin(time / 2600) * 0.08;
      const yaw = 0.42 + sway + now.x * 0.55;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const tilt = 0.36 + now.y * 0.2;
      const lean = (1 - steps[0]) * -0.05 + now.x * 0.03;
      const metal = turn(yaw, 0.2 + now.y * 0.1, now.x * 0.02);
      const screw = turn(yaw - (1 - steps[2]) * 7, 0.2 + now.y * 0.1, now.x * 0.02);
      draw(3, screw, x, y[2], unit);
      draw(2, metal, x, y[2], unit);
      draw(1, metal, x, y[1], unit);
      draw(0, turn(yaw, mix(tilt, 0.24 + now.y * 0.12, steps[0]), lean), x, y[0] + float, unit);
      labels.forEach((label, i) => {
        const shift = [0, mix(0.05, 0.6, steps[1]), -0.2][i];
        label.style.transform = `translate3d(0, ${(y[i] + shift * unit + lead).toFixed(1)}px, 0)`;
      });
    };

    const target = () => {
      if (still.matches) return 0;
      const top = box.getBoundingClientRect().top;
      const run = Number.parseFloat(getComputedStyle(box).getPropertyValue("--run")) || 340;
      return Math.min(Math.max((-top - 20) / run, 0), 1);
    };

    const tick = (time: number) => {
      const step = Math.min((time - last) / 1000, 0.05);
      last = time;
      const k = 1 - Math.exp(-step * 7);
      now.closed += (target() - now.closed) * (1 - Math.exp(-step * 11));
      now.x += (aim.x - now.x) * k;
      now.y += (aim.y - now.y) * k;
      paint(time);
      frame = seen && !still.matches ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const point = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      aim.x = (event.clientX / innerWidth) * 2 - 1;
      aim.y = (event.clientY / innerHeight) * 2 - 1;
    };
    const resize = new ResizeObserver(() => {
      measure();
      paint(performance.now());
    });
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) start();
    });
    measure();
    now.closed = target();
    resize.observe(box);
    watch.observe(box);
    addEventListener("pointermove", point, { passive: true });
    still.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      removeEventListener("pointermove", point);
      still.removeEventListener("change", start);
    };
  }, []);

  return (
    <div ref={stage} className={s.stage}>
      <canvas ref={canvas} role="img" aria-label="A dental implant: crown, abutment and screw" />
      <ul className={s.parts}>
        {PARTS.map(({ name, note }) => (
          <li key={name} data-part>
            <b>{name}</b>
            <span>{note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
