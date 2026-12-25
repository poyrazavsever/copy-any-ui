/*
 * The window pane. A grid remembers how clear every spot is and how much water stands on it; the shader
 * shows the greenhouse sharp where it is clear, as a blur with fine dew where it is misted, and bends
 * the picture inside every drop.
 */
import { paintPlants, soften } from "./plants";
import { drawn, linked } from "./ready";

const vert =
  "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
const frag = `precision highp float;varying vec2 v;
uniform sampler2D sharp,soft,pane;uniform vec2 cell,size;uniform vec3 mist;uniform float top;uniform vec4 words[3];
float calm(vec4 r,vec2 p){vec2 q=max(r.xy-p,p-r.zw);return smoothstep(.05,.0,max(q.x,q.y));}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float dew(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float r=hash(i);vec2 o=(vec2(hash(i+7.),hash(i+13.))-.5)*.5;
  float d=length(f-o);return smoothstep(.3*r+.08,.0,d)*(.4+.6*r);}
void main(){
  vec4 g=texture2D(pane,v);
  float l=texture2D(pane,v-vec2(cell.x,0.)).a,r=texture2D(pane,v+vec2(cell.x,0.)).a;
  float u=texture2D(pane,v-vec2(0.,cell.y)).a,d=texture2D(pane,v+vec2(0.,cell.y)).a;
  vec2 n=vec2(r-l,d-u);
  float cu=texture2D(pane,v-vec2(0.,cell.y*1.5)).r,cd=texture2D(pane,v+vec2(0.,cell.y*1.5)).r;
  float water=smoothstep(.12,.42,g.a);
  float open=max(smoothstep(.12,.8,g.r),water);
  vec3 clean=texture2D(sharp,v-n*vec2(.035,.06)).rgb;
  vec2 px=v*size;
  float w=dew(px/3.1)*.6+dew(px/6.3+3.7)*.5;
  vec3 fog=mix(texture2D(soft,v+(hash(floor(px/2.))-.5)*.006).rgb,mist*mix(1.1,.72,v.y),.56);
  fog*=.965+.1*w;
  vec3 k=mix(fog,clean*1.02,open);
  // The wet lip a hand leaves under its stroke, and the light in a drop.
  k+=max(0.,cu-cd)*.05*(1.-water);
  // Lit from above: dark towards the light, bright at the foot, and one small glint.
  k*=1.+water*clamp(n.y*-.9,-.42,.75);
  k+=water*smoothstep(.2,.5,dot(n,normalize(vec2(.45,.9))))*.42;
  k*=mix(1.,.8,smoothstep(top,1.,v.y)*open);
  // The top line of the page stands on a darker strip.
  k*=mix(.74,1.,smoothstep(.07,.24,v.y));
  // Behind the words nothing gets so bright that they could not be read: 3 to 1 at the very least.
  float cap=mix(1.,.225,max(calm(words[0],v),calm(words[1],v)));
  // The links at the top are small and need 4.5 to 1.
  cap=min(cap,mix(1.,.142,calm(words[2],v)));
  k=clamp(k,0.,1.);
  float bright=dot(pow(k,vec3(2.2)),vec3(.2126,.7152,.0722));
  k*=pow(min(1.,cap/max(bright,.001)),1./2.2);
  gl_FragColor=vec4(k+(hash(px)-.5)*.012,1.);
}`;

type Drop = { x: number; y: number; r: number; v: number; rest: number; sway: number };
export type Pane = NonNullable<Awaited<ReturnType<typeof makePane>>>;

/** Grid cells per CSS pixel. */
const FINE = 0.5;
/** Seconds until a wiped spot has misted over. */
const BACK = 13;

export async function makePane(canvas: HTMLCanvasElement, mist: [number, number, number]) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!(await linked(gl, [program]))) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const textures = ["sharp", "soft", "pane"].map((name, i) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(at(name), i);
    return t;
  });
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.uniform3f(at("mist"), ...mist);
  const [uCell, uSize, uTop] = [at("cell"), at("size"), at("top")];

  let [w, h] = [1, 1];
  let clear = new Float32Array(1);
  /** What stays open: somebody has already looked in here. */
  let kept = new Float32Array(1);
  let beads = new Float32Array(1);
  let pace = new Float32Array(1);
  let bytes = new Uint8Array(2);
  let drops: Drop[] = [];
  let owed = 0;

  /** One round dab of a hand; x, y and r in cells. */
  const dab = (into: Float32Array, x: number, y: number, r: number, to = 1) => {
    const [x0, x1] = [Math.max(0, Math.floor(x - r)), Math.min(w - 1, Math.ceil(x + r))];
    const [y0, y1] = [Math.max(0, Math.floor(y - r)), Math.min(h - 1, Math.ceil(y + r))];
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        const far = Math.hypot(i - x, j - y) / r;
        if (far >= 1) continue;
        const k = j * w + i;
        const v = to * Math.min(1, (1 - far) * 2.6);
        if (v > into[k]) into[k] = v;
        if (into === clear) beads[k] *= Math.min(1, far * far);
      }
  };
  const stroke = (into: Float32Array, a: number[], b: number[], r: number, to = 1) => {
    const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (r * 0.3)) || 1;
    for (let i = 1; i <= steps; i++)
      dab(into, a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps, r, to);
  };
  /** Water standing on the glass: a dome, longer at the foot when it runs. */
  const dome = (into: Float32Array, x: number, y: number, r: number, long = 1) => {
    const up = r * long;
    for (let j = Math.max(0, Math.floor(y - up)); j <= Math.min(h - 1, y + r); j++)
      for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(w - 1, x + r); i++) {
        const dy = (j - y) / (j < y ? up : r);
        const narrow = j < y ? 1 + dy * 0.45 : 1;
        const q = ((i - x) / (r * narrow)) ** 2 + dy * dy;
        if (q < 1) {
          const k = j * w + i;
          into[k] = Math.max(into[k], (1 - q * q) * Math.min(1, 0.4 + r * 0.08));
        }
      }
  };
  const run = (x: number, y: number, r: number) => {
    if (drops.length < 26)
      drops.push({ x, y, r, v: 0, rest: 0.1 + Math.random() * 0.9, sway: Math.random() * 6 });
  };

  const show = () => {
    bytes.fill(0);
    for (let k = 0; k < clear.length; k++) {
      bytes[k * 2] = clear[k] * 255;
      bytes[k * 2 + 1] = beads[k] * 255;
    }
    // Running drops lie on top, only for this picture.
    for (const d of drops) {
      const long = 1 + Math.min(1.5, d.v * 0.012);
      const up = d.r * long;
      for (let j = Math.max(0, Math.floor(d.y - up)); j <= Math.min(h - 1, d.y + d.r); j++)
        for (let i = Math.max(0, Math.floor(d.x - d.r)); i <= Math.min(w - 1, d.x + d.r); i++) {
          const dy = (j - d.y) / (j < d.y ? up : d.r);
          const q = ((i - d.x) / (d.r * (j < d.y ? 1 + dy * 0.45 : 1))) ** 2 + dy * dy;
          const k = (j * w + i) * 2 + 1;
          if (q < 1)
            bytes[k] = Math.max(bytes[k], (1 - q * q) * 255 * Math.min(1, 0.4 + d.r * 0.08));
        }
    }
    gl.activeTexture(gl.TEXTURE2);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.LUMINANCE_ALPHA,
      w,
      h,
      0,
      gl.LUMINANCE_ALPHA,
      gl.UNSIGNED_BYTE,
      bytes,
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return {
    drawn: () => drawn(gl),
    /** Where words stand on the glass: the headline, the line above it, the links; each as left, top, right, bottom in shares of the pane. */
    words(boxes: number[]) {
      gl.uniform4fv(at("words"), boxes);
      if (clear.length > 1) show();
    },
    size(wide: number, high: number, sharp: number) {
      canvas.width = Math.round(wide * sharp);
      canvas.height = Math.round(high * sharp);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const picture = paintPlants(canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
      const small = document.createElement("canvas");
      small.width = Math.round(canvas.width / 4);
      small.height = Math.round(canvas.height / 4);
      small.getContext("2d")?.drawImage(picture, 0, 0, small.width, small.height);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, soften(small, 3));

      w = Math.max(8, Math.round(wide * FINE));
      h = Math.max(8, Math.round(high * FINE));
      const n = w * h;
      [clear, kept, beads, pace] = [0, 0, 0, 0].map(() => new Float32Array(n));
      bytes = new Uint8Array(n * 2);
      drops = [];
      // Mist never comes back evenly.
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++)
          pace[j * w + i] =
            (1 + 0.32 * Math.sin(i * 0.09 + Math.sin(j * 0.05) * 2) * Math.sin(j * 0.11 + 1.3)) /
            BACK;
      gl.uniform2f(uCell, 1.4 / w, 1.4 / h);
      gl.uniform2f(uSize, wide, high);
      gl.uniform1f(uTop, 0.55);

      // Somebody was here before you: one zigzag of a sleeve, and the water it left behind.
      const tall = high > wide;
      const way = tall
        ? [
            [0.98, 0.3],
            [0.42, 0.39],
            [1, 0.47],
            [0.3, 0.57],
            [0.94, 0.64],
          ]
        : [
            [1.0, 0.16],
            [0.63, 0.25],
            [0.99, 0.37],
            [0.53, 0.5],
            [0.97, 0.61],
            [0.62, 0.72],
          ];
      const r = Math.min(w * (tall ? 0.17 : 0.085), h * 0.13);
      for (let i = 1; i < way.length; i++)
        stroke(
          kept,
          [way[i - 1][0] * w, way[i - 1][1] * h],
          [way[i][0] * w, way[i][1] * h],
          r,
          0.94,
        );
      const streaks = tall
        ? [
            [0.5, 0.6, 0.76],
            [0.72, 0.68, 0.84],
            [0.88, 0.68, 0.78],
          ]
        : [
            [0.575, 0.55, 0.78],
            [0.7, 0.76, 0.93],
            [0.81, 0.7, 0.86],
            [0.905, 0.66, 0.9],
            [0.655, 0.28, 0.4],
          ];
      for (const [x, from, to] of streaks) {
        let px = x * w;
        for (let y = from * h; y < to * h; y += 1) {
          px += Math.sin(y * 0.17 + x * 50) * 0.16;
          dab(kept, px, y, 3.1, 0.9);
        }
        dome(beads, px, to * h, 4.6, 1.5);
        for (let i = 0; i < 4; i++)
          dome(
            beads,
            px + Math.sin(i * 9) * 0.8,
            (from + (to - from) * (0.25 + i * 0.17)) * h,
            1.7 + (i % 2) * 0.6,
          );
      }
      clear.set(kept);
      show();
    },
    /** A hand goes from a to b (CSS pixels). It pushes water ahead, which gathers under the stroke. */
    wipe(a: number[], b: number[], r: number, wet: boolean) {
      const cells = r * FINE;
      const [p, q] = [a.map((v) => v * FINE), b.map((v) => v * FINE)];
      stroke(clear, p, q, cells);
      if (!wet) return;
      owed += Math.hypot(q[0] - p[0], q[1] - p[1]) / 62;
      while (owed > 1) {
        owed -= 0.7 + Math.random() * 0.9;
        run(q[0] + (Math.random() - 0.5) * cells, q[1] + cells * 0.8, 2.6 + Math.random() * 2.6);
      }
    },
    /** Moves on by `dt` seconds. True while something is still going on. */
    step(dt: number, still: boolean) {
      let busy = false;
      if (!still) {
        for (let k = 0; k < clear.length; k++) {
          if (clear[k] > kept[k] + 0.004) {
            clear[k] = Math.max(kept[k], clear[k] - pace[k] * dt);
            busy = true;
          }
        }
        for (const d of drops) {
          if (d.rest > 0) {
            d.rest -= dt;
            continue;
          }
          // It sticks, lets go, slows down again: heavier drops run faster.
          const pull = d.r * 26 * (0.55 + 0.45 * Math.sin(d.y * 0.05 + d.sway));
          d.v += (pull - d.v) * (1 - Math.exp(-dt * 3.4));
          const was = [d.x, d.y];
          d.y += d.v * dt;
          d.x += Math.sin(d.y * 0.13 + d.sway) * d.v * dt * 0.1;
          stroke(clear, was, [d.x, d.y], d.r * 0.92);
          // It leaves water behind and dries, so the pane always comes to rest.
          d.r -= dt * (d.v * 0.0075 + 0.2);
          if (Math.random() < dt * 2.2)
            dome(beads, d.x, d.y - d.r * 2.4, 1.2 + Math.random() * 1.1);
          const here =
            beads[
              Math.floor(Math.min(h - 1, d.y + d.r + 1)) * w +
                Math.floor(Math.max(0, Math.min(w - 1, d.x)))
            ];
          if (here > 0.2) d.r = Math.min(6, d.r + 0.25);
          if (d.r < 1.7) {
            dome(beads, d.x, d.y, 2, 1.3);
            d.y = h * 2;
          }
        }
        drops = drops.filter((d) => d.y < h + 12);
        if (drops.length) busy = true;
      }
      show();
      return busy;
    },
    free: () => {
      for (const t of textures) gl.deleteTexture(t);
    },
  };
}
