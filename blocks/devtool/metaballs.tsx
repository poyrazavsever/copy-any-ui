"use client";

import { useEffect, useRef } from "react";
import s from "./devtool.module.css";

const FS = `#version 300 es
precision highp float;
in vec2 P; uniform vec2 size; uniform vec3 ink; uniform vec3 mouse; uniform vec2 dot0; uniform float px;
out vec4 c;
const float R=.247;
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float seg(vec2 p,vec2 a,vec2 b,float r){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r; }
float field(vec2 p){
  float k=.30, d=1e9;
  for(int i=0;i<12;i++){ vec2 g=vec2(float(i%4),float(i/4)); if(i==2) g=dot0; if(i==5||i==6) continue; d=smin(d,length(p-g)-R,.12); }
  // Two joints in the middle row hold the letters together.
  float body=1e9;
  body=min(seg(p,vec2(0.,0.),vec2(1.,1.),.12),seg(p,vec2(0.,2.),vec2(1.,1.),.12));
  body=smin(body,seg(p,vec2(1.,0.),vec2(1.,2.),.14),k);
  body=smin(body,seg(p,vec2(1.,1.),vec2(2.,1.),.13),k);
  body=smin(body,seg(p,vec2(2.,1.),vec2(3.,0.),.12),k);
  body=smin(body,seg(p,vec2(2.,1.),vec2(3.,2.),.12),k);
  body=smin(body,seg(p,vec2(2.,1.),vec2(2.,2.),.14),k);
  d=smin(d,body,k);
  if(mouse.z>.001) d=smin(d,length(p-mouse.xy)-.2*mouse.z,.42*mouse.z+.001);
  return d;
}
void main(){
  float d=field(P);
  float fill=smoothstep(px,-px,d);
  float line=0.;
  for(int i=1;i<4;i++){ float o=field(P-vec2(0.,float(i)*.1)); line=max(line,smoothstep(px*1.5,0.,abs(o+px))*(1.-float(i)*.18)); }
  // Only the undersides show, as if the shape were lifted off the page.
  float a=max(fill,line*(1.-fill)*smoothstep(-px,px,d));
  c=vec4(ink,1.)*a;
}`;
const VS = `#version 300 es
in vec2 v; uniform vec2 size; out vec2 P;
void main(){ P=(v*vec2(.5,-.5)+.5)*size-vec2(.42,.42); gl_Position=vec4(v,0.,1.); }`;

/** Eleven dots and a loose one. The pointer is a twelfth drop: come close and they flow together. */
export function Metaballs() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const gl = cv?.getContext("webgl2", { premultipliedAlpha: true });
    if (!cv || !gl) return;
    const p = gl.createProgram();
    for (const [t, src] of [
      [gl.VERTEX_SHADER, VS],
      [gl.FRAGMENT_SHADER, FS],
    ] as const) {
      const sh = gl.createShader(t);
      if (!sh) return;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, "v");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(p, n);
    const ink = getComputedStyle(cv).getPropertyValue("--ink-rgb").split(",").map(Number);
    gl.uniform3f(u("ink"), ink[0] / 255, ink[1] / 255, ink[2] / 255);
    gl.uniform2f(u("size"), W, H);

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const m = { x: 2, y: 0.6, z: 0, tx: 2, ty: 0.6, on: 0 };
    const d = { x: 2, y: 0 };
    let frame = 0;
    let seen = false;
    const draw = (now: number) => {
      const t = now / 1000;
      m.x += (m.tx - m.x) * 0.16;
      m.y += (m.ty - m.y) * 0.16;
      m.z += (m.on - m.z) * 0.12;
      // The loose dot wanders on its own and leans toward the pointer.
      const near = m.z * Math.max(0, 1 - Math.hypot(m.x - 2, m.y) / 1.6);
      const gx = 2 + (still ? 0 : Math.sin(t * 0.8) * 0.05) + (m.x - 2) * near * 0.55;
      const gy = 0 + (still ? 0 : Math.max(0, Math.sin(t * 0.55)) ** 3 * 0.34) + m.y * near * 0.55;
      d.x += (gx - d.x) * 0.1;
      d.y += (gy - d.y) * 0.1;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform3f(u("mouse"), m.x, m.y, m.z);
      gl.uniform2f(u("dot0"), d.x, d.y);
      gl.uniform1f(u("px"), (W / cv.width) * 0.8);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      frame = seen && !still ? requestAnimationFrame(draw) : 0;
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const ro = new ResizeObserver(() => {
      const r = Math.min(2, devicePixelRatio);
      cv.width = cv.clientWidth * r;
      cv.height = cv.clientHeight * r;
      kick();
    });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) kick();
    });
    io.observe(cv);
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      m.tx = ((e.clientX - r.left) / r.width) * W - 0.42;
      m.ty = ((e.clientY - r.top) / r.height) * H - 0.42;
      if (m.z < 0.05) {
        m.x = m.tx;
        m.y = m.ty;
      }
      m.on = still ? 0 : 1;
    };
    const out = () => {
      m.on = 0;
    };
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerdown", move);
    cv.addEventListener("pointerleave", out);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerdown", move);
      cv.removeEventListener("pointerleave", out);
    };
  }, []);
  return <canvas ref={ref} className={s.balls} />;
}

/** Size of the drawing in grid steps, margins included. */
const W = 3.84;
const H = 3.0;
