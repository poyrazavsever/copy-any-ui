/*
 * Paper sheets. Each one is a grid of triangles textured with the old figure. The vertex shader
 * rolls it around a cylinder that travels from the lower right corner upwards (the tear), then the
 * whole sheet lets go, tumbles and drops off the page. One canvas covers the section and only draws
 * while a sheet is in the air.
 */

const COLS = 20;
const ROWS = 26;
const LIFE = 1.7;

const vertex = `
attribute vec2 a;
uniform vec2 view, origin, size, drop;
uniform vec3 spin;
uniform float line, radius, shadow;
varying vec2 uv;
varying float bend, lift;
const float PI = 3.14159265;

void main() {
  uv = a;
  vec2 p = a * size;
  vec2 n = normalize(vec2(-0.42, -0.9));
  float s = dot(p - size, n);
  float e = line - s;
  float z = 0.0;
  bend = 0.0;
  if (e > 0.0) {
    float ang = min(e / radius, PI);
    float along = line - radius * sin(ang) + max(e - PI * radius, 0.0);
    p += n * (along - s);
    z = radius * (1.0 - cos(ang));
    bend = ang;
  }
  // Tumble around the middle of the sheet.
  vec3 q = vec3(p - size * vec2(0.5, 0.42), z);
  float c = cos(spin.x), d = sin(spin.x);
  q.yz = vec2(q.y * c - q.z * d, q.y * d + q.z * c);
  c = cos(spin.y); d = sin(spin.y);
  q.xz = vec2(q.x * c + q.z * d, -q.x * d + q.z * c);
  c = cos(spin.z); d = sin(spin.z);
  q.xy = vec2(q.x * c - q.y * d, q.x * d + q.y * c);
  lift = q.z + drop.y * 0.12;
  float w = 1.0 - clamp(q.z, -500.0, 500.0) / 1500.0;
  vec2 at = origin + size * vec2(0.5, 0.42) + drop + q.xy / w;
  at += shadow * vec2(10.0, 16.0) * clamp(max(lift, z) / 60.0, 0.0, 2.2);
  gl_Position = vec4(at.x / view.x * 2.0 - 1.0, 1.0 - at.y / view.y * 2.0, -q.z / 1200.0, 1.0);
}`;

const fragment = `
precision highp float;
uniform sampler2D page;
uniform vec3 paper, back, ink;
uniform vec2 size;
uniform float shadow, loose, tilt;
varying vec2 uv;
varying float bend, lift;

void main() {
  if (shadow > 0.5) {
    gl_FragColor = vec4(ink * 0.17, 0.17) * smoothstep(0.0, 14.0, lift + bend * 20.0);
    return;
  }
  vec3 col;
  if (gl_FrontFacing) {
    float mark = texture2D(page, uv).a;
    // The crest of the roll catches the light, then falls into shade.
    float light = 1.0 + 0.16 * sin(bend * 2.0) * step(bend, 1.6) - 0.24 * smoothstep(0.7, 1.7, bend);
    col = mix(paper * (light + tilt * loose), ink, mark);
  } else {
    float light = 0.80 + 0.22 * smoothstep(1.4, 3.1, bend);
    col = back * (light + tilt * loose);
  }
  vec2 edge = min(uv, 1.0 - uv) * size;
  col = mix(col, ink, loose * 0.55 * (1.0 - smoothstep(0.4, 1.4, min(edge.x, edge.y))));
  gl_FragColor = vec4(col, 1.0);
}`;

type Sheet = {
  texture: WebGLTexture | null;
  age: number;
  x: number;
  y: number;
  w: number;
  h: number;
  side: number;
  twist: number;
};

export type Sheets = {
  tear: (cell: HTMLElement, figure: string, wait: number) => void;
  stop: () => void;
};

function rgb(value: string): [number, number, number] {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const x = c.getContext("2d");
  if (!x) return [0, 0, 0];
  x.fillStyle = value;
  x.fillRect(0, 0, 1, 1);
  const [r, g, b] = x.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

/** Writes the text of one element where the browser has it: same font, same baseline. */
function write(ctx: CanvasRenderingContext2D, el: HTMLElement, text: string, cell: DOMRect) {
  const css = getComputedStyle(el);
  const box = el.getBoundingClientRect();
  ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
  ctx.letterSpacing = css.letterSpacing === "normal" ? "0px" : css.letterSpacing;
  ctx.textAlign = "left";
  const m = ctx.measureText(text);
  const up = m.fontBoundingBoxAscent;
  const base = (box.height - up - m.fontBoundingBoxDescent) / 2 + up;
  ctx.fillText(text, box.left - cell.left + (box.width - m.width) / 2, box.top - cell.top + base);
}

export function createSheets(canvas: HTMLCanvasElement): Sheets | null {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    stencil: true,
    depth: true,
  });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    gl.attachShader(program, sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    return null;
  }
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
  gl.useProgram(program);

  const points: number[] = [];
  const index: number[] = [];
  for (let j = 0; j <= ROWS; j++)
    for (let i = 0; i <= COLS; i++) {
      points.push(i / COLS, j / ROWS);
      if (i === COLS || j === ROWS) continue;
      const k = j * (COLS + 1) + i;
      // Counter-clockwise on screen, so the printed side is the front face.
      index.push(k, k + COLS + 1, k + 1, k + 1, k + COLS + 1, k + COLS + 2);
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    view: at("view"),
    origin: at("origin"),
    size: at("size"),
    drop: at("drop"),
    spin: at("spin"),
    line: at("line"),
    radius: at("radius"),
    shadow: at("shadow"),
    loose: at("loose"),
    tilt: at("tilt"),
  };
  const css = getComputedStyle(canvas);
  gl.uniform3fv(at("paper"), rgb(css.getPropertyValue("--sec-bg")));
  gl.uniform3fv(at("back"), rgb(css.getPropertyValue("--sec-paper-back")));
  gl.uniform3fv(at("ink"), rgb(css.getPropertyValue("--sec-fg")));
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const pad = document.createElement("canvas");
  let live: Sheet[] = [];
  let frame = 0;
  let last = 0;
  let count = 0;
  let visible = true;
  let dpr = 1;

  function resize() {
    if (!gl) return;
    dpr = Math.min(devicePixelRatio || 1, 1.75);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (w !== canvas.width) canvas.width = w;
    if (h !== canvas.height) canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u.view, canvas.clientWidth, canvas.clientHeight);
  }

  function paint(sheet: Sheet) {
    if (!gl) return;
    const t = Math.max(sheet.age, 0);
    const reach = sheet.w * 0.42 + sheet.h * 0.9;
    // Tear: quick to start, a short hang at the glue line, then it lets go.
    const peel = Math.min(t / 0.46, 1);
    const pull = 1 - (1 - peel) ** 2.4;
    const fall = Math.max(t - 0.34, 0);
    const relax = Math.min(fall / 0.7, 1);
    const line = reach * (0.66 * pull - 0.3 * relax * relax * (3 - 2 * relax));
    const sway = Math.sin(fall * 5.2) * 26 * sheet.side;
    gl.uniform2f(u.origin, sheet.x, sheet.y);
    gl.uniform2f(u.size, sheet.w, sheet.h);
    gl.uniform2f(u.drop, sway + fall * 46 * sheet.side, -70 * fall + 1050 * fall * fall);
    const tip = Math.min(fall * 1.5, 1.15);
    gl.uniform3f(u.spin, tip * 0.75, tip * 0.4 * sheet.side, fall * sheet.twist);
    gl.uniform1f(u.line, line);
    gl.uniform1f(u.radius, sheet.h * (0.13 + 0.12 * relax));
    gl.uniform1f(u.loose, Math.min(t / 0.12, 1));
    gl.uniform1f(u.tilt, Math.min(fall * 0.5, 0.1));
    gl.bindTexture(gl.TEXTURE_2D, sheet.texture);

    gl.clear(gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    if (t > 0) {
      // The shadow is the same sheet, pushed aside; the stencil keeps folds from doubling it.
      gl.uniform1f(u.shadow, 1);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.EQUAL, 0, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.STENCIL_TEST);
    }
    gl.uniform1f(u.shadow, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
  }

  function draw() {
    if (!gl) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    // Newest first: older sheets are further along and hang in front.
    for (let i = live.length - 1; i >= 0; i--) paint(live[i]);
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    for (const sheet of live) sheet.age += dt;
    live = live.filter((sheet) => {
      if (sheet.age < LIFE) return true;
      gl?.deleteTexture(sheet.texture);
      return false;
    });
    draw();
    if (live.length) frame = requestAnimationFrame(tick);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
  });
  io.observe(canvas);

  return {
    tear(cell, figure, wait) {
      if (!visible || document.hidden || live.length > 9) return;
      const ctx = pad.getContext("2d");
      const number = cell.querySelector<HTMLElement>("[data-figure]");
      const unit = cell.querySelector<HTMLElement>("[data-unit]");
      if (!ctx || !number || !unit) return;
      // Inside the ruled lines, which belong to the page and stay put.
      const outer = cell.getBoundingClientRect();
      const box = new DOMRect(
        outer.left + cell.clientLeft,
        outer.top + cell.clientTop,
        cell.clientWidth,
        cell.clientHeight,
      );
      const own = canvas.getBoundingClientRect();
      pad.width = Math.round(box.width * dpr);
      pad.height = Math.round(box.height * dpr);
      ctx.scale(dpr, dpr);
      write(ctx, number, figure, box);
      write(ctx, unit, unit.textContent ?? "", box);
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pad);
      for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      count++;
      live.push({
        texture,
        age: -wait,
        x: box.left - own.left,
        y: box.top - own.top,
        w: box.width,
        h: box.height,
        side: count % 3 === 1 ? 1 : -1,
        twist: [0.5, -0.8, -0.35, 0.75][count % 4],
      });
      draw();
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    },
    stop() {
      cancelAnimationFrame(frame);
      for (const sheet of live) gl.deleteTexture(sheet.texture);
      live = [];
      ro.disconnect();
      io.disconnect();
    },
  };
}
