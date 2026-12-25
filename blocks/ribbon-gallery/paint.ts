import { STEPS } from "./loop";

const VERTEX = `#version 300 es
in vec3 aPos;
in vec3 aNormal;
in vec2 aAt;
uniform vec4 uView;   /* pixels per unit, middle x, middle y, - */
uniform vec2 uSize;
out vec3 vPos, vNormal;
out vec2 vAt;
void main() {
  vPos = aPos;
  vNormal = aNormal;
  vAt = aAt;
  vec2 px = vec2(uView.y, uView.z) + vec2(aPos.x, -aPos.y) / aPos.z * uView.x;
  vec2 c = px / uSize * 2. - 1.;
  gl_Position = vec4(c.x * aPos.z, -c.y * aPos.z, (aPos.z - 4.5) * .2 * aPos.z, aPos.z);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 vPos, vNormal;
in vec2 vAt;
uniform sampler2DArray uPictures;
uniform sampler2D uWords;
uniform vec2 uSize;
uniform float uSlots, uTravel, uShape;
uniform vec4 uCards[24];   /* placeholder colour, and how much of the picture has arrived */
uniform float uInk[24];
uniform vec3 uBack, uLight, uDark;
out vec4 color;
void main() {
  float f = vAt.x * uSlots - uTravel;
  float slot = floor(f);
  int i = int(mod(slot, uSlots));
  vec2 uv = vec2(f - slot, .5 - vAt.y * .5);
  /* A narrow slit between the pictures. */
  float aa = fwidth(vAt.x * uSlots);
  float edge = min(uv.x, 1. - uv.x) - .009;
  float a = clamp(edge / max(aa, 1e-4) + .5, 0., 1.);
  if (a < .02) discard;

  vec3 n = normalize(vNormal);
  vec3 view = normalize(vec3(-vPos.xy, vPos.z));
  float face = dot(n, view);
  float gx = dFdx(vAt.x) * uSlots, gy = dFdy(vAt.x) * uSlots;
  vec2 dx = vec2(gx, -dFdx(vAt.y) * .5), dy = vec2(gy, -dFdy(vAt.y) * .5);
  vec4 card = uCards[i];
  vec3 c = mix(card.rgb, textureGrad(uPictures, vec3(uv, float(i)), dx, dy).rgb, card.a);
  float ink = uInk[i];
  if (face < 0.) {
    /* The back is plain paper; the print shines through a little. */
    c = mix(uBack, c, .3);
    ink = 0.;
  }
  float lit = .9 + .13 * dot(n * sign(face), normalize(vec3(-.35, .75, .55)));
  float sheen = pow(max(0., dot(reflect(-view, n * sign(face)), normalize(vec3(-.5, .55, .67)))), 22.);
  c = c * mix(.78, 1.03, smoothstep(.35, 1., lit)) + sheen * .07;
  c *= mix(1., .9, smoothstep(3.6, 6.2, vPos.z));

  /* Ink on paper: a little tooth. */
  vec2 grain = floor(uv * vec2(1024., 768.) * .7);
  c *= .985 + .03 * fract(sin(dot(grain, vec2(12.99, 78.23))) * 43758.5);

  /* The front words are printed over everything, in the ink this picture can carry. */
  float word = texture(uWords, vec2(gl_FragCoord.x, gl_FragCoord.y) / uSize).r;
  c = mix(c, mix(uDark, uLight, ink), word);
  color = vec4(c, a);
}`;

export type Painter = {
  size: (w: number, h: number) => void;
  words: (sheet: HTMLCanvasElement) => void;
  picture: (i: number, image: HTMLCanvasElement) => void;
  draw: (
    shape: Float32Array,
    o: { unit: number; x: number; y: number; travel: number; ready: number[] },
  ) => void;
};

/** Reads #rrggbb, and #rgb as a build step may shorten it. */
const rgb = (hex: string) => {
  const h = hex.trim().slice(1);
  const pairs = h.length < 6 ? [...h].map((c) => c + c) : [0, 2, 4].map((i) => h.slice(i, i + 2));
  return pairs.slice(0, 3).map((p) => Number.parseInt(p, 16) / 255);
};

export function painter(
  canvas: HTMLCanvasElement,
  cards: { tint: string; dark: boolean }[],
  colours: { back: string; light: string; dark: string },
): Painter | null {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  const u = (name: string) => gl.getUniformLocation(program, name);

  const count = (STEPS + 1) * 2;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, count * 32, gl.DYNAMIC_DRAW);
  for (const [name, n, from] of [
    ["aPos", 3, 0],
    ["aNormal", 3, 12],
    ["aAt", 2, 24],
  ] as const) {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, n, gl.FLOAT, false, 32, from);
  }

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, gl.RGBA8, 1024, 768, cards.length);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fine = gl.getExtension("EXT_texture_filter_anisotropic");
  if (fine) gl.texParameterf(gl.TEXTURE_2D_ARRAY, fine.TEXTURE_MAX_ANISOTROPY_EXT, 8);

  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(1));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  gl.uniform1i(u("uPictures"), 0);
  gl.uniform1i(u("uWords"), 1);
  gl.uniform1f(u("uSlots"), cards.length);
  gl.uniform1fv(
    u("uInk"),
    cards.map((c) => (c.dark ? 1 : 0)),
  );
  gl.uniform3fv(u("uBack"), rgb(colours.back));
  gl.uniform3fv(u("uLight"), rgb(colours.light));
  gl.uniform3fv(u("uDark"), rgb(colours.dark));
  const [view, travel, slots] = ["uView", "uTravel", "uCards"].map(u);
  const paper = cards.map((c) => rgb(c.tint));
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);

  return {
    size(w, h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u("uSize"), w, h);
    },
    words(sheet) {
      gl.activeTexture(gl.TEXTURE1);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, sheet);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    },
    picture(i, image) {
      gl.activeTexture(gl.TEXTURE0);
      gl.texSubImage3D(
        gl.TEXTURE_2D_ARRAY,
        0,
        0,
        0,
        i,
        1024,
        768,
        1,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        image,
      );
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    },
    draw(shape, o) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, shape);
      gl.uniform4f(view, o.unit, o.x, o.y, 0);
      gl.uniform1f(travel, o.travel);
      gl.uniform4fv(
        slots,
        paper.flatMap((c, i) => [...c, o.ready[i]]),
      );
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, count);
    },
  };
}
