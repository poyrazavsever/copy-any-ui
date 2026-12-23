"use client";

import { useEffect, useRef, useState } from "react";
import s from "./ai.module.css";

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
/*
 * One pass, in CSS pixels from the top left:
 * two beams that fall towards an apex and lean to the pointer, a dotted halo, a ring,
 * and three panes of glass marched only inside that ring.
 */
const FRAG = `
precision highp float;
uniform vec2 uRes,uPt,uC;uniform float uD,uT,uR,uApex,uBend,uPulse,uOpen,uFrom,uGlow;
uniform vec3 uA,uB,uCol,uBg;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float curve(float d,float k){return 140.*k*(1.-exp(-d/(36.*k)))+d*.5;}
float slope(float d,float k){return 3.9*exp(-d/(36.*k))+.5;}
// a square pane with a square opening: outer half size, inner half size
float pane(vec3 p,float o,float i){
  vec2 q=abs(p.xz);float m=max(q.x,q.y);
  vec2 e=max(q-o+.05,0.);float outer=length(e)+min(max(q.x-o+.05,q.y-o+.05),0.)-.05;
  float hole=i-m;
  float flat2=i>0.?max(outer,hole):outer;
  vec2 w=vec2(flat2,abs(p.y)-.12);
  return min(max(w.x,w.y),0.)+length(max(w,0.))-.018;
}
float layerY(int i){
  if(i==0)return mix(.52,1.5,uOpen);
  if(i==1)return mix(0.,-1.12,uOpen);
  return mix(-.52,-1.5,uOpen);
}
float scene(vec3 p,out int id){
  float a=pane(p-vec3(0.,layerY(0),0.),.86,.5);
  float b=pane(p-vec3(0.,layerY(1),0.),.86,.62-.0*uOpen);
  float c=pane(p-vec3(0.,layerY(2),0.),.86,-1.);
  id=0;float d=a;if(b<d){d=b;id=1;}if(c<d){d=c;id=2;}
  return d;
}
vec3 env(vec3 d){
  float l=smoothstep(.55,1.,-d.x)+smoothstep(.6,1.,d.x)*.8;
  float t=smoothstep(.3,1.,d.y);
  return uA*l*1.25+uB*t*.35+uB*.05+uA*pow(max(0.,sin(d.x*9.+d.y*5.)),9.)*.2;
}
vec3 glass(vec2 uv,out float cover){
  vec3 ro=vec3(0.,3.1,5.);vec3 f=normalize(-ro);vec3 r=normalize(cross(f,vec3(0.,1.,0.)));vec3 u=cross(r,f);
  vec3 rd=normalize(f*3.1+uv.x*r+uv.y*u);
  float yaw=.785+sin(uT*.35)*.16+(uPt.x-uC.x)/uRes.x*.35;
  ro.xz*=rot(yaw);rd.xz*=rot(yaw);
  float t=3.2;vec3 sum=vec3(0.);float through=1.;cover=0.;
  for(int h=0;h<3;h++){
    float d=0.;int id=0;bool hit=false;
    for(int i=0;i<34;i++){
      d=scene(ro+rd*t,id);
      if(d<.0025){hit=true;break;}
      t+=d;if(t>9.5)break;
    }
    if(!hit)break;
    vec3 p=ro+rd*t;vec2 e=vec2(.002,0.);int z;
    vec3 n=normalize(vec3(scene(p+e.xyy,z)-scene(p-e.xyy,z),scene(p+e.yxy,z)-scene(p-e.yxy,z),scene(p+e.yyx,z)-scene(p-e.yyx,z)));
    float fr=pow(1.-max(0.,dot(n,-rd)),3.);
    vec3 q=p-vec3(0.,id==0?layerY(0):id==1?layerY(1):layerY(2),0.);
    // rims: light caught where two faces meet
    float rim=0.;vec3 an=abs(n);float top=max(an.x,max(an.y,an.z));
    rim=smoothstep(.995,.78,top);
    float m=max(abs(q.x),abs(q.z));
    float inner=smoothstep(.86,.4,m);
    vec3 col=env(reflect(rd,n))*(.16+.84*fr);
    col+=uB*(.10+.30*smoothstep(-.9,.9,q.x*.7-q.z*.5))*(1.-inner*.45);
    col+=mix(uB,uA,.5+.5*sin(q.x*3.+q.z*4.+float(id)*2.))*rim*1.5;
    col+=uA*pow(max(0.,dot(reflect(rd,n),normalize(vec3(-.5,.8,.4)))),26.)*.9;
    // the bottom pane is lit from below while a question comes in
    col+=uA*uGlow*(id==2?.55:.2)*(1.-m*.5);
    sum+=col*through;cover+=through*.42;through*=.58;
    t+=.22;
  }
  return sum;
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y*uD-gl_FragCoord.y)/uD;
  float k=clamp(uRes.x/1440.,.62,1.15);
  float d=abs(px.x-uC.x);
  float yc=uApex-curve(d,k);
  // the beam gives way to the pointer like a taut string
  float pull=clamp(uPt.y-yc,-190.,190.);
  float g=exp(-pow((px.x-uPt.x)/170.,2.));
  yc+=pull*.46*g*exp(-abs(pull)/170.)*uBend*smoothstep(0.,120.,d);
  float s=(px.y-yc)/sqrt(1.+slope(d,k)*slope(d,k));
  vec3 col=uBg;
  float along=smoothstep(uRes.x*.52,0.,d);
  float edge=smoothstep(uRes.x*.5,uRes.x*.36,d)*.0+1.;
  float under=step(0.,s);
  float fall=smoothstep(uApex+50.,uApex-60.,px.y);
  vec3 warm=mix(uB,uA,along*.8);
  float hot=1.+uGlow*.9;
  // light spilling to the outer side of the beam, then its core
  col+=uCol*exp(-s/150.)*under*.62*fall*edge*hot;
  col+=warm*exp(-abs(s)/22.)*(under*.42+.10)*fall*hot;
  col+=warm*exp(-abs(s)/5.)*.62*fall;
  col+=(warm*.6+.4)*exp(-s*s/2.4)*1.05*fall;
  // apex
  float da=length((px-vec2(uC.x,uApex-6.))*vec2(1.,.8));
  col+=uA*exp(-da/34.)*.9*hot+uB*exp(-da/110.)*.34*hot;
  // halo of dots left and right of the ring
  vec2 v=px-uC;float r=length(v);
  vec2 cell=floor(px/7.);vec2 c=fract(px/7.)-.5;
  float dotm=smoothstep(.26,.12,length(c));
  float halo=exp(-pow((r-uR*1.05)/(uR*.62),2.))*pow(abs(v.x)/max(r,1.),1.6);
  float tw=.45+.55*hash(cell)+.25*sin(uT*1.3+hash(cell+3.)*6.28);
  float wide=exp(-r/(uR*1.7))*.5;
  col+=mix(uCol,uA,halo)*dotm*(halo*.95+wide*.34)*tw*step(uR,r)*hot;
  col+=uB*exp(-pow((abs(v.x)-uR)/(uR*.20),2.)-pow(v.y/(uR*.42),2.))*.55*hot;
  col+=uCol*exp(-r/(uR*1.2))*.16;
  if(r<uR){
    col=mix(col,uBg*.6,smoothstep(uR,uR-3.,r)*.86);
    float ca,cb;vec2 g0=vec2(v.x,-v.y)/uR*1.2;vec2 o2=vec2(.23,.27)/uD/uR*1.2;
    vec3 gl=(glass(g0+o2,ca)+glass(g0-o2,cb))*.5;float cover=(ca+cb)*.5;
    col=col*(1.-min(cover,.9))+gl;
  }
  float ring=smoothstep(1.5,.2,abs(r-uR));float side=pow(abs(v.x)/max(r,1.),5.);
  col+=mix(uB*.5,uA*1.2,side)*ring*(.4+side)*hot;
  // the question on its way: from the field up to the ring
  if(uPulse>0.&&uPulse<1.){
    float y0=uFrom,y1=uC.y+uR;float head=mix(y0,y1,uPulse);
    float len=130.*sin(uPulse*3.14)+20.;
    float body=smoothstep(head-2.,head+1.,px.y)*smoothstep(min(head+len,y0),head,px.y);
    float dx=abs(px.x-uC.x);
    col+=(uA*exp(-dx/9.)*.55+vec3(1.)*exp(-dx*dx/3.)*.9)*body;
    float hd=length(px-vec2(uC.x,head));col+=uA*exp(-hd/15.)*1.1;
  }
  col=mix(uBg,col,smoothstep(uRes.y,uRes.y-110.,px.y));
  col=1.-exp(-col*1.25);
  col+=(hash(px+uT)-.5)/220.;
  gl_FragColor=vec4(col,1.);
}`;

export type LightHandle = { ask: () => void; close: () => void };

function hex(v: string) {
  const n = Number.parseInt(v.trim().slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** The hero light. `phase` 0 rests, 1 sends the question up, 2 holds the panes open. */
export function Light({ phase, onArrive }: { phase: 0 | 1 | 2; onArrive: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [plain, setPlain] = useState(false);
  const now = useRef(phase);
  now.current = phase;
  const arrive = useRef(onArrive);
  arrive.current = onArrive;
  const poke = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest("section");
    if (!canvas || !host) return;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) {
      setPlain(true);
      return;
    }
    const prog = gl.createProgram();
    for (const [type, code] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const sh = gl.createShader(type);
      if (!sh || !prog) return;
      gl.shaderSource(sh, code);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setPlain(true);
      return;
    }
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const at = Object.fromEntries(
      "uRes uPt uC uD uT uR uApex uBend uPulse uOpen uFrom uGlow uA uB uCol uBg"
        .split(" ")
        .map((n) => [n, u(n)]),
    );
    const css = getComputedStyle(canvas);
    for (const [n, v] of [
      ["uA", "--beam-hot"],
      ["uB", "--beam"],
      ["uCol", "--beam-deep"],
      ["uBg", "--page-bg"],
    ])
      gl.uniform3fv(at[n], hex(css.getPropertyValue(v)));

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const p = { x: 0, y: 0, tx: 0, ty: 0, bend: 0, hover: 0 };
    let raf = 0;
    let last = 0;
    let time = 3;
    let pulse = 0;
    let open = 0;
    let vo = 0;
    let glow = 0;
    let seen = true;
    let d = 1;
    // weak graphics: first fewer pixels, then no idle motion
    let weak = 0;
    let frames = 0;
    let spent = 0;

    const size = () => {
      const r = host.getBoundingClientRect();
      const mark = host.querySelector("[data-ring]")?.getBoundingClientRect();
      const field = host.querySelector("form")?.getBoundingClientRect();
      if (!mark || !field) return;
      d = [Math.min(devicePixelRatio || 1, 1.5), 0.75, 0.5][weak];
      canvas.width = Math.round(r.width * d);
      canvas.height = Math.round(r.height * d);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(at.uD, d);
      gl.uniform2f(at.uRes, r.width, canvas.height / d);
      gl.uniform2f(at.uC, mark.left - r.left + mark.width / 2, mark.top - r.top + mark.height / 2);
      gl.uniform1f(at.uR, mark.width / 2);
      gl.uniform1f(at.uApex, r.height - 150);
      gl.uniform1f(at.uFrom, field.top - r.top + 4);
      if (!p.x) p.x = p.tx = r.width / 2;
      wake();
    };
    const tick = (t: number) => {
      raf = 0;
      const gap = t - last;
      const dt = Math.min(0.05, gap / 1000 || 0.016);
      if (gap < 1500) {
        frames++;
        spent += gap;
      }
      if (frames === 14) {
        if (spent / frames > 42 && weak < 2) {
          weak++;
          size();
        }
        frames = spent = 0;
      }
      last = t;
      const calm = still.matches;
      if (!calm) time += dt;
      const ph = now.current;
      if (ph === 1) {
        pulse = calm ? 1 : Math.min(1, pulse + dt / 0.85);
        if (pulse >= 1) {
          now.current = 2;
          glow = calm ? 0.3 : 1.5;
          arrive.current();
        }
      } else pulse = 0;
      const goal = now.current === 2 ? 1 : 0;
      if (calm) {
        open = goal;
        glow = goal * 0.3;
      } else {
        // the panes part on a soft spring and can be turned round halfway
        vo += ((goal - open) * 70 - vo * 12.5) * dt;
        open += vo * dt;
        glow += ((ph === 1 ? 0.55 : goal * 0.22) - glow) * (1 - Math.exp(-dt * 3.4));
        const e = 1 - Math.exp(-dt * 9);
        p.x += (p.tx - p.x) * e;
        p.y += (p.ty - p.y) * e;
        p.bend += (p.hover - p.bend) * (1 - Math.exp(-dt * 6));
      }
      gl.uniform1f(at.uT, time);
      gl.uniform2f(at.uPt, p.x, p.y);
      gl.uniform1f(at.uBend, calm ? 0 : p.bend);
      gl.uniform1f(at.uPulse, calm ? 0 : pulse * pulse * (3 - 2 * pulse));
      gl.uniform1f(at.uOpen, open);
      gl.uniform1f(at.uGlow, glow);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const busy = now.current === 1 || Math.abs(goal - open) > 0.004 || Math.abs(vo) > 0.01;
      if (!calm && seen && (weak < 2 || busy)) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    poke.current = wake;
    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      p.tx = e.clientX - r.left;
      p.ty = e.clientY - r.top;
      wake();
      p.hover = e.pointerType === "touch" ? 0.7 : 1;
    };
    const leave = () => {
      p.hover = 0;
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    const ro = new ResizeObserver(size);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
    });
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new phase wakes a resting canvas
  useEffect(() => {
    if (plain && phase === 1) arrive.current();
    poke.current();
  }, [phase, plain]);

  return (
    <div className={s.light} data-plain={plain} aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
