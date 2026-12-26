/*
 * Draws wooden blocks with WebGL2. The lens is shifted, not turned: a block's front stays a true
 * square on the page, only its sides run away. So one unit is always the same number of pixels,
 * the pointer needs no ray casting, and the still pictures fit exactly under the canvas.
 */

export type Item = {
  mesh: string;
  colour: string;
  x: number;
  y: number;
  z?: number;
  a?: number;
  /** 0 draws the grain along the block, 1 upright. */
  upright?: boolean;
  /** Bare wood shows its rings, painted wood only a hint of them. */
  bare?: boolean;
  /** A stripe of bare wood, so that rolling can be seen. */
  stripe?: boolean;
};

export type View = {
  /** Size of the canvas in CSS pixels. */
  width: number;
  height: number;
  /** Pixels in one unit, and where the middle of the floor is on the canvas. */
  unit: number;
  left: number;
  top: number;
  /** The eye, in units from that point. */
  eye: [number, number, number];
};

const SIZE = 2048;
/** How deep the floor runs behind the blocks. */
const BACK = 8;
const MAX_ITEMS = 64;

const vertex = `#version 300 es
layout(location=0) in vec3 at;
layout(location=1) in vec3 facing;
uniform mat4 lens;
uniform vec4 spot;
uniform float turn;
out vec3 own;
out vec3 world;
out vec3 normal;
void main() {
  float c = cos(turn), s = sin(turn);
  mat2 r = mat2(c, s, -s, c);
  own = at;
  world = vec3(r * at.xy, at.z) + spot.xyz;
  normal = vec3(r * facing.xy, facing.z);
  gl_Position = lens * vec4(world, 1.0);
}`;

const blank = `#version 300 es
precision highp float;
void main() {}`;

const shading = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec3 own;
in vec3 world;
in vec3 normal;
uniform mat4 keyLens, skyLens;
uniform sampler2D keyMap, skyMap;
uniform vec3 keyWay, keySpan, skySpan;
uniform vec3 eye, colour, bareColour, shade;
uniform vec4 spot;
uniform float ground, upright, bare, stripe, far;
out vec4 ink;

float hash(vec3 p) {
  p = fract(p * vec3(.1031, .11369, .13787));
  p += dot(p, p.yzx + 19.19);
  return fract((p.x + p.y) * p.z);
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z);
}
float spin() {
  return 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
}
vec2 leaf(int i, float n, float a) {
  float r = sqrt((float(i) + .5) / n);
  float t = float(i) * 2.39996 + a;
  return r * vec2(cos(t), sin(t));
}
/* How far something stands in front of the light, 0 where nothing does. */
float over(sampler2D map, vec3 at, vec2 aside) {
  float d = texture(map, at.xy + aside).r;
  return d < 1.0 ? at.z - d : 0.0;
}
/* Soft where the caster is far away, crisp where it touches. */
float lit(sampler2D map, mat4 lens, vec3 span, vec3 p, float soft, float least) {
  vec3 at = (lens * vec4(p, 1.0)).xyz * .5 + .5;
  float a = spin();
  float wide = soft;
  if (least < soft) {
    float gap = 0.0, found = 0.0;
    for (int i = 0; i < 12; i++) {
      float d = over(map, at, leaf(i, 12.0, a) * soft * .6 / span.xy) * span.z;
      if (d > .02) { gap += d; found += 1.0; }
    }
    wide = found < .5 ? soft * .6 : clamp(gap / found * soft * .55, least, soft);
  }
  float open = 0.0;
  for (int i = 0; i < 28; i++) {
    float d = over(map, at, leaf(i, 28.0, a) * wide / span.xy) * span.z;
    open += 1.0 - smoothstep(.0, .05 + wide * .3, d - .015);
  }
  return open / 28.0;
}
void main() {
  vec3 n = normalize(normal);
  vec3 p = world + n * .015;
  float sun = lit(keyMap, keyLens, keySpan, p, .55, .035);
  float sky = lit(skyMap, skyLens, skySpan, p + n * .03, ground > .5 ? .95 : .75, 9.0);
  if (ground > .5) {
    float a = (1.0 - sun) * .19 + (1.0 - sky) * .3;
    a *= smoothstep(far, far * .1, world.z);
    ink = vec4(shade * a, a);
    return;
  }
  vec3 g = upright > .5 ? own.yxz : own;
  g += vec3(spot.w * 3.7, 0.0, 0.0);
  float rings = length(g.yz - vec2(-1.3 - fract(spot.w * .37) * .6, -.9)) * 9.0 + noise(g * vec3(.7, 1.3, 1.3)) * 2.6;
  float ring = fract(rings);
  ring = smoothstep(0.0, .75, ring) * (1.0 - smoothstep(.86, 1.0, ring));
  float fibre = noise(g * vec3(3.0, 46.0, 46.0));
  float raw = bare;
  if (stripe > .5) raw = 1.0 - smoothstep(.085, .092, abs(own.y));
  vec3 wood = bareColour * (1.06 - ring * .17 - fibre * .1);
  vec3 paint = colour * (1.0 - ring * .035 - (fibre - .5) * .05);
  vec3 base = mix(paint, wood, raw);
  float key = max(dot(n, keyWay), 0.0) * sun;
  vec3 ambient = mix(vec3(.84, .82, .8), vec3(1.0, 1.02, 1.05), n.y * .5 + .5) * mix(.45, 1.0, sky);
  vec3 seen = normalize(eye - world);
  float shine = pow(max(dot(n, normalize(keyWay + seen)), 0.0), mix(46.0, 14.0, raw)) * sun;
  float rim = pow(1.0 - max(dot(n, seen), 0.0), 4.0);
  vec3 c = base * (ambient * .58 + key * vec3(1.02, .99, .94) * .93);
  c += shine * mix(.13, .05, raw) + rim * .05 * sky;
  ink = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

const linear = (hex: string) => {
  const n = Number.parseInt(hex.trim().slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255].map((c) => (c / 255) ** 2.2) as [
    number,
    number,
    number,
  ];
};

const unit = (v: number[]) => {
  const l = Math.hypot(...v);
  return v.map((c) => c / l);
};
const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const keyWay = unit([-0.55, 0.8, 0.72]);
const skyWay = unit([0.12, 1, 0.42]);

/** A lamp's straight-line view of a box in the world: matrix and size in units. */
function lamp(way: number[], low: number[], high: number[]) {
  const right = unit(cross([0, 0, 1], way));
  const up = cross(way, right);
  const axes = [right, up, way.map((c) => -c)];
  const range = axes.map((axis) => {
    let [a, b] = [Infinity, -Infinity];
    for (let i = 0; i < 8; i++) {
      const d = dot(axis, [
        i & 1 ? high[0] : low[0],
        i & 2 ? high[1] : low[1],
        i & 4 ? high[2] : low[2],
      ]);
      a = Math.min(a, d);
      b = Math.max(b, d);
    }
    return [a, b];
  });
  const m = new Float32Array(16);
  axes.forEach((axis, r) => {
    const [a, b] = range[r];
    const k = 2 / (b - a);
    axis.forEach((c, j) => {
      m[j * 4 + r] = c * k;
    });
    m[12 + r] = -(a + b) / (b - a);
  });
  m[15] = 1;
  return { matrix: m, span: range.map(([a, b]) => b - a) };
}

export class Painter {
  private gl: WebGL2RenderingContext;
  private main: WebGLProgram;
  private depth: WebGLProgram;
  private meshes = new Map<string, { vao: WebGLVertexArrayObject; count: number }>();
  private maps: { texture: WebGLTexture; frame: WebGLFramebuffer }[] = [];
  private places = new Map<string, WebGLUniformLocation | null>();
  private shade: [number, number, number];
  private bare: [number, number, number];

  constructor(
    readonly canvas: HTMLCanvasElement,
    /** Blocks stand on a floor (seen from the side) or lie on a table (seen from above). */
    readonly on: "floor" | "table",
    ink: { shade: string; bare: string },
  ) {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });
    if (!gl) throw new Error("no WebGL2");
    this.gl = gl;
    this.main = this.program(vertex, shading);
    this.depth = this.program(vertex, blank);
    const n = Number.parseInt(ink.shade.trim().slice(1), 16);
    this.shade = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    this.bare = linear(ink.bare);
    for (let i = 0; i < 2; i++) {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SIZE >> i, SIZE >> i);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const frame = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0);
      gl.drawBuffers([gl.NONE]);
      this.maps.push({ texture, frame });
    }
    gl.enable(gl.DEPTH_TEST);
  }

  /** True when a graphics chip does the work; a processor pretending to be one is too slow. */
  get quick() {
    const info = this.gl.getExtension("WEBGL_debug_renderer_info");
    const name = info ? String(this.gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    return !/swiftshader|llvmpipe|basic render/i.test(name);
  }

  get lost() {
    return this.gl.isContextLost();
  }

  add(name: string, data: Float32Array) {
    const { gl } = this;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    this.meshes.set(name, { vao, count: data.length / 6 });
  }

  draw(items: Item[], view: View) {
    const { gl } = this;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round(view.width * dpr), Math.round(view.height * dpr)];
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    const left = -view.left / view.unit - 1;
    const right = (view.width - view.left) / view.unit + 1;
    const low = (view.top - view.height) / view.unit - 1;
    const high = view.top / view.unit + 1;
    const [from, to] =
      this.on === "floor"
        ? [
            [left, 0, -0.7],
            [right, Math.max(4, high), 2.4],
          ]
        : [
            [left, low, -0.2],
            [right, high, 2.6],
          ];
    const lamps = [lamp(keyWay, from, to), lamp(skyWay, from, to)];

    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(this.depth);
    lamps.forEach(({ matrix }, i) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.maps[i].frame);
      gl.viewport(0, 0, SIZE >> i, SIZE >> i);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(this.at(this.depth, "lens"), false, matrix);
      for (const item of items) this.shape(this.depth, item, 0);
    });

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const p = this.main;
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(p);
    gl.uniformMatrix4fv(this.at(p, "lens"), false, this.lens(view));
    gl.uniform3fv(this.at(p, "eye"), view.eye);
    gl.uniform3fv(this.at(p, "keyWay"), keyWay);
    gl.uniform3fv(this.at(p, "shade"), this.shade);
    gl.uniform3fv(this.at(p, "bareColour"), this.bare);
    ["key", "sky"].forEach((name, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, this.maps[i].texture);
      gl.uniform1i(this.at(p, `${name}Map`), i);
      gl.uniformMatrix4fv(this.at(p, `${name}Lens`), false, lamps[i].matrix);
      gl.uniform3fv(this.at(p, `${name}Span`), lamps[i].span);
    });
    gl.uniform1f(this.at(p, "ground"), 0);
    items.slice(0, MAX_ITEMS).forEach((item, i) => {
      gl.uniform3fv(this.at(p, "colour"), linear(item.colour));
      gl.uniform1f(this.at(p, "upright"), item.upright ? 1 : 0);
      gl.uniform1f(this.at(p, "bare"), item.bare ? 1 : 0);
      gl.uniform1f(this.at(p, "stripe"), item.stripe ? 1 : 0);
      this.shape(p, item, i);
    });

    const flat =
      this.on === "floor"
        ? [left - 4, 0, 3.3, right + 4, 0, 3.3, right + 4, 0, -BACK, left - 4, 0, -BACK]
        : [
            left - 1,
            low - 1,
            0,
            right + 1,
            low - 1,
            0,
            right + 1,
            high + 1,
            0,
            left - 1,
            high + 1,
            0,
          ];
    const n = this.on === "floor" ? [0, 1, 0] : [0, 0, 1];
    const corners = [0, 1, 2, 0, 2, 3].flatMap((k) => [...flat.slice(k * 3, k * 3 + 3), ...n]);
    this.sheet(new Float32Array(corners));
    gl.uniform1f(this.at(p, "ground"), 1);
    gl.uniform1f(this.at(p, "far"), this.on === "floor" ? -BACK : -1e4);
    gl.uniform4f(this.at(p, "spot"), 0, 0, 0, 0);
    gl.uniform1f(this.at(p, "turn"), 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disable(gl.BLEND);
  }

  close() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  private ground?: { vao: WebGLVertexArrayObject; buffer: WebGLBuffer };

  private sheet(data: Float32Array) {
    const { gl } = this;
    if (!this.ground) {
      const [vao, buffer] = [gl.createVertexArray(), gl.createBuffer()];
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      this.ground = { vao, buffer };
    }
    gl.bindVertexArray(this.ground.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ground.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  }

  private shape(p: WebGLProgram, item: Item, id: number) {
    const mesh = this.meshes.get(item.mesh);
    if (!mesh) return;
    const { gl } = this;
    gl.uniform4f(this.at(p, "spot"), item.x, item.y, item.z ?? 0, id);
    gl.uniform1f(this.at(p, "turn"), item.a ?? 0);
    gl.bindVertexArray(mesh.vao);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  }

  /** x and y land where the page expects them at depth 0.5, everything else shrinks behind it. */
  private lens({ width, height, unit: u, left, top, eye }: View) {
    const [ex, ey, ez] = eye;
    const front = ez - 0.5;
    const [near, far] = [ez - 6, ez + BACK + 1];
    const cx = (2 * (left + u * ex)) / width - 1;
    const cy = 1 - (2 * (top - u * ey)) / height;
    const kx = (2 * u * front) / width;
    const ky = (2 * u * front) / height;
    const depth = (far + near) / (far - near);
    return new Float32Array([
      ...[kx, 0, 0, 0],
      ...[0, ky, 0, 0],
      ...[-cx, -cy, -depth, -1],
      ...[cx * ez - kx * ex, cy * ez - ky * ey, depth * ez - (2 * far * near) / (far - near), ez],
    ]);
  }

  private at(p: WebGLProgram, name: string) {
    const key = `${p === this.main ? "m" : "d"}${name}`;
    let place = this.places.get(key);
    if (place === undefined) {
      place = this.gl.getUniformLocation(p, name);
      this.places.set(key, place);
    }
    return place;
  }

  private program(vs: string, fs: string) {
    const { gl } = this;
    const p = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("context lost");
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(p) ?? "a shader did not compile");
    return p;
  }
}
