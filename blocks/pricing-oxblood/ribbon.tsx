"use client";

import { useEffect, useRef, useState } from "react";
import s from "./pricing-oxblood.module.css";

const COLS = 5;
const ROWS = 17;
const WIDTH = 56;
const LENGTH = 132;
const SEG_X = WIDTH / (COLS - 1);
const SEG_Y = LENGTH / (ROWS - 1);
const VIEW = { w: 260, h: 220 };
const LEFT = (VIEW.w - WIDTH) / 2;
const STEP = 1 / 120;

const vertex = `attribute vec3 p; attribute vec3 n; attribute vec2 t; varying vec3 vn; varying vec2 vt;
void main(){ vn=n; vt=t; gl_Position=vec4(p.x/${VIEW.w / 2}.0-1.0, 1.0-p.y/${VIEW.h / 2}.0, -p.z/400.0, 1.0); }`;
const fragment = `precision mediump float; uniform sampler2D face; varying vec3 vn; varying vec2 vt;
void main(){ vec4 c=texture2D(face,vt); vec3 n=normalize(vn); if(n.z<0.0) n=-n;
float light=dot(n,normalize(vec3(-0.45,-0.35,0.82))); float sheen=pow(max(light,0.0),18.0);
gl_FragColor=vec4(c.rgb*(0.42+0.7*light)+c.a*0.07*sheen,c.a); }`;

type Cloth = { set: (down: boolean) => void; push: (x: number, y: number, vx: number) => void };

/** The printed side: plain colour, a pinked lower edge and the saving. */
function paintFace(colour: string, ink: string, family: string, label: string) {
  const k = 4;
  const c = document.createElement("canvas");
  c.width = WIDTH * k;
  c.height = LENGTH * k;
  const g = c.getContext("2d");
  if (!g) return c;
  g.scale(k, k);
  g.fillStyle = colour;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(WIDTH, 0);
  g.lineTo(WIDTH, LENGTH);
  const teeth = 7;
  for (let i = 0; i < teeth; i++) {
    const w = WIDTH / teeth;
    g.lineTo(WIDTH - w * (i + 0.5), LENGTH - 7);
    g.lineTo(WIDTH - w * (i + 1), LENGTH);
  }
  g.closePath();
  g.fill();
  g.fillStyle = ink;
  g.textAlign = "center";
  g.font = `600 23px ${family}`;
  g.fillText(label, WIDTH / 2, LENGTH - 25);
  return c;
}

function startCloth(
  canvas: HTMLCanvasElement,
  label: string,
): (Cloth & { stop: () => void }) | null {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = VIEW.w * ratio;
  canvas.height = VIEW.h * ratio;
  gl.viewport(0, 0, canvas.width, canvas.height);

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);

  const css = getComputedStyle(canvas);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    paintFace(
      css.getPropertyValue("--ox-hot"),
      css.getPropertyValue("--ox-hot-fg"),
      css.fontFamily,
      label,
    ),
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const count = COLS * ROWS;
  const pos = new Float32Array(count * 3);
  const old = new Float32Array(count * 3);
  const data = new Float32Array(count * 8);
  const index: number[] = [];
  const links: [number, number, number, number][] = [];
  const at = (c: number, r: number) => r * COLS + c;
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const i = at(c, r);
      data[i * 8 + 6] = c / (COLS - 1);
      data[i * 8 + 7] = r / (ROWS - 1);
      if (c < COLS - 1) links.push([i, at(c + 1, r), SEG_X, 1]);
      if (r < ROWS - 1) links.push([i, at(c, r + 1), SEG_Y, 1]);
      if (c < COLS - 1 && r < ROWS - 1) {
        const d = Math.hypot(SEG_X, SEG_Y);
        links.push([i, at(c + 1, r + 1), d, 0.7], [at(c + 1, r), at(c, r + 1), d, 0.7]);
        index.push(i, at(c + 1, r), at(c, r + 1), at(c + 1, r), at(c + 1, r + 1), at(c, r + 1));
      }
      if (c < COLS - 2) links.push([i, at(c + 2, r), SEG_X * 2, 0.25]);
      if (r < ROWS - 2) links.push([i, at(c, r + 2), SEG_Y * 2, 0.08]);
    }

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (const [name, size, offset] of [
    ["p", 3, 0],
    ["n", 3, 12],
    ["t", 2, 24],
  ] as const) {
    const place = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, size, gl.FLOAT, false, 32, offset);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);

  let feed = 0;
  let speed = 0;
  let down = false;
  let gust = 0;
  let time = 0;
  let quiet = 0;

  // A row still on the roll sits straight above the slot; once fed out it is free cloth.
  const rowTop = (r: number) => feed * LENGTH - (ROWS - 1 - r) * SEG_Y - 2;
  const held = (r: number) => r === 0 || rowTop(r) <= 0;
  const hold = () => {
    for (let r = 0; r < ROWS; r++) {
      if (!held(r)) continue;
      for (let c = 0; c < COLS; c++) {
        const i = at(c, r) * 3;
        pos[i] = old[i] = LEFT + c * SEG_X;
        pos[i + 1] = old[i + 1] = rowTop(r);
        pos[i + 2] = old[i + 2] = Math.sin((c / (COLS - 1)) * Math.PI * 1.5) * 2.4;
      }
    }
  };
  hold();

  const step = () => {
    time += STEP;
    if (down && feed < 1) {
      speed += 13 * STEP;
      feed = Math.min(1, feed + speed * STEP);
      if (feed === 1) {
        speed = 0;
        gust = Math.max(gust, 1);
      }
    } else if (!down && feed > 0) {
      speed += (-3.4 - speed) * 0.05;
      feed = Math.max(0, feed + speed * STEP);
    }
    gust *= 0.991;
    const sway = Math.sin(time * 5.1) * 900 * gust;
    let energy = 0;
    for (let r = 0; r < ROWS; r++) {
      if (held(r)) continue;
      const free = r / (ROWS - 1);
      for (let c = 0; c < COLS; c++) {
        const i = at(c, r) * 3;
        const flutter = Math.sin(time * 9 - r * 0.62 + c * 0.7) * 1500 * gust * free;
        const force = [sway * free, 1500, flutter];
        for (let k = 0; k < 3; k++) {
          const v = (pos[i + k] - old[i + k]) * 0.9925;
          old[i + k] = pos[i + k];
          pos[i + k] += v + force[k] * STEP * STEP;
          energy += Math.abs(v);
        }
      }
    }
    hold();
    for (let n = 0; n < 9; n++) {
      for (const [a, b, rest, stiff] of links) {
        const i = a * 3;
        const j = b * 3;
        const fa = held((a / COLS) | 0) ? 0 : 1;
        const fb = held((b / COLS) | 0) ? 0 : 1;
        if (!fa && !fb) continue;
        const dx = pos[j] - pos[i];
        const dy = pos[j + 1] - pos[i + 1];
        const dz = pos[j + 2] - pos[i + 2];
        const d = Math.hypot(dx, dy, dz) || 0.001;
        const m = (((d - rest) / d) * stiff) / (fa + fb);
        pos[i] += dx * m * fa;
        pos[i + 1] += dy * m * fa;
        pos[i + 2] += dz * m * fa;
        pos[j] -= dx * m * fb;
        pos[j + 1] -= dy * m * fb;
        pos[j + 2] -= dz * m * fb;
      }
    }
    quiet = energy < 0.35 && gust < 0.01 && (feed === 1 || feed === 0) ? quiet + 1 : 0;
  };

  const draw = () => {
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const i = at(c, r);
        const l = at(Math.max(0, c - 1), r) * 3;
        const e = at(Math.min(COLS - 1, c + 1), r) * 3;
        const u = at(c, Math.max(0, r - 1)) * 3;
        const d = at(c, Math.min(ROWS - 1, r + 1)) * 3;
        const ax = pos[e] - pos[l];
        const ay = pos[e + 1] - pos[l + 1];
        const az = pos[e + 2] - pos[l + 2];
        const bx = pos[d] - pos[u];
        const by = pos[d + 1] - pos[u + 1];
        const bz = pos[d + 2] - pos[u + 2];
        const o = i * 8;
        data[o] = pos[i * 3];
        data[o + 1] = pos[i * 3 + 1];
        data[o + 2] = pos[i * 3 + 2];
        data[o + 3] = ay * bz - az * by;
        data[o + 4] = az * bx - ax * bz;
        data[o + 5] = ax * by - ay * bx;
      }
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
  };

  let frame = 0;
  let last = 0;
  let spare = 0;
  let visible = true;
  const tick = (now: number) => {
    spare += Math.min(0.05, (now - last) / 1000);
    last = now;
    while (spare >= STEP) {
      step();
      spare -= STEP;
    }
    draw();
    frame = visible && quiet < 30 ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    quiet = 0;
    if (frame || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) wake();
  });
  io.observe(canvas);
  draw();

  return {
    set(next) {
      if (next !== down) speed = 0;
      down = next;
      wake();
    },
    push(x, y, vx) {
      let hit = false;
      for (let i = 0; i < count; i++) {
        if (held((i / COLS) | 0)) continue;
        const near = 1 - Math.hypot(pos[i * 3] - x, pos[i * 3 + 1] - y) / 46;
        if (near <= 0) continue;
        hit = true;
        old[i * 3] -= vx * near * 0.075;
        old[i * 3 + 2] += Math.abs(vx) * near * 0.06;
      }
      if (hit) wake();
    },
    stop() {
      io.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}

/** A strip of cloth that is let out of the card's band. Brush it with the pointer and it swings. */
export function Ribbon({ down, label }: { down: boolean; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const cloth = useRef<Cloth>(null);
  const wanted = useRef(down);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    wanted.current = down;
    cloth.current?.set(down);
  }, [down]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFlat(true);
      return;
    }
    let made: ReturnType<typeof startCloth> = null;
    let gone = false;
    let lastX = 0;
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const scale = box.width / VIEW.w || 1;
      const x = (e.clientX - box.left) / scale;
      const vx = Math.max(-26, Math.min(26, x - lastX));
      lastX = x;
      made?.push(x, (e.clientY - box.top) / scale, vx);
    };
    const card = el.closest("article");
    document.fonts.load(`600 23px ${getComputedStyle(el).fontFamily}`, label).finally(() => {
      if (gone) return;
      made = startCloth(el, label);
      if (!made) {
        setFlat(true);
        return;
      }
      cloth.current = made;
      made.set(wanted.current);
      card?.addEventListener("pointermove", move);
    });
    return () => {
      gone = true;
      made?.stop();
      cloth.current = null;
      card?.removeEventListener("pointermove", move);
    };
  }, [label]);

  return (
    <>
      {!flat && (
        <span aria-hidden="true">
          <canvas ref={canvas} className={s.cloth} />
        </span>
      )}
      {flat && (
        <span className={s.flat} data-down={down || undefined} aria-hidden="true">
          {label}
        </span>
      )}
    </>
  );
}
