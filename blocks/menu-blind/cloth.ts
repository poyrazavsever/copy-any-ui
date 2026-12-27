/*
 * The printed cloth behind the glass. The names are drawn once into a texture; the shader rolls it
 * past the window, smears it with speed, stretches it a little and lets it wave.
 */

const vertex = `
attribute vec2 a;
varying vec2 uv;
void main() {
  uv = vec2(a.x, -a.y) * 0.5 + 0.5;
  gl_Position = vec4(a, 0.0, 1.0);
}`;

const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D print;
uniform vec2 size;
uniform float count, at, speed, stir, time, grain;
uniform vec3 cloth, letter, line;

vec2 ink(float x, float s) {
  float frame = floor(s);
  if (frame < 0.0 || frame >= count || x < 0.0 || x > 1.0) return vec2(0.0);
  float column = mod(frame, 2.0);
  vec2 cell = vec2(column + x, floor(frame / 2.0) + fract(s));
  return texture2D(print, cell / vec2(2.0, ceil(count / 2.0))).rg;
}

void main() {
  float fast = abs(speed);
  float d = uv.y - 0.5;
  /* The cloth bends away over a roller at the top and the bottom. */
  float y = 0.5 + d * (1.0 + 0.16 * pow(abs(d) * 2.0, 8.0));
  /* Pulled long while it runs. */
  y = 0.5 + (y - 0.5) / (1.0 + min(fast, 12.0) * 0.012);
  float ratio = size.x / size.y;
  float x = uv.x;

  float a = x * ratio * 2.6 + y * 2.2 - time * 7.0;
  float b = x * ratio * 5.3 - y * 3.1 + time * 9.0;
  float wave = sin(a) + 0.5 * sin(b);
  float slope = cos(a) + 0.8 * cos(b);
  y += wave * stir * 0.022;
  x += (cos(a * 0.8 + 1.0) * 0.009 / ratio) * stir;

  float s = at + y;
  vec2 mark = vec2(0.0);
  float all = 0.0;
  /* A different start for every pixel, so that the smear has no steps. */
  float dice = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
  for (int i = 0; i < 11; i++) {
    float k = (float(i) - 5.0 + dice) / 5.5;
    float w = 1.0 - 0.55 * k * k;
    mark += ink(x, s + k * speed * 0.0105) * w;
    all += w;
  }
  mark /= all;

  /* Weave, soft standing folds, and the light on the waves. */
  vec2 thread = vec2(uv.x * size.x, s * size.y) / grain;
  float weave = (sin(thread.x * 2.094) * sin(thread.y * 2.094)) * 0.035 / (1.0 + fast * 2.0);
  float fold = sin(x * ratio * 3.1 + sin(s * 2.0) * 0.7) * 0.05;
  float light = 1.0 + weave + fold + slope * stir * 0.24 + 0.1 * (0.5 - uv.y);
  float seam = smoothstep(0.006, 0.002, abs(fract(s + 0.5) - 0.5)) / (1.0 + fast * 0.6);

  vec3 c = cloth * (light + seam * 0.55);
  c = mix(c, letter * mix(1.0, light, 0.5), mark.r);
  c = mix(c, line * mix(1.0, light, 0.4), mark.g);
  float edge = smoothstep(0.0, 0.13, uv.y) * smoothstep(0.0, 0.1, 1.0 - uv.y);
  gl_FragColor = vec4(c * mix(0.22, 1.0, edge), 1.0);
}`;

const rgb = (hex: string) => {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex.trim());
  return m ? m.slice(1).map((v) => Number.parseInt(v, 16) / 255) : [0.5, 0.5, 0.5];
};

export type Look = { at: number; speed: number; stir: number; time: number };
export type Cloth = { draw(look: Look): void; resize(): void; stop(): void };

/** `strip` is the same roll as plain text; every word is printed exactly where it stands there. */
export function makeCloth(canvas: HTMLCanvasElement, strip: HTMLElement): Cloth | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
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
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const spots = {
    at: at("at"),
    speed: at("speed"),
    stir: at("stir"),
    time: at("time"),
    size: at("size"),
    grain: at("grain"),
  };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [key, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, key, value);

  let last: Look = { at: 0, speed: 0, stir: 0, time: 0 };

  function print() {
    const g = gl as WebGLRenderingContext;
    const frames = [...strip.children] as HTMLElement[];
    const w = strip.clientWidth;
    const h = strip.clientHeight;
    const rows = Math.ceil(frames.length / 2);
    const max = Math.min(8192, g.getParameter(g.MAX_TEXTURE_SIZE));
    const scale = Math.min(Math.min(devicePixelRatio, 2) * 1.25, max / (w * 2), max / (h * rows));
    const sheet = document.createElement("canvas");
    sheet.width = Math.round(w * 2 * scale);
    sheet.height = Math.round(h * rows * scale);
    const c = sheet.getContext("2d");
    if (!c) return;
    c.fillStyle = "#000";
    c.fillRect(0, 0, sheet.width, sheet.height);
    c.scale(scale, scale);
    c.textAlign = "center";
    frames.forEach((frame, i) => {
      const home = frame.getBoundingClientRect();
      [...frame.children].forEach((word, n) => {
        const style = getComputedStyle(word);
        const box = word.getBoundingClientRect();
        c.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        c.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
        c.fillStyle = n ? "#0f0" : "#f00";
        const text = word.textContent ?? "";
        const m = c.measureText(text);
        const up = m.fontBoundingBoxAscent;
        const base = box.top - home.top + (box.height - up - m.fontBoundingBoxDescent) / 2 + up;
        c.fillText(
          text,
          (i % 2) * w + box.left - home.left + box.width / 2,
          Math.floor(i / 2) * h + base,
        );
      });
    });
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, sheet);
    const css = getComputedStyle(strip);
    g.uniform3fv(at("cloth"), rgb(css.getPropertyValue("--sec-cloth")));
    g.uniform3fv(at("letter"), rgb(css.getPropertyValue("--sec-accent")));
    g.uniform3fv(at("line"), rgb(css.getPropertyValue("--sec-line")));
    g.uniform1f(at("count"), frames.length);
  }

  const cloth: Cloth = {
    draw(look) {
      last = look;
      gl.uniform1f(spots.at, look.at);
      gl.uniform1f(spots.speed, look.speed);
      gl.uniform1f(spots.stir, look.stir);
      gl.uniform1f(spots.time, look.time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    resize() {
      const ratio = Math.min(devicePixelRatio, 2);
      const w = Math.round(canvas.clientWidth * ratio);
      const h = Math.round(canvas.clientHeight * ratio);
      if (!w || !h) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(spots.size, w, h);
      gl.uniform1f(spots.grain, ratio * 1.4);
      print();
      cloth.draw(last);
    },
    stop: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
  return cloth;
}
