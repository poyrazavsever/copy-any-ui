import type { Material } from "./materials";

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;

/** A wall in front of you, a roof with five slots above it, and the sun going over from left to right.
 * Each point looks towards the sun: does the ray leave through a slot, and does the relief block it? */
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D a0, h0, a1, h1;
uniform vec2 s0, s1; // relief, repeat
uniform float mixv, day, aspect;
const float PI = 3.14159265;
float H(sampler2D h, vec2 uv){ return texture2D(h, uv).r; }
vec3 surface(sampler2D a, sampler2D h, vec2 s, vec2 pos, vec3 L, float sun, vec3 warm, vec3 sky){
  vec2 uv = pos * s.y; float e = 1.4/512.;
  float c = H(h, uv);
  vec2 g = vec2(H(h, uv+vec2(e,0.))-H(h, uv-vec2(e,0.)), H(h, uv+vec2(0.,e))-H(h, uv-vec2(0.,e)));
  vec3 n = normalize(vec3(-g*s.x, 1.));
  float block = 0.; vec2 st = L.xy/max(L.z,.18) * .0035 * s.x; float rise = .085;
  for(int i=1;i<=10;i++){ float f=float(i); block = max(block, (H(h, uv+st*f*.55) - c - rise*f*.55)/(.12+f*.05)); }
  float sh = 1.-clamp(block*1.5,0.,1.)*.85;
  float nl = max(dot(n,L),0.);
  float flat_ = max(L.z,.25);
  vec3 alb = pow(texture2D(a, uv).rgb, vec3(2.2));
  float cav = mix(.72,1.1,smoothstep(.05,.6,c));
  float up = .8 + .35*n.y + .12*n.x;
  return alb * (sky*cav*up + warm * sun * sh * nl/mix(1.,flat_,.55));
}
void main(){
  vec2 pos = vec2(v.x*aspect, v.y);
  float el = sin(PI*day);
  vec3 L = normalize(vec3(-cos(PI*day)*1.05, .34+.62*el, .3+.5*el));
  // up to the roof, 1.35 wall heights high
  float t = (1.35-pos.y)/L.y;
  float x = pos.x + L.x*t, z = L.z*t;
  float soft = .012 + .035*t;
  float gap = aspect/3.1, f = mod(x + gap*.25, gap)/gap, w = .3;
  float lit = smoothstep(-soft/gap, soft/gap, f-.18) * (1.-smoothstep(-soft/gap, soft/gap, f-.18-w));
  lit *= 1.-smoothstep(1.5-.1, 1.5+.1, z);
  // a joist crosses each slot
  lit *= 1.-.9*(1.-smoothstep(.02,.02+soft*1.3,abs(z-.62)));
  float low = 1.-smoothstep(0.,.55,el);
  vec3 warm = mix(vec3(3.05,2.82,2.5), vec3(3.2,1.95,1.02), low) * smoothstep(-.02,.2,el);
  vec3 sky = mix(vec3(.30,.32,.35), vec3(.15,.165,.21), low) * (.75+.35*v.y);
  sky += warm*.035;
  vec3 c = surface(a0,h0,s0,pos,L,lit,warm,sky);
  if(mixv < 1.) {
    vec3 d = surface(a1,h1,s1,pos,L,lit,warm,sky);
    c = mix(d, c, smoothstep(0.,1., clamp(mixv*1.5 - v.x*.5, 0., 1.)));
  }
  c = c/(1.+c*.32);
  c = pow(c, vec3(1./2.2));
  gl_FragColor = vec4(c,1.);
}`;

export type Wall = {
  show: (m: Material) => Promise<void>;
  sun: (day: number, now?: boolean) => void;
  stop: () => void;
};

/** Draws only while something moves: the sun eases to where it is sent, a new surface wipes in. */
export function buildWall(canvas: HTMLCanvasElement, still: boolean): Wall | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: WebGL's useProgram, not a React hook
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const at = { mix: u("mixv"), day: u("day"), aspect: u("aspect"), s0: u("s0"), s1: u("s1") };
  ["a0", "h0", "a1", "h1"].forEach((n, i) => {
    gl.uniform1i(u(n), i);
  });

  type Loaded = { m: Material; a: WebGLTexture; h: WebGLTexture };
  const cache = new Map<string, Promise<Loaded>>();
  const texture = async (src: string) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return t;
  };
  const load = (m: Material) => {
    let p = cache.get(m.id);
    if (!p) {
      const base = `/blocks/architect/${m.id}`;
      p = Promise.all([texture(`${base}.webp`), texture(`${base}-height.webp`)]).then(([a, h]) => ({
        m,
        a,
        h,
      }));
      cache.set(m.id, p);
    }
    return p;
  };

  let top: Loaded | null = null;
  let under: Loaded | null = null;
  let wipe = 1;
  let day = 0.12;
  let goal = 0.12;
  let frame = 0;
  let last = 0;
  let wanted = "";

  const draw = (now: number) => {
    const dt = Math.min(120, now - last || 16);
    last = now;
    const d = goal - day;
    day = still || Math.abs(d) < 0.0006 ? goal : day + d * (1 - Math.exp(-dt / 130));
    wipe = still ? 1 : Math.min(1, wipe + dt / 900);
    if (top) {
      const b = under ?? top;
      [top.a, top.h, b.a, b.h].forEach((t, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, t);
      });
      gl.uniform2f(at.s0, top.m.relief, top.m.repeat);
      gl.uniform2f(at.s1, b.m.relief, b.m.repeat);
      gl.uniform1f(at.mix, wipe);
      gl.uniform1f(at.day, day);
      gl.uniform1f(at.aspect, canvas.width / canvas.height);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    frame = day !== goal || wipe < 1 ? requestAnimationFrame(draw) : 0;
  };
  const wake = () => {
    if (frame) return;
    last = 0;
    frame = requestAnimationFrame(draw);
  };
  const size = new ResizeObserver(() => {
    const r = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(canvas.clientWidth * r);
    canvas.height = Math.round(canvas.clientHeight * r);
    wake();
  });
  size.observe(canvas);

  return {
    async show(m) {
      wanted = m.id;
      const next = await load(m);
      if (wanted !== m.id) return;
      under = top;
      top = next;
      wipe = under ? 0 : 1;
      wake();
    },
    sun(d, now) {
      goal = d;
      if (now) day = d;
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      size.disconnect();
    },
  };
}
