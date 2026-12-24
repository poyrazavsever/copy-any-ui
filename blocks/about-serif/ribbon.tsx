"use client";

import { useEffect, useRef, useState } from "react";
import s from "./about-serif.module.css";

const SAMPLES = 1300;
/** Rows across the ribbon. More than two, so letters stay true where the cloth leans. */
const ROWS = 7;
/** x, y, z, distance along the ribbon, 0 at the lower edge and 1 at the upper, heading. */
const FIELDS = 6;

const vertex = `
attribute vec3 p;
attribute vec3 q;
uniform vec2 size;
uniform float tilt;
uniform float roll;
varying vec3 v;
varying float depth;
void main() {
  float y = p.y * cos(tilt) + p.z * sin(tilt);
  float z = p.z * cos(tilt) - p.y * sin(tilt);
  float w = 1.0 + z / (size.x * 1.5 + 500.0);
  vec2 a = vec2(p.x * cos(roll) - y * sin(roll), p.x * sin(roll) + y * cos(roll));
  gl_Position = vec4(a * 2.0 / size, z / 4000.0 * w, w);
  v = q;
  depth = p.z / size.x;
}`;

const fragment = `
precision highp float;
uniform sampler2D type;
uniform float tile;
uniform float run;
uniform vec3 ink;
uniform vec3 paper;
varying vec3 v;
varying float depth;
float grain(vec2 c) { return fract(sin(dot(floor(c), vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  bool front = cos(v.z) > 0.0;
  float along = (front ? v.x : -v.x) + (front ? run : -run);
  float print = texture2D(type, vec2(along / tile, 1.0 - v.y), -0.6).r;
  vec3 color = front ? mix(ink, paper, print) : mix(mix(paper, ink, 0.1), ink, print);
  float light = front ? 0.80 + 0.24 * cos(v.z - 0.55) : 0.80 + 0.16 * cos(v.z - 2.7);
  light -= clamp(depth, 0.0, 0.4) * 0.45;
  float speck = grain(gl_FragCoord.xy) - 0.5;
  color = color * light + speck * 0.055;
  gl_FragColor = vec4(color, 1.0);
}`;

/** One repeat of the print: the first word solid, the second as an outline. */
function drawTile(words: [string, string], family: string) {
  const h = 512;
  const size = h * 1.02;
  const c = document.createElement("canvas");
  const g = c.getContext("2d");
  if (!g) return null;
  const font = `900 condensed ${size}px ${family}`;
  g.font = font;
  g.letterSpacing = "-14px";
  const upper = words.map((w) => w.toUpperCase());
  const wide = upper.map((w) => g.measureText(w).width);
  const gap = 90;
  const real = wide[0] + wide[1] + gap * 2;
  c.width = 4096;
  c.height = h;
  g.scale(c.width / real, 1);
  g.fillStyle = "#000";
  g.fillRect(0, 0, real, h);
  g.font = font;
  g.letterSpacing = "-14px";
  g.fillStyle = "#fff";
  g.strokeStyle = "#fff";
  g.lineWidth = 15;
  g.lineJoin = "round";
  const cap = g.measureText("H").actualBoundingBoxAscent;
  const base = (h + cap) / 2;
  g.fillText(upper[0], gap / 2, base);
  // Outline letter by letter from the outside, so overlapping strokes stay clean.
  g.strokeText(upper[1], gap * 1.5 + wide[0], base);
  g.fillStyle = "#000";
  g.fillText(upper[1], gap * 1.5 + wide[0], base);
  return { canvas: c, ratio: real / h };
}

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => Number.parseInt(hex.trim().slice(i, i + 2), 16) / 255);

export function Ribbon({ words }: { words: [string, string] }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const el = box.current;
    const c = canvas.current;
    if (!el || !c) return;
    const gl = c.getContext("webgl", { antialias: true, alpha: true });
    if (!gl) {
      setFlat(true);
      return;
    }
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const program = gl.createProgram() as WebGLProgram;
    for (const [kind, code] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind) as WebGLShader;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFlat(true);
      return;
    }
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    const data = new Float32Array(SAMPLES * ROWS * FIELDS);
    const mesh = new Uint16Array((SAMPLES - 1) * (ROWS - 1) * 6);
    for (let n = 0, m = 0; n < SAMPLES - 1; n++)
      for (let row = 0; row < ROWS - 1; row++) {
        const a = n * ROWS + row;
        const b = a + ROWS;
        mesh.set([a, b, a + 1, a + 1, b, b + 1], m);
        m += 6;
      }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    for (const [name, offset] of [
      ["p", 0],
      ["q", 12],
    ] as const) {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 3, gl.FLOAT, false, FIELDS * 4, offset);
    }
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const at = {
      size: uniform("size"),
      tilt: uniform("tilt"),
      roll: uniform("roll"),
      tile: uniform("tile"),
      run: uniform("run"),
    };
    const css = getComputedStyle(el);
    gl.uniform3fv(uniform("ink"), rgb(css.getPropertyValue("--sec-ribbon")));
    gl.uniform3fv(uniform("paper"), rgb(css.getPropertyValue("--sec-ribbon-type")));

    let width = 0;
    let height = 0;
    let ratio = 0;
    let run = 0;
    let phase = 0.35;
    let speed = 0;
    let fold = 0;
    let frame = 0;
    let before = 0;
    let lastY = scrollY;
    let visible = false;
    let gone = false;

    const draw = () => {
      if (!ratio || !width) return;
      const small = Math.min(1, Math.max(0.46, width / 1440));
      const tall = 176 * small * Math.max(1, Math.min(1.45, width / 1440));
      const wave = tall * 11.5;
      const bend = 1.86 + fold;
      const k = (Math.PI * 2) / wave;
      const ds = (width * 7.6) / SAMPLES;
      // The curve starts in the middle of the page; this keeps its folds centred on the line of sight.
      const turn = Math.round(wave / ds);
      let middle = 0;
      for (let i = 0, z = 0; i < turn; i++) {
        z += Math.sin(bend * Math.sin(k * i * ds + phase)) * ds;
        middle += z / turn;
      }
      // Each row runs with a slightly later phase: the folds lean like cloth instead of card.
      for (let row = 0; row < ROWS; row++) {
        const edge = row / (ROWS - 1);
        const lean = (edge - 0.5) * 0.4;
        const heading = (n: number) => bend * Math.sin(k * n * ds + phase + lean);
        for (const way of [1, -1]) {
          let x = 0;
          let z = -middle;
          for (let i = 0; i <= SAMPLES / 2; i++) {
            const n = SAMPLES / 2 + i * way;
            if (n < 0 || n >= SAMPLES) break;
            const a = heading(i * way);
            const o = (n * ROWS + row) * FIELDS;
            data[o] = x;
            data[o + 1] = (edge - 0.5) * tall;
            data[o + 2] = z;
            data[o + 3] = i * way * ds;
            data[o + 4] = edge;
            data[o + 5] = a;
            x += Math.cos(a) * ds * way;
            z += Math.sin(a) * ds * way;
          }
        }
      }
      gl.viewport(0, 0, c.width, c.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.uniform2f(at.size, width, height);
      gl.uniform1f(at.tilt, 0.28);
      gl.uniform1f(at.roll, 0.075);
      gl.uniform1f(at.tile, tall * ratio);
      gl.uniform1f(at.run, run);
      gl.drawElements(gl.TRIANGLES, mesh.length, gl.UNSIGNED_SHORT, 0);
    };

    const tick = (now: number) => {
      const dt = Math.min(40, before ? now - before : 16);
      before = now;
      const raw = (scrollY - lastY) / dt;
      lastY = scrollY;
      // Quick to pick up speed, slow to let go of it.
      const pull = Math.abs(raw) > Math.abs(speed) ? 90 : 520;
      speed += (Math.max(-5, Math.min(5, raw)) - speed) * (1 - Math.exp(-dt / pull));
      run += (0.035 + speed * 0.62) * dt;
      phase += (0.00012 + speed * 0.0011) * dt;
      fold += (Math.min(0.24, Math.abs(speed) * 0.13) - fold) * (1 - Math.exp(-dt / 160));
      draw();
      frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      before = 0;
      lastY = scrollY;
      if (visible && !document.hidden && !still.matches) frame = requestAnimationFrame(tick);
      else draw();
    };

    const ro = new ResizeObserver(() => {
      width = c.clientWidth;
      height = c.clientHeight;
      const dpr = Math.min(2, devicePixelRatio);
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
      draw();
    });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    const family = css.getPropertyValue("--font-ribbon") || css.fontFamily;
    document.fonts.load(`900 condensed 100px ${family}`).then(() => {
      if (gone) return;
      const tile = drawTile(words, family);
      if (!tile) return;
      ratio = tile.ratio;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tile.canvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
      if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      ro.observe(c);
      io.observe(el);
    });
    const lost = () => {
      cancelAnimationFrame(frame);
      visible = false;
      setFlat(true);
    };
    c.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", wake);
    still.addEventListener("change", wake);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      c.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", wake);
      still.removeEventListener("change", wake);
    };
  }, [words]);

  return (
    <div ref={box} className={s.ribbon} aria-hidden="true">
      <canvas ref={canvas} />
      {/* Without WebGL the ribbon lies flat. */}
      {flat && (
        <p className={s.flat}>
          {[0, 1, 2, 3].map((n) => (
            <span key={n}>
              {words[0]} <i>{words[1]}</i>{" "}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
