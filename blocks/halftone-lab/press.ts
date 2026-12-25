import { paintStillLife, sampler } from "./still-life";

const vertex = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

const fragment = `
precision highp float;
uniform vec2 res, pos;
uniform float size, cells, angle, zoom;
uniform vec3 off, glass;
uniform vec2 slip[3];
uniform vec3 ink[3];
uniform sampler2D plates;

float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}

// Dot threshold for the wanted ink coverage, so that 30 percent ink really covers 30 percent.
float cut(float a){float u=a-.5;return .5-u*(.7146+1.1416*u*u);}

vec3 plate(vec3 col, vec2 uv, float px, float a, float moved, vec2 miss, vec3 tint, float turn, int k){
  vec2 q=uv-vec2(moved,0.)-miss;
  vec2 edge=min(q,vec2(1.,1.25)-q);
  float inside=clamp(min(edge.x,edge.y)/px+.5,0.,1.);
  if(inside<=0.) return col;
  vec3 t=texture2D(plates,q/vec2(1.,1.25)).rgb;
  float ink=k==0?t.r:k==1?t.g:t.b;
  float s=sin(turn),c=cos(turn);
  vec2 g=mat2(c,-s,s,c)*(q-.5)*cells*6.2831853;
  float spot=.5+.25*(cos(g.x)+cos(g.y));
  float slope=.25*length(sin(g))*cells*6.2831853*px;
  float dotted=clamp((spot-cut(ink))/max(slope,.02)+.5,0.,1.);
  dotted*=smoothstep(.012,.04,ink);
  dotted=mix(dotted,1.,smoothstep(.975,.995,ink));
  float grain=noise(q*900.)*.6+noise(q*2100.)*.4;
  dotted*=1.-.2*smoothstep(.5,.85,grain);
  // A plate that has left its place shows itself as a sheet of film.
  float film=smoothstep(.015,.07,abs(moved));
  col*=1.-film*inside*.045;
  col*=1.-film*inside*.22*(1.-clamp(min(edge.x,edge.y)/(px*1.2),0.,1.));
  return col*mix(vec3(1.),tint,dotted*inside*.98);
}

void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  float d=length(p-glass.xy), px=1./size, rim=0.;
  if(d<glass.z){
    float k=d/glass.z;
    float z=zoom*(1.-.22*k*k*k*k);
    p=glass.xy+(p-glass.xy)/z; px/=z;
    rim=smoothstep(.8,1.,k);
  }
  vec2 uv=(p-pos)/size;
  vec3 col=vec3(1.);
  col=plate(col,uv,px,0.,off.x,slip[0],ink[0],angle-.5235988,0);
  col=plate(col,uv,px,0.,off.y,slip[1],ink[1],angle,1);
  col=plate(col,uv,px,0.,off.z,slip[2],ink[2],angle+.5235988,2);
  gl_FragColor=vec4(col*(1.-.16*rim),1.);
}`;

export type Settings = { angle: number; lpi: number; drift: number };
export type Rgb = [number, number, number];

/** Sheet: 5 inches wide, so lines per inch and millimetres on the ticket are true to size. */
const INCHES = 5;
const MM = 127;
/** Which way each plate misses, in the shape of a loose three-colour press. */
const MISS = [
  [-0.5, 0.35],
  [0.8, -0.55],
  [-0.25, -0.9],
];

/** A value on a critically damped spring. */
class Glide {
  v = 0;
  constructor(
    public x: number,
    public to = x,
    public pull = 170,
  ) {}
  step(dt: number) {
    const damp = 2 * Math.sqrt(this.pull);
    this.v += ((this.to - this.x) * this.pull - this.v * damp) * dt;
    this.x += this.v * dt;
    if (Math.abs(this.to - this.x) < 0.0004 && Math.abs(this.v) < 0.004) {
      this.x = this.to;
      this.v = 0;
      return false;
    }
    return true;
  }
}

export type Reading = { bare: number; under: number[]; off: number[]; x: number; y: number };

export function startPress(
  stage: HTMLElement,
  sheet: HTMLElement,
  canvas: HTMLCanvasElement,
  glass: HTMLElement,
  onFrame: (r: Reading) => void,
) {
  const art = paintStillLife(document.createElement("canvas"));
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!art || !gl) return null;
  const look = sampler(art);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const angle = new Glide(45);
  const lpi = new Glide(16);
  const drift = new Glide(0.8);
  const off = [new Glide(0, 0, 90), new Glide(0, 0, 90), new Glide(0, 0, 90)];
  const gx = new Glide(0.35, 0.35, 420);
  const gy = new Glide(0.925, 0.925, 420);
  const lift = new Glide(0, 0, 260);
  const tint = [0, 1, 2].map(() => [new Glide(1), new Glide(1), new Glide(1)]);
  const all = [angle, lpi, drift, ...off, gx, gy, lift, ...tint.flat()];

  const u: Record<string, WebGLUniformLocation | null> = {};
  let ready = false;
  const setup = () => {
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
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook.
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "a");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, art.canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    for (const name of ["res", "pos", "size", "cells", "angle", "zoom", "off", "glass"])
      u[name] = gl.getUniformLocation(program, name);
    u.slip = gl.getUniformLocation(program, "slip[0]");
    u.ink = gl.getUniformLocation(program, "ink[0]");
    ready = true;
  };
  setup();
  if (!ready) return null;

  let dpr = 1;
  let box = { x: 0, y: 0, w: 1, r: 1 };
  const measure = () => {
    const a = stage.getBoundingClientRect();
    const b = sheet.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(a.width * dpr);
    const h = Math.round(a.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    box = { x: b.left - a.left, y: b.top - a.top, w: b.width, r: glass.offsetWidth / 2 };
  };

  const draw = () => {
    if (!ready) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform2f(u.pos, box.x * dpr, box.y * dpr);
    gl.uniform1f(u.size, box.w * dpr);
    gl.uniform1f(u.cells, lpi.x * INCHES);
    gl.uniform1f(u.angle, (angle.x * Math.PI) / 180);
    gl.uniform1f(u.zoom, 5 + lift.x);
    gl.uniform3f(u.off, off[0].x, off[1].x, off[2].x);
    gl.uniform3f(
      u.glass,
      (box.x + gx.x * box.w) * dpr,
      (box.y + gy.x * box.w) * dpr,
      box.r * (1 + 0.07 * lift.x) * dpr,
    );
    gl.uniform2fv(
      u.slip,
      MISS.flat().map((m) => (m * drift.x) / MM),
    );
    gl.uniform3fv(
      u.ink,
      tint.flat().map((t) => t.x),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    onFrame({
      bare: look.bare(off.map((o) => o.x)),
      under: off.map((o, k) => look.patch(gx.x - o.x, gy.x, k)),
      off: off.map((o) => o.x * box.w),
      x: gx.x * box.w,
      y: gy.x * box.w,
    });
    stage.style.setProperty("--lift", lift.x.toFixed(3));
  };

  let frame = 0;
  let last = 0;
  const tick = (now: number) => {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    let moving = false;
    for (const g of all) {
      if (calm.matches) {
        g.x = g.to;
        g.v = 0;
      } else {
        g.step(dt / 2);
        moving = g.step(dt / 2) || moving;
      }
    }
    draw();
    frame = moving ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const ro = new ResizeObserver(() => {
    measure();
    wake();
  });
  ro.observe(stage);
  ro.observe(sheet);
  const lost = (e: Event) => {
    e.preventDefault();
    ready = false;
  };
  const back = () => {
    setup();
    wake();
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", back);

  return {
    set(next: Settings) {
      angle.to = next.angle;
      lpi.to = next.lpi;
      drift.to = next.drift;
      wake();
    },
    inks(list: Rgb[], now = false) {
      list.forEach((rgb, k) => {
        rgb.forEach((v, i) => {
          tint[k][i].to = v;
          if (now) tint[k][i].x = v;
        });
      });
      wake();
    },
    /** Slides a plate to a place given in sheet widths. Held plates follow the hand at once. */
    slide(k: number, to: number, held = false) {
      off[k].to = Math.max(0, Math.min(1, to));
      if (held) {
        off[k].x = off[k].to;
        off[k].v = 0;
      }
      wake();
    },
    /** The first print run: the plates come in from the right, one after the other. */
    run() {
      if (calm.matches) return () => {};
      const timers = off.map((o, k) => {
        o.x = 1.5;
        o.to = 1.5;
        return setTimeout(
          () => {
            o.pull = 48;
            o.to = 0;
            wake();
            setTimeout(() => {
              o.pull = 90;
            }, 1200);
          },
          60 + k * 240,
        );
      });
      wake();
      return () => timers.forEach(clearTimeout);
    },
    glass(x: number, y: number) {
      const edge = (box.r / box.w) * 0.55;
      gx.to = Math.max(edge, Math.min(1 - edge, x));
      gy.to = Math.max(edge, Math.min(1.25 - edge, y));
      wake();
    },
    where: () => ({ x: gx.to, y: gy.to }),
    width: () => box.w,
    lift(up: boolean) {
      lift.to = up ? 1 : 0;
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", back);
    },
  };
}
