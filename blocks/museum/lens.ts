import { add, cross, dot, type Mesh, times, unit, type V3 } from "./clay";
import { build } from "./creatures";
import type { FormId } from "./forms";
import { distanceAt, unitAt } from "./lens-scale";

/*
 * The microscope. It draws the bodies of creatures.ts with WebGL 2 in two steps: first the picture
 * together with how far every point is from the focal plane, then a blur that follows that distance
 * the way a real lens does. It only works while something moves.
 *
 * zoom 0 is a drop of water, 1 one skeleton, 2 the point of one spine.
 */

const bodyVertex = `#version 300 es
layout(location=0) in vec3 at; layout(location=1) in vec3 normal; layout(location=2) in vec2 kind;
uniform mat3 turn; uniform vec3 place; uniform vec3 eye; uniform float size, lens; uniform vec2 half_, middle;
out vec3 n; out vec3 own; out vec2 k; out float depth;
void main(){
  vec3 v = turn*at*size + place - eye;
  n = turn*normal; own = at; k = kind; depth = -v.z;
  gl_Position = vec4((v.xy*lens + middle*depth)/half_, depth - .1, depth);
}`;

const bodyPaint = `#version 300 es
precision highp float;
in vec3 n; in vec3 own; in vec2 k; in float depth; out vec4 color;
uniform vec3 back, chalk, shade, live; uniform float focus, open_, most, far, veil, grain;
float hash(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){
  vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
void main(){
  vec3 q = normalize(n);
  if (grain > .01) {
    vec3 p = own*vec3(38.,96.,96.);
    float c = noise(p);
    q = normalize(q + grain*.55*(vec3(noise(p+vec3(.6,0,0)),noise(p+vec3(0,.6,0)),noise(p+vec3(0,0,.6)))-c));
  }
  if (q.z < 0.) q.z = -q.z*.4;
  float key = clamp(dot(q, normalize(vec3(-.5,.72,.52)))*.62+.38, 0., 1.);
  float edge = pow(1.-clamp(q.z,0.,1.), 2.2);
  float lit = k.x*(.14+1.12*pow(key,1.7)) + .38*edge*(.3+.7*key);
  vec3 c = mix(shade, chalk, clamp(lit,0.,1.));
  vec3 cell = mix(live*vec3(.5,.34,.42), live*1.06, clamp(.12+.95*key,0.,1.));
  c = mix(c, cell, k.y);
  float haze = clamp((depth-far*.9)/max(far*.55,2.6),0.,1.);
  c = mix(c, back, haze*.86);
  float blur = open_*(depth-focus)/(depth*focus)/most;
  blur += blur<0. ? -veil : veil;
  color = vec4(c, .5+.5*clamp(blur,-1.,1.));
}`;

const flat = `#version 300 es
out vec2 uv;
void main(){ uv = vec2(gl_VertexID%2, gl_VertexID/2)*2.; gl_Position = vec4(uv*2.-1.,0,1); }`;

const dropPaint = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform vec2 half_, middle; uniform vec3 chalk, water; uniform float ring, show, scale;
void main(){
  vec2 p = ((uv*2.-1.)*half_ - middle)/ring;
  float r = length(p);
  if (r > 1.) discard;
  float edge = 1.-smoothstep(1.-1.6*scale/ring, 1., r);
  float z = sqrt(max(0.,1.-r*r));
  float rim = pow(1.-z, 3.2);
  // Light enters at the top left and gathers at the bottom right.
  float inlet = smoothstep(.55,1.,r)*smoothstep(.2,.95,dot(normalize(p),normalize(vec2(-.6,.8))));
  float pool = smoothstep(.25,1.,r)*smoothstep(-.1,1.,dot(normalize(p),normalize(vec2(.5,-.86))));
  float turnto = atan(p.x+p.y*.72,p.y-p.x*.72);
  float arc = exp(-pow((r-.915)/.0085,2.))*exp(-pow(turnto/.2,4.));
  float a = .05 + .5*rim + .5*pool*pool;
  vec3 c = mix(water, chalk, clamp(rim*.5+inlet*.2+pool*.25,0.,1.));
  c = mix(c, chalk, arc); a = max(a, arc*.7);
  color = vec4(c, a*edge*show);
}`;

const blurPaint = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D sharp; uniform vec2 pixel; uniform float reach;
void main(){
  vec4 c = texture(sharp, uv);
  float own = (c.a*2.-1.)*reach;
  vec3 sum = c.rgb; float all = 1.;
  float start = fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853;
  for (int i=0;i<56;i++) {
    float r = sqrt((float(i)+.6)/56.)*reach;
    float a = start + float(i)*2.39996323;
    vec4 s = texture(sharp, uv + vec2(cos(a),sin(a))*r*pixel);
    float far = (s.a*2.-1.)*reach;
    float size = abs(far);
    if (far > own) size = min(size, abs(own)*1.6);
    sum += mix(sum/all, s.rgb, smoothstep(r-.75, r+.75, size));
    all += 1.;
  }
  color = vec4(sum/all, 1.);
}`;

type Quat = [number, number, number, number];
const spin = (axis: V3, angle: number): Quat => [
  ...times(axis, Math.sin(angle / 2)),
  Math.cos(angle / 2),
];
const after = (a: Quat, b: Quat): Quat => {
  const [u, v]: V3[] = [
    [a[0], a[1], a[2]],
    [b[0], b[1], b[2]],
  ];
  return [...add(add(cross(u, v), v, a[3]), u, b[3]), a[3] * b[3] - dot(u, v)];
};
const blend = (a: Quat, b: Quat, t: number): Quat => {
  const same = a.reduce((sum, x, i) => sum + x * b[i], 0) < 0 ? -1 : 1;
  const q = a.map((x, i) => x * (1 - t) + b[i] * same * t) as Quat;
  const l = Math.hypot(...q);
  return q.map((x) => x / l) as Quat;
};
const turned = (q: Quat, p: V3): V3 => {
  const u: V3 = [q[0], q[1], q[2]];
  const t = times(cross(u, p), 2);
  return add(add(p, t, q[3]), cross(u, t));
};
const matrix = (q: Quat) => [
  ...turned(q, [1, 0, 0]),
  ...turned(q, [0, 1, 0]),
  ...turned(q, [0, 0, 1]),
];
/** The shortest turn that brings `a` onto `b`. */
const onto = (a: V3, b: V3): Quat => {
  const q: Quat = [...cross(a, b), 1 + dot(a, b)];
  const l = Math.hypot(...q);
  return q.map((x) => x / l) as Quat;
};

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

const rest: Record<FormId, Quat> = {
  spumellaria: after(spin([1, 0, 0], 0.42), spin([0, 1, 0], -0.58)),
  nassellaria: after(spin([1, 0, 0], 0.16), spin([0, 1, 0], 0.5)),
  acantharia: after(spin([1, 0, 0], 0.36), spin([0, 1, 0], 0.3)),
  phaeodaria: after(spin([1, 0, 0], 0.3), spin([0, 1, 0], 0.2)),
  diatom: after(spin([0, 0, 1], -0.3), spin([1, 0, 0], 0.88)),
  coccolith: after(spin([1, 0, 0], 0.4), spin([0, 1, 0], 0.7)),
};

const waterSize = 15;
const tip: V3 = [1, 0, 0];
const tipSeen = unit([-0.5, -0.5, 0.72]);

/** Others in the same drop. Fixed places, so the picture is the same every time. */
const others = Array.from({ length: 19 }, (_, i) => {
  const kinds: FormId[] = ["acantharia", "spumellaria", "nassellaria", "phaeodaria"];
  const a = i * 2.39996 + 0.5;
  const r = 3.9 + 8.6 * Math.sqrt((i + 0.4) / 19);
  const depth = Math.sqrt(Math.max(0, 13 ** 2 - r * r));
  return {
    form: kinds[i % 4],
    at: [Math.cos(a) * r, Math.sin(a) * r, depth * Math.sin(i * 1.9)] as V3,
    size: 0.62 + 0.34 * Math.abs(Math.sin(i * 5.3)),
    pose: after(spin(unit([Math.sin(i), 1, Math.cos(i * 2)]), i * 1.7), rest.spumellaria),
  };
});

type Part = { vao: WebGLVertexArrayObject; count: number };
type Options = {
  canvas: HTMLCanvasElement;
  /** The square on the page in which one skeleton with its spines fits. */
  frame: HTMLElement;
  form: FormId;
  /** With the drop of water and its other inhabitants. */
  drop?: boolean;
  still?: boolean;
  onScale?: (zoom: number, frameWidth: number) => void;
  onReady?: () => void;
  onLost?: () => void;
};

const pause = () => new Promise((done) => setTimeout(done, 20));

export class Lens {
  private gl: WebGL2RenderingContext;
  private parts = new Map<string, Part>();
  private programs: WebGLProgram[] = [];
  private names = new Map<string, WebGLUniformLocation | null>();
  private paper?: { deep: WebGLFramebuffer; plain: WebGLFramebuffer; w: number; h: number };
  private colors: Record<string, number[]> = {};
  private quality = 1;
  private slow = 0;
  private frameId = 0;
  private last = 0;
  private seen = false;
  private gone = false;
  private ready = false;

  private pose: Quat;
  private roll = 0;
  private speed: [number, number] = [0, 0];
  private drift: number;
  private held = false;
  private zoom = 1;
  private goal = 1;
  private sharp = Math.log(9);
  private sharpSpeed = 0;
  private veil = 0;
  private next?: FormId;
  private form: FormId;
  private watch: IntersectionObserver;
  private measure: ResizeObserver;

  constructor(private o: Options) {
    const gl = o.canvas.getContext("webgl2", { antialias: false, alpha: false });
    if (!gl) throw new Error("no WebGL 2");
    this.gl = gl;
    this.form = o.form;
    this.pose = rest[o.form];
    this.drift = o.still ? 0 : 1;
    this.watch = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      this.wake();
    });
    this.watch.observe(o.canvas);
    this.measure = new ResizeObserver(() => this.wake());
    this.measure.observe(o.canvas);
    document.addEventListener("visibilitychange", this.wake);
    o.canvas.addEventListener("webglcontextlost", this.lose);
    this.prepare();
  }

  private async prepare() {
    const { gl } = this;
    const compile = (kind: number, text: string) => {
      const shader = gl.createShader(kind) as WebGLShader;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      return shader;
    };
    this.programs = [
      [bodyVertex, bodyPaint],
      [flat, dropPaint],
      [flat, blurPaint],
    ].map(([v, f]) => {
      const p = gl.createProgram() as WebGLProgram;
      gl.attachShader(p, compile(gl.VERTEX_SHADER, v));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, f));
      gl.linkProgram(p);
      return p;
    });
    const ask = gl.getExtension("KHR_parallel_shader_compile");
    while (
      ask &&
      !gl.isContextLost() &&
      !this.programs.every((p) => gl.getProgramParameter(p, ask.COMPLETION_STATUS_KHR))
    )
      await pause();
    if (this.gone) return;
    if (!this.programs.every((p) => gl.getProgramParameter(p, gl.LINK_STATUS))) return this.lose();
    const css = getComputedStyle(this.o.canvas);
    for (const name of ["bg", "chalk", "shade", "coral", "water"]) {
      const hex = css.getPropertyValue(`--page-${name}`).trim();
      this.colors[name] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
    }
    this.part(this.form, 1);
    await pause();
    if (this.o.drop)
      for (const { form } of others) {
        if (this.gone) return;
        this.part(form, 0.42);
        await pause();
      }
    if (this.gone) return;
    this.ready = true;
    this.draw();
    // The picture is shown only once the graphics chip has really finished it.
    const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    while (
      mark &&
      !this.gone &&
      !gl.isContextLost() &&
      gl.getSyncParameter(mark, gl.SYNC_STATUS) !== gl.SIGNALED
    )
      await pause();
    if (this.gone) return;
    this.o.onReady?.();
    this.wake();
  }

  private part(form: FormId, fine: number) {
    const key = form + fine;
    const old = this.parts.get(key);
    if (old) return old;
    const { gl } = this;
    const mesh: Mesh = build(form, fine);
    const vao = gl.createVertexArray() as WebGLVertexArrayObject;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.STATIC_DRAW);
    for (const [i, n, from] of [
      [0, 3, 0],
      [1, 3, 12],
      [2, 2, 24],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, from);
    }
    gl.bindVertexArray(null);
    const made = { vao, count: mesh.index.length };
    this.parts.set(key, made);
    return made;
  }

  private set(program: number, values: Record<string, number | number[]>) {
    const { gl } = this;
    const p = this.programs[program];
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(p);
    for (const [name, value] of Object.entries(values)) {
      const key = program + name;
      if (!this.names.has(key)) this.names.set(key, gl.getUniformLocation(p, name));
      const to = this.names.get(key) ?? null;
      if (typeof value === "number") gl.uniform1f(to, value);
      else if (value.length === 2) gl.uniform2fv(to, value);
      else if (value.length === 3) gl.uniform3fv(to, value);
      else gl.uniformMatrix3fv(to, false, value);
    }
  }

  private sheets(w: number, h: number) {
    if (this.paper?.w === w && this.paper.h === h) return this.paper;
    const { gl } = this;
    this.freeSheets();
    const deep = gl.createFramebuffer() as WebGLFramebuffer;
    gl.bindFramebuffer(gl.FRAMEBUFFER, deep);
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    for (const [slot, format] of [
      [gl.COLOR_ATTACHMENT0, gl.RGBA8],
      [gl.DEPTH_ATTACHMENT, gl.DEPTH_COMPONENT24],
    ]) {
      const b = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, b);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, b);
      this.waste.push(() => gl.deleteRenderbuffer(b));
    }
    const plain = gl.createFramebuffer() as WebGLFramebuffer;
    gl.bindFramebuffer(gl.FRAMEBUFFER, plain);
    const picture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0);
    this.waste.push(() => {
      gl.deleteTexture(picture);
      gl.deleteFramebuffer(deep);
      gl.deleteFramebuffer(plain);
    });
    this.paper = { deep, plain, w, h };
    return this.paper;
  }

  private waste: (() => void)[] = [];
  private freeSheets() {
    for (const free of this.waste.splice(0)) free();
    this.paper = undefined;
  }

  private distance() {
    return distanceAt(this.zoom);
  }

  private draw() {
    const { gl, o } = this;
    const { canvas } = o;
    const box = canvas.getBoundingClientRect();
    const frame = o.frame.getBoundingClientRect();
    if (!box.width || !frame.width) return;
    const scale = Math.min(devicePixelRatio, 2) * this.quality;
    const [w, h] = [Math.round(box.width * scale), Math.round(box.height * scale)];
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
    const { deep, plain } = this.sheets(w, h);

    const far = this.distance();
    const lens = unitAt(1, frame.width) * scale * 9;
    o.onScale?.(this.zoom, frame.width);
    const half = [w / 2, h / 2];
    const middle = [
      (frame.left + frame.width / 2 - box.left) * scale - w / 2,
      h / 2 - (frame.top + frame.height / 2 - box.top) * scale,
    ];
    const close = clamp(this.zoom - 1, 0, 1);
    const near = after(spin(tipSeen, this.roll), onto(tip, tipSeen));
    const pose = close ? blend(this.pose, near, smooth(clamp(close * 1.5, 0, 1))) : this.pose;
    const aim = times(turned(pose, tip), 1.84 * (1 - (1 - close) ** 3));
    const eye = add(aim, [0, 0, far]);
    // The blur is measured in pixels of this canvas. Far out the lens opens wider, as for a model.
    const wide = 0.15 + 0.95 * smooth(clamp(1 - this.zoom, 0, 1)) - 0.05 * close;
    const reach = (7 + 15 * smooth(close) + 20 * this.veil) * scale;
    const { bg, chalk, shade, coral, water } = this.colors;

    gl.viewport(0, 0, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, deep);
    gl.clearColor(bg[0], bg[1], bg[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    this.set(0, {
      half_: half,
      middle,
      eye,
      lens,
      back: bg,
      chalk,
      shade,
      live: coral,
      focus: Math.exp(this.sharp),
      open_: wide * lens,
      most: reach,
      far,
      veil: this.veil,
      grain: smooth(clamp((close - 0.35) / 0.65, 0, 1)),
    });
    const body = (part: Part, at: V3, size: number, q: Quat) => {
      this.set(0, { turn: matrix(q), place: at, size });
      gl.bindVertexArray(part.vao);
      gl.drawElements(gl.TRIANGLES, part.count, gl.UNSIGNED_INT, 0);
    };
    body(this.part(this.form, 1), [0, 0, 0], 1, pose);
    if (o.drop && close < 0.5)
      for (const x of others) {
        // The others make room on the way in, so that one skeleton stands alone.
        const size = x.size * smooth(clamp((far - 11) / 14, 0, 1));
        if (size) body(this.part(x.form, 0.42), x.at, size, x.pose);
      }
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, deep);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, plain);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.set(2, { pixel: [1 / w, 1 / h], reach });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // The skin of the drop lies in front of everything and stays crisp.
    const wet = smooth(clamp((far - 20) / 22, 0, 1));
    if (o.drop && wet) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const ring = (lens * waterSize) / Math.sqrt(far ** 2 - waterSize ** 2);
      this.set(1, { half_: half, middle, chalk, water, ring, show: wet, scale });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.BLEND);
    }
  }

  private wake = () => {
    if (!this.frameId && this.ready && this.seen && !document.hidden && !this.gone) {
      this.last = 0;
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private tick = (now: number) => {
    this.frameId = 0;
    if (!this.seen || document.hidden || this.gone) return;
    const real = this.last ? now - this.last : 16;
    this.last = now;
    if (!this.pace(real)) return;
    const dt = Math.min(real / 1000, 0.05);
    const still = this.o.still;
    let busy = this.held;

    if (!this.held) {
      const [x, y] = this.speed;
      this.speed = [x * Math.exp(-1.7 * dt), y * Math.exp(-1.7 * dt)];
      const wander = 0.16 * this.drift;
      this.rotate((x + wander) * dt, y * dt);
      // Left alone, it turns for a while and comes to rest.
      this.drift *= Math.exp(-0.09 * dt);
      if (this.drift < 0.03) this.drift = 0;
      if (Math.hypot(x, y) > 0.004 || this.drift) busy = true;
      else this.speed = [0, 0];
    }
    const gap = this.goal - this.zoom;
    if (Math.abs(gap) > 0.0004) {
      this.zoom += still ? gap : gap * (1 - Math.exp(-5.2 * dt));
      busy = true;
    } else this.zoom = this.goal;

    // The focus wheel follows the eye a little late, and shoots a little past.
    const depth = this.distance();
    const want = Math.log(this.zoom > 1 ? depth - 0.62 * (2 - this.zoom) : depth - 0.62);
    if (still) this.sharp = want;
    else {
      this.sharpSpeed += ((want - this.sharp) * 95 - this.sharpSpeed * 12) * dt;
      this.sharp += this.sharpSpeed * dt;
      if (Math.abs(want - this.sharp) + Math.abs(this.sharpSpeed) > 0.0008) busy = true;
    }
    if (this.next) {
      this.veil = still ? 1 : Math.min(1, this.veil + dt * 4.6);
      if (this.veil === 1) {
        this.form = this.next;
        this.pose = rest[this.form];
        this.drift = still ? 0 : 1;
        if (!still) this.speed = [1.5, 0];
        this.next = undefined;
      }
      busy = true;
    } else if (this.veil) {
      this.veil = still || this.veil < 0.004 ? 0 : this.veil * Math.exp(-6 * dt);
      busy = true;
    }
    this.draw();
    if (busy) this.frameId = requestAnimationFrame(this.tick);
  };

  /** A slow machine gets a coarser picture, a very slow one keeps the drawn one. */
  private pace(ms: number) {
    this.slow = ms > 34 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow < 10) return true;
    this.slow = 0;
    if (this.quality > 0.5) {
      this.quality *= 0.72;
      return true;
    }
    if (ms < 110) return true;
    this.lose();
    return false;
  }

  private rotate(x: number, y: number) {
    this.roll += x;
    this.pose = after(after(spin([0, 1, 0], x), spin([1, 0, 0], y)), this.pose);
  }

  grab() {
    this.held = true;
    this.speed = [0, 0];
    this.drift = 0;
    this.wake();
  }
  drag(dx: number, dy: number) {
    this.rotate(dx, dy);
    this.wake();
  }
  release(vx: number, vy: number) {
    this.held = false;
    this.speed = this.o.still ? [0, 0] : [clamp(vx, -9, 9), clamp(vy, -9, 9)];
    this.wake();
  }
  nudge(x: number, y: number) {
    this.drift = 0;
    if (this.o.still) this.rotate(x * 0.2, y * 0.2);
    else this.speed = [this.speed[0] + x, this.speed[1] + y];
    this.wake();
  }
  setZoom(z: number) {
    this.goal = z;
    this.wake();
  }
  show(form: FormId) {
    this.next = form === this.form ? undefined : form;
    this.wake();
  }

  private lose = () => {
    if (this.gone) return;
    this.o.onLost?.();
    this.close();
  };
  close() {
    this.gone = true;
    cancelAnimationFrame(this.frameId);
    this.watch.disconnect();
    this.measure.disconnect();
    document.removeEventListener("visibilitychange", this.wake);
    this.o.canvas.removeEventListener("webglcontextlost", this.lose);
    this.freeSheets();
    for (const { vao } of this.parts.values()) this.gl.deleteVertexArray(vao);
  }
}
