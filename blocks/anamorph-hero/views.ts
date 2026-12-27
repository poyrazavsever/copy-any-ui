import { FAR, HEIGHT, SHEET, SPAN, TILT } from "./optics";
import { PAPER, type Paper } from "./paper";

/** Everything a view needs to know for one frame. */
export type Scene = {
  /** Where the foot of the mirror stands and how many pixels one table unit has, in CSS pixels. */
  x: number;
  y: number;
  unit: number;
  w: number;
  h: number;
  /** How far round the table the eye has walked, and how the sheet lies. */
  round: number;
  sheet: [number, number];
  /** Boxes with words in them: left, top, right, bottom. Paper under them takes the table's colour. */
  shades: [number, number, number, number][];
};

export interface View {
  draw(scene: Scene, paper: Paper): void;
  close(): void;
}

/** At most this many boxes of words. */
const SHADES = 8;
/** How softly the film over the paper ends, in CSS pixels. */
const SOFT = 34;

const vertex = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const fragment = `#version 300 es
precision highp float;
#define SHADES ${SHADES}
uniform sampler2D paint;
uniform vec2 size, foot, slide;
uniform vec4 sheet;
uniform float unit, turn, soft;
uniform vec3 table, deep, lamp;
uniform vec4 shades[SHADES];
out vec4 color;
const float FAR = ${FAR.toFixed(1)}, HIGH = ${HEIGHT.toFixed(3)}, SPAN = ${SPAN.toFixed(3)};
const vec2 T = vec2(${Math.sin(TILT).toFixed(6)}, ${Math.cos(TILT).toFixed(6)});
const vec2 SUN = vec2(.80, .60);

float gone(vec2 q, vec2 grow){
  vec2 c = vec2(sheet.x + sheet.y, sheet.z + sheet.w) * .5, r = vec2(sheet.y - sheet.x, sheet.w - sheet.z) * .5 + grow;
  vec2 d = abs(q - slide - c) - r;
  return length(max(d, 0.)) + min(max(d.x, d.y), 0.);
}
/* The table with its paper. The shadow of the mirror is a soft stripe away from the lamp. */
vec3 ground(vec2 q, vec2 dx, vec2 dy, float film){
  vec3 c = mix(table, deep, smoothstep(3., 15., length(q - vec2(-2., -1.))));
  c += lamp * .16 * exp(-dot(q - vec2(-3.4, -1.4), q - vec2(-3.4, -1.4)) * .06);
  float under = gone(q - vec2(.1, .07), vec2(0.));
  c = mix(c * .62, c, smoothstep(-.02, .2, under));
  vec2 t = (q - slide) / (2. * SPAN) + .5;
  vec4 ink = textureGrad(paint, vec2(t.x, 1. - t.y), vec2(dx.x, -dx.y) / (2. * SPAN), vec2(dy.x, -dy.y) / (2. * SPAN));
  if (t.x < 0. || t.x > 1. || t.y < 0. || t.y > 1.) ink = vec4(0.);
  ink.rgb *= mix(vec3(1.), table, film);
  c = c * (1. - ink.a) + ink.rgb;
  float along = clamp(dot(q, SUN), 0., 3.6);
  float off = length(q - SUN * along) - 1.;
  float dark = 1. - smoothstep(-.12 - along * .16, .06 + along * .2, off);
  c *= 1. - dark * mix(.44, .2, along / 3.6) * smoothstep(0., .3, dot(q, SUN) + .9);
  float touch = length(q) - 1.;
  c *= 1. - .3 * exp(-max(touch, 0.) * 9.);
  return c;
}
vec3 back(vec3 way, vec3 from){ return from + way * (-from.z / way.z); }

void main(){
  vec2 s = (gl_FragCoord.xy - foot) / unit;
  float e = 1. / unit;
  float sn = sin(turn), cs = cos(turn);
  vec3 from = vec3(FAR * T.y * sn, -FAR * T.y * cs, FAR * T.x);
  vec3 to = vec3(s.x * cs - s.y * T.x * sn, s.x * sn + s.y * T.x * cs, s.y * T.y);
  vec3 way = to - from;
  vec2 q = back(way, from).xy;
  float film = 0.;
  for (int i = 0; i < SHADES; i++) {
    vec4 b = shades[i];
    vec2 d = max(b.xy - gl_FragCoord.xy, gl_FragCoord.xy - b.zw) / soft;
    film = max(film, 1. - smoothstep(0., 1., length(max(d, 0.))));
  }
  vec3 c = ground(q, dFdx(q), dFdy(q), film);

  float a = dot(way.xy, way.xy), b = dot(from.xy, way.xy), k = dot(from.xy, from.xy) - 1.;
  float in2 = b * b - a * k;
  float t = (-b - sqrt(max(in2, 0.))) / a;
  vec3 hit = from + way * t;
  vec3 n = vec3(hit.xy / max(length(hit.xy), .001), 0.);
  vec3 off = way - 2. * dot(way, n) * n;
  vec2 m = back(off, hit).xy;
  vec2 mx = dFdx(m), my = dFdy(m);
  /* Soft edges: how far this pixel is from the side, the foot and the rim. */
  float miss = abs(b * 0. + (from.x * way.y - from.y * way.x)) / sqrt(a);
  float side = clamp((1. - miss) / e * 1.05 + .5, 0., 1.);
  float foots = clamp(hit.z / e * 1.3 + .5, 0., 1.);
  float rims = clamp((HIGH - hit.z) / e * 1.3 + .5, 0., 1.);
  float body = in2 > 0. ? side * foots * rims : 0.;
  if (body > 0.) {
    float cap = .5;
    vec3 r = ground(m, clamp(mx, -cap, cap), clamp(my, -cap, cap), 0.);
    float face = clamp(-dot(normalize(way.xy), n.xy), 0., 1.);
    float at = dot(n.xy, vec2(cs, sn));
    r *= mix(.6, 1., smoothstep(0., .5, face));
    r = mix(r, vec3(1.), .5 * exp(-pow((at + .86) * 20., 2.)) + .34 * exp(-pow((at - .9) * 30., 2.)));
    r = mix(r, vec3(1.), .1 * smoothstep(.45, 1., hit.z / HIGH) * smoothstep(-.2, -.75, at));
    r *= mix(.55, 1., smoothstep(0., .14, hit.z));
    r = mix(r, vec3(1.), .85 * smoothstep(HIGH - .045, HIGH - .02, hit.z));
    c = mix(c, r, body);
  }
  /* The lid: brushed metal that catches the lamp. */
  vec3 lid = from + way * ((HIGH - from.z) / way.z);
  float l = length(lid.xy);
  float over = clamp((1. - l) / e * .8 + .5, 0., 1.);
  if (over > 0.) {
    vec2 u = normalize(lid.xy + 1e-4);
    float fan = pow(abs(dot(u, normalize(vec2(-.7, .72)))), 5.) * .55 + pow(abs(dot(u, normalize(vec2(.95, .3)))), 14.) * .28;
    vec3 top = mix(mix(table, vec3(1.), .42), vec3(1.), fan);
    top = mix(top, vec3(1.), smoothstep(.93, .955, l) * .75);
    c = mix(c, top, over);
  }
  color = vec4(c, 1.);
}`;

const rgb = (value: string): [number, number, number] => {
  const n = Number.parseInt(value.trim().slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
export type Colours = { table: string; deep: string; lamp: string };

/** The scene on the graphics chip. */
export function glView(canvas: HTMLCanvasElement, colours: Colours, onLost: () => void): View {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) throw new Error("No WebGL");
  const program = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) throw new Error("No shader");
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader) ?? "Shader");
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "p");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Program");
  // biome-ignore lint/correctness/useHookAtTopLevel: WebGL, not React
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [size, foot, slide, unit, turn, shades, soft] = [
    "size",
    "foot",
    "slide",
    "unit",
    "turn",
    "shades",
    "soft",
  ].map(at);
  const boxes = new Float32Array(SHADES * 4);
  gl.uniform4f(at("sheet"), SHEET.left, SHEET.right, SHEET.front, SHEET.back);
  gl.uniform3fv(at("table"), rgb(colours.table));
  gl.uniform3fv(at("deep"), rgb(colours.deep));
  gl.uniform3fv(at("lamp"), rgb(colours.lamp));
  const lost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);
  let seen = -1;
  let sharpness = Math.min(2, devicePixelRatio || 1);
  let slow = 0;

  return {
    draw(scene, paper) {
      const from = performance.now();
      const w = Math.round(scene.w * sharpness);
      const h = Math.round(scene.h * sharpness);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      if (seen !== paper.version) {
        seen = paper.version;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper.canvas);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      gl.uniform2f(size, w, h);
      gl.uniform2f(foot, scene.x * sharpness, h - scene.y * sharpness);
      gl.uniform2f(slide, ...scene.sheet);
      gl.uniform1f(unit, scene.unit * sharpness);
      gl.uniform1f(turn, scene.round);
      boxes.fill(-1e4);
      scene.shades.slice(0, SHADES).forEach(([l, t, r, b], i) => {
        boxes.set([l * sharpness, h - b * sharpness, r * sharpness, h - t * sharpness], i * 4);
      });
      gl.uniform4fv(shades, boxes);
      gl.uniform1f(soft, SOFT * sharpness);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // A slow machine gets fewer pixels instead of fewer pictures a second.
      slow = performance.now() - from > 30 ? slow + 1 : 0;
      if (slow > 3 && sharpness > 0.7) {
        sharpness = Math.max(0.7, sharpness * 0.75);
        slow = 0;
      }
    },
    close() {
      canvas.removeEventListener("webglcontextlost", lost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/** The same rays, followed one by one on the processor, for browsers without WebGL. */
export function plainView(canvas: HTMLCanvasElement, colours: Colours): View {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("No canvas");
  const [table, deep] = [rgb(colours.table), rgb(colours.deep)].map((c) => c.map((v) => v * 255));
  let seen = -1;
  let paint: Uint8ClampedArray = new Uint8ClampedArray(4);
  let picture: ImageData | null = null;
  const [st, ct] = [Math.sin(TILT), Math.cos(TILT)];
  const per = PAPER / (2 * SPAN);

  return {
    draw(scene, paper) {
      const small = Math.min(1, 960 / Math.max(scene.w, scene.h * 0.9));
      const w = Math.round(scene.w * small);
      const h = Math.round(scene.h * small);
      if (!picture || canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        picture = ctx.createImageData(w, h);
      }
      if (seen !== paper.version) {
        seen = paper.version;
        paint = paper.pixels();
      }
      const out = picture.data;
      const [s, c] = [Math.sin(scene.round), Math.cos(scene.round)];
      const [fx, fy, fz] = [FAR * ct * s, -FAR * ct * c, FAR * st];
      const k = fx * fx + fy * fy - 1;
      const unit = scene.unit * small;
      for (let j = 0; j < h; j++) {
        const y = (scene.y * small - j - 0.5) / unit;
        for (let i = 0; i < w; i++) {
          const x = (i + 0.5 - scene.x * small) / unit;
          const wx = x * c - y * st * s - fx;
          const wy = x * s + y * st * c - fy;
          const wz = y * ct - fz;
          const o = (j * w + i) * 4;
          const lid = (HEIGHT - fz) / wz;
          if ((fx + wx * lid) ** 2 + (fy + wy * lid) ** 2 < 1) {
            for (let n = 0; n < 3; n++) out[o + n] = 150 + table[n] * 0.4;
            out[o + 3] = 255;
            continue;
          }
          let light = 1;
          let direct = true;
          let t = -fz / wz;
          let qx = fx + wx * t;
          let qy = fy + wy * t;
          const a = wx * wx + wy * wy;
          const b = fx * wx + fy * wy;
          const inside = b * b - a * k;
          if (inside > 0) {
            t = (-b - Math.sqrt(inside)) / a;
            const z = fz + wz * t;
            if (z > 0 && z < HEIGHT) {
              const [nx, ny] = [fx + wx * t, fy + wy * t];
              const face = wx * nx + wy * ny;
              const on = -z / wz;
              qx = nx + (wx - 2 * face * nx) * on;
              qy = ny + (wy - 2 * face * ny) * on;
              direct = false;
              light = 0.62 + 0.38 * Math.min(1, (-face / Math.sqrt(a)) * 2);
            }
          }
          const along = Math.min(3.6, Math.max(0, qx * 0.8 + qy * 0.6));
          if (along > 0 && Math.hypot(qx - 0.8 * along, qy - 0.6 * along) < 1) light *= 0.72;
          const far = Math.min(1, Math.max(0, (Math.hypot(qx + 2, qy + 1) - 3) / 12));
          const px = ((qx - scene.sheet[0] + SPAN) * per) | 0;
          const py = ((SPAN - qy + scene.sheet[1]) * per) | 0;
          const p = px >= 0 && py >= 0 && px < PAPER && py < PAPER ? (py * PAPER + px) * 4 : -1;
          const cover = p < 0 ? 0 : paint[p + 3] / 255;
          const film =
            direct &&
            cover > 0 &&
            scene.shades.some(
              ([l, u, r, b]) =>
                i > (l - 12) * small &&
                i < (r + 12) * small &&
                j > (u - 12) * small &&
                j < (b + 12) * small,
            );
          for (let n = 0; n < 3; n++) {
            const ground = table[n] + (deep[n] - table[n]) * far;
            out[o + n] =
              (ground * (1 - cover) +
                (p < 0 ? 0 : paint[p + n]) * cover * (film ? table[n] / 255 : 1)) *
              light;
          }
          out[o + 3] = 255;
        }
      }
      ctx.putImageData(picture, 0, 0);
    },
    close() {},
  };
}
