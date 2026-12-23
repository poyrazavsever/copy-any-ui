/**
 * The hero as one WebGL system. Headline pixels, loose cubes and the bars of the wire cubes are all
 * the same instanced box; the glass solid behind them is ray traced on a single quad.
 */
import { pixels } from "./glyphs";

type V3 = [number, number, number];
type Q = [number, number, number, number];

type Pose = { p: V3; q: Q; s: V3; a: number };
type Piece = {
  from: Pose;
  to: Pose;
  now: Pose;
  start: number;
  time: number;
  /** Whole extra turns while travelling, around `axis`. */
  turns: number;
  axis: V3;
  arc: number;
  kind: number;
  tone: number;
  near: number;
};

export type Layout = {
  width: number;
  height: number;
  /** Left edge, top edge and cell size of each headline line. */
  lines: { x: number; y: number; cell: number }[];
  stage: { x: number; y: number; w: number; h: number };
};

const ISO: Q = mulQ(axisQ([1, 0, 0], -0.44), axisQ([0, 1, 0], Math.PI / 4));
const FLAT: Q = [0, 0, 0, 1];

function axisQ(a: V3, r: number): Q {
  const s = Math.sin(r / 2);
  return [a[0] * s, a[1] * s, a[2] * s, Math.cos(r / 2)];
}
function mulQ(a: Q, b: Q): Q {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}
function rot(q: Q, v: V3): V3 {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [
    v[0] + w * tx + y * tz - z * ty,
    v[1] + w * ty + z * tx - x * tz,
    v[2] + w * tz + x * ty - y * tx,
  ];
}
function slerp(a: Q, b: Q, t: number): Q {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const k = d < 0 ? -1 : 1;
  d *= k;
  let u = 1 - t;
  let v = t;
  if (d < 0.9995) {
    const o = Math.acos(d);
    u = Math.sin(u * o) / Math.sin(o);
    v = Math.sin(v * o) / Math.sin(o);
  }
  v *= k;
  const r: Q = [a[0] * u + b[0] * v, a[1] * u + b[1] * v, a[2] * u + b[2] * v, a[3] * u + b[3] * v];
  const l = Math.hypot(...r);
  return [r[0] / l, r[1] / l, r[2] / l, r[3] / l];
}
const ease = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
const land = (t: number) => 1 - (1 - t) ** 4;
/** Repeatable noise, so the picture is the same on every visit. */
const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 3.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Placed by eye on a 100 by 100 stage: x, y, edge. */
const FRAMES: V3[] = [
  [21, 36, 17],
  [10.5, 51.5, 17],
  [35, 75, 17.5],
  [59, 66, 16.5],
];
const LOOSE: V3[] = [
  [31, 13, 1],
  [34.5, 11, 1],
  [27, 17, 0.35],
  [23, 19.5, 0.3],
  [34.5, 22.5, 1],
  [30.5, 24, 0.3],
  [48.5, 33.5, 0.3],
  [83.5, 5, 0.95],
  [33, 52, 0.35],
  [38, 50.5, 1],
  [35.5, 55, 0.3],
  [45, 58.5, 0.8],
  [52, 54.5, 0.9],
  [26.5, 60, 0.3],
  [6, 63.5, 0.4],
  [17, 66.5, 0.95],
  [23, 68, 0.95],
  [20.5, 63.5, 0.35],
  [12.5, 71, 0.3],
  [6, 79.5, 0.3],
  [11.5, 81.5, 0.3],
  [16, 80, 0.8],
  [54.5, 65, 0.8],
  [77, 67.5, 0.85],
  [82.5, 74, 0.85],
  [63, 80, 0.4],
  [75, 83, 0.85],
  [80.5, 82.5, 0.85],
  [79.5, 87.5, 0.9],
  [47.5, 83.5, 0.85],
  [50.5, 86, 0.85],
  [56.5, 90.5, 0.85],
  [58.5, 93.5, 0.8],
  [26.5, 94, 0.9],
  [38, 72, 0.7],
  [47, 77.5, 0.4],
];
const GEM = { x: 71, y: 32, r: 23.5 };

const BOX_VS = `#version 300 es
in vec3 v; in vec3 n; in vec3 ip; in vec4 iq; in vec3 is; in vec3 im;
uniform vec2 res;
out vec3 N; out vec3 O; flat out vec3 M; out vec3 S;
vec3 r(vec4 q, vec3 a){ return a + 2.*cross(q.xyz, cross(q.xyz,a)+q.w*a); }
void main(){
  vec3 w = r(iq, v*is) + ip;
  N = r(iq, n); O = v; M = im; S = n;
  gl_Position = vec4(w.x/res.x*2.-1., 1.-w.y/res.y*2., -w.z/900., 1.);
}`;
const BOX_FS = `#version 300 es
precision highp float;
in vec3 N; in vec3 O; flat in vec3 M; in vec3 S;
uniform vec3 ink;
out vec4 c;
float env(vec3 d){
  return .06 + .95*smoothstep(.25,.75,-d.y) + .6*smoothstep(.55,.9,d.x)*smoothstep(-.4,.3,d.z) + .35*smoothstep(.6,.95,-d.x) + .16*smoothstep(.2,.9,d.y);
}
void main(){
  vec3 n = normalize(N);
  if (M.x < .5) { // a headline pixel: paper white face on, graphite when it turns
    float l = pow(max(n.z,0.),3.) + .42*max(-n.y,0.) + .2*max(n.x,0.) + .05;
    c = vec4(ink*min(l,1.), 1.)*M.z;
  } else if (M.x < 1.5) { // glass
    float up = O.y+.5;
    float top = max(-n.y,0.), side = max(n.x,0.), left = max(-n.x,0.);
    vec3 e = .5-abs(O); float edge = min(min(max(e.x,e.y),max(e.y,e.z)),max(e.x,e.z));
    float rim = smoothstep(.07,.0,edge);
    float l = top*.75 + side*(.34+.5*smoothstep(.55,1.,up)) + left*(.16+.62*smoothstep(.6,1.,up)) + rim*.4;
    float a = mix(.55,1.,top)*M.y;
    c = vec4(ink*l*M.y, a)*M.z;
  } else { // drawn steel
    vec3 d = reflect(vec3(0.,0.,-1.), n);
    float run = abs(S.x)>.5 ? .5 : O.x+.5;
    float shine = pow(max(0.,1.-abs(run-.62)*2.6),2.);
    float l = max(-n.y,0.)*(.62+.38*run) + max(n.x,0.)*(.2+.75*shine) + max(-n.x,0.)*(.1+.42*(1.-run)) + env(d)*.12 + .05;
    c = vec4(ink*l, 1.)*M.z;
  }
}`;
const GEM_VS = `#version 300 es
in vec2 v; uniform vec2 res; uniform vec3 at; out vec2 P;
void main(){ P=v*1.08; vec2 w=at.xy+P*at.z; gl_Position=vec4(w.x/res.x*2.-1.,1.-w.y/res.y*2.,0.,1.);}`;
const GEM_FS = `#version 300 es
precision highp float;
in vec2 P; uniform vec4 q; uniform vec3 ink; uniform float fade; uniform float px; out vec4 c;
const float R=.7947, r2=.40;
vec3 N[10];
vec3 rt(vec4 q, vec3 a){ return a + 2.*cross(q.xyz, cross(q.xyz,a)+q.w*a); }
float env(vec3 d){
  d = rt(q,d);
  float e = .09;
  e += 1.15*smoothstep(.52,.6,-d.y)*smoothstep(.95,.7,abs(d.x));
  e += .85*smoothstep(.62,.7,d.x)*smoothstep(.75,.35,abs(d.y+.1));
  e += .5*smoothstep(.7,.78,-d.x)*smoothstep(.5,.2,abs(d.y-.2));
  e += .32*smoothstep(.55,.95,d.y);
  e += .42*smoothstep(-.1,.9,d.z)*(.55+.45*sin(d.x*7.+d.y*4.));
  e += .5*smoothstep(.3,.36,-d.z)*smoothstep(.75,.6,-d.z)*smoothstep(-.2,.4,d.x-d.y);
  return e;
}
void main(){
  float g=1.618034, k=.577350;
  N[0]=vec3(k,k,k);N[1]=vec3(-k,k,k);N[2]=vec3(k,-k,k);N[3]=vec3(k,k,-k);
  N[4]=vec3(0.,k/g,k*g);N[5]=vec3(0.,-k/g,k*g);N[6]=vec3(k/g,k*g,0.);N[7]=vec3(-k/g,k*g,0.);N[8]=vec3(k*g,0.,k/g);N[9]=vec3(k*g,0.,-k/g);
  vec4 iq=vec4(-q.xyz,q.w);
  vec3 ro=rt(iq,vec3(P,3.)), rd=rt(iq,vec3(0.,0.,-1.));
  float t0=-1e9,t1=1e9; vec3 n0=vec3(0.);
  for(int i=0;i<10;i++){ float dn=dot(N[i],rd), dp=dot(N[i],ro); float a=(-R*sign(dn)-dp)/dn, b=(R*sign(dn)-dp)/dn;
    if(a>t0){t0=a;n0=-N[i]*sign(dn);} t1=min(t1,b); }
  float cover=smoothstep(0.,px*2.5,t1-t0);
  if(t1<t0){discard;}
  vec3 p=ro+rd*t0;
  float m2=0.; for(int i=0;i<10;i++){ if(abs(dot(N[i],n0))<.999) m2=max(m2,abs(dot(N[i],p))); }
  float line=smoothstep(px*1.6,0.,(R-m2)*1.2);
  float fr=.05+.95*pow(1.-max(dot(-rd,n0),0.),4.);
  float col=env(reflect(rd,n0))*(fr+.1);
  vec3 d=refract(rd,n0,1./1.5); float w=1.-fr;
  for(int j=0;j<6;j++){
    float t=1e9; vec3 n=vec3(0.); float s2=1e9;
    for(int i=0;i<10;i++){ float dn=dot(N[i],d); float b=(R*sign(dn)-dot(N[i],p))/dn; if(b>1e-4&&b<t){s2=t;t=b;n=N[i]*sign(dn);} else if(b<s2) s2=b; }
    float a0=-1e9,a1=1e9; vec3 m=vec3(0.);
    for(int i=0;i<10;i++){ float dn=dot(N[i],d), dp=dot(N[i],p); float a=(-r2*sign(dn)-dp)/dn, b=(r2*sign(dn)-dp)/dn; if(a>a0){a0=a;m=-N[i]*sign(dn);} a1=min(a1,b); }
    if(a0<a1&&a0>1e-3&&a0<t){ // the core: half mirror, half glass
      vec3 h=p+d*a0; float e2=0.; for(int i=0;i<10;i++){ if(abs(dot(N[i],m))<.999) e2=max(e2,abs(dot(N[i],h))); }
      float f=.3+.7*pow(1.-max(dot(-d,m),0.),3.);
      col+=w*f*(env(reflect(d,m))*1.05+.05); line+=w*.8*smoothstep(px*2.2,0.,r2-e2); w*=1.-f*.75;
    }
    p+=d*t;
    line+=w*.2*smoothstep(.025,0.,s2-t);
    vec3 o=refract(d,-n,1.5);
    if(dot(o,o)>0.){ float f=.05+.95*pow(1.-dot(d,n),3.); col+=w*(1.-f)*env(o); w*=f; } else col+=w*.03;
    d=reflect(d,n);
  }
  col=col*.82+line*.55;
  col=col/(1.+col*.18);
  c=vec4(ink*min(col,1.),1.)*cover*fade;
}`;

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(sh));
      return null;
    }
    gl.attachShader(p, sh);
  }
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

function cubeMesh() {
  const out: number[] = [];
  for (let axis = 0; axis < 3; axis++)
    for (const side of [-1, 1]) {
      const n = [0, 0, 0];
      n[axis] = side;
      const at = (a: number, b: number) => {
        const v = [0, 0, 0];
        v[axis] = side / 2;
        v[(axis + 1) % 3] = a;
        v[(axis + 2) % 3] = b;
        out.push(...v, ...n);
      };
      for (const [a, b] of [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ])
        at(a, b);
    }
  return new Float32Array(out);
}

const copy = (o: Pose): Pose => ({ p: [...o.p], q: [...o.q], s: [...o.s], a: o.a });

export function createScene(canvas: HTMLCanvasElement, ink: V3, still: boolean) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
  });
  if (!gl) return null;
  const box = program(gl, BOX_VS, BOX_FS);
  const gemP = program(gl, GEM_VS, GEM_FS);
  if (!box || !gemP) return null;

  const STRIDE = 13;
  const MAX = 1400;
  const data = new Float32Array(MAX * STRIDE);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, cubeMesh(), gl.STATIC_DRAW);
  const attr = (name: string, size: number, stride: number, offset: number, div: number) => {
    const l = gl.getAttribLocation(box, name);
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, offset * 4);
    gl.vertexAttribDivisor(l, div);
  };
  attr("v", 3, 6, 0, 0);
  attr("n", 3, 6, 3, 0);
  const inst = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, inst);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  attr("ip", 3, STRIDE, 0, 1);
  attr("iq", 4, STRIDE, 3, 1);
  attr("is", 3, STRIDE, 7, 1);
  attr("im", 3, STRIDE, 10, 1);
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const ql = gl.getAttribLocation(gemP, "v");
  gl.enableVertexAttribArray(ql);
  gl.vertexAttribPointer(ql, 2, gl.FLOAT, false, 0, 0);
  const u = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
  const uni = {
    res: u(box, "res"),
    ink: u(box, "ink"),
    gRes: u(gemP, "res"),
    gInk: u(gemP, "ink"),
    at: u(gemP, "at"),
    q: u(gemP, "q"),
    fade: u(gemP, "fade"),
    px: u(gemP, "px"),
  };

  let layout: Layout | null = null;
  let words: string[] = [];
  let text: Piece[] = [];
  let loose: Piece[] = [];
  let frames: Piece[] = [];
  let glass: Piece | null = null;
  const pointer = { x: -9999, y: -9999, sx: 0, sy: 0 };
  let born = -1;
  let clock = 0;
  let nextTumble = 5;
  let stacked = false;

  const make = (pose: Pose, kind: number, tone: number): Piece => ({
    from: copy(pose),
    to: copy(pose),
    now: copy(pose),
    start: 0,
    time: 0,
    turns: 0,
    axis: [1, 0, 0],
    arc: 0,
    kind,
    tone,
    near: 0,
  });
  const send = (
    o: Piece,
    to: Pose,
    delay: number,
    time: number,
    turns: number,
    seed: number,
    arc = 0,
  ) => {
    o.from = copy(o.now);
    o.to = to;
    o.start = clock + delay;
    o.time = still ? 0 : time;
    o.turns = turns;
    o.axis = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ][Math.floor(noise(seed) * 3)] as V3;
    o.arc = arc;
    if (still) o.now = copy(to);
  };

  const spot = (x: number, y: number): V3 => {
    if (!layout) return [0, 0, 0];
    const { stage: g } = layout;
    return [g.x + (x / 100) * g.w, g.y + (y / 100) * g.h, 0];
  };
  const unit = () => (layout ? Math.min(layout.stage.w, layout.stage.h * 1.12) / 100 : 1);

  function linePoses(): Pose[] {
    if (!layout) return [];
    const out: Pose[] = [];
    words.forEach((w, i) => {
      const l = layout?.lines[i];
      if (!l) return;
      for (const [x, y] of pixels(w).cells)
        out.push({
          p: [l.x + (x + 0.5) * l.cell, l.y + (y + 0.5) * l.cell, 60],
          q: FLAT,
          s: [l.cell + 0.4, l.cell + 0.4, l.cell],
          a: 1,
        });
    });
    return out;
  }

  /** Sends the headline cubes to a new set of words; spares go back to the pile and vanish. */
  function setText(next: string[], instant = false) {
    words = next;
    const poses = linePoses();
    const old = text.filter((o) => o.to.a > 0);
    // Cubes already sitting where they are needed stay put.
    const key = (p: V3) => `${Math.round(p[0])},${Math.round(p[1])}`;
    const seated = new Map(old.map((o) => [key(o.to.p), o]));
    const used = new Set<Piece>();
    const todo: Pose[] = [];
    for (const pose of poses) {
      const o = seated.get(key(pose.p));
      if (o) used.add(o);
      else todo.push(pose);
    }
    const spare = old.filter((o) => !used.has(o));
    todo.forEach((pose, i) => {
      let o = spare.pop();
      if (!o) {
        const l = LOOSE[(i * 7) % LOOSE.length];
        o = make({ p: spot(l[0], l[1]), q: ISO, s: [3, 3, 3], a: 0.01 }, 0, 1);
        text.push(o);
      }
      if (instant) {
        o.now = copy(pose);
        o.to = pose;
        o.time = 0;
        return;
      }
      const delay = born < 0 ? 0.15 + pose.p[0] * 0.0009 + noise(i) * 0.55 : noise(i) * 0.16;
      send(o, pose, delay, born < 0 ? 1.15 : 0.7, 1, i, born < 0 ? 60 : 34);
    });
    spare.forEach((o, i) => {
      const l = LOOSE[(i * 5 + 3) % LOOSE.length];
      send(o, { p: spot(l[0], l[1]), q: ISO, s: [2, 2, 2], a: 0 }, noise(i) * 0.12, 0.8, 1, i, 40);
    });
  }

  function framePose(i: number): Pose {
    const f = FRAMES[i];
    const e = f[2] * unit();
    return { p: spot(f[0], f[1]), q: ISO, s: [e, e, e], a: 1 };
  }

  function setLayout(next: Layout) {
    const first = !layout;
    // The first observer call repeats the size we already have; let the opening move play on.
    if (JSON.stringify(next) === JSON.stringify(layout)) return;
    layout = next;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(next.width * dpr);
    canvas.height = Math.round(next.height * dpr);
    const k = unit();
    if (first) {
      frames = FRAMES.map((f, i) => {
        const to = framePose(i);
        const o = make({ ...to, p: [to.p[0], to.p[1] - 260 - i * 40, 0], a: 0 }, 2, 1);
        send(o, to, 0.1 + i * 0.16, 1.5, 1, i * 3 + f[0]);
        return o;
      });
      loose = LOOSE.map((l, i) => {
        const e = 2.35 * k;
        const to: Pose = { p: spot(l[0], l[1]), q: ISO, s: [e, e, e], a: 1 };
        const o = make({ ...to, p: spot(48, 48), a: 0 }, 1, l[2]);
        send(o, to, 0.1 + noise(i) * 0.5, 1.3, 1, i);
        return o;
      });
      const e = 8.6 * k;
      const to: Pose = { p: [...spot(23, 78.5).slice(0, 2), 90] as V3, q: ISO, s: [e, e, e], a: 1 };
      glass = make({ ...to, p: [to.p[0], to.p[1] - 300, 90], a: 0 }, 1, 1.15);
      send(glass, to, 0.7, 1.3, 1, 8);
    } else {
      frames.forEach((o, i) => {
        o.to = framePose(i);
        o.time = 0;
        stacked = false;
      });
      loose.forEach((o, i) => {
        o.to.p = spot(LOOSE[i][0], LOOSE[i][1]);
        o.to.s = [2.35 * k, 2.35 * k, 2.35 * k];
        o.time = 0;
      });
      if (glass) {
        glass.to.p = [...spot(23, 78.5).slice(0, 2), 90] as V3;
        glass.to.s = [8.6 * k, 8.6 * k, 8.6 * k];
        glass.time = 0;
      }
      text = [];
      setText(words, true);
    }
  }

  function tumble(o: Piece, i: number) {
    if (o.time && clock < o.start + o.time) return;
    // One clean quarter turn: the cube looks the same after it, so it always locks back in place.
    send(o, copy(o.to), 0, 1.1, 0.25, i + clock * 10, 0);
  }

  function command(name: string) {
    if (!layout) return;
    if (name === "spin") {
      frames.forEach((o, i) => {
        o.time = 0;
        send(o, copy(o.to), i * 0.08, 1.6, 1, i + clock);
      });
      text.forEach((o, i) => {
        if (o.to.a) send(o, copy(o.to), noise(i) * 0.3 + o.to.p[0] * 0.0006, 1, 1, 1, 0);
      });
    }
    if (name === "scatter" && !still) {
      const { width, height, lines, stage } = layout;
      const top = lines[0].y - 40;
      const band = lines[2].y + lines[2].cell * 5 - top;
      const side = stage.x > 100;
      const back = text.filter((o) => o.to.a > 0);
      back.forEach((o, i) => {
        const home = o.to;
        o.now = copy(o.now);
        const away: Pose = {
          // Everywhere except over the paragraph and the prompt.
          p:
            side && noise(i) * width > stage.x
              ? [noise(i) * width, noise(i + 900) * height, 60]
              : [noise(i) * width, top + noise(i + 900) * band, 60],
          q: ISO,
          s: [home.s[0] * 0.8, home.s[1] * 0.8, home.s[2] * 0.8],
          a: 1,
        };
        send(o, away, noise(i + 40) * 0.1, 0.9, 1, i);
        window.setTimeout(() => {
          if (o.to === away) send(o, home, noise(i) * 0.3, 1, 1, i, 20);
        }, 1300);
      });
    }
    if (name === "stack") {
      stacked = !stacked;
      if (!stacked) {
        frames.forEach((o, i) => {
          send(o, framePose(i), i * 0.08, 1, 1, i);
        });
        return;
      }
      const e = 15 * unit();
      const step = e * Math.cos(0.44);
      const base = spot(34, 78);
      frames.forEach((o, i) => {
        send(
          o,
          { p: [base[0], base[1] - i * step, 0], q: ISO, s: [e, e, e], a: 1 },
          i * 0.12,
          1.1,
          1,
          i,
        );
      });
    }
  }

  const step = (o: Piece) => {
    if (!o.time) {
      o.now = copy(o.to);
      return;
    }
    const raw = Math.min(1, Math.max(0, (clock - o.start) / o.time));
    if (raw <= 0) return;
    const e = ease(raw);
    const l = land(raw);
    const n = o.now;
    for (let i = 0; i < 3; i++) {
      n.p[i] = o.from.p[i] + (o.to.p[i] - o.from.p[i]) * e;
      n.s[i] = o.from.s[i] + (o.to.s[i] - o.from.s[i]) * e;
    }
    n.p[2] += Math.sin(raw * Math.PI) * 120;
    n.p[1] -= Math.sin(e * Math.PI) * o.arc;
    n.a = o.from.a + (o.to.a - o.from.a) * l;
    n.q = slerp(o.from.q, o.to.q, e);
    if (o.turns) {
      // The spin is applied in the cube's own axes and always ends on a whole symmetry of it.
      const spin = axisQ(o.axis, e * o.turns * Math.PI * 2);
      n.q = mulQ(n.q, spin);
    }
    if (raw >= 1) {
      o.time = 0;
      n.q = [...o.to.q];
    }
  };

  let count = 0;
  const push = (p: V3, q: Q, s: V3, kind: number, tone: number, a: number) => {
    if (count >= MAX || a <= 0.004) return;
    data.set(
      [p[0], p[1], p[2], q[0], q[1], q[2], q[3], s[0], s[1], s[2], kind, tone, a],
      count * STRIDE,
    );
    count++;
  };

  function draw(t: number) {
    if (!layout || !gl) return;
    if (born < 0) born = t;
    clock = t;
    const { width, height, stage } = layout;
    const inside = pointer.x > -999;
    const tx = inside ? (pointer.x - stage.x - stage.w / 2) / stage.w : 0;
    const ty = inside ? (pointer.y - stage.y - stage.h / 2) / stage.h : 0;
    pointer.sx += (Math.max(-1, Math.min(1, tx)) - pointer.sx) * 0.05;
    pointer.sy += (Math.max(-1, Math.min(1, ty)) - pointer.sy) * 0.05;

    if (!still && clock > nextTumble) {
      nextTumble = clock + 2.6;
      const i = Math.floor(noise(clock) * frames.length);
      tumble(frames[i], i);
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // The solid
    gl.disable(gl.DEPTH_TEST);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(gemP);
    gl.bindVertexArray(quad);
    const g = spot(GEM.x, GEM.y);
    const r = GEM.r * unit();
    const turn = still ? 0.5 : 0.5 + t * 0.09;
    const gq = mulQ(
      axisQ([1, 0, 0], 0.35 - pointer.sy * 0.7),
      mulQ(axisQ([0, 1, 0], turn + pointer.sx * 0.9), axisQ([0, 0, 1], 0.3)),
    );
    const bob = still ? 0 : Math.sin(t * 0.7) * 4;
    gl.uniform2f(uni.gRes, width, height);
    gl.uniform3f(uni.gInk, ...ink);
    gl.uniform3f(uni.at, g[0] - pointer.sx * 10, g[1] + bob - pointer.sy * 8, r);
    gl.uniform4f(uni.q, ...gq);
    gl.uniform1f(uni.px, 1 / r);
    gl.uniform1f(uni.fade, still ? 1 : land(Math.min(1, (t - born) / 1.4)));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // Everything else is a box
    count = 0;
    frames.forEach((o, i) => {
      step(o);
      const { p, q, s, a } = o.now;
      const e = s[0];
      const b = Math.max(2.5, e * 0.062);
      const at: V3 = [p[0] + pointer.sx * (6 + i * 3), p[1] + pointer.sy * (6 + i * 3), p[2]];
      const over = inside && Math.hypot(pointer.x - at[0], pointer.y - at[1]) < e * 0.72;
      if (over && !o.near && !still) tumble(o, i);
      o.near = over ? 1 : 0;
      for (let axis = 0; axis < 3; axis++)
        for (const j of [-0.5, 0.5])
          for (const k of [-0.5, 0.5]) {
            const c: V3 = [0, 0, 0];
            const d: V3 = [b, b, b];
            c[(axis + 1) % 3] = j * (e - b);
            c[(axis + 2) % 3] = k * (e - b);
            d[axis] = axis === 0 ? e : e - b * 2;
            const w = rot(q, c);
            push([at[0] + w[0], at[1] + w[1], at[2] + w[2]], q, d, 2, 1, a);
          }
    });
    for (const o of text) {
      step(o);
      const { p, q, s, a } = o.now;
      let turnTo = 0;
      if (inside && !o.time) {
        const dx = p[0] - pointer.x;
        const dy = p[1] - pointer.y;
        const d = Math.hypot(dx, dy);
        turnTo = d < 90 ? (1 - d / 90) ** 1.5 : 0;
      }
      o.near += (turnTo - o.near) * (turnTo > o.near ? 0.22 : 0.07);
      if (o.near > 0.004 && !still) {
        const dx = p[0] - pointer.x;
        const dy = p[1] - pointer.y;
        const l = Math.hypot(dx, dy) || 1;
        const lean = axisQ([dy / l, -dx / l, 0], -o.near * 1.5);
        const k = 1 - o.near * 0.22;
        push(
          [p[0] + (dx / l) * o.near * 9, p[1] + (dy / l) * o.near * 9, p[2] + o.near * 30],
          mulQ(lean, q),
          [s[0] * k, s[1] * k, s[2] * k],
          0,
          1,
          a,
        );
      } else push(p, q, s, 0, 1, a);
    }
    text = text.filter((o) => o.to.a > 0 || o.time);
    const solid = count;
    loose.forEach((o, i) => {
      step(o);
      const drift = still ? 0 : Math.sin(t * 0.6 + i * 1.7) * 3.5;
      const depth = 4 + (i % 5) * 4;
      push(
        [o.now.p[0] + pointer.sx * depth, o.now.p[1] + drift + pointer.sy * depth, 40],
        o.now.q,
        o.now.s,
        1,
        o.tone,
        o.now.a,
      );
    });
    if (glass) {
      step(glass);
      push(glass.now.p, glass.now.q, glass.now.s, 1, glass.tone, glass.now.a);
    }

    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(box);
    gl.bindVertexArray(vao);
    gl.uniform2f(uni.res, width, height);
    gl.uniform3f(uni.ink, ...ink);
    gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * STRIDE);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, solid + (count - solid));
  }

  return {
    setLayout,
    setText,
    command,
    draw,
    point(x: number, y: number) {
      pointer.x = x;
      pointer.y = y;
    },
  };
}

export type Scene = NonNullable<ReturnType<typeof createScene>>;
