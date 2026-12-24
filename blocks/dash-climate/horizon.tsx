"use client";

import { type RefObject, useEffect, useRef } from "react";
import s from "./dash-climate.module.css";

const vertex = "attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }";
const fragment = `precision highp float;
uniform vec2 size; uniform float time, heat; uniform vec3 deep, hot, pale;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float cloud(vec2 p){ return noise(p)*.55+noise(p*2.1+7.)*.3+noise(p*4.3+3.)*.15; }
void main(){
  vec2 p=gl_FragCoord.xy/size.x; float h=size.y/size.x;
  float r=.68; vec2 c=vec2(.5,h*.49-r);
  float haze=(noise(vec2(p.x*9.,time*.5))-.5)*.0035*heat;
  float d=length(p-c)-r+haze;
  float air=smoothstep(-.03,.1,-d);
  float warm=.16+.84*heat;
  // The sky: a thin bright line of air, then a wide glow that climbs as the room gets warmer.
  float side=1.-.55*pow(abs(p.x-.5)*2.,2.);
  float glow=exp(-max(d,0.)*(15.-8.*heat))*warm*side;
  float line=exp(-max(d,0.)*90.)*heat;
  vec3 sky=deep*glow*1.05+hot*glow*glow*.34*heat+hot*line*.2;
  // The ground: lit along the limb, dark towards the foot, with slow weather in it.
  float in_=clamp(-d/.62,0.,1.);
  float w=cloud(vec2(p.x*3.2+time*.012,p.y*7.-time*.004));
  vec3 land=mix(hot*.42+pale*.05,deep*.55,pow(in_,.55));
  land*=(.36+.9*heat)*(.86+.28*w);
  land+=mix(hot,pale,.35)*exp(d*30.)*(.05+.3*heat)*side;
  vec3 col=mix(sky,land,smoothstep(.0018,-.0018,d));
  col+=(hash(gl_FragCoord.xy+fract(time))-.5)/200.;
  gl_FragColor=vec4(max(col,0.),1.); }`;

/** A dark planet seen from its own sky. Its edge glows with the heat of the room. */
export function Horizon({ heat }: { heat: RefObject<{ value: number; wake: () => void }> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const gl = el?.getContext("webgl", { antialias: false, alpha: false });
    if (!el || !gl) return;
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
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    for (const [name, prop] of [
      ["deep", "--dc-deep"],
      ["hot", "--sec-accent"],
      ["pale", "--dc-ember"],
    ]) {
      if (!probe) continue;
      probe.fillStyle = getComputedStyle(el).getPropertyValue(prop).trim();
      probe.fillRect(0, 0, 1, 1);
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
      gl.uniform3f(at(name), r / 255, g / 255, b / 255);
    }
    const uSize = at("size");
    const uTime = at("time");
    const uHeat = at("heat");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let warm = heat.current.value;
    let frame = 0;
    let last = 0;
    let time = 0;
    let visible = false;

    const paint = () => {
      gl.uniform2f(uSize, el.width, el.height);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uHeat, warm);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const run = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      // Heat takes its time to arrive, and longer to leave.
      const goal = heat.current.value;
      warm += (goal - warm) * (1 - Math.exp(-dt * (goal > warm ? 3.2 : 1.8)));
      paint();
      frame = visible ? requestAnimationFrame(run) : 0;
    };
    const start = () => {
      if (calm.matches) {
        warm = heat.current.value;
        paint();
      } else if (!frame && visible) {
        last = performance.now();
        frame = requestAnimationFrame(run);
      }
    };
    heat.current.wake = start;
    const ro = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      el.width = Math.max(1, Math.round(el.clientWidth * ratio));
      el.height = Math.max(1, Math.round(el.clientHeight * ratio));
      gl.viewport(0, 0, el.width, el.height);
      paint();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
      frame = 1;
    };
  }, [heat]);

  return (
    <div className={s.sky} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
