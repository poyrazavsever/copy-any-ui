import type { Fill, Grid } from "./cells";

/* The comb in light: one rectangle, one fragment shader, one small texture with a texel per cell. */

const vertex = `
attribute vec2 a;
varying vec2 v;
void main(){ v = a*.5+.5; gl_Position = vec4(a,0.,1.); }`;

const fragment = `
precision highp float;
varying vec2 v;
uniform vec2 size;      /* comb in cell radii */
uniform vec2 grid;
uniform float px;       /* one pixel in cell radii */
uniform sampler2D data;
uniform vec2 light;
uniform vec4 waves[4];  /* x, y, front, strength */
uniform vec2 pick;
uniform vec3 wax, honey, deep, brood, pollen, ink;

const float ROOT = 1.7320508;
const float IN = .87;

float hexd(vec2 p){ p = abs(p); return max(p.x, p.x*.5 + p.y*.8660254) / .8660254; }
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*45758.5453); }
float soft(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
}

void main(){
  vec2 p = vec2(v.x, 1.-v.y) * size;
  /* which cell */
  float r0 = floor((p.y-1.)/1.5 + .5);
  vec2 id = vec2(0.), c = vec2(0.);
  float best = 1e5;
  for (int k=-1;k<=1;k++){
    float r = r0 + float(k);
    float o = mod(r,2.)*.5;
    float q = floor(p.x/ROOT - o);
    vec2 m = vec2(ROOT*(q+.5+o), 1.+1.5*r);
    float d = dot(p-m,p-m);
    if (d<best){ best=d; id=vec2(q,r); c=m; }
  }
  if (id.x<0. || id.y<0. || id.x>=grid.x || id.y>=grid.y){ gl_FragColor=vec4(0.); return; }
  vec4 t = texture2D(data, (id+.5)/grid);
  float kind = floor(t.r*255./60.+.5);
  float lv = t.g, cap = t.b, seed = hash(id+3.);
  float day = floor(t.a*255.+.5);

  vec2 l = p - c;
  float lift = 0.;
  for (int k=0;k<4;k++){
    float d = distance(c, waves[k].xy) - waves[k].z;
    lift += waves[k].w * exp(-d*d*.12);
  }
  l *= 1. - lift*.16;
  vec2 sun = normalize(vec2(-.5,-.86) + light*.5);

  float d = hexd(l);
  float aa = px*1.3;
  /* the side of the cell this pixel is closest to */
  float an = floor(atan(l.y,l.x)/1.0471976+.5)*1.0471976;
  vec2 n = vec2(cos(an), sin(an));

  /* how deep the thing inside lies: 1 is the floor, 0 the rim */
  float deepness = 1.;
  if (kind==1.) deepness = 1.-lv*.93;
  if (kind==3.) deepness = mix(1.,.34,lv);
  vec2 par = -vec2(0.,.10) - light*.06;
  float scale = 1.-.36*deepness;
  vec2 q = l - par*deepness;
  float s = hexd(q)/(IN*scale);

  /* walls */
  float face = dot(-n, sun);
  float down = clamp((d/IN - scale)/(1.-scale+.001),0.,1.);
  vec3 wall = wax * (.78 + .20*face) * mix(.80,1.06,down);

  /* shadow the rim throws on whatever lies below it */
  float sh = smoothstep(.80,1.16, hexd(l + sun*deepness*.62)/IN);

  vec3 col;
  if (kind==1.){
    float thin = smoothstep(.0,.9,lv);
    vec2 g = q/IN;
    float glow = clamp(dot(g,-sun)*.75+.42,0.,1.);
    col = mix(deep, honey, glow*(.55+.45*thin) + .12*(seed-.5));
    col = mix(mix(wax*.86,honey,.55), col, .45+.55*thin);
    /* light that has gone through the honey and comes back from the far wall */
    col += honey*.26*smoothstep(.45,1.,dot(g,-sun))*thin;
    col *= 1.-.42*sh;
    /* meniscus and the window it mirrors */
    float ring = smoothstep(.80,.94,s)*(1.-smoothstep(.94,1.,s));
    col += ring*.32*clamp(dot(n,-sun)+.25,0.,1.);
    vec2 w = g - sun*.40;
    w = vec2(dot(w,vec2(-sun.y,sun.x)), dot(w,sun));
    float shine = smoothstep(.17,.06,length(w*vec2(.62,1.5)));
    float dot2 = smoothstep(.07,.03,length(g + sun*.46));
    col += vec3(1.,.97,.88)*(shine*(.62+.5*lift) + dot2*.3)*thin;
    wall = mix(wall, honey*(.80+.25*face), .55*lv);
  } else if (kind==2.){
    vec3 bed = brood*(.62+.1*seed);
    col = mix(wax*.84, bed, lv);
    col *= 1.-.38*sh;
    if (day<=3.){
      /* an egg: a grain of rice */
      vec2 e = q - vec2(.05,.04); float a = seed*6.; e = mat2(cos(a),-sin(a),sin(a),cos(a))*e;
      col = mix(col, vec3(.97,.98,1.), lv*smoothstep(.14+aa,.14-aa,length(e*vec2(1.,.38))));
    } else {
      /* a larva lies curled */
      float grow = clamp((day-3.)/6.,0.,1.);
      float a = atan(q.y,q.x)+seed*6.283;
      a = mod(a,6.2832);
      float rr = mix(.17,.30,grow), th = mix(.055,.15,grow);
      float body = abs(length(q)-rr) - th*smoothstep(0.,1.2,a)*smoothstep(5.6,4.6,a);
      float seg = .94+.06*sin(a*16.);
      vec3 grub = vec3(.95,.97,1.)*seg*(.86+.2*dot(normalize(q+.001),sun));
      col = mix(col, grub, lv*smoothstep(aa,-aa,body));
    }
    wall = mix(wall, brood*(.86+.3*face), .62*lv);
  } else if (kind==3.){
    vec3 a = mix(pollen, pollen*vec3(.80,.72,.80), seed);
    float gr = soft(q*7.+id*9.);
    col = a*(.80+.34*gr) + .10*smoothstep(.6,.95,soft(q*13.+id*5.));
    col = mix(wax*.86,col,smoothstep(0.,.25,lv));
    col *= 1.-.40*sh;
    wall = mix(wall, pollen*(.9+.2*face), .30*lv);
  } else {
    /* the floor of a cell is three rhombs that meet in the middle */
    float third = floor(mod(atan(q.y,q.x)+1.5708,6.2832)/2.0944);
    col = wax*(third<.5?.88:third<1.5?.96:.92);
    col *= 1.-.21*sh;
  }
  vec3 inside = mix(wall, col, smoothstep(1.+aa*1.6,1.-aa*1.6,s));

  /* wax caps close from the edge inwards */
  if (cap>.003){
    float hole = 1.-smoothstep(0.,1.,cap)*1.12;
    float on = smoothstep(hole-.03,hole+.03, d/IN);
    vec2 g = l/IN;
    float bump = soft(g*3.2+id*7.)+.5*soft(g*7.+id*3.);
    float lam = dot(g,sun);
    vec3 lid;
    if (kind==2.){
      lid = brood*(1.02 + .26*lam + .10*(bump-.75));
      lid += .10*smoothstep(.30,.0,length(g-sun*.34));
    } else {
      lid = mix(honey, wax, .52+.16*(bump-.75)+.10*(seed-.5));
      lid *= .97+.15*lam;
      lid += .13*smoothstep(.34,.0,length(g-sun*.36));
      lid = mix(lid, honey*.9, .32*smoothstep(.70,1.,d/IN));
    }
    inside = mix(inside, lid, on);
  }

  float rim = smoothstep(IN-aa, IN+aa, d);
  vec3 edge = wax*(1.03 + .07*dot(n,sun));
  edge = mix(edge, wax*1.10, lift*.6);
  if (kind==1.) edge = mix(edge, honey, .16*lv);
  if (kind==2.) edge = mix(edge, brood*1.3, .16*lv);
  col = mix(inside, edge, rim);
  col += lift*.10;
  float me = step(distance(c,pick),.1);
  col = mix(col, ink, me*smoothstep(.80-aa,.80+aa,d));
  gl_FragColor = vec4(col,1.);
}`;

export type Glass = {
  draw: (o: { light: [number, number]; waves: Float32Array; pick: [number, number] }) => void;
  load: (bytes: Uint8Array) => void;
  resize: () => void;
  stop: () => void;
};

const rgb = (v: string): [number, number, number] => {
  const n = Number.parseInt(v.trim().slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function makeGlass(canvas: HTMLCanvasElement, g: Grid): Glass | null {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;
  const build = (type: number, code: string) => {
    const s = gl.createShader(type) as WebGLShader;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram() as WebGLProgram;
  gl.attachShader(program, build(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, build(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
    [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const at = (n: string) => gl.getUniformLocation(program, n);
  const css = getComputedStyle(canvas);
  for (const [name, key] of [
    ["wax", "--sec-wax"],
    ["honey", "--sec-honey"],
    ["deep", "--sec-honey-deep"],
    ["brood", "--sec-brood"],
    ["pollen", "--sec-pollen"],
    ["ink", "--sec-fg"],
  ])
    gl.uniform3fv(at(name), rgb(css.getPropertyValue(key)));
  gl.uniform2f(at("size"), g.w, g.h);
  gl.uniform2f(at("grid"), g.cols, g.rows);
  const where = { light: at("light"), waves: at("waves"), pick: at("pick"), px: at("px") };

  return {
    load(bytes) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, g.cols, g.rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    },
    resize() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(where.px, g.w / canvas.width);
    },
    draw({ light, waves, pick }) {
      gl.uniform2f(where.light, light[0], light[1]);
      gl.uniform4fv(where.waves, waves);
      gl.uniform2f(where.pick, pick[0], pick[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    stop() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/** Walks every cell towards what it should hold. A cell empties first, then takes the new thing in. */
export function makeTide(g: Grid) {
  const n = g.cols * g.rows;
  const kind = new Uint8Array(n);
  const level = new Float32Array(n);
  const cap = new Float32Array(n);
  const day = new Uint8Array(n);
  const wait = new Float32Array(n);
  const bytes = new Uint8Array(n * 4);
  let to: Fill | null = null;

  const pack = () => {
    for (let i = 0; i < n; i++) {
      bytes[i * 4] = kind[i] * 60;
      bytes[i * 4 + 1] = level[i] * 255;
      bytes[i * 4 + 2] = cap[i] * 255;
      bytes[i * 4 + 3] = day[i];
    }
    return bytes;
  };

  return {
    aim(f: Fill, now: boolean) {
      const rising = !to || sum(f.level) >= sum(to.level);
      to = f;
      if (now) {
        kind.set(f.kind);
        level.set(f.level);
        cap.set(f.cap);
        day.set(f.day);
      }
      /* Honey comes in from the top and goes out from the bottom of the store. */
      for (let i = 0; i < n; i++) {
        const v = g.y[i] / g.h;
        wait[i] = now ? 0 : (rising ? v : 1 - v) * 0.4 + g.seed[i] * 0.12;
      }
    },
    /** True while something still moves. */
    step(dt: number) {
      if (!to) return false;
      let busy = false;
      for (let i = 0; i < n; i++) {
        if (wait[i] > 0) {
          wait[i] -= dt;
          busy = true;
          continue;
        }
        const same = kind[i] === to.kind[i];
        const want = same ? to.level[i] : 0;
        const lid = same && level[i] > 0.9 ? to.cap[i] : 0;
        cap[i] = near(cap[i], lid, dt * (lid ? 2.6 : 6));
        if (cap[i] <= 0.4 || same)
          level[i] = near(level[i], want, dt * (want > level[i] ? 2.4 : 4.6));
        if (!same && level[i] <= 0) {
          kind[i] = to.kind[i];
          day[i] = to.day[i];
        }
        if (same) day[i] = to.day[i];
        if (!same || level[i] !== want || cap[i] !== to.cap[i]) busy = true;
      }
      return busy;
    },
    pack,
  };
}

const near = (v: number, to: number, by: number) =>
  v < to ? Math.min(to, v + by) : Math.max(to, v - by);
const sum = (l: Float32Array) => l.reduce((a, b) => a + b, 0);
