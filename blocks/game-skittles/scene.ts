import { BALL, type Body, LANE, MID, outline, SPOTS } from "./physics";
import { type Eye, FOUL } from "./view";

/* The hall in WebGL: turned pins, a painted ball, varnished boards that mirror them softly. */

const COMMON = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
uniform mat4 uSun; uniform sampler2DShadow uShade; uniform vec3 uEye; uniform vec3 uL;
uniform vec3 uFloor; uniform vec3 uWall;
float sun(vec3 p){
  vec4 q = uSun * vec4(p,1.); vec3 s = q.xyz*.5+.5;
  if(s.x<.0||s.x>1.||s.y<.0||s.y>1.) return 1.;
  vec2 t = vec2(1.7/1024., 1.7/2048.); float a = 0.;
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) a += texture(uShade, vec3(s.xy+vec2(i,j)*t, s.z-.0022));
  return a/9.;
}
vec3 show(vec3 c){ return pow(clamp(c,0.,1.), vec3(1./2.2)); }
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
`;

const BODY_V = `#version 300 es
in vec2 aAt; in vec2 aNormal; in vec2 aRound;
uniform mat4 uView; uniform mat3 uTurn; uniform vec3 uPlace; uniform float uFlip;
out vec3 vP; out vec3 vN; out vec3 vO;
void main(){
  vec3 o = vec3(aRound.x*aAt.y, aAt.x, aRound.y*aAt.y);
  vec3 n = vec3(aRound.x*aNormal.y, aNormal.x, aRound.y*aNormal.y);
  vec3 p = uTurn*o + uPlace; vN = uTurn*n; vO = o; vP = p;
  p.y *= uFlip; gl_Position = uView*vec4(p,1.);
}`;
const BODY_F = `${COMMON}
in vec3 vP; in vec3 vN; in vec3 vO; out vec4 o;
uniform float uBall; uniform float uFlip; uniform vec3 uPaint; uniform vec3 uBand; uniform vec3 uStripe;
void main(){
  if(uFlip<0. && (vP.y<0. || vP.z<${LANE.back.toFixed(2)})) discard;
  vec3 N = normalize(vN), V = normalize(uEye*vec3(1,uFlip,1)-vP), R = reflect(-V,N);
  vec3 c = uPaint; float gloss = .55;
  if(uBall>.5){
    vec3 b = vO/${BALL.toFixed(3)};
    float g = noise(vec2(b.y*26.+noise(b.xz*3.)*3., atan(b.x,b.z)*2.));
    c *= .82+.42*g*g;
    float w = fwidth(b.y)+.004;
    c = mix(c, uStripe, 1.-smoothstep(.05-w,.05+w,abs(b.y-.34)));
    c = mix(c, uStripe, 1.-smoothstep(.05-w,.05+w,abs(b.y+.34)));
    gloss = .9;
  } else {
    float h = vO.y+${MID.toFixed(4)}, w = fwidth(h)+.0005;
    c = mix(c, uBand, smoothstep(.236-w,.236+w,h)*(1.-smoothstep(.274-w,.274+w,h)));
  }
  float s = sun(vP+N*.012);
  float d = max(0., dot(N,uL));
  float near = smoothstep(0.,.2,vP.y);
  vec3 wood = vec3(.82,.6,.36);
  vec3 amb = mix(mix(wood*.5, uFloor*.55+.1, near), mix(uWall,vec3(1),.62)*.86, smoothstep(-.9,.75,N.y));
  amb *= mix(.55,1.,smoothstep(-.02,.07,vP.y));
  vec3 lit = c*(amb*.8 + vec3(1.,.97,.92)*d*s*.62);
  float f = .04+.96*pow(1.-max(0.,dot(N,V)),5.);
  /* Two long lamps under the ceiling. */
  vec2 q = R.xz/max(.08,R.y);
  float lamp = R.y>.08 ? (1.-smoothstep(.2,.36,abs(abs(q.x+.18)-.75)))*(1.-smoothstep(1.7,2.5,abs(q.y-.9))) : 0.;
  vec3 room = mix(uFloor*.55, uWall*.95, smoothstep(-.25,.35,R.y));
  lit = mix(lit, room, f*gloss*.6) + lamp*(.05+f)*gloss*2.1;
  o = vec4(show(lit), 1.);
}`;

const FLAT_V = `#version 300 es
in vec3 aPlace; uniform mat4 uView; out vec3 vP;
void main(){ vP=aPlace; gl_Position=uView*vec4(aPlace,1.); }`;
const FLAT_F = `${COMMON}
in vec3 vP; out vec4 o; uniform float uPart; uniform sampler2D uWood; uniform vec3 uFoot[10]; uniform vec3 uHead[10];
uniform vec3 uLine;
void main(){
  float open = 1.;
  for(int i=0;i<10;i++){
    vec3 a=uFoot[i], b=uHead[i]-a; float t=clamp(dot(vP-a,b)/max(1e-5,dot(b,b)),0.,1.);
    vec3 d=a+b*t-vP; float k=dot(d,d)+1e-5; float r=i==9?${BALL.toFixed(3)}:.05;
    open *= 1.-clamp(max(0.,d.y+.012)/sqrt(k)*r*r/k,0.,.82);
  }
  float s = sun(vP);
  vec3 c; float a = 1.;
  if(uPart<.5){
    c = uFloor*(.8+.2*s);
    float side = abs(vP.x)-${LANE.half.toFixed(2)};
    if(vP.z>${LANE.back.toFixed(2)}) c *= 1.-.42*exp(-max(0.,side)*15.);
    c *= open;
  } else if(uPart<1.5){
    vec2 uv = vec2((vP.x+.66)/1.32,(vP.z+1.)/9.);
    c = texture(uWood,uv).rgb;
    vec2 w = fwidth(vP.xz);
    float foul = 1.-smoothstep(.0175,.0175+w.y,abs(vP.z-${(FOUL - 0.0175).toFixed(4)}));
    c = mix(c,uLine,foul*.92);
    float spot = 0.;
    ${SPOTS.map(([x, z]) => `spot = max(spot, 1.-smoothstep(.026,.026+w.y,length(vP.xz-vec2(${x.toFixed(2)},${z.toFixed(2)}))));`).join("\n")}
    c = mix(c,uLine,spot*.8);
    c *= (.52+.05*open)*mix(.55,1.,open) + .5*s;
    vec3 V = normalize(uEye-vP); float f = pow(1.-V.y,4.);
    a = 1.-(.1+.42*f)*(1.-foul*.8);
  } else if(uPart<2.5){ c = uLine*mix(.35,.9,smoothstep(-.5,0.,vP.y)); }
  else { c = mix(uWall,vec3(1),.35); }
  o = vec4(show(c)*a, a);
}`;
/* Boards are drawn once into a picture, so that far away they stay calm. */
const WOOD_V = `#version 300 es
in vec2 aAt; out vec2 vUv; void main(){ vUv=aAt*.5+.5; gl_Position=vec4(aAt,0.,1.); }`;
const WOOD_F = `${COMMON}
in vec2 vUv; out vec4 o; uniform vec3 uWoodA; uniform vec3 uWoodB;
void main(){
  float n = 12.; float i = floor(vUv.x*n), x = fract(vUv.x*n), z = vUv.y*9.;
  float len = 2.6, j = floor((z+hash(vec2(i,3.))*len)/len), e = fract((z+hash(vec2(i,3.))*len)/len);
  float tone = hash(vec2(i,j+7.));
  vec2 g = vec2(x+i*5.+j*2.7, z);
  float wave = noise(vec2(g.x*1.6,g.y*.55))*2.4;
  float ring = noise(vec2((g.x*9.+wave*5.),g.y*.35));
  float fine = noise(vec2(g.x*70.,g.y*3.2));
  vec3 c = mix(uWoodA,uWoodB, clamp(tone*.55+ring*.42+fine*.16-.12,0.,1.));
  float px = fwidth(vUv.x*n);
  float gap = 1.-smoothstep(.0,px*1.6+.006,min(x,1.-x));
  float cut = 1.-smoothstep(.0,.0025,min(e,1.-e));
  c *= 1.-.34*max(gap,cut);
  o = vec4(c,1.);
}`;
const DARK_F = `#version 300 es
precision mediump float; out vec4 o; void main(){ o=vec4(1.); }`;

const norm = (v: number[]) => {
  const l = Math.hypot(...v);
  return v.map((a) => a / l);
};
const SUN = norm([-0.42, 1, 0.34]);
const sunMatrix = (() => {
  const u = norm([SUN[2], 0, -SUN[0]]);
  const v = [
    SUN[1] * u[2] - SUN[2] * u[1],
    SUN[2] * u[0] - SUN[0] * u[2],
    SUN[0] * u[1] - SUN[1] * u[0],
  ];
  /* The lane lies along z: turn the two axes so that it fills the picture. */
  const turn = Math.atan2(u[2], v[2]);
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const a = u.map((k, i) => k * c - v[i] * s);
  const b = u.map((k, i) => k * s + v[i] * c);
  const mid = [0, 0, 1.7];
  const row = (d: number[], size: number) => [
    ...d.map((k) => k / size),
    -d.reduce((t, k, i) => t + k * mid[i], 0) / size,
  ];
  const rows = [row(a, 1.35), row(b, 3.9), row(SUN, -4), [0, 0, 0, 1]];
  return new Float32Array(Array.from({ length: 16 }, (_, i) => rows[i % 4][i >> 2]));
})();

export type Colours = Record<
  "floor" | "wall" | "line" | "pin" | "band" | "ball" | "stripe" | "woodA" | "woodB",
  number[]
>;
export type Scene = NonNullable<ReturnType<typeof makeScene>>;

export function makeScene(canvas: HTMLCanvasElement, colours: Colours) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) return null;

  const compile = (v: string, f: string) => {
    const p = gl.createProgram() as WebGLProgram;
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ] as const) {
      const sh = gl.createShader(kind) as WebGLShader;
      gl.shaderSource(sh, text);
      gl.compileShader(sh);
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    return p;
  };
  const programs = {
    body: compile(BODY_V, BODY_F),
    flat: compile(FLAT_V, FLAT_F),
    wood: compile(WOOD_V, WOOD_F),
    dark: compile(BODY_V, DARK_F),
  };
  const where = new Map<string, WebGLUniformLocation | null>();
  let current = programs.body;
  let label = "";
  const pick = (name: keyof typeof programs) => {
    current = programs[name];
    label = name;
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(current);
  };
  const at = (name: string) => {
    const key = `${label}.${name}`;
    if (!where.has(key)) where.set(key, gl.getUniformLocation(current, name));
    return where.get(key) as WebGLUniformLocation;
  };

  const mesh = (
    program: WebGLProgram,
    data: number[],
    index: number[] | null,
    parts: [string, number][],
  ) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const stride = parts.reduce((sum, p) => sum + p[1], 0) * 4;
    let offset = 0;
    for (const [name, size] of parts) {
      const loc = gl.getAttribLocation(program, name);
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset);
      }
      offset += size * 4;
    }
    if (index) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    }
    gl.bindVertexArray(null);
    return { vao, count: index ? index.length : data.length / (stride / 4) };
  };
  /** Turns a half outline (height, radius) round its axis. */
  const turned = (program: WebGLProgram, line: number[][], around: number) => {
    const data: number[] = [];
    const index: number[] = [];
    line.forEach(([y, r], i) => {
      const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
      const [ny, nr] = norm([a[1] - b[1], b[0] - a[0]]);
      for (let k = 0; k <= around; k++) {
        const t = (k / around) * Math.PI * 2;
        data.push(y, r, ny, nr, Math.cos(t), Math.sin(t));
        if (i && k) {
          const w = around + 1;
          const [p, q] = [i * w + k, (i - 1) * w + k];
          index.push(p, q, p - 1, q, q - 1, p - 1);
        }
      }
    });
    return mesh(program, data, index, [
      ["aAt", 2],
      ["aNormal", 2],
      ["aRound", 2],
    ]);
  };

  let ready = false;
  let flats: { part: number; from: number }[] = [];
  let pin: ReturnType<typeof mesh>;
  let ball: ReturnType<typeof mesh>;
  let boards: ReturnType<typeof mesh>;
  let shade: WebGLTexture;
  let shadeFrame: WebGLFramebuffer;
  let wood: WebGLTexture;

  const build = () => {
    for (const p of [programs.body, programs.dark])
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`${gl.getProgramInfoLog(p)}`);
    pin = turned(
      programs.body,
      [[0, 0.0001], ...outline(4)].map(([y, r]) => [y - MID, r]),
      36,
    );
    ball = turned(
      programs.body,
      Array.from({ length: 33 }, (_, i) => {
        const a = (i / 32) * Math.PI;
        return [-Math.cos(a) * BALL, Math.max(1e-5, Math.sin(a) * BALL)];
      }),
      48,
    );
    const { half, back, gutter, sink, pit, wall } = LANE;
    const edge = half + gutter;
    const near = 9;
    const data: number[] = [];
    flats = [];
    const quad = (part: number, ...p: number[][]) => {
      flats.push({ part, from: data.length / 3 });
      for (const i of [0, 1, 2, 0, 2, 3]) data.push(...p[i]);
    };
    const flat = (part: number, x0: number, x1: number, y: number, z0: number, z1: number) =>
      quad(part, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
    flat(1, -half, half, 0, near, back);
    flat(3, -half, half, -0.02, near, back);
    flat(0, -14, -half, sink, near, back);
    flat(0, half, 14, sink, near, back);
    flat(0, -14, -edge, sink, back, wall);
    flat(0, edge, 14, sink, back, wall);
    flat(2, -edge, edge, pit, back, wall);
    quad(2, [-edge, pit, wall], [edge, pit, wall], [edge, sink, wall], [-edge, sink, wall]);
    quad(2, [-edge, pit, back], [-edge, pit, wall], [-edge, sink, wall], [-edge, sink, back]);
    quad(2, [edge, pit, back], [edge, pit, wall], [edge, sink, wall], [edge, sink, back]);
    boards = mesh(programs.flat, data, null, [["aPlace", 3]]);

    wood = gl.createTexture() as WebGLTexture;
    gl.bindTexture(gl.TEXTURE_2D, wood);
    gl.texStorage2D(gl.TEXTURE_2D, 11, gl.RGBA8, 1024, 2048);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, wood, 0);
    gl.viewport(0, 0, 1024, 2048);
    const sheet = mesh(programs.wood, [-1, -1, 3, -1, -1, 3], null, [["aAt", 2]]);
    pick("wood");
    gl.uniform3fv(at("uWoodA"), colours.woodA);
    gl.uniform3fv(at("uWoodB"), colours.woodB);
    gl.bindVertexArray(sheet.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.generateMipmap(gl.TEXTURE_2D);

    shade = gl.createTexture() as WebGLTexture;
    gl.bindTexture(gl.TEXTURE_2D, shade);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1024, 2048);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    shadeFrame = gl.createFramebuffer() as WebGLFramebuffer;
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadeFrame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shade, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    ready = true;
  };

  type Thing = Pick<Body, "p" | "r"> & { ball: boolean };
  const drawThings = (things: Thing[], view: Float32Array, flip: number, dark: boolean) => {
    pick(dark ? "dark" : "body");
    gl.uniformMatrix4fv(at("uView"), false, view);
    gl.uniform1f(at("uFlip"), flip);
    for (const kind of [false, true]) {
      const m = kind ? ball : pin;
      gl.bindVertexArray(m.vao);
      if (!dark) {
        gl.uniform1f(at("uBall"), kind ? 1 : 0);
        gl.uniform3fv(at("uPaint"), kind ? colours.ball : colours.pin);
      }
      for (const b of things) {
        if (b.ball !== kind) continue;
        const r = b.r;
        gl.uniformMatrix3fv(at("uTurn"), false, [
          r[0],
          r[3],
          r[6],
          r[1],
          r[4],
          r[7],
          r[2],
          r[5],
          r[8],
        ]);
        gl.uniform3fv(at("uPlace"), b.p);
        gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
      }
    }
  };
  const light = (eye: Eye) => {
    gl.uniformMatrix4fv(at("uSun"), false, sunMatrix);
    gl.uniform1i(at("uShade"), 0);
    gl.uniform3f(at("uEye"), eye.x, eye.y, eye.z);
    gl.uniform3fv(at("uL"), SUN);
    gl.uniform3fv(at("uFloor"), colours.floor);
    gl.uniform3fv(at("uWall"), colours.wall);
  };

  return {
    gl,
    programs: Object.values(programs),
    build,
    /** `w` and `h` are the size on the page that the eye is measured in. */
    draw(eye: Eye, things: Thing[], w: number, h: number) {
      if (!ready || gl.isContextLost()) return;
      const [near, far] = [0.4, 60];
      const z = [(far + near) / (far - near), (-2 * far * near) / (far - near)];
      /* clip.w is the distance from the eye along the lane. */
      const row = (scale: number, shift: number, from: number, i: number) => {
        const v = [0, 0, -shift, shift * eye.z - scale * from];
        v[i] += scale;
        return v;
      };
      const rows = [
        row((2 * eye.f) / w, (2 * eye.cx) / w - 1, eye.x, 0),
        row((2 * eye.f) / h, 1 - (2 * eye.cy) / h, eye.y, 1),
        [0, 0, -z[0], z[0] * eye.z + z[1]],
        [0, 0, -1, eye.z],
      ];
      const view = new Float32Array(Array.from({ length: 16 }, (_, i) => rows[i % 4][i >> 2]));

      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadeFrame);
      gl.viewport(0, 0, 1024, 2048);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      drawThings(things, sunMatrix, 1, true);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, shade);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, wood);

      const foot: number[] = [];
      const head: number[] = [];
      const ends = (b: Thing | undefined) => {
        const reach = b && !b.ball ? 0.13 : 0;
        for (let i = 0; i < 3; i++) {
          foot.push(b ? b.p[i] - b.r[1 + i * 3] * reach : 99);
          head.push(b ? b.p[i] + b.r[1 + i * 3] * reach : 99);
        }
      };
      const pins = things.filter((b) => !b.ball);
      for (let i = 0; i < 9; i++) ends(pins[i]);
      ends(things.find((b) => b.ball));
      const boardsOf = (parts: number[]) => {
        pick("flat");
        light(eye);
        gl.uniformMatrix4fv(at("uView"), false, view);
        gl.uniform1i(at("uWood"), 1);
        gl.uniform3fv(at("uLine"), colours.line);
        gl.uniform3fv(at("uFoot[0]"), foot);
        gl.uniform3fv(at("uHead[0]"), head);
        gl.bindVertexArray(boards.vao);
        for (const { part, from } of flats) {
          if (!parts.includes(part)) continue;
          gl.uniform1f(at("uPart"), part);
          gl.drawArrays(gl.TRIANGLES, from, 6);
        }
      };
      const paints = () => {
        pick("body");
        light(eye);
        gl.uniform3fv(at("uBand"), colours.band);
        gl.uniform3fv(at("uStripe"), colours.stripe);
      };
      /* What the varnish mirrors goes first, the boards are laid over it. */
      gl.depthMask(false);
      boardsOf([3]);
      gl.depthMask(true);
      paints();
      drawThings(things, view, -1, false);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      boardsOf([1]);
      gl.disable(gl.BLEND);
      boardsOf([0, 2]);
      paints();
      drawThings(things, view, 1, false);
    },
    end() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
