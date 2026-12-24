/* Two small WebGL2 painters: the sky with its clouds, and the grass, blade by blade. */
import { crest, hills } from "./shape";

function build(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;\n${code}`);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(program));
    return;
  }
  const spots = new Map<string, WebGLUniformLocation | null>();
  return {
    program,
    at(name: string) {
      if (!spots.has(name)) spots.set(name, gl.getUniformLocation(program, name));
      return spots.get(name) ?? null;
    },
  };
}

type Kit = NonNullable<ReturnType<typeof build>>;
// biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
const use = (gl: WebGL2RenderingContext, kit: Kit) => gl.useProgram(kit.program);

/* ---------- sky ---------- */

const skyFrag = `
uniform vec2 res;
uniform float time, dusk, night, land, hill;
out vec4 ink;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p){
  float v=0.,a=.5;
  for(int i=0;i<5;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}
  return v;
}
/* Heaps with flat undersides: thicker near the horizon, open sky above. */
float cloud(vec2 p,float y,float side){
  float n=fbm(p*vec2(1.,1.5));
  n+=.28*fbm(p*vec2(3.4,4.4)+9.)-.14;
  return n-mix(.44,.66,smoothstep(.10,.66,y))+.13*side;
}

void main(){
  vec2 px=vec2(gl_FragCoord.x,gl_FragCoord.y);
  float u=px.x/res.x;
  /* y is 0 at the grass and 1 where the words begin. */
  float y=(px.y/res.y-hill)/(land-hill);

  vec3 day=mix(vec3(.80,.93,.99),vec3(.36,.70,.95),smoothstep(-.1,.44,y));
  day=mix(day,vec3(.957,.953,.937),smoothstep(.42,1.08,y));
  vec3 gold=mix(vec3(1.,.66,.44),vec3(.95,.80,.74),smoothstep(-.1,.6,y));
  gold=mix(gold,vec3(.955,.93,.90),smoothstep(.45,1.1,y));
  vec3 eve=mix(vec3(.98,.56,.42),vec3(.42,.29,.55),smoothstep(-.12,.5,y));
  eve=mix(eve,vec3(.105,.115,.25),smoothstep(.34,1.05,y));
  vec3 col=mix(mix(day,gold,smoothstep(0.,.42,dusk)),eve,night);

  vec2 p=vec2(u*res.x/res.y*2.1/land*.62,y*1.05);
  p.x-=time*.012;
  float side=pow(abs(u-.5)*2.,1.5)-.25;
  float c=cloud(p,y,side);
  float up=cloud(p+vec2(-.05,.09),y,side);
  float body=smoothstep(0.,.17,c)*smoothstep(1.,.62,y);
  float light=clamp(.62+(c-up)*3.4,0.,1.);
  vec3 lit=mix(vec3(1.),vec3(1.,.93,.84),smoothstep(0.,.42,dusk));
  vec3 dim=mix(vec3(.80,.89,.97),vec3(.95,.72,.62),smoothstep(0.,.42,dusk));
  lit=mix(lit,vec3(1.,.66,.55),night);
  dim=mix(dim,vec3(.40,.28,.52),night);
  col=mix(col,mix(dim,lit,light),body*mix(.86,.62,night));

  /* Stars, only where the sky is dark. */
  vec2 g=floor(px/ (res.x/210.)),f=fract(px/(res.x/210.))-.5;
  float r=hash(g+3.);
  float star=step(.985,r)*smoothstep(.22,0.,length(f-(vec2(hash(g),hash(g+7.))-.5)*.5));
  col+=star*night*smoothstep(.45,.95,y)*(.45+.35*sin(time*1.4+r*900.))*(1.-body);
  col+=(hash(px)-.5)*.01;
  ink=vec4(col,1.);
}`;

export function makeSky(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  const kit = gl && build(gl, "in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}", skyFrag);
  if (!gl || !kit) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(kit.program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  return {
    size(w: number, h: number) {
      const k = Math.min(1, 1100 / w);
      canvas.width = Math.round(w * k);
      canvas.height = Math.round(h * k);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    /** land: the share of the footer below the links; hill: the share under grass. */
    draw(time: number, dusk: number, night: number, land: number, hill: number) {
      use(gl, kit);
      gl.uniform2f(kit.at("res"), canvas.width, canvas.height);
      gl.uniform1f(kit.at("time"), time);
      gl.uniform1f(kit.at("dusk"), dusk);
      gl.uniform1f(kit.at("night"), night);
      gl.uniform1f(kit.at("land"), land);
      gl.uniform1f(kit.at("hill"), hill);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/* ---------- grass ---------- */

const TRAIL = 8;

const tint = `
vec3 evening(vec3 c,float up){
  vec3 gold=c*vec3(1.22,.98,.62);
  c=mix(c,gold,smoothstep(0.,.42,dusk));
  vec3 dark=c*vec3(.27,.40,.66)+vec3(.012,.02,.06)+vec3(.30,.10,.07)*up;
  return mix(c,dark,night);
}`;

const bladeVert = `
layout(location=0) in vec2 v;
layout(location=1) in vec4 a;
layout(location=2) in vec4 b;
uniform vec2 res;
uniform float time, dusk, night;
uniform vec3 trail[${TRAIL}];
out vec3 col;
${tint}
void main(){
  float high=a.z, seed=b.y;
  /* Gusts cross the hill from left to right and lay the grass down as they pass. */
  float front=a.x*.0042+a.y*.0035;
  float gust=sin(front-time*.9)+.55*sin(front*2.3-time*1.35+1.7);
  gust=smoothstep(.1,1.5,gust);
  float flutter=sin(time*(2.6+seed*1.8)+seed*40.+a.x*.02);
  float bend=high*(b.z+.16+gust*.62+flutter*(.07+.13*gust));
  float down=0.;
  for(int i=0;i<${TRAIL};i++){
    vec2 d=vec2(a.x,a.y-high*.4)-trail[i].xy;
    d.y*=1.5;
    float r=length(d);
    float f=trail[i].z*smoothstep(105.,14.,r);
    bend+=sign(d.x+.001)*f*high*1.5*smoothstep(-2.,16.,abs(d.x));
    down=max(down,abs(f));
  }
  bend=clamp(bend,-high*1.7,high*1.7);
  float lay=bend/high;
  float tall=high*(1.-.24*min(lay*lay,1.6))*(1.-.35*down);
  vec2 p=a.xy;
  p.x+=v.x*a.w*(1.-v.y*.2)+bend*v.y*v.y;
  p.y-=tall*v.y;
  gl_Position=vec4(p/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);

  float s=b.x;
  vec3 deep=mix(vec3(.02,.21,.19),vec3(.10,.36,.10),s);
  vec3 leaf=mix(vec3(.07,.40,.24),vec3(.56,.76,.22),s);
  vec3 c=mix(deep,leaf,v.y*(.82+.18*seed));
  c*=.88+.26*fract(seed*7.3);
  c+=vec3(.16,.18,.05)*gust*v.y*(.35+s*.65);
  c-=vec3(.05,.07,.03)*down*(1.-v.y);
  col=evening(c,b.w*v.y*v.y);
}`;

const groundVert = `
layout(location=0) in vec2 v;
layout(location=1) in float s;
uniform vec2 res;
uniform float dusk, night;
out vec3 col;
${tint}
void main(){
  gl_Position=vec4(v/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  col=evening(mix(vec3(.03,.24,.17),vec3(.16,.42,.12),s),0.);
}`;

const flyVert = `
layout(location=0) in vec3 v;
uniform vec2 res;
uniform float time, night, scale;
out float on;
void main(){
  float t=time*.35+v.z*50.;
  vec2 p=v.xy+vec2(sin(t)*34.+sin(t*2.3)*12.,cos(t*1.4)*16.);
  gl_Position=vec4(p/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  gl_PointSize=(16.+10.*fract(v.z*13.))*scale;
  on=night*smoothstep(.1,.9,sin(time*1.1+v.z*90.));
}`;

const solid = "in vec3 col;out vec4 ink;void main(){ink=vec4(col,1.);}";
const flyFrag = `in float on;out vec4 ink;void main(){
  float d=length(gl_PointCoord-.5)*2.;
  float a=(smoothstep(.26,.1,d)+.4*pow(max(0.,1.-d),2.))*on;
  ink=vec4(vec3(1.,.90,.48)*a,a*.6);}`;

/** Fixed numbers that look random: the same meadow every time. */
function dice(seed: number) {
  let n = seed;
  return () => {
    n = (n * 1664525 + 1013904223) % 4294967296;
    return n / 4294967296;
  };
}

const patch = (x: number, y: number) =>
  0.5 +
  0.27 * Math.sin(x * 7.1 + y * 11 + 0.6) +
  0.17 * Math.sin(x * 17.3 - y * 23 + 2.1) +
  0.08 * Math.sin(x * 41 + y * 57);

export function makeGrass(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
  if (!gl) return;
  const blade = build(gl, bladeVert, solid);
  const ground = build(gl, groundVert, solid);
  const fly = build(gl, flyVert, flyFrag);
  if (!blade || !ground || !fly) return;

  const shape = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, shape);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, 0, 1, 0, -0.8, 0.4, 0.8, 0.4, -0.5, 0.75, 0.5, 0.75, 0, 1]),
    gl.STATIC_DRAW,
  );
  const blades = gl.createBuffer();
  const soil = gl.createBuffer();
  const flies = gl.createBuffer();
  let parts: { from: number; count: number; soil: number }[] = [];
  let w = 1;
  let h = 1;
  let scale = 1;
  const COLS = 120;

  return {
    /** unit: how wide a hill is drawn; the canvas is w by h. */
    grow(width: number, height: number, unit: number, sharp: number) {
      w = width;
      h = height;
      scale = sharp;
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const list: number[] = [];
      const earth: number[] = [];
      const roll = dice(11);
      // On very wide screens the blades grow too, instead of doubling in number.
      const big = Math.max(1, unit / 1440);
      parts = hills.map(({ crest: line, near }, k) => {
        const from = list.length / 8;
        const top = (x: number) => h - crest(line, x / w) * unit;
        const light = (x: number, off: number) => {
          const slope = (top(x + 8) - top(x - 8)) / 16;
          const deep = Math.min(1, off / (unit * 0.2));
          // Lit from the left: slopes facing away and the foot of the hill fall into shade.
          const v =
            patch(x / unit, off / unit) * 0.62 +
            0.36 -
            slope * 1.9 -
            deep * 0.38 +
            (k === 2 ? 0.16 : 0);
          return Math.max(0, Math.min(1, v));
        };
        const start = earth.length / 3;
        for (let i = 0; i <= COLS; i++) {
          const x = (i / COLS) * w;
          earth.push(x, top(x) + 1, light(x, 0), x, h + 4, light(x, unit * 0.2) * 0.6);
        }
        let off = 1;
        while (off < unit * 0.24) {
          const d = Math.min(1, near * 0.55 + (off / (unit * 0.2)) * 0.55);
          const gap = (2.6 + d * 2.8) * big;
          for (let x = -10; x < w + 10; x += gap * (0.6 + roll() * 0.8)) {
            const y = top(x) + off + (off < 2 ? 0 : (roll() - 0.5) * gap * 2);
            if (y > h + 26) continue;
            const rim = off < 5 ? 1 : 0;
            list.push(
              x,
              y,
              (8 + d * 15) * big * (0.65 + roll() * 0.7) * (rim ? 1.25 : 1),
              (0.65 + d * 0.85 + roll() * 0.3) * big,
              Math.max(0, Math.min(1, light(x, off) + (roll() - 0.5) * 0.34)),
              roll(),
              (roll() - 0.5) * 0.9,
              rim * 0.9,
            );
          }
          off += gap * 0.95;
        }
        return { from, count: list.length / 8 - from, soil: start };
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, blades);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, soil);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(earth), gl.STATIC_DRAW);
      const spots: number[] = [];
      for (let i = 0; i < 22; i++) spots.push(roll() * w, h - unit * (0.03 + roll() * 0.2), roll());
      gl.bindBuffer(gl.ARRAY_BUFFER, flies);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(spots), gl.STATIC_DRAW);
    },
    draw(time: number, dusk: number, night: number, trail: Float32Array) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.BLEND);
      for (const it of [ground, blade]) {
        use(gl, it);
        gl.uniform2f(it.at("res"), w, h);
        gl.uniform1f(it.at("dusk"), dusk);
        gl.uniform1f(it.at("night"), night);
      }
      gl.uniform1f(blade.at("time"), time);
      gl.uniform3fv(blade.at("trail"), trail);
      for (const part of parts) {
        use(gl, ground);
        gl.bindBuffer(gl.ARRAY_BUFFER, soil);
        gl.enableVertexAttribArray(0);
        gl.enableVertexAttribArray(1);
        gl.disableVertexAttribArray(2);
        gl.vertexAttribDivisor(1, 0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 12, 0);
        gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 12, 8);
        gl.drawArrays(gl.TRIANGLE_STRIP, part.soil, COLS * 2 + 2);

        use(gl, blade);
        gl.bindBuffer(gl.ARRAY_BUFFER, shape);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, blades);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, part.from * 32);
        gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, part.from * 32 + 16);
        gl.vertexAttribDivisor(1, 1);
        gl.vertexAttribDivisor(2, 1);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 7, part.count);
      }
      if (night > 0.02) {
        use(gl, fly);
        gl.uniform2f(fly.at("res"), w, h);
        gl.uniform1f(fly.at("time"), time);
        gl.uniform1f(fly.at("night"), night);
        gl.uniform1f(fly.at("scale"), scale);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.disableVertexAttribArray(1);
        gl.disableVertexAttribArray(2);
        gl.bindBuffer(gl.ARRAY_BUFFER, flies);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.POINTS, 0, 22);
      }
    },
  };
}
export const TRAIL_POINTS = TRAIL;
