/*
 * A page rolled over a cylinder, solved per pixel. For every pixel on screen we know how far it is
 * past the line where the page leaves the table, and from that which point of the page lies there:
 * the flat front, the rising front, the round of the curl, or the back that has come over.
 */

const vertex = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }`;

const fragment = `
precision highp float;
uniform vec2 size;      // page in css pixels
uniform float dpr;
uniform vec2 n;         // from the page towards the lifted corner
uniform float line;     // dot(p, n) where the page leaves the table
uniform float r;        // radius of the curl
uniform vec4 bloom;     // centre and size of the print, in page pixels
uniform vec3 front, back;
uniform sampler2D print;
const float PI = 3.14159265;

float inside(vec2 p) {
  vec2 d = min(p, size - p);
  return clamp(min(d.x, d.y) * dpr + .5, 0., 1.);
}
float beyond(vec2 p) {
  vec2 d = max(-p, p - size);
  return length(max(d, 0.)) + min(max(d.x, d.y), 0.);
}
// The point of the page that ends up above p once it has gone round the cylinder.
vec2 over(vec2 p, float u) {
  float s = u > 0. ? r * (PI - asin(clamp(u / r, 0., 1.))) : PI * r - u;
  return p + n * (s - u);
}

vec4 lay(vec4 top, vec4 under) { return top + under * (1. - top.a); }

// Everything is premultiplied and see-through: the words on the page and the form on the sheet are
// real HTML below this canvas. Only the lifted part of the page is painted here.
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  float u = dot(p, n) - line;
  float h = clamp(u / r, 0., 1.);
  float here = clamp((r - u) * dpr + .5, 0., 1.);
  vec3 ink = back * .5;
  vec4 c = vec4(0.);

  if (u > 0.) {
    // The sheet, in the shade of the roll.
    float far = max(u - r, 0.) / (r * 2.4 + 24.);
    float shade = (.36 * exp(-far * 3.2) + .09 * exp(-far * .9)) * min(1., r / 30.);
    c = vec4(ink * shade, shade);
    // The front on its way up: a strip of light, then it turns away from us.
    float t = asin(h);
    float a = t / (PI * .5);
    float glint = .14 + .3 * smoothstep(0., .34, a);
    vec3 col = mix(front, vec3(1.), glint * (1. - smoothstep(.34, .85, a))) * (1. - .3 * a * a);
    c = lay(vec4(col, 1.) * inside(p + n * (r * t - u)) * here, c);
  } else {
    // Light catches the page just before it lifts.
    float g = .14 * exp(u / (r * .9 + 1.));
    c = vec4(vec3(g), g);
  }

  // Soft shadow of the turned part, thrown down and to the left.
  vec2 sp = p + vec2(20., -30.) * min(1., r / 40.);
  float su = dot(sp, n) - line;
  float d = beyond(over(sp, min(su, r)));
  float dark = .3 * (1. - smoothstep(-40., 52., d)) * min(1., r / 30.) * here;
  c = lay(vec4(ink * dark, dark), c);

  // The back of the page.
  vec2 q = over(p, min(u, r));
  vec2 uv = (q - bloom.xy) / bloom.z + .5;
  vec3 col = back;
  vec3 dye = texture2D(print, uv).rgb;
  if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) col = dye;
  float lit = u > 0. ? 1.06 + .2 * sin(h * PI * .8) - .62 * h * h * h : 1. + .06 * exp(u / (r * 1.4 + 1.));
  float rim = 1. - smoothstep(.4, 1.6, -beyond(q));
  c = lay(vec4(col * lit + rim * .09, 1.) * inside(q) * here, c);

  gl_FragColor = c;
}`;

export type Fold = { nx: number; ny: number; line: number; r: number };
export type Bloom = { x: number; y: number; size: number };

/** The part of a shape on one side of the fold. */
export function cut(shape: number[][], f: Fold, lifted: boolean) {
  const far = ([x, y]: number[]) => (x * f.nx + y * f.ny - f.line) * (lifted ? 1 : -1);
  return shape.flatMap((a, i) => {
    const b = shape[(i + 1) % shape.length];
    const [da, db] = [far(a), far(b)];
    const out = da >= 0 ? [a] : [];
    if (da * db < 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    return out;
  });
}

/** Without WebGL the corner is folded flat: no curl, same print. */
export function flatPainter(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d");
  if (!g) return null;
  let art: HTMLCanvasElement | undefined;
  let paper = "";
  return {
    print(source: HTMLCanvasElement) {
      art = source;
    },
    colours(_front: number[], back: number[]) {
      paper = `rgb(${back.map((v) => Math.round(v * 255))})`;
    },
    resize(w: number, h: number) {
      canvas.width = w;
      canvas.height = h;
    },
    draw(f: Fold, b: Bloom) {
      const { width: w, height: h } = canvas;
      g.clearRect(0, 0, w, h);
      const page = [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ];
      const { nx, ny, line } = f;
      g.save();
      // Mirror everything across the fold.
      g.setTransform(
        1 - 2 * nx * nx,
        -2 * nx * ny,
        -2 * nx * ny,
        1 - 2 * ny * ny,
        2 * line * nx,
        2 * line * ny,
      );
      g.beginPath();
      for (const [x, y] of cut(page, f, true)) g.lineTo(x, y);
      g.closePath();
      g.shadowColor = "rgb(10 20 40 / 0.4)";
      g.shadowBlur = 50;
      g.fillStyle = paper;
      g.fill();
      g.clip();
      g.shadowColor = "transparent";
      if (art) g.drawImage(art, b.x - b.size / 2, b.y - b.size / 2, b.size, b.size);
      g.restore();
    },
  };
}

export function curlPainter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "a");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    size: at("size"),
    dpr: at("dpr"),
    n: at("n"),
    line: at("line"),
    r: at("r"),
    bloom: at("bloom"),
    front: at("front"),
    back: at("back"),
  };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  let ratio = 1;

  return {
    print(source: HTMLCanvasElement) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    },
    colours(front: number[], back: number[]) {
      gl.uniform3fv(u.front, front);
      gl.uniform3fv(u.back, back);
    },
    resize(w: number, h: number) {
      ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5_500_000 / (w * h)));
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.size, w, h);
      gl.uniform1f(u.dpr, ratio);
    },
    draw(f: Fold, b: Bloom) {
      gl.uniform2f(u.n, f.nx, f.ny);
      gl.uniform1f(u.line, f.line);
      gl.uniform1f(u.r, f.r);
      gl.uniform4f(u.bloom, b.x, b.y, b.size, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
