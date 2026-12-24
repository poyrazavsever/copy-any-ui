"use client";

import { useEffect, useRef, useState } from "react";
import s from "./dash-agenda.module.css";

/** A black drop: centre and size in pixels. An eye blinks and looks at the pointer. */
export type Drop = { x: number; y: number; w: number; h: number; eye?: boolean };

type Body = {
  now: number[];
  speed: number[];
  goal: number[];
  eye: boolean;
  /** 0 to 1: how much it pulls on its neighbours. New and leaving drops do not pull yet. */
  pull: number;
  leaving: boolean;
};

const most = 14;
const vertex = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const fragment = `precision highp float;
uniform vec4 b[${most}];uniform vec2 m[${most}];uniform float n,ratio,high,soft,cap;uniform vec3 ink;
float box(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 p=vec2(gl_FragCoord.x,high-gl_FragCoord.y)/ratio;float d=1e4;
for(int i=0;i<${most};i++){if(float(i)>=n)break;vec2 h=max(b[i].zw*.5,.01);
float e=box(p-b[i].xy,h,min(cap,min(h.x,h.y)));float k=soft*m[i].x+.001;
float t=max(k-abs(d-e),0.)/k;d=min(d,e)-t*t*k*.25;}
float a=clamp(.5-d*ratio,0.,1.);gl_FragColor=vec4(ink*a,a);}`;

const parts = (d: Drop) => [d.x, d.y, d.w, d.h];

/** How far two drops are apart: zero when they overlap, then the centres decide. */
function apart(a: number[], b: number[]) {
  const dx = Math.max(0, Math.abs(a[0] - b[0]) - (a[2] + b[2]) / 2);
  const dy = Math.max(0, Math.abs(a[1] - b[1]) - (a[3] + b[3]) / 2);
  return Math.hypot(dx, dy) * 10 + Math.hypot(a[0] - b[0], a[1] - b[1]);
}

/** Hands every drop a goal. Too few drops: one splits. Too many: they run into the nearest. */
function assign(bodies: Body[], drops: Drop[]) {
  const goals = drops.map(parts);
  const free = new Set(bodies);
  const taken = new Map<number, Body>();
  const pairs = bodies
    .flatMap((body) => goals.map((goal, i) => ({ body, i, d: apart(body.now, goal) })))
    .sort((a, b) => a.d - b.d);
  for (const { body, i } of pairs) {
    if (!free.has(body) || taken.has(i)) continue;
    free.delete(body);
    taken.set(i, body);
  }
  goals.forEach((goal, i) => {
    let body = taken.get(i);
    if (!body) {
      const parent = pairs.find((pair) => pair.i === i)?.body;
      const from = parent ? parent.now : [goal[0], goal[1], 0, 0];
      body = { now: [...from], speed: [0, 0, 0, 0], goal, eye: false, pull: 0, leaving: false };
      bodies.push(body);
    }
    body.goal = goal;
    body.eye = Boolean(drops[i].eye);
    body.leaving = false;
  });
  for (const body of free) {
    const near = goals.length
      ? goals.reduce((a, b) => (apart(body.now, a) <= apart(body.now, b) ? a : b))
      : [body.now[0], body.now[1], 0, 0];
    body.goal = near;
    body.leaving = true;
  }
}

function hex(value: string) {
  const c = value.trim().replace("#", "");
  return [0, 2, 4].map((i) => Number.parseInt(c.slice(i, i + 2), 16) / 255);
}

export function Liquid({ drops, soft, round }: { drops: Drop[]; soft: number; round: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const bodies = useRef<Body[]>([]);
  const wanted = useRef(drops);
  const wake = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    wanted.current = drops;
    assign(bodies.current, drops);
    wake.current();
  }, [drops]);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!canvas || !gl) return;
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
    gl.bindAttribLocation(program, 0, "p");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const u = { b: at("b"), m: at("m"), n: at("n"), ratio: at("ratio"), high: at("high") };
    gl.uniform1f(at("soft"), soft);
    gl.uniform1f(at("cap"), round);
    const [r, g, b] = hex(getComputedStyle(canvas).getPropertyValue("--sec-ink"));
    gl.uniform3f(at("ink"), r, g, b);

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const look = [0, 0];
    const aim = [0, 0];
    let frame = 0;
    let last = 0;
    let visible = true;
    let ratio = 1;
    let blink = 0;
    let nextBlink = 2.2;

    const draw = (time: number) => {
      frame = 0;
      const dt = Math.min(0.034, last ? (time - last) / 1000 : 0.016);
      last = time;
      let busy = false;
      const list = bodies.current;
      for (const body of list) {
        if (still.matches) {
          body.now = [...body.goal];
          body.pull = body.leaving ? 0 : 1;
          continue;
        }
        const pull = body.leaving ? 0 : 1;
        body.pull += (pull - body.pull) * (1 - Math.exp(-dt * 7));
        for (let half = 0; half < 2; half++)
          for (let i = 0; i < 4; i++) {
            const force = (body.goal[i] - body.now[i]) * 210 - body.speed[i] * 23;
            body.speed[i] += (force * dt) / 2;
            body.now[i] += (body.speed[i] * dt) / 2;
          }
        const off = body.goal.reduce((sum, v, i) => sum + Math.abs(v - body.now[i]), 0);
        if (off > 0.15 || Math.abs(pull - body.pull) > 0.01) busy = true;
        else body.now = [...body.goal];
      }
      bodies.current = list.filter(
        (body) =>
          !body.leaving ||
          body.pull > 0.02 ||
          body.goal.some((v, i) => Math.abs(v - body.now[i]) > 0.6),
      );
      if (still.matches) bodies.current = bodies.current.filter((body) => !body.leaving);

      const eyes = bodies.current.some((body) => body.eye);
      let lid = 1;
      if (eyes && !still.matches) {
        busy = true;
        blink += dt;
        if (blink > nextBlink) {
          const t = (blink - nextBlink) / 0.2;
          lid = Math.max(0.08, Math.abs(1 - 2 * Math.min(1, t)));
          if (t >= 1) {
            nextBlink = nextBlink === 2.2 ? 0.25 : 2.2;
            blink = 0;
          }
        }
        for (const i of [0, 1]) look[i] += (aim[i] - look[i]) * (1 - Math.exp(-dt * 9));
      } else {
        look[0] = 0;
        look[1] = 0;
      }

      const shown = bodies.current.slice(0, most);
      const boxes = new Float32Array(most * 4);
      const pulls = new Float32Array(most * 2);
      shown.forEach((body, i) => {
        const [x, y, w, h] = body.now;
        const e = body.eye ? 1 : 0;
        boxes.set([x + look[0] * e, y + look[1] * e, Math.max(0, w), h * (e ? lid : 1)], i * 4);
        pulls[i * 2] = body.pull;
      });
      gl.uniform4fv(u.b, boxes);
      gl.uniform2fv(u.m, pulls);
      gl.uniform1f(u.n, shown.length);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (busy && visible && !document.hidden && !still.matches)
        frame = requestAnimationFrame(draw);
    };
    const go = () => {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(draw);
    };
    wake.current = go;
    bodies.current = [];
    assign(bodies.current, wanted.current);
    for (const body of bodies.current) {
      body.now = [...body.goal];
      body.pull = 1;
    }

    const resize = new ResizeObserver(([entry]) => {
      ratio = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(entry.contentRect.width * ratio);
      canvas.height = Math.round(entry.contentRect.height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(u.ratio, ratio);
      gl.uniform1f(u.high, canvas.height);
      cancelAnimationFrame(frame);
      frame = 0;
      draw(performance.now());
      setReady(true);
    });
    resize.observe(canvas);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) go();
    });
    view.observe(canvas);
    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left - box.width / 2;
      const y = event.clientY - box.top - box.height / 2;
      const far = Math.hypot(x, y) || 1;
      const reach = Math.min(20, far / 14);
      aim[0] = (x / far) * reach;
      aim[1] = (y / far) * reach;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", go);
    return () => {
      cancelAnimationFrame(frame);
      wake.current = () => {};
      resize.disconnect();
      view.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", go);
    };
  }, [soft, round]);

  return (
    <div className={s.liquid} aria-hidden="true">
      <canvas ref={ref} />
      {!ready &&
        drops.map((d) => (
          <span
            key={`${d.x} ${d.y}`}
            style={{
              left: d.x - d.w / 2,
              top: d.y - d.h / 2,
              width: d.w,
              height: d.h,
              borderRadius: round,
            }}
          />
        ))}
    </div>
  );
}

/** The size of an element, with a sensible value for the first paint. */
export function useSize<T extends HTMLElement>(width: number, height: number) {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width, height });
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const watch = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      setSize((old) => (old.width === w && old.height === h ? old : { width: w, height: h }));
    });
    watch.observe(node);
    return () => watch.disconnect();
  }, []);
  return [ref, size] as const;
}
