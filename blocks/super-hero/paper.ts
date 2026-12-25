/** Draws the labels as real, bending paper on one canvas above the page. */

export type Sheet = {
  /** Middle of the label on the page, in pixels. */
  x: number;
  y: number;
  turn: number;
  scale: number;
  /** Width and height at scale 1. */
  w: number;
  h: number;
  /** Where the peeling starts: a unit vector towards the first corner that lets go. */
  nx: number;
  ny: number;
  /** 0 is stuck flat, 1 is in the air. */
  peel: number;
  /** How round it is in the air, one over pixels. */
  bx: number;
  by: number;
  lift: number;
};

const vertex = `#version 300 es
precision highp float;
in vec2 at;
uniform vec2 uView, uMid, uSize, uEdge, uBend, uSmear;
uniform float uTurn, uScale, uPeel, uLift, uShadow;
out vec2 vAt;
out vec3 vNormal;
out float vHeight;
vec3 shape(vec2 p) {
  // Coming off: everything past the crease rolls up over a cylinder, then stands away straight.
  vec2 n = uEdge;
  float reach = abs(n.x) * uSize.x * 0.5 + abs(n.y) * uSize.y * 0.5;
  float round_ = uSize.y * 0.36;
  float front = reach - min(uPeel * 1.45, 1.0) * reach * 2.0;
  float u = dot(p, n), e = max(0.0, u - front);
  float most = 2.5 * smoothstep(0.0, 0.3, uPeel);
  float a = min(e / round_, most);
  float rest = max(0.0, e - round_ * most);
  float along = e > 0.0 ? front + round_ * sin(a) + rest * cos(a) : u;
  float up = round_ * (1.0 - cos(a)) + rest * sin(a);
  vec3 off = vec3(p + n * (along - u), up);
  // In the air: one soft bend, whichever way it is pulled.
  float k = length(uBend);
  vec3 air = vec3(p, uLift);
  if (k > 0.00001) {
    vec2 d = uBend / k;
    float s = dot(p, d), r = 1.0 / k;
    air = vec3(p + d * (sin(s * k) * r - s), uLift + (1.0 - cos(s * k)) * r);
  }
  return mix(off, air, smoothstep(0.36, 0.95, uPeel));
}
void main() {
  vec2 p = at * uSize;
  vec3 q = shape(p);
  vec3 dx = shape(p + vec2(1.0, 0.0)) - q, dy = shape(p + vec2(0.0, 1.0)) - q;
  float c = cos(uTurn), s = sin(uTurn);
  mat2 m = mat2(c, s, -s, c);
  vec3 n = normalize(cross(dx, dy));
  vNormal = vec3(m * n.xy, n.z);
  vAt = p;
  vHeight = q.z * uScale;
  vec2 px = uMid + m * q.xy * uScale;
  if (uShadow > 0.5) px += vec2(0.3, 0.62) * vHeight + uSmear * (1.0 + vHeight * 0.2) + vec2(0.5, 1.5);
  else px = uMid + (px - uMid) / (1.0 - vHeight / 2600.0);
  gl_Position = vec4(px.x / uView.x * 2.0 - 1.0, 1.0 - px.y / uView.y * 2.0, -vHeight / 3000.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 vAt;
in vec3 vNormal;
in float vHeight;
uniform sampler2D uWord;
uniform vec2 uSize;
uniform float uRound, uShadow, uScale;
uniform vec3 uPaint, uInk, uBack, uShade;
out vec4 o;
void main() {
  vec2 q = abs(vAt) - uSize * 0.5 + uRound;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRound;
  float cover = clamp(0.5 - d / max(fwidth(d), 0.001), 0.0, 1.0);
  if (cover < 0.01) discard;
  if (uShadow > 0.0) {
    o = vec4(uShade, 1.0) * cover * mix(0.0155, 0.006, clamp(vHeight / 130.0, 0.0, 1.0));
    return;
  }
  bool face = gl_FrontFacing;
  vec3 n = normalize(face ? vNormal : -vNormal);
  float word = face ? texture(uWord, vAt / uSize + 0.5).a : 0.0;
  vec3 c = face ? mix(uPaint, uInk, word) : uBack;
  vec3 light = normalize(vec3(-0.35, -0.75, 0.9));
  float level = dot(n, light) / light.z;
  c *= mix(face ? 0.62 : 0.84, 1.0, smoothstep(-0.1, 1.0, level)) + 0.1 * max(level - 1.0, 0.0);
  // Vinyl shine where the paper turns to the window; none while it lies flat.
  vec3 h = normalize(light + vec3(0.0, 0.0, 1.0));
  c += (face ? 0.4 : 0.12) * pow(max(dot(n, h), 0.0), 60.0) * smoothstep(0.0, 0.05, 1.0 - n.z);
  o = vec4(c, 1.0) * cover;
}`;

const GRID_X = 44;
const GRID_Y = 16;
const TAPS = 40;

export type Look = { paint: number[]; ink: number[]; back: number[]; shade: number[] };

export function paper(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, depth: true });
  if (!gl) return null;
  const run = gl.createProgram() as WebGLProgram;
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const sh = gl.createShader(kind) as WebGLShader;
    gl.shaderSource(sh, text);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost())
      throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
    gl.attachShader(run, sh);
  }
  gl.bindAttribLocation(run, 0, "at");
  gl.linkProgram(run);
  // biome-ignore lint/correctness/useHookAtTopLevel: this is WebGL, not React
  gl.useProgram(run);
  const known = new Map<string, WebGLUniformLocation | null>();
  const u = (n: string) => {
    if (!known.has(n)) known.set(n, gl.getUniformLocation(run, n));
    return known.get(n) ?? null;
  };

  const dots: number[] = [];
  const faces: number[] = [];
  for (let y = 0; y <= GRID_Y; y++)
    for (let x = 0; x <= GRID_X; x++) dots.push(x / GRID_X - 0.5, y / GRID_Y - 0.5);
  for (let y = 0; y < GRID_Y; y++)
    for (let x = 0; x < GRID_X; x++) {
      const a = y * (GRID_X + 1) + x;
      const b = a + GRID_X + 1;
      faces.push(a, b, a + 1, a + 1, b, b + 1);
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dots), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthFunc(gl.LEQUAL);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");

  const words: WebGLTexture[] = [];
  let view = { w: 1, h: 1 };

  return {
    resize(w: number, h: number) {
      view = { w, h };
      const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(9e6 / (w * h)));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    },
    /** Prints a word on label `i`. */
    print(i: number, text: string, font: string, em: number, w: number, h: number) {
      const board = document.createElement("canvas");
      const dpr = Math.min(devicePixelRatio, 2);
      board.width = Math.ceil(w * dpr);
      board.height = Math.ceil(h * dpr);
      const c = board.getContext("2d");
      if (!c) return;
      c.scale(board.width / w, board.height / h);
      c.font = font;
      if ("letterSpacing" in c) c.letterSpacing = `${-0.035 * em}px`;
      c.fillText(text, em * 0.17, h / 2 + em * 0.265);
      gl.deleteTexture(words[i] ?? null);
      words[i] = gl.createTexture() as WebGLTexture;
      gl.bindTexture(gl.TEXTURE_2D, words[i]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, board);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    },
    draw(sheets: Sheet[], looks: Look[], order: number[]) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(u("uView"), view.w, view.h);
      for (const i of order) {
        const q = sheets[i];
        if (!words[i]) continue;
        gl.bindTexture(gl.TEXTURE_2D, words[i]);
        gl.uniform2f(u("uMid"), q.x, q.y);
        gl.uniform2f(u("uSize"), q.w, q.h);
        gl.uniform2f(u("uEdge"), q.nx, q.ny);
        gl.uniform2f(u("uBend"), q.bx, q.by);
        gl.uniform1f(u("uTurn"), q.turn);
        gl.uniform1f(u("uScale"), q.scale);
        gl.uniform1f(u("uPeel"), q.peel);
        gl.uniform1f(u("uLift"), q.lift);
        gl.uniform1f(u("uRound"), q.h * 0.15);
        const l = looks[i];
        gl.uniform3f(u("uPaint"), l.paint[0], l.paint[1], l.paint[2]);
        gl.uniform3f(u("uInk"), l.ink[0], l.ink[1], l.ink[2]);
        gl.uniform3f(u("uBack"), l.back[0], l.back[1], l.back[2]);
        gl.uniform3f(u("uShade"), l.shade[0], l.shade[1], l.shade[2]);
        gl.uniform1f(u("uShadow"), 1);
        gl.disable(gl.DEPTH_TEST);
        for (let k = 0; k < TAPS; k++) {
          const a = k * 2.39996;
          const r = Math.sqrt((k + 0.5) / TAPS) * 2.4;
          gl.uniform2f(u("uSmear"), Math.cos(a) * r, Math.sin(a) * r);
          gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);
        }
        gl.uniform1f(u("uShadow"), 0);
        gl.uniform2f(u("uSmear"), 0, 0);
        gl.enable(gl.DEPTH_TEST);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);
      }
    },
    stop() {
      for (const w of words) gl.deleteTexture(w);
      gl.deleteProgram(run);
    },
  };
}
