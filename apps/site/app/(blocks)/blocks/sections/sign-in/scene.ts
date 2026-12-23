/*
 * The picture: a greyscale photo turned into black and white dots by a Bayer screen in the
 * fragment shader. Around the light the screen gets three times finer. Night is a second grade of
 * the same photo (dark sky, stars, moon, lit windows) that comes down from the top.
 *
 * Photo: Matthew Sichkaruk, Unsplash (photo-1583878594798-c31409c8ab4a), cropped and graded.
 * masks.webp holds two greyscale masks: the sky in the upper half, the cabin lights in the lower.
 */

const vertex = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const fragment = `
precision highp float;
uniform sampler2D scene, masks;
uniform vec2 size, fit, shift, lens;
uniform float dpr, night, time, reach;
uniform vec3 ink, paper;

float bayer2(vec2 p) { p = floor(mod(p, 2.0)); return mod(p.x * 2.0 + p.y * 3.0, 4.0); }
float bayer4(vec2 p) { return (4.0 * bayer2(p) + bayer2(floor(p * 0.5)) + 0.5) / 16.0; }
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float grade(vec2 px, vec2 cell) {
  vec2 uv = px / size * fit + shift;
  float day = texture2D(scene, uv).r;
  day = clamp((day - 0.5) * 1.02 + 0.53, 0.0, 1.0);

  // Night falls from the top edge down to the water.
  float n = smoothstep(0.0, 1.0, night * 1.9 - uv.y * 0.9);
  if (n <= 0.0) return day;

  float sky = texture2D(masks, vec2(uv.x, uv.y * 0.5)).r;
  float lamp = texture2D(masks, vec2(uv.x, uv.y * 0.5 + 0.5)).r;
  float ratio = size.y / fit.y / (size.x / fit.x);
  vec2 moon = vec2(0.735, shift.y + fit.y * mix(0.52, 0.135, smoothstep(0.25, 1.0, night)));
  vec2 d = (uv - moon) * vec2(1.0, ratio);
  float r = length(d);
  float disc = smoothstep(0.066, 0.062, r);
  float bite = smoothstep(0.062, 0.058, length(d - vec2(-0.028, -0.014)));
  float air = 0.02 + 0.24 * smoothstep(0.5, 0.95, day) + 0.34 * exp(-r * 8.0);
  float h = hash(cell);
  float star = step(0.991, h) * (0.65 + 0.35 * sin(time * (0.8 + h * 40.0) + h * 900.0));
  star *= step(day, 0.62);
  air = max(air * (1.0 - star), star);
  air = mix(air, 1.0, disc * (1.0 - bite));

  float land = pow(day, 1.5) * 0.34;
  float water = smoothstep(0.645, 0.67, uv.y);
  float path = exp(-pow((uv.x - moon.x) / 0.075, 2.0)) * smoothstep(0.34, 0.62, day + 0.22 * sin(uv.y * 420.0 + time * 0.9));
  land += water * path * 0.75;
  float flicker = 0.94 + 0.06 * sin(time * 2.3);
  land += lamp * flicker * mix(1.15, 0.55 + day * 0.7, water) * smoothstep(0.62, 1.0, night);
  return clamp(mix(day, mix(land, air, sky), n), 0.0, 1.0);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec2 cell = floor(px / 3.0);
  vec2 mid = (cell + 0.5) * 3.0;
  float near = 1.0 - smoothstep(reach * 0.62, reach * 1.12, distance(mid, lens));
  // Whole coarse dots flip to the fine screen, so the rim of the light is dithered as well.
  float fine = step(hash(cell + 7.0), near) * step(0.001, near);
  vec2 dot3 = fine > 0.5 ? floor(px) : cell;
  vec2 at = fine > 0.5 ? dot3 + 0.5 : mid;
  float lum = grade(at, cell) + near * 0.05;
  float on = step(bayer4(dot3), lum);
  gl_FragColor = vec4(mix(ink, paper, on), 1.0);
}`;

export type Scene = { night: (on: boolean) => void; stop: () => void };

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

function load(src: string) {
  return new Promise<HTMLImageElement>((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = fail;
    img.src = src;
  });
}

const CABIN = { x: 0.575, y: 0.565 };

export function createScene(canvas: HTMLCanvasElement): Scene | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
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
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    size: at("size"),
    fit: at("fit"),
    shift: at("shift"),
    lens: at("lens"),
    dpr: at("dpr"),
    night: at("night"),
    time: at("time"),
    reach: at("reach"),
  };
  const css = getComputedStyle(canvas);
  gl.uniform3fv(at("ink"), rgb(css.getPropertyValue("--sec-ink")));
  gl.uniform3fv(at("paper"), rgb(css.getPropertyValue("--sec-paper")));
  gl.uniform1i(at("scene"), 0);
  gl.uniform1i(at("masks"), 1);

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let ready = false;
  let gone = false;
  let visible = true;
  let frame = 0;
  let last = 0;
  let time = 0;
  let level = 0;
  let target = 0;
  let w = 1;
  let h = 1;
  let fit = [1, 1];
  let shift = [0, 0];
  let picture = 0.8;
  // The light rests on the cabin and follows the pointer while it is over the picture.
  let guest: { x: number; y: number } | null = null;
  const lens = { x: 0, y: 0 };
  const speed = { x: 0, y: 0 };
  let placed = false;

  const home = () => ({
    x: ((CABIN.x - shift[0]) / fit[0]) * w,
    y: ((CABIN.y - shift[1]) / fit[1]) * h,
  });

  function resize() {
    if (!gl) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth || 1;
    h = canvas.clientHeight || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    // object-fit: cover, kept on the cabin.
    const box = w / h;
    fit = box > picture ? [1, picture / box] : [box / picture, 1];
    shift = [
      Math.min(Math.max(0.6 - fit[0] / 2, 0), 1 - fit[0]),
      Math.min(Math.max(0.46 - fit[1] / 2, 0), 1 - fit[1]),
    ];
    gl.uniform2f(u.size, w, h);
    gl.uniform2f(u.fit, fit[0], fit[1]);
    gl.uniform2f(u.shift, shift[0], shift[1]);
    gl.uniform1f(u.dpr, dpr);
    gl.uniform1f(u.reach, Math.min(150, w * 0.22));
    if (!placed) Object.assign(lens, home());
  }

  function draw() {
    if (!gl || !ready) return;
    gl.uniform2f(u.lens, lens.x, lens.y);
    gl.uniform1f(u.night, level);
    gl.uniform1f(u.time, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 0.04);
    last = now;
    time += dt;
    const goal = guest ?? home();
    // A soft spring: the light arrives a little late, without wobbling.
    for (const k of ["x", "y"] as const) {
      speed[k] += ((goal[k] - lens[k]) * 90 - speed[k] * 17) * dt;
      lens[k] += speed[k] * dt;
    }
    const step = dt / 2.8;
    level = target > level ? Math.min(target, level + step) : Math.max(target, level - step);
    draw();
    const moving =
      Math.abs(goal.x - lens.x) + Math.abs(goal.y - lens.y) + Math.abs(speed.x) + Math.abs(speed.y);
    if (moving > 0.4 || level !== target || level > 0) run();
  }

  function run() {
    if (frame || !visible || !ready || gone) return;
    if (still.matches) {
      level = target;
      Object.assign(lens, guest ?? home());
      draw();
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (!frame) last = performance.now();
    run();
  }

  const move = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    placed = true;
    guest = { x: e.clientX - box.left, y: e.clientY - box.top };
    wake();
  };
  const leave = () => {
    guest = null;
    wake();
  };
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerdown", move);
  canvas.addEventListener("pointerleave", leave);

  const ro = new ResizeObserver(() => {
    resize();
    draw();
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) wake();
  });
  io.observe(canvas);

  Promise.all([load("/sections/sign-in/scene.webp"), load("/sections/sign-in/masks.webp")])
    .then((images) => {
      if (gone) return;
      images.forEach((img, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, img);
        for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
          gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      });
      picture = images[0].naturalWidth / images[0].naturalHeight;
      ready = true;
      resize();
      canvas.dataset.ready = "";
      draw();
      wake();
    })
    .catch(() => {});

  return {
    night(on) {
      target = on ? 1 : 0;
      wake();
    },
    stop() {
      gone = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", move);
      canvas.removeEventListener("pointerleave", leave);
    },
  };
}
