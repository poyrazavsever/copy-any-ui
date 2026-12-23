"use client";

import { useEffect, useRef, useState } from "react";
import s from "./skincare.module.css";

/**
 * A live surface of cream. One pass keeps a height map that the pointer ploughs through and that slowly
 * flows back; the other lights it, together with the still swirl underneath.
 */
const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

const SIM = `#version 300 es
precision highp float;
uniform sampler2D h;uniform vec2 size;uniform vec4 stroke;uniform vec2 dir;uniform float force,radius,dt;out vec4 o;
float H(vec2 p){return texture(h,p/size).r;}
void main(){
  vec2 p=gl_FragCoord.xy;float c=H(p);
  float a=(H(p+vec2(1,0))+H(p-vec2(1,0))+H(p+vec2(0,1))+H(p-vec2(0,1)))*.25;
  c=mix(c,a,1.-exp(-dt*3.4));
  c*=exp(-dt*(.16+.05/(abs(c)+.12)));
  if(force>0.){
    vec2 e=stroke.zw-stroke.xy;float k=clamp(dot(p-stroke.xy,e)/max(dot(e,e),1e-4),0.,1.);
    vec2 q=(p-stroke.xy-e*k)/radius;
    // across the stroke it is a groove with two banks, along it nothing but a soft end
    float side=dot(q,vec2(-dir.y,dir.x)),along=dot(q,dir);float a2=side*side;
    float groove=-exp(-a2*1.5)+.58*exp(-pow((abs(side)-1.5)*2.3,2.))+.07*sin(side*9.)*exp(-a2*1.2);
    float w=exp(-along*along*3.2)*smoothstep(2.6,1.5,abs(side))*force;
    c=mix(c,groove,w);
  }
  o=vec4(clamp(c,-1.2,1.2),0,0,1);
}`;

/** The still swirl, drawn once per size. */
const BASE = `#version 300 es
precision highp float;precision highp int;
uniform vec2 res;out vec4 o;
float hash(vec2 p){uvec2 q=uvec2(ivec2(p)+4096);uint n=q.x*374761393u+q.y*668265263u;n=(n^(n>>13u))*1274126177u;n^=n>>16u;return float(n&65535u)/65535.;}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float swirl(vec2 p,vec2 c,float turn,float width,float grip){
  vec2 q=p-c;float r=length(q),a=atan(q.y,q.x);
  float bend=.20*noise(q*1.5+c*7.)+.035*noise(q*4.+3.);
  float f=(r+bend)/width-a*turn/6.28318;float k=fract(f);
  // a fold: a long soft rise and a steep, rounded fall
  float ridge=smoothstep(0.,.80,k)*(1.-smoothstep(.80,1.,k));
  float lip=.16*exp(-pow((k-.76)/.07,2.));
  vec2 d=q/max(r,.001);
  float comb=.034*sin(k*36.+2.4*noise(d*1.5+q*1.3))*noise(d*3.+q*2.4+9.);
  comb*=smoothstep(.05,.3,k)*smoothstep(.82,.62,k);
  return (ridge*.9+lip+comb)*smoothstep(0.,grip,r);
}
float base(vec2 p){
  float a=swirl(p,vec2(.50,.22),1.,.46,.16);
  float b=swirl(p,vec2(-.66,-.30),-1.,.56,.2);
  float m=smoothstep(-.34,.30,p.x*.85+p.y*.55+.26*noise(p*1.8)+.02);
  return mix(b,a,m)+.20*noise(p*1.1+4.);
}
void main(){o=vec4(base((gl_FragCoord.xy-.5*res)/max(res.y,res.x*.56)),0,0,1);}`;

const LIT = `#version 300 es
precision highp float;
uniform sampler2D h,still;uniform vec2 res;uniform vec3 deep,mid,light;out vec4 o;
float field(vec2 px){
  vec2 uv=px/res;float s=texture(h,uv).r;
  return texture(still,uv).r*.17*(1.-.75*smoothstep(0.,.5,abs(s)))+s*.062;
}
void main(){
  vec2 px=gl_FragCoord.xy;float u=max(res.y,res.x*.56);float e=1.6*u/900.;
  float c=field(px);
  float l=field(px-vec2(e,0)),r=field(px+vec2(e,0)),d=field(px-vec2(0,e)),up=field(px+vec2(0,e));
  vec3 n=normalize(vec3((l-r)*u/e*.5,(d-up)*u/e*.5,.62));
  float far=e*9.;
  float hollow=(field(px+vec2(far,0))+field(px-vec2(far,0))+field(px+vec2(0,far))+field(px-vec2(0,far)))*.25-c;
  vec3 L=normalize(vec3(-.62,.66,.52));
  float shade=0.;for(int i=1;i<9;i++){float f=float(i)*u*.011;shade=max(shade,(field(px+L.xy*f)-c-.0062*float(i))*17./(1.+float(i)*.35));}
  float sun=(1.-.72*clamp(shade,0.,1.))*clamp(dot(n,L)*1.15+.12,0.,1.);
  float key=clamp(.27+.80*sun+.16*n.y+.10*n.x,0.,1.);
  float occ=clamp(1.-hollow*11.,.55,1.15);
  vec3 col=mix(deep,mid,smoothstep(.06,.60,key*occ));
  col=mix(col,light,smoothstep(.50,1.12,key*occ));
  col+=vec3(.16,.035,.01)*smoothstep(.55,.2,key)*.35;
  vec3 hv=normalize(L+vec3(0,0,1));float sp=max(dot(n,hv),0.);
  col+=vec3(1.,.93,.86)*(pow(sp,46.)*.34+pow(sp,12.)*.07)*(1.-clamp(shade,0.,1.));
  vec2 v=px/res-.5;col*=1.-.30*dot(v,v)-.13*smoothstep(.1,-.5,v.y);
  o=vec4(col+(fract(sin(dot(px,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1);
}`;

const rgb = (hex: string) => {
  const n = Number.parseInt(hex.trim().slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as const;
};

export function Cream() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const cv = ref.current;
    const host = cv?.parentElement;
    if (!cv || !host) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return;
    const gl = cv.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
    if (!gl?.getExtension("EXT_color_buffer_float")) return;
    gl.getExtension("OES_texture_float_linear");
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    const bind = (p: WebGLProgram) => gl.useProgram(p);

    const program = (frag: string) => {
      const p = gl.createProgram();
      for (const [type, text] of [
        [gl.VERTEX_SHADER, VERT],
        [gl.FRAGMENT_SHADER, frag],
      ] as const) {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, text);
        gl.compileShader(sh);
        gl.attachShader(p, sh);
      }
      gl.linkProgram(p);
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
    };
    const sim = program(SIM);
    const lit = program(LIT);
    const swirl = program(BASE);
    if (!sim || !lit || !swirl) return;
    const at = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
    const uSim = {
      size: at(sim, "size"),
      stroke: at(sim, "stroke"),
      dir: at(sim, "dir"),
      force: at(sim, "force"),
      radius: at(sim, "radius"),
      dt: at(sim, "dt"),
    };
    const uLit = {
      res: at(lit, "res"),
      still: at(lit, "still"),
      deep: at(lit, "deep"),
      mid: at(lit, "mid"),
      light: at(lit, "light"),
    };
    const css = getComputedStyle(host);
    const tones = (["deep", "mid", "light"] as const).map((k) =>
      rgb(css.getPropertyValue(`--${k}`)),
    );

    let w = 0;
    let h = 0;
    type Target = { tex: WebGLTexture; fb: WebGLFramebuffer };
    let bufs: Target[] = [];
    let still: Target | null = null;
    const target = (tw: number, th: number): Target => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16F, tw, th);
      for (const [key, value] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, key, value);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fb };
    };
    const drop = () => {
      for (const b of still ? [...bufs, still] : bufs) {
        gl.deleteTexture(b.tex);
        gl.deleteFramebuffer(b.fb);
      }
    };
    const build = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      cv.width = Math.round(host.clientWidth * dpr);
      cv.height = Math.round(host.clientHeight * dpr);
      const k = Math.min(1, 720 / Math.max(cv.width, cv.height));
      w = Math.round(cv.width * k);
      h = Math.round(cv.height * k);
      drop();
      bufs = [target(w, h), target(w, h)];
      still = target(cv.width, cv.height);
      bind(swirl);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(at(swirl, "res"), cv.width, cv.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, still.tex);
      gl.activeTexture(gl.TEXTURE0);
    };

    let raf = 0;
    let seen = true;
    let last = 0;
    let clock = 0;
    let calmAt = 0;
    const finger = { x: 0, y: 0, tx: 0, ty: 0, dx: 1, dy: 0, on: false, force: 0 };

    const pass = (dt: number, stroke: readonly number[], force: number) => {
      bind(sim);
      gl.bindFramebuffer(gl.FRAMEBUFFER, bufs[1].fb);
      gl.viewport(0, 0, w, h);
      gl.bindTexture(gl.TEXTURE_2D, bufs[0].tex);
      gl.uniform2f(uSim.size, w, h);
      gl.uniform4f(uSim.stroke, stroke[0], stroke[1], stroke[2], stroke[3]);
      gl.uniform2f(uSim.dir, finger.dx, finger.dy);
      gl.uniform1f(uSim.force, force);
      gl.uniform1f(uSim.radius, Math.max(15, Math.max(w, h) * 0.03));
      gl.uniform1f(uSim.dt, dt);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      bufs.reverse();
    };
    const paint = () => {
      bind(lit);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.bindTexture(gl.TEXTURE_2D, bufs[0].tex);
      gl.uniform2f(uLit.res, cv.width, cv.height);
      gl.uniform1i(uLit.still, 1);
      gl.uniform3f(uLit.deep, ...tones[0]);
      gl.uniform3f(uLit.mid, ...tones[1]);
      gl.uniform3f(uLit.light, ...tones[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const step = (now: number) => {
      const dt = Math.min(now - last, 40) / 1000;
      last = now;
      clock += dt;
      const f = finger;
      const lx = f.x;
      const ly = f.y;
      // the cream drags: the stroke trails a little behind the pointer
      const pull = 1 - Math.exp(-dt * 13);
      f.x += (f.tx - f.x) * pull;
      f.y += (f.ty - f.y) * pull;
      const moved = Math.hypot(f.x - lx, f.y - ly);
      if (moved > 0.4) {
        // the heading turns gently, so a sharp corner leaves a round bend
        const turn = Math.min(1, moved / 9);
        const x = f.dx + ((f.x - lx) / moved - f.dx) * turn;
        const y = f.dy + ((f.y - ly) / moved - f.dy) * turn;
        const n = Math.hypot(x, y) || 1;
        f.dx = x / n;
        f.dy = y / n;
      }
      const want = f.on ? Math.min(1, moved / 1.6) : 0;
      f.force += (want - f.force) * Math.min(1, dt * 16);
      if (f.force > 0.02) calmAt = clock + 9;
      pass(dt, [lx, ly, f.x, f.y], f.force > 0.02 ? f.force * 0.85 : 0);
      paint();
      raf = seen && clock < calmAt ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (raf || !seen) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      finger.tx = ((e.clientX - r.left) / r.width) * w;
      finger.ty = (1 - (e.clientY - r.top) / r.height) * h;
      if (!finger.on) {
        finger.x = finger.tx;
        finger.y = finger.ty;
        finger.on = true;
      }
      calmAt = Math.max(calmAt, clock + 1);
      wake();
    };
    const leave = () => {
      finger.on = false;
    };
    const ro = new ResizeObserver(() => {
      build();
      paint();
      setLive(true);
    });
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && clock < calmAt) wake();
    });
    io.observe(host);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointercancel", leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointercancel", leave);
      drop();
      gl.deleteProgram(swirl);
      gl.deleteProgram(sim);
      gl.deleteProgram(lit);
    };
  }, []);

  return <canvas ref={ref} className={s.cream} data-live={live || undefined} aria-hidden />;
}
