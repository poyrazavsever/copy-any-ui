import { APEX, type Box, DEPTH, type Mirrors, type Piece } from "./glass";

const flat = `#version 300 es
in vec2 at;
out vec2 p;
uniform vec2 place;
uniform vec2 turn;
uniform float size;
void main() {
  p = at * size * 1.06;
  vec2 q = vec2(p.x * turn.x - p.y * turn.y, p.x * turn.y + p.y * turn.x);
  gl_Position = vec4((q + place) / 1.02, 0.0, 1.0);
}`;

/* The outline of a piece: how far inside, and which way its edge faces. */
const outline = `
uniform int kind;
uniform vec3 edges[6];
uniform int count;
uniform float size;
vec3 shape(vec2 p) {
  if (kind == 1 || kind == 3) return vec3(length(p) - size, normalize(p + 1e-6));
  if (kind == 2) {
    vec2 q = vec2(max(abs(p.x) - size * 0.82, 0.0) * sign(p.x), p.y);
    return vec3(length(q) - size * 0.2, normalize(q + 1e-6));
  }
  float far = -9.0; float next = -9.0; vec2 n = vec2(0.0), m = vec2(0.0);
  for (int i = 0; i < count; i++) {
    float d = dot(p, edges[i].xy) - edges[i].z;
    if (d > far) { next = far; m = n; far = d; n = edges[i].xy; }
    else if (d > next) { next = d; m = edges[i].xy; }
  }
  // Corners are a little round, as if ground on a wheel.
  float r = size * 0.1;
  float h = max(r - abs(far - next), 0.0) / r;
  return vec3(far + h * h * r * 0.25, normalize(mix(n, m, h * 0.5)));
}`;

/* Blown glass is never one flat colour: it runs from one tone to the next and has soft streaks. */
const body = `
uniform vec3 glass;
uniform vec3 glow;
uniform vec2 grain;
vec3 body(vec2 p) {
  vec2 q = p / size;
  float t = smoothstep(-0.85, 0.95, dot(q, grain));
  vec3 c = mix(glass, glow, t);
  float side = dot(q, vec2(-grain.y, grain.x));
  float streak = sin(side * 7.0 + sin(dot(q, grain) * 2.6) * 1.3) * 0.6 + sin(side * 17.0 + 1.7) * 0.25;
  return c * (1.0 + 0.16 * streak);
}`;

/* First every piece as a plain colour. */
const tint = `#version 300 es
precision highp float;
in vec2 p;
out vec4 color;
uniform float add;
${outline}
${body}
void main() {
  float d = shape(p).x;
  float w = fwidth(d);
  float a = (1.0 - smoothstep(-w, w, d)) * (kind == 3 ? 0.0 : 1.0);
  // Half of the light takes the colour of what lies behind, half is the piece's own glow, so
  // overlapping glass mixes and still never turns to mud.
  vec3 c = body(p);
  color = vec4(add > 0.5 ? c * 0.52 * a : mix(vec3(1.0), c * 0.62, a), 1.0);
}`;

/* Then its ground edges: each bends the light and shows what lies beside it. */
const bend = `#version 300 es
precision highp float;
in vec2 p;
out vec4 color;
uniform sampler2D under;
uniform vec2 turn;
uniform vec2 place;
uniform float pixels;
${outline}
${body}
vec3 seen(vec2 uv) { return max(texture(under, uv).rgb, 0.02); }
void main() {
  vec3 s = shape(p);
  float d = s.x;
  float w = fwidth(d);
  float inside = 1.0 - smoothstep(-w, w, d);
  if (inside <= 0.0) discard;
  float wide = kind == 0 ? size * 0.2 : kind == 1 ? size * 0.42 : kind == 2 ? size * 0.2 : size;
  float slope = clamp(1.0 + d / wide, 0.0, 1.0);
  vec2 n = vec2(s.y * turn.x - s.z * turn.y, s.y * turn.y + s.z * turn.x);
  vec2 uv = gl_FragCoord.xy / pixels;
  vec3 here = seen(uv);
  float push = kind == 3 ? -1.7 * slope * size : kind == 0 ? 0.16 * step(0.001, slope) + 0.1 * slope
    : (kind == 1 ? 0.5 : 0.7) * slope * slope * size;
  if (kind == 0) push *= size * 1.5;
  // Red bends less than blue.
  vec3 far = vec3(seen(uv + n * push * 0.46).r, seen(uv + n * push * 0.49).g, seen(uv + n * push * 0.53).b);
  if (kind != 3) far = body(p) * (0.42 + 0.72 * far);
  float lit = dot(n, normalize(vec2(-0.5, 0.86)));
  float edge = kind == 0 ? smoothstep(0.0, 0.03, slope) : slope * slope;
  float shine = 1.0 + edge * (lit > 0.0 ? lit * 0.85 : lit * 0.5);
  // A thin bright line where the edge meets the face.
  if (kind == 0) shine += 0.35 * exp(-pow((d + wide) / (size * 0.013), 2.0)) * (0.6 + 0.4 * lit);
  if (kind == 3) shine = mix(1.12, 0.5, pow(slope, 7.0));
  vec3 more = mix(vec3(1.0), min(far / here, 3.0), kind == 0 ? edge * 0.85 : edge) * shine;
  // The lamp on the edges that face it, and in the round ones.
  if (kind == 0) more += (1.0 / here) * smoothstep(0.05, 0.4, slope) * pow(max(lit, 0.0), 5.0) * 0.4;
  vec2 lamp = (n * length(p) - vec2(-0.3, 0.42) * size) / size;
  if (kind == 1 || kind == 3) more += (1.0 / here) * exp(-dot(lamp, lamp) * (kind == 3 ? 38.0 : 60.0)) * 0.85;
  if (kind == 2) more += (1.0 / here) * exp(-pow((d + size * 0.12) / (size * 0.022), 2.0)) * max(lit, 0.0) * 0.55;
  color = vec4(mix(vec3(1.0), more, inside), 1.0);
}`;

const whole = `#version 300 es
in vec2 at;
out vec2 p;
void main() { p = at; gl_Position = vec4(at, 0.0, 1.0); }`;

const light = `#version 300 es
precision highp float;
in vec2 p;
out vec4 color;
uniform sampler2D under;
uniform bool copy;
void main() {
  if (copy) { color = texture(under, p * 0.5 + 0.5); return; }
  float g = smoothstep(1.3, 0.0, length(p - vec2(-0.1, 0.35)));
  color = vec4(mix(vec3(0.80, 0.86, 0.97), vec3(1.0, 0.99, 0.97), g), 1.0);
}`;

/* The view through the tube. Every ray leaves the line where the mirrors meet and is followed from
   mirror to mirror until it reaches the glass. */
const mirror = `#version 300 es
precision highp float;
in vec2 p;
out vec4 color;
uniform sampler2D under;
uniform float mirrors;
uniform float apex;
uniform float deep;
uniform float reach;
uniform float pixels;
void main() {
  float r = length(p);
  float w = 2.0 / pixels;
  float round = 1.0 - smoothstep(1.0 - w * 1.5, 1.0, r);
  if (round <= 0.0) { color = vec4(0.0); return; }
  float half_ = 1.5707963 / mirrors;
  float a = atan(p.x, -p.y) + half_;
  float fan = 2.0 * half_;
  float leaf = floor(a / fan);
  float inFan = a - leaf * fan;
  if (mod(leaf, 2.0) > 0.5) inFan = fan - inFan;
  float bounces = min(abs(leaf), 2.0 * mirrors - abs(leaf));
  // A hair inside the mirrors, so no ray runs along one.
  float t = (inFan - half_) * 0.9994;
  // x across the wedge, y down from where the mirrors meet.
  vec2 at = vec2(0.0), dir = vec2(sin(t), cos(t));
  float left = r * reach;
  vec2 n1 = vec2(cos(half_), -sin(half_)), n2 = vec2(-cos(half_), -sin(half_));
  float hit = (deep - at.y) / max(dir.y, 1e-4);
  for (int i = 0; i < 10; i++) {
    if (hit >= left) break;
    at += dir * hit; left -= hit; bounces += 1.0;
    if (at.y > deep - 1e-4) dir.y = -dir.y;
    else dir = reflect(dir, dot(at, n1) > dot(at, n2) ? n1 : n2);
    at += dir * 1e-4;
    hit = 9.0;
    if (dir.y > 0.0) hit = min(hit, (deep - at.y) / dir.y);
    float s1 = dot(dir, n1), s2 = dot(dir, n2);
    if (s1 > 0.0) hit = min(hit, max(-dot(at, n1) / s1, 0.0));
    if (s2 > 0.0) hit = min(hit, max(-dot(at, n2) / s2, 0.0));
  }
  at += dir * min(left, hit);
  vec2 q = vec2(at.x, apex - at.y);
  // Reflections break the derivatives, so the level is worked out by hand.
  float level = log2(max(1.0, float(textureSize(under, 0).x) * reach / (1.02 * pixels)));
  vec3 c = textureLod(under, q / 1.02 * 0.5 + 0.5, level).rgb;
  c *= pow(0.985, bounces);
  // The wall of the tube.
  c *= 1.0 - 0.32 * smoothstep(0.9, 1.0, r) * smoothstep(-0.9, 0.9, dot(p, vec2(0.45, -0.7)) + 0.3);
  c = c / (1.0 + max(max(c.r, max(c.g, c.b)) - 1.0, 0.0));
  color = vec4(pow(c, vec3(1.0 / 2.2)) * round, round);
}`;

const QUAD = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
const kinds: Piece["kind"][] = ["cut", "lens", "rod", "bead"];
export const REACH = 1.36;

type Light = [number, number, number];
/** Which colour each glass runs into, and how far. */
const RUNS = [
  [2, 0.24],
  [4, 0.6],
  [2, 0],
  [4, 0.3],
  [1, 0.55],
];

type Program = { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };

/** Draws the box of glass and looks at it through the mirrors. */
export class Scope {
  private gl: WebGL2RenderingContext;
  private programs: Program[];
  private targets: { frame: WebGLFramebuffer; texture: WebGLTexture }[] = [];
  readonly side: number;
  private probe: CanvasRenderingContext2D | null;

  constructor(
    private canvas: HTMLCanvasElement,
    private colors: Light[],
  ) {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      preserveDrawingBuffer: false,
    });
    if (!gl) throw new Error("no WebGL");
    this.gl = gl;
    const small = document.createElement("canvas");
    small.width = small.height = 40;
    this.probe = small.getContext("2d", { willReadFrequently: true });
    const fine = Boolean(
      gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"),
    );
    gl.getExtension("OES_texture_float_linear");
    this.side = canvas.clientWidth * Math.min(2, devicePixelRatio) > 900 ? 2048 : 1024;
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.STATIC_DRAW);
    this.programs = [
      [flat, tint],
      [flat, bend],
      [whole, light],
      [whole, mirror],
    ].map(([v, f]) => this.build(v, f));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (let i = 0; i < 2; i++) {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      const levels = Math.log2(this.side) + 1;
      gl.texStorage2D(gl.TEXTURE_2D, levels, fine ? gl.RGBA16F : gl.RGBA8, this.side, this.side);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const frame = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw new Error("no frame");
      this.targets.push({ frame, texture });
    }
  }

  private build(vertex: string, fragment: string): Program {
    const { gl } = this;
    const program = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind) as WebGLShader;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "at");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) ?? "shader");
    const places = new Map<string, WebGLUniformLocation | null>();
    return {
      program,
      at: (name) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
        return places.get(name) ?? null;
      },
    };
  }

  private pieces({ program, at }: Program, box: Box, plain: boolean) {
    const { gl } = this;
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(program);
    gl.uniform1i(at("under"), 0);
    gl.uniform1f(at("pixels"), this.side);
    for (const p of box.pieces) {
      gl.uniform2f(at("place"), p.x, p.y);
      gl.uniform2f(at("turn"), Math.cos(p.angle), Math.sin(p.angle));
      gl.uniform1f(at("size"), p.size);
      gl.uniform1i(at("kind"), kinds.indexOf(p.kind));
      gl.uniform1i(at("count"), p.edges.length);
      gl.uniform3fv(at("edges[0]"), p.edges.flat());
      gl.uniform3fv(at("glass"), this.colors[p.hue]);
      const [to, far] = RUNS[p.hue];
      const own = this.colors[p.hue];
      gl.uniform3fv(
        at("glow"),
        own.map((v, i) => v + (this.colors[to][i] - v) * far),
      );
      const lean = p.edges[0];
      gl.uniform2f(at("grain"), lean[0], lean[1]);
      gl.uniform1f(at("add"), 0);
      gl.blendFunc(gl.DST_COLOR, gl.ZERO);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!plain) continue;
      gl.uniform1f(at("add"), 1);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }

  draw(box: Box, mirrors: Mirrors, size: number) {
    const { gl, targets, side } = this;
    const [plain, ground, lamp, view] = this.programs;
    gl.activeTexture(gl.TEXTURE0);
    gl.viewport(0, 0, side, side);

    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[0].frame);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.disable(gl.BLEND);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(lamp.program);
    gl.uniform1i(lamp.at("copy"), 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND);
    this.pieces(plain, box, true);

    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[1].frame);
    gl.bindTexture(gl.TEXTURE_2D, targets[0].texture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.disable(gl.BLEND);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(lamp.program);
    gl.uniform1i(lamp.at("copy"), 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND);
    this.pieces(ground, box, false);

    if (this.canvas.width !== size || this.canvas.height !== size) {
      this.canvas.width = size;
      this.canvas.height = size;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, size, size);
    gl.bindTexture(gl.TEXTURE_2D, targets[1].texture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.disable(gl.BLEND);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(view.program);
    gl.uniform1f(view.at("mirrors"), mirrors);
    gl.uniform1f(view.at("apex"), APEX);
    gl.uniform1f(view.at("deep"), DEPTH);
    gl.uniform1f(view.at("reach"), REACH);
    gl.uniform1f(view.at("pixels"), size);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** The colour most of the picture has, as an index in `hues`. Call it right after drawing. */
  leading() {
    const { probe } = this;
    if (!probe) return null;
    probe.clearRect(0, 0, 40, 40);
    probe.drawImage(this.canvas, 0, 0, 40, 40);
    const { data } = probe.getImageData(0, 0, 40, 40);
    const share = [0, 0, 0, 0, 0];
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      const max = Math.max(r, g, b);
      const wide = max - Math.min(r, g, b);
      if (data[i + 3] < 200 || wide < 70) continue;
      const turn =
        max === r ? ((g - b) / wide + 6) % 6 : max === g ? (b - r) / wide + 2 : (r - g) / wide + 4;
      share[turn < 0.5 || turn > 5.75 ? 0 : turn < 1.4 ? 2 : turn < 3.3 ? 1 : turn < 4.4 ? 4 : 3]++;
    }
    const all = share.reduce((a, b) => a + b, 0) || 1;
    return share.map((v) => v / all);
  }

  /** Draws once at another size and gives the picture as a file. */
  picture(box: Box, mirrors: Mirrors, size: number, type: string, quality?: number) {
    this.draw(box, mirrors, size);
    return new Promise<Blob | null>((done) => this.canvas.toBlob(done, type, quality));
  }

  close() {
    // The canvas may be asked again, so the context stays and only what it holds goes.
    for (const t of this.targets) {
      this.gl.deleteTexture(t.texture);
      this.gl.deleteFramebuffer(t.frame);
    }
    for (const { program } of this.programs) this.gl.deleteProgram(program);
  }
}
