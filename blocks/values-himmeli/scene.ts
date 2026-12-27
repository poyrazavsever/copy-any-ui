import type { Line, V } from "./mobile";
import { EYE, FOCUS, LIGHT, WALL } from "./view";

/*
 * Straw tubes, thread and their shadows on the wall in WebGL. Everything is one tube, drawn once
 * per line. The wall itself is the page: the canvas is clear, and shadows are laid over it.
 */

const HEAD = `#version 300 es
precision highp float;`;
const TUBE_V = `${HEAD}
in vec2 aRound; in float aAlong;
in vec4 aA; in vec4 aB; in vec2 aKind;
uniform mat4 uView;
out vec3 vP; out vec3 vN; out vec3 vT; out float vAlong; out float vKind; out float vLit; out float vLong;
void main(){
  vec3 d = aB.xyz-aA.xyz; float l = length(d); vec3 t = d/l;
  vec3 u = normalize(cross(t, abs(t.y)<.9?vec3(0,1,0):vec3(1,0,0))), w = cross(t,u);
  vN = u*aRound.x+w*aRound.y; vT = t; vAlong = aAlong; vKind = aKind.x; vLit = aKind.y; vLong = l;
  vP = mix(aA.xyz,aB.xyz,aAlong)+vN*aA.w;
  gl_Position = uView*vec4(vP,1.);
}`;
const TUBE_F = `${HEAD}
in vec3 vP; in vec3 vN; in vec3 vT; in float vAlong; in float vKind; in float vLit; in float vLong; out vec4 o;
uniform vec3 uEye; uniform vec3 uL; uniform vec3 uStraw; uniform vec3 uDeep; uniform vec3 uGlow; uniform vec3 uThread; uniform vec3 uRoom; uniform float uTime;
float hash(float n){ return fract(sin(n*127.1)*43758.5453); }
void main(){
  vec3 N = normalize(vN), T = normalize(vT), V = normalize(uEye-vP);
  float d = dot(N,uL); vec3 c;
  if(vKind>.5){ c = uThread*(.55+.6*max(0.,d*.6+.4)); }
  else {
    /* Fibres along the tube: a long bright line on the lit side, light leaking through on the other. */
    float a = atan(N.y,N.x+N.z*.7)*9.;
    float fibre = .5+.5*sin(a*2.+hash(floor(a))*6.);
    float body = smoothstep(-.75,.95,d);
    c = mix(uDeep,uStraw,body)*(.95+.07*fibre);
    float tl = dot(T,uL), tv = dot(T,V);
    float line = pow(max(0., sqrt(max(0.,1.-tl*tl))*sqrt(max(0.,1.-tv*tv))-tl*tv), 34.);
    c += line*.42*smoothstep(-.2,.5,d);
    float rim = pow(1.-max(0.,dot(N,V)),2.5);
    c = mix(c, uRoom, rim*.3);
    /* The chosen piece: light travels inside the straw and comes out through its sides. */
    float inside = .72+.28*sin(vAlong*3.1416);
    float wave = .5+.5*sin(vP.y*4.-uTime*1.5);
    c = mix(c, uGlow*(1.+.1*wave), vLit*inside*(.6+.4*max(0.,dot(N,V))));
    float mouth = min(vAlong,1.-vAlong)*vLong;
    c *= .72+.28*smoothstep(0.,.03,mouth);
  }
  c = mix(c, uRoom, clamp((-vP.z-.2)*.13,0.,.32));
  o = vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);
}`;
/* A shadow is a soft bar on the wall: the further away the straw, the wider and fainter. */
const BAR_V = `${HEAD}
in vec2 aSpot; in vec4 aA; in vec4 aB; in vec2 aKind;
uniform mat4 uView; uniform vec3 uL; out vec2 vAt; out float vFaint; out float vLit; out float vLong; out float vSoft;
vec3 fall(vec3 p){ float t=(p.z-(${WALL.toFixed(2)}))/uL.z; return p-uL*t; }
void main(){
  vec3 a=fall(aA.xyz), b=fall(aB.xyz); float deep=(aA.z+aB.z)*.5-(${WALL.toFixed(2)});
  float soft=.012+.017*max(deep,0.); float r=aA.w+soft; vec2 d=b.xy-a.xy; float l=max(length(d),1e-4); d/=l; vec2 s=vec2(-d.y,d.x);
  vec2 at=vec2(mix(-r,l+r,aSpot.x),aSpot.y*r*1.6);
  vAt=vec2(at.x,at.y); vLong=l; vSoft=r; vFaint=min(1.,aA.w*1.15/r); vLit=aKind.y*(1.-aKind.x);
  gl_Position=uView*vec4(a.xy+d*at.x+s*at.y,${WALL.toFixed(2)},1.);
}`;
const BAR_F = `${HEAD}
in vec2 vAt; in float vFaint; in float vLit; in float vLong; in float vSoft; out vec4 o;
uniform vec3 uShade; uniform vec3 uBeam;
void main(){
  float across=exp(-vAt.y*vAt.y/(vSoft*vSoft)*mix(2.6,4.,vLit));
  float ends=smoothstep(-vSoft,vSoft,vAt.x)*smoothstep(-vSoft,vSoft,vLong-vAt.x);
  float a=across*ends*vFaint;
  vec4 dark=vec4(uShade,1.)*a*.42; vec4 light=vec4(uBeam,.8)*a*.62;
  o=mix(dark,light,vLit);
}`;

export type Colours = Record<
  "straw" | "deep" | "glow" | "thread" | "room" | "shade" | "beam",
  number[]
>;
export type Scene = NonNullable<ReturnType<typeof makeScene>>;
const SIDES = 12;
const FLOATS = 10;

export function makeScene(canvas: HTMLCanvasElement, colours: Colours, most: number) {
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
  const tube = compile(TUBE_V, TUBE_F);
  const bar = compile(BAR_V, BAR_F);
  const data = new Float32Array(most * FLOATS);
  const buffer = gl.createBuffer();
  const long = Math.hypot(...LIGHT);
  const light = LIGHT.map((v) => v / long);
  let ready: { tubes: WebGLVertexArrayObject; bars: WebGLVertexArrayObject; count: number } | null =
    null;

  const layout = (p: WebGLProgram, shape: number[], sizes: [string, number][]) => {
    const vao = gl.createVertexArray() as WebGLVertexArrayObject;
    gl.bindVertexArray(vao);
    const attach = (list: [string, number][], stride: number, per: number) => {
      let offset = 0;
      for (const [name, size] of list) {
        const at = gl.getAttribLocation(p, name);
        if (at >= 0) {
          gl.enableVertexAttribArray(at);
          gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride * 4, offset * 4);
          gl.vertexAttribDivisor(at, per);
        }
        offset += size;
      }
    };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shape), gl.STATIC_DRAW);
    attach(
      sizes,
      sizes.reduce((sum, s) => sum + s[1], 0),
      0,
    );
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    attach(
      [
        ["aA", 4],
        ["aB", 4],
        ["aKind", 2],
      ],
      FLOATS,
      1,
    );
    gl.bindVertexArray(null);
    return vao;
  };

  const three = (p: WebGLProgram, name: string, v: ArrayLike<number>) =>
    gl.uniform3f(gl.getUniformLocation(p, name), v[0], v[1], v[2]);

  return {
    gl,
    programs: [tube, bar],
    build() {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
      const round: number[] = [];
      for (let i = 0; i <= SIDES; i++) {
        const a = (i / SIDES) * Math.PI * 2;
        for (const along of [0, 1]) round.push(Math.cos(a), Math.sin(a), along);
      }
      ready = {
        tubes: layout(tube, round, [
          ["aRound", 2],
          ["aAlong", 1],
        ]),
        bars: layout(bar, [0, -1, 1, -1, 0, 1, 1, 1], [["aSpot", 2]]),
        count: round.length / 3,
      };
    },
    /** `u` is the size of one drawing unit on the page, x and y the hanging point, w and h the page. */
    draw(
      lines: Line[],
      lit: number[],
      time: number,
      { u, x, y, w, h }: { u: number; x: number; y: number; w: number; h: number },
    ) {
      if (ready && !gl.isContextLost()) {
        lines.forEach((l, i) => {
          const glow = l.value < 0 ? 0 : lit[l.value];
          data.set([...l.a, l.r, ...l.b, l.r, l.kind === "straw" ? 0 : 1, glow], i * FLOATS);
        });
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, lines.length * FLOATS);

        const f = FOCUS * u;
        const cy = y + (EYE[1] * -f) / EYE[2];
        const [near, far] = [4, 40];
        const row = (scale: number, shift: number, from: number, i: number) => {
          const v = [0, 0, -shift, shift * EYE[2] - scale * from];
          v[i] += scale;
          return v;
        };
        const z = [(far + near) / (far - near), (-2 * far * near) / (far - near)];
        const rows = [
          row((2 * f) / w, (2 * x) / w - 1, EYE[0], 0),
          row((2 * f) / h, 1 - (2 * cy) / h, EYE[1], 1),
          [0, 0, -z[0], z[0] * EYE[2] + z[1]],
          [0, 0, -1, EYE[2]],
        ];
        const view = new Float32Array(Array.from({ length: 16 }, (_, i) => rows[i % 4][i >> 2]));

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
        gl.useProgram(bar);
        gl.uniformMatrix4fv(gl.getUniformLocation(bar, "uView"), false, view);
        three(bar, "uL", LIGHT);
        three(bar, "uShade", colours.shade);
        three(bar, "uBeam", colours.beam);
        gl.bindVertexArray(ready.bars);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, lines.length);

        gl.disable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
        gl.useProgram(tube);
        gl.uniformMatrix4fv(gl.getUniformLocation(tube, "uView"), false, view);
        gl.uniform1f(gl.getUniformLocation(tube, "uTime"), time);
        three(tube, "uEye", EYE as V);
        three(tube, "uL", light);
        three(tube, "uStraw", colours.straw);
        three(tube, "uDeep", colours.deep);
        three(tube, "uGlow", colours.glow);
        three(tube, "uThread", colours.thread);
        three(tube, "uRoom", colours.room);
        gl.bindVertexArray(ready.tubes);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, ready.count, lines.length);
      }
    },
    end() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
