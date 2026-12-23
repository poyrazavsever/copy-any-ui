"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { paintPoster, posters } from "./posters";
import s from "./project-stack.module.css";

/*
 * A real cylinder in WebGL, seen from just inside its near wall. Units: radius 1.
 * A point at angle a (0 is the far wall) lands at x = focal * sin(a) / (BACK + cos(a)).
 */
const TURN = Math.PI * 2;
const BACK = 0.955;
const DRIFT = 0.045;

const VERT = `#version 300 es
in vec2 uv;
uniform float mid, arc, tall, back;
uniform vec3 view; // x scale, y scale, y shift
out vec2 at;
void main() {
  float a = mid + (uv.x - 0.5) * arc;
  float z = back + cos(a);
  gl_Position = vec4(view.x * sin(a), view.y * (0.5 - uv.y) * tall + view.z * z, 0.0, z);
  at = uv;
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 at;
uniform sampler2D art;
uniform vec2 size;
out vec4 colour;
void main() {
  float r = 0.05 * size.y;
  vec2 q = abs(at - 0.5) * size - size * 0.5 + r;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  float a = clamp(0.5 - d / max(fwidth(d), 1e-5), 0.0, 1.0);
  colour = vec4(texture(art, at).rgb * a, a);
}`;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** A phone gets every other poster at twice the size, so the curve still reads on a narrow screen. */
function room(w: number) {
  const small = w < 720;
  const skip = small ? 2 : 1;
  const n = Math.floor(posters.length / skip);
  const step = TURN / n;
  return { n, skip, step, arc: step * 0.955, tall: step * 1.06, focal: w * (small ? 0.36 : 0.172) };
}

/** The wall angle under a screen x (px from centre). */
function angleAt(x: number, w: number) {
  const k = x / room(w).focal;
  const q = Math.max(-1, Math.min(1, (k * BACK) / Math.sqrt(1 + k * k)));
  return Math.atan(k) + Math.asin(q);
}

function setup(gl: WebGL2RenderingContext) {
  const prog = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
  gl.useProgram(prog);

  const cols = 28;
  const verts = new Float32Array(
    Array.from({ length: cols + 1 }, (_, i) => [i / cols, 0, i / cols, 1]).flat(),
  );
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(prog, "uv"), 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  gl.uniform1f(u("back"), BACK);
  return {
    arc: u("arc"),
    tall: u("tall"),
    size: u("size"),
    mid: u("mid"),
    view: u("view"),
    count: (cols + 1) * 2,
  };
}

function upload(gl: WebGL2RenderingContext, tex: WebGLTexture, art: HTMLCanvasElement) {
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const ext = gl.getExtension("EXT_texture_filter_anisotropic");
  if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
}

export function PosterRoom() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [front, setFront] = useState(0);
  const [state, setState] = useState<"wait" | "on" | "off">("wait");
  const m = useRef({ a: 0, v: 0, to: null as number | null, held: false, still: false, front: 0 });
  const wake = useRef(() => {});

  useEffect(() => {
    const cv = canvas.current;
    const root = cv?.closest("section");
    if (!cv || !root) return;
    const gl = cv.getContext("webgl2", { alpha: true, antialias: true });
    const kit = gl && setup(gl);
    if (!gl || !kit) {
      setState("off");
      return;
    }
    const st = m.current;
    let raf = 0;
    let last = 0;
    let seen = true;
    let live = true;

    const draw = () => {
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      const { n, skip, step, arc, tall, focal: f } = room(w);
      // On short, wide windows the wall is squeezed a little so it never climbs into the text.
      const squash = Math.min(1, (h * 0.62) / (w * 0.4));
      const mid = parseFloat(getComputedStyle(cv).getPropertyValue("--mid")) || 0.67;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(kit.arc, arc);
      gl.uniform1f(kit.tall, tall);
      gl.uniform2f(kit.size, arc, tall);
      gl.uniform3f(kit.view, (2 * f) / w, (2 * f * squash) / h, 1 - 2 * mid);
      for (let i = 0; i < n; i++) {
        const a = mod(i * step + st.a + Math.PI, TURN) - Math.PI;
        // Behind the camera.
        if (Math.abs(a) > 2.95) continue;
        gl.bindTexture(gl.TEXTURE_2D, tex[i * skip]);
        gl.uniform1f(kit.mid, a);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, kit.count);
      }
      const now = mod(Math.round(-st.a / step), n) * skip;
      if (now !== st.front) {
        st.front = now;
        // The label only matters when someone steers; the drift should not make it chatter.
        if (st.to !== null || st.held) setFront(now);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      if (!st.held) {
        if (st.to !== null) {
          const w = 7;
          for (let i = 0; i < 4; i++) {
            st.v += (w * w * (st.to - st.a) - 2 * w * st.v) * (dt / 4);
            st.a += st.v * (dt / 4);
          }
        } else {
          // Friction eases the throw down into the idle drift, in the direction of the throw.
          const rest = st.still ? 0 : DRIFT * (st.v > 0 ? 1 : -1);
          st.v = rest + (st.v - rest) * Math.exp(-dt / 0.75);
          st.a += st.v * dt;
        }
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf || !seen || !live) return;
      if (calm()) {
        if (st.to !== null) st.a = st.to;
        draw();
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    wake.current = start;

    const tex = posters.map(() => gl.createTexture());
    const load = async () => {
      const face = getComputedStyle(root).getPropertyValue("--font-display");
      await Promise.all([500, 800].map((w) => document.fonts.load(`${w} 40px ${face}`))).catch(
        () => {},
      );
      await Promise.all(
        posters.map(async (p, i) => {
          let img: HTMLImageElement | undefined;
          if (p.photo) {
            img = new Image();
            img.src = `/sections/project-stack/${p.photo}.webp`;
            await img.decode().catch(() => {
              img = undefined;
            });
          }
          if (live) upload(gl, tex[i], paintPoster(p, root, img));
        }),
      );
      if (!live) return;
      size();
      if (!calm()) st.v = -1.5;
      setState("on");
      start();
    };
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      draw();
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) start();
      else stop();
    });
    load().then(() => live && io.observe(cv));
    return () => {
      live = false;
      stop();
      ro.disconnect();
      io.disconnect();
      for (const t of tex) gl.deleteTexture(t);
    };
  }, []);

  /** The spot on the wall that was grabbed stays under the pointer, wherever it is dragged. */
  const grab = useRef({ at: 0, t: 0 });
  const under = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return angleAt(e.clientX - r.left - r.width / 2, r.width);
  };
  const down = (e: PointerEvent<HTMLElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const st = m.current;
    st.held = true;
    st.to = null;
    st.v = 0;
    grab.current = { at: under(e), t: e.timeStamp };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const st = m.current;
    if (!st.held) return;
    const a = under(e);
    const d = a - grab.current.at;
    const dt = Math.max(e.timeStamp - grab.current.t, 1) / 1000;
    st.a += d;
    st.v = st.v * 0.6 + (d / dt) * 0.4;
    grab.current = { at: a, t: e.timeStamp };
    if (calm()) wake.current();
  };
  const up = (e: PointerEvent<HTMLElement>) => {
    const st = m.current;
    if (!st.held) return;
    st.held = false;
    if (e.timeStamp - grab.current.t > 90) st.v = 0;
    st.v = Math.max(-7, Math.min(7, st.v));
  };
  const key = useCallback((e: KeyboardEvent<HTMLElement>) => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const st = m.current;
    const { step } = room(e.currentTarget.clientWidth);
    const here = Math.round(-(st.to ?? st.a) / step);
    st.to = -(here + by) * step;
    wake.current();
  }, []);

  return (
    <>
      <div
        className={s.room}
        data-state={state}
        role="slider"
        tabIndex={0}
        aria-label="Turn the wall of posters"
        aria-orientation="horizontal"
        aria-valuemin={1}
        aria-valuemax={posters.length}
        aria-valuenow={front + 1}
        aria-valuetext={posters[front].name}
        onKeyDown={key}
        onFocus={(e) => {
          m.current.still = e.currentTarget.matches(":focus-visible");
          setFront(m.current.front);
        }}
        onBlur={() => {
          m.current.still = false;
          m.current.to = null;
        }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <canvas ref={canvas} className={s.canvas} />
      </div>
      <ul className={state === "off" ? s.list : s.hidden}>
        {posters.map((p) => (
          <li key={p.name}>{p.name}</li>
        ))}
      </ul>
    </>
  );
}
