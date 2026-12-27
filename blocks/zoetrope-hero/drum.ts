import { DRUM, PITCH } from "./drum-shape";
import { type Animal, FIELD, type Ink, POSES, shapes } from "./rig";

/**
 * The drum in WebGL. Nothing in here knows that the animal should run: for every pixel the line of sight
 * is followed through the near wall to the far one, and only while a slot passes does light come back.
 * The eye keeps what it saw for a moment. Running, blurring and smearing follow from that alone.
 */

const COMMON = `#version 300 es
precision highp float;
uniform vec2 uSize; uniform float uUnit; uniform float uA; uniform float uB;
uniform sampler2D uStrip; uniform sampler2D uNext; uniform float uSwap; uniform float uLod;
uniform vec3 uPaper; uniform vec3 uInner; uniform vec3 uWall; uniform vec3 uLip;
const float P = ${PITCH.toFixed(8)};
const float D = ${DRUM.eyeFar.toFixed(1)};
const float E = ${DRUM.eyeHigh.toFixed(4)};
const float SW = ${DRUM.slotWide.toFixed(3)};
struct Ray { float near; float far; float yNear; float yFar; float hit; float zNear; };
Ray look(vec2 pix) {
  vec2 q = vec2((pix.x - uSize.x * .5) / uUnit, pix.y / uUnit + ${DRUM.low.toFixed(3)});
  float a = q.x * q.x + (D - 1.) * (D - 1.);
  float b = D * (D - 1.);
  float disc = b * b - a * (D * D - 1.);
  Ray r;
  r.hit = disc / b;
  float root = sqrt(max(disc, 0.));
  float s1 = (b - root) / a, s2 = (b + root) / a;
  r.zNear = D - s1 * (D - 1.);
  r.near = atan(s1 * q.x, r.zNear);
  r.far = atan(s2 * q.x, D - s2 * (D - 1.));
  if (r.far < 0.) r.far += 6.28318531;
  r.yNear = E + s1 * (q.y - E);
  r.yFar = E + s2 * (q.y - E);
  return r;
}
vec4 cell(sampler2D t, float n, vec2 uv, float lod) {
  float i = mod(n, 16.);
  uv = clamp(uv, .012, .988);
  return textureLod(t, vec2((mod(i, 8.) + uv.x) / 8., (floor(i / 8.) + 1. - uv.y) / 2.), lod);
}
/* A new strip slides down over the old one. v runs from 0 at the bottom to 1 at the top. */
vec3 paper(float n, vec2 uv, float lod) {
  float edge = 1. - uSwap;
  if (uSwap > 0. && uv.y > edge) {
    float v = uv.y - edge;
    vec4 c = cell(uNext, n, vec2(uv.x, v), lod);
    return mix(uPaper, c.rgb, c.a) * mix(.92, 1., smoothstep(0., .03, v + step(1., uSwap)));
  }
  vec4 c = cell(uStrip, n, uv, lod);
  return mix(uPaper, c.rgb, c.a);
}
/* How much of a stretch of wall is open: a row of slots, blurred over the length b. */
float slots(float x, float b) {
  b = max(b, .012);
  float l = x - b * .5 + SW * .5, h = x + b * .5 + SW * .5;
  float il = floor(l) * SW + min(fract(l), SW), ih = floor(h) * SW + min(fract(h), SW);
  return clamp((ih - il) / b, 0., 1.);
}
`;

const SEE = `${COMMON}
uniform sampler2D uKept; uniform float uTime; uniform float uEager;
out vec4 o;
void main() {
  vec4 kept = texelFetch(uKept, ivec2(gl_FragCoord.xy), 0);
  Ray r = look(gl_FragCoord.xy);
  if (r.hit <= 0. || r.yNear < ${(DRUM.slotFrom - 0.006).toFixed(3)} || r.yNear > ${(DRUM.slotTo + 0.006).toFixed(3)}) { o = vec4(0., 0., 0., 1.); return; }
  float a = min(uA, uB), b = max(uA, uB) + 1e-4;
  float first = ceil((r.near - b) / P - SW * .5);
  vec3 sum = vec3(0.); float open = 0.;
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  for (int i = 0; i < 6; i++) {
    float mid = r.near - (first + float(i)) * P;
    float lo = max(a, mid - SW * .5 * P), hi = min(b, mid + SW * .5 * P);
    if (mid + SW * .5 * P < a) break;
    if (hi <= lo) continue;
    vec3 c = vec3(0.);
    for (int k = 0; k < 5; k++) {
      float t = mix(lo, hi, (float(k) + noise) / 5.);
      float u = (t - r.far) / P + .5;
      vec3 p = r.yFar > ${DRUM.figure.toFixed(3)} ? uPaper
        : paper(floor(u), vec2(fract(u), max(0., r.yFar) / ${DRUM.figure.toFixed(3)}), uLod);
      c += p;
    }
    float w = (hi - lo) / (b - a);
    c = mix(c, uInner * 5., smoothstep(${DRUM.strip.toFixed(3)} - 1.4 / uUnit, ${DRUM.strip.toFixed(3)}, r.yFar));
    sum += c * .2 * w; open += w;
  }
  float take = open > 0. ? 1. - exp(-open * uTime * uEager) : 0.;
  vec3 seen = open > 0. ? sum / open : kept.rgb;
  /* The very first light is taken as it is, there is nothing to mix it with. */
  float fresh = kept.a > .98 ? step(.02, take) : take;
  o = vec4(mix(kept.rgb, seen, max(take, fresh)), min(1., kept.a * (1. - take) + uTime / .6 * step(take, .02)));
}`;

const SHOW = `${COMMON}
uniform sampler2D uKept; uniform float uRate;
out vec4 o;
void main() {
  Ray r = look(gl_FragCoord.xy);
  float px = 1. / uUnit;
  float inside = smoothstep(0., px * 2.5, r.hit);
  float blur = abs(uRate) * .032;
  vec3 c; float alpha = inside;
  float H = ${DRUM.high.toFixed(3)};
  if (r.yNear <= H) {
    float light = .74 + .26 * smoothstep(-.1, .95, r.zNear);
    c = uWall * light;
    c = mix(c, uLip * light, smoothstep(H - .012 - px, H - .012, r.yNear));
    float m = (r.near - uB) / P;
    float band = smoothstep(${DRUM.bandFrom.toFixed(3)} - px, ${DRUM.bandFrom.toFixed(3)}, r.yNear) * smoothstep(${DRUM.bandTo.toFixed(3)} + px, ${DRUM.bandTo.toFixed(3)}, r.yNear);
    if (band > 0.) {
      vec3 sum = vec3(0.);
      float v = (r.yNear - ${(DRUM.bandFrom + 0.006).toFixed(3)}) / ${(DRUM.bandTo - DRUM.bandFrom - 0.01).toFixed(3)};
      float soft = min(3.2, uLod + .45 + log2(1. + blur * 14.));
      float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
      for (int i = 0; i < 8; i++) {
        float u = (m + blur * ((float(i) + noise) / 8. - .5)) * 2. + 8.;
        /* A drawing is narrower than its place, so it keeps its proportions. */
        float x = (fract(u) - .5) / ${((((DRUM.bandTo - DRUM.bandFrom) * 200) / 186 / PITCH) * 2).toFixed(4)} + .5;
        sum += paper(floor(u), clamp(vec2(x, v), 0., 1.), soft);
      }
      c = mix(c, sum / 8. * (.8 + .2 * light), band);
    }
    float y = smoothstep(${DRUM.slotFrom.toFixed(3)} - px, ${DRUM.slotFrom.toFixed(3)}, r.yNear) * smoothstep(${DRUM.slotTo.toFixed(3)} + px, ${DRUM.slotTo.toFixed(3)}, r.yNear);
    if (y > 0.) {
      vec4 kept = texelFetch(uKept, ivec2(gl_FragCoord.xy), 0);
      float still = slots(m, .012);
      float seen = 1. - smoothstep(.2, .54, kept.a);
      seen *= mix(still, 1., smoothstep(.15, 1.6, abs(uRate)));
      c = mix(c, kept.rgb, seen * y);
    }
  } else if (r.yFar <= H) {
    float m = (r.far - uB) / P;
    c = mix(uInner, uLip, smoothstep(H - .012 - px, H - .012, r.yFar) * .8);
    float y = smoothstep(${DRUM.slotFrom.toFixed(3)}, ${DRUM.slotFrom.toFixed(3)} + px, r.yFar) * smoothstep(${DRUM.slotTo.toFixed(3)} + px, ${DRUM.slotTo.toFixed(3)}, r.yFar);
    alpha *= 1. - y * slots(m, blur + .012);
  } else { c = uInner; alpha = 0.; }
  alpha *= smoothstep(-px, px, r.yNear);
  if (r.yNear > H) alpha *= smoothstep(H + px, H - px, r.yFar);
  o = vec4(c * alpha, alpha);
}`;

const CORNERS = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

type Program = { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };
type Kept = { texture: WebGLTexture; frame: WebGLFramebuffer };

export class Drum {
  private gl: WebGL2RenderingContext;
  private see: Program;
  private show: Program;
  private kept: Kept[] = [];
  private turn = 0;
  private strips = new Map<Animal, WebGLTexture>();
  private now: Animal;
  private next: Animal | null = null;
  private quality = 1;
  private slow = 0;
  private colours: Record<string, [number, number, number]> = {};
  swap = 0;
  /** Pixels for one radius of the drum, in CSS pixels. */
  radius = 1000;

  constructor(
    private canvas: HTMLCanvasElement,
    animal: Animal,
  ) {
    const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: true });
    if (!gl) throw new Error("no webgl");
    this.gl = gl;
    this.see = this.build(SEE);
    this.show = this.build(SHOW);
    gl.bindVertexArray(gl.createVertexArray());
    this.now = animal;
    this.readColours();
    this.strip(animal);
    this.resize();
  }

  private build(source: string): Program {
    const { gl } = this;
    const program = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, CORNERS],
      [gl.FRAGMENT_SHADER, source],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("no shader");
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const shader = gl.getAttachedShaders(program)?.[1];
      throw new Error((shader && gl.getShaderInfoLog(shader)) || "shader");
    }
    const places = new Map<string, WebGLUniformLocation | null>();
    return {
      program,
      at: (name) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
        return places.get(name) ?? null;
      },
    };
  }

  private css(name: string) {
    return getComputedStyle(this.canvas).getPropertyValue(name).trim();
  }

  private readColours() {
    const dot = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!dot) return;
    dot.canvas.width = dot.canvas.height = 1;
    for (const [key, name] of [
      ["uPaper", "--hero-paper"],
      ["uInner", "--hero-drum-deep"],
      ["uWall", "--hero-drum"],
      ["uLip", "--hero-drum-light"],
    ]) {
      dot.fillStyle = this.css(name);
      dot.fillRect(0, 0, 1, 1);
      const [r, g, b] = dot.getImageData(0, 0, 1, 1).data;
      this.colours[key] = [r / 255, g / 255, b / 255];
    }
  }

  /** Draws the sixteen poses of an animal on a sheet of eight by two. */
  private strip(animal: Animal) {
    const found = this.strips.get(animal);
    if (found) return found;
    const { gl } = this;
    const side = Math.min(512, Math.floor(gl.getParameter(gl.MAX_TEXTURE_SIZE) / 8));
    const sheet = document.createElement("canvas");
    sheet.width = side * 8;
    sheet.height = side * 2;
    const pen = sheet.getContext("2d");
    const paint: Record<Ink, string> = {
      body: this.css("--hero-coral"),
      far: this.css("--hero-coral-deep"),
      dark: this.css("--hero-ink"),
      water: this.css("--hero-ink"),
    };
    if (pen)
      for (let pose = 0; pose < POSES; pose++) {
        pen.save();
        pen.translate((pose % 8) * side, Math.floor(pose / 8) * side);
        pen.beginPath();
        pen.rect(0, 0, side, side);
        pen.clip();
        pen.scale(side / FIELD.width, side / FIELD.height);
        for (const { ink, d } of shapes(animal, pose)) {
          pen.fillStyle = paint[ink];
          pen.fill(new Path2D(d));
        }
        pen.restore();
      }
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.strips.set(animal, texture);
    return texture;
  }

  /** Lets a new strip slide in; the owner moves `swap` from 0 to 1. */
  change(animal: Animal) {
    if (this.next) this.now = this.next;
    this.next = animal;
    this.strip(animal);
    this.swap = 0;
  }

  settle() {
    if (this.next) this.now = this.next;
    this.next = null;
    this.swap = 0;
  }

  resize() {
    const { gl, canvas } = this;
    const wide = canvas.clientWidth;
    const high = canvas.clientHeight;
    this.radius = high / (DRUM.top - DRUM.low);
    const ratio =
      Math.min(2, devicePixelRatio, Math.sqrt(2_600_000 / (wide * high))) * this.quality;
    const w = Math.max(2, Math.round(wide * ratio));
    const h = Math.max(2, Math.round(high * ratio));
    if (canvas.width === w && canvas.height === h && this.kept.length) return;
    canvas.width = w;
    canvas.height = h;
    for (const { texture, frame } of this.kept) {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(frame);
    }
    this.kept = [0, 1].map(() => {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      const frame = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { texture, frame };
    });
  }

  private set({ program, at }: Program, from: number, to: number) {
    const { gl, canvas } = this;
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(program);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const unit = canvas.height / (DRUM.top - DRUM.low);
    gl.uniform2f(at("uSize"), canvas.width, canvas.height);
    gl.uniform1f(at("uUnit"), unit);
    gl.uniform1f(at("uA"), from);
    gl.uniform1f(at("uB"), to);
    gl.uniform1f(at("uSwap"), this.next ? this.swap : 0);
    gl.uniform1f(at("uLod"), Math.max(0, Math.log2(512 / (unit * 0.2))));
    for (const [name, value] of Object.entries(this.colours)) gl.uniform3fv(at(name), value);
    [this.kept[this.turn].texture, this.strip(this.now), this.strip(this.next ?? this.now)].forEach(
      (t, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, t);
      },
    );
    gl.uniform1i(at("uKept"), 0);
    gl.uniform1i(at("uStrip"), 1);
    gl.uniform1i(at("uNext"), 2);
  }

  /** What the eye takes in while the drum turns from one angle to another. */
  look(from: number, to: number, seconds: number, eager = 500) {
    const { gl, see } = this;
    this.set(see, from, to);
    gl.uniform1f(see.at("uTime"), seconds);
    gl.uniform1f(see.at("uEager"), eager);
    const other = 1 - this.turn;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.kept[other].frame);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.turn = other;
  }

  /** rate is in pictures a second. */
  paint(angle: number, rate: number) {
    const { gl, show } = this;
    this.set(show, angle, angle);
    gl.uniform1f(show.at("uRate"), rate);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** On a slow computer the picture gets coarser instead of slower. */
  pace(seconds: number) {
    this.slow = seconds > 0.03 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow < 14 || this.quality < 0.45) return;
    this.slow = 0;
    this.quality *= 0.75;
    this.resize();
  }

  /** Gives the memory back. The context itself stays, React may mount the same canvas again. */
  dispose() {
    const { gl } = this;
    for (const texture of this.strips.values()) gl.deleteTexture(texture);
    for (const { texture, frame } of this.kept) {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(frame);
    }
    gl.deleteProgram(this.see.program);
    gl.deleteProgram(this.show.program);
    this.strips.clear();
    this.kept = [];
  }
}
