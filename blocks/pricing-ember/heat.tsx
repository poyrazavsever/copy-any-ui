"use client";

import { useEffect, useRef } from "react";
import s from "./pricing-ember.module.css";

/** Counts up with every switch, so the surface knows when and where to flare. */
export type Flare = { count: number; x: number; y: number; on: boolean };

const vertex = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const fragment = `precision highp float;
uniform vec2 size;uniform float time,heat,flare,age,ratio;uniform vec2 from;
uniform vec3 c0,c1,c2,c3,c4;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,v=0.;for(int i=0;i<4;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
vec3 ramp(float t){vec3 c=mix(c0,c1,smoothstep(0.,.36,t));c=mix(c,c2,smoothstep(.3,.72,t));
c=mix(c,c3,smoothstep(.74,1.12,t));return mix(c,c4,smoothstep(1.12,1.55,t));}
void main(){
 vec2 px=gl_FragCoord.xy/ratio;vec2 uv=px/size;vec2 q=px/330.;
 float t=time*.07;
 vec2 w=vec2(fbm(q+vec2(0.,-t*1.6)),fbm(q+vec2(5.2,1.3-t)));
 float n=fbm(q*1.1+w*1.7+vec2(t*.35,-t*2.2));
 float side=1.-.5*pow(abs(uv.x-.42)*1.5,2.);
 float T=(1.-uv.y*(1.02-heat*.3))*side*.86+(n-.5)*(.62+heat*.2)+heat*.1;
 T=min(T,.9+heat*.05);
 float edge=pow(1.-uv.y,14.)*(.32+heat*.4);
 T+=edge*(.35+n);
 float d=distance(px,from);
 float ring=exp(-pow((d-age*760.)/(130.+age*190.),2.));
 float bloom=exp(-d*d/52000.)*exp(-age*3.4);
 T+=flare*(ring*(.18+n*.85)*exp(-age*.95)+bloom*.55);
 vec3 c=ramp(T);
 float glow=0.;
 for(int i=0;i<16;i++){float k=float(i);
  float sp=.05+.07*hash(vec2(k,2.));
  float life=fract(time*sp+hash(vec2(k,7.)));
  vec2 pos=vec2(hash(vec2(k,3.))+.02*sin(time*(.6+hash(vec2(k,9.)))+k*2.)+life*.03,life*(.5+.5*heat+.3*flare));
  float r=distance(px,pos*size);
  float lit=(1.-life)*smoothstep(0.,.06,life)*(.25+.5*heat+flare);
  glow+=lit*(smoothstep(1.7,.4,r)+.1*exp(-r*r/70.));}
 c+=c4*glow;
 c+=(hash(gl_FragCoord.xy+fract(time))-.5)*.022;
 gl_FragColor=vec4(c,1.);}`;

function rgb(value: string) {
  const c = value.trim().replace("#", "");
  return [0, 2, 4].map((i) => Number.parseInt(c.slice(i, i + 2), 16) / 255);
}

/** A slow burning surface. Underneath sits a plain gradient, for browsers without WebGL. */
export function Heat({ level, flare }: { level: number; flare: Flare }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const target = useRef({ level, flare });
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    target.current = { level, flare };
    wake.current();
  }, [level, flare]);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, alpha: false });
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
    const u = {
      size: at("size"),
      time: at("time"),
      heat: at("heat"),
      flare: at("flare"),
      age: at("age"),
      from: at("from"),
      ratio: at("ratio"),
    };
    const style = getComputedStyle(canvas);
    for (let i = 0; i < 5; i++) {
      const [r, g, b] = rgb(style.getPropertyValue(`--sec-heat-${i}`));
      gl.uniform3f(at(`c${i}`), r, g, b);
    }

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let heat = target.current.level;
    let seen = target.current.flare.count;
    let strength = 0;
    let age = 9;
    let time = 24;
    let last = 0;
    let frame = 0;
    let visible = true;
    let width = 1;
    let height = 1;

    const draw = (now: number) => {
      frame = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const { level: goal, flare: f } = target.current;
      if (still.matches) {
        heat = goal;
        strength = 0;
      } else {
        time += dt * (1 + strength * Math.exp(-age * 1.4) * 5);
        heat += (goal - heat) * (1 - Math.exp(-dt * 2.4));
        age += dt;
        if (f.count !== seen) {
          age = 0;
          strength = f.on ? 1 : 0;
        }
      }
      seen = f.count;
      gl.uniform2f(u.size, width, height);
      gl.uniform2f(u.from, f.x, height - f.y);
      gl.uniform1f(u.time, time);
      gl.uniform1f(u.heat, heat);
      gl.uniform1f(u.flare, strength);
      gl.uniform1f(u.age, age);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still.matches && visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const start = () => {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(draw);
    };
    wake.current = start;

    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      const ratio = Math.min(devicePixelRatio, 1.25);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(u.ratio, ratio);
      start();
    });
    resize.observe(canvas);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    view.observe(canvas);
    document.addEventListener("visibilitychange", start);
    still.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      wake.current = () => {};
      resize.disconnect();
      view.disconnect();
      document.removeEventListener("visibilitychange", start);
      still.removeEventListener("change", start);
    };
  }, []);

  return (
    <div className={s.heat} aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
