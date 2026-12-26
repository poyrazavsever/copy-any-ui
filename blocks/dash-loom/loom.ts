import { type Cloth, fullDay, picksIn, projects } from "./data";
import { fragment, vertex } from "./shader";

export const pad = 26;
export const dayRows = 18;
export const rows = 5 * dayRows - 2;
const stride = 100;

export type Loom = ReturnType<typeof loom>;

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function loom(canvas: HTMLCanvasElement, shuttle: HTMLElement, first: Cloth, week: number) {
  const found = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!found) return;
  const gl: WebGLRenderingContext = found;
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const sh = gl.createShader(kind);
    if (!sh) return;
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return;
    gl.attachShader(program, sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, "at"), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
    [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    size: u("u_size"),
    sharp: u("u_sharp"),
    pad: u("u_pad"),
    row: u("u_row"),
    gap: u("u_gap"),
    ends: u("u_ends"),
    top: u("u_top"),
    week: u("u_week"),
    lay: u("u_lay"),
    beat: u("u_beat"),
    fresh: u("u_fresh"),
    lift: u("u_lift"),
    dim: u("u_dim"),
  };
  const look = getComputedStyle(canvas);
  const rgb = (name: string) => {
    const h = look.getPropertyValue(name).trim();
    return [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16) / 255);
  };
  gl.uniform3fv(
    u("u_yarn"),
    projects.flatMap((p) => rgb(p.yarn)),
  );
  gl.uniform3fv(u("u_warp"), rgb("--sec-warp"));
  gl.uniform3fv(u("u_page"), rgb("--sec-bg"));

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let cloth = first;
  let now = week;
  let top = week * stride;
  const scroll = { from: top, to: top, t: 1 };
  const lay = [1, 1, 1, 1, 1];
  const beat = [0, 0, 0, 0, 0];
  const lift = projects.map(() => 0);
  const speed = projects.map(() => 0);
  const goal = projects.map(() => 0);
  let dim = 0;
  let wantDim = 0;
  let weave = 99;
  const fresh = { person: -1, from: 0, to: 0, t: 1, project: 0 };
  let w = 0;
  let h = 0;
  let sharp = 1;
  let frame = 0;
  let last = 0;
  let seen = true;
  let alive = true;

  function fill() {
    const data = new Uint8Array(5 * 4 * stride);
    cloth.forEach((people, wk) => {
      people.forEach((list, person) => {
        list.forEach((cell, day) => {
          let r = wk * stride + day * dayRows;
          for (const bit of cell)
            for (let i = 0; i < bit.picks; i++) data[r++ * 5 + person] = bit.project + 1;
        });
      });
    });
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.LUMINANCE,
      5,
      4 * stride,
      0,
      gl.LUMINANCE,
      gl.UNSIGNED_BYTE,
      data,
    );
  }

  const rowHeight = () => (h - 2 * pad) / rows;

  function draw() {
    if (!w || !alive) return;
    gl.uniform2f(at.size, w, h);
    gl.uniform1f(at.sharp, sharp);
    gl.uniform1f(at.pad, pad);
    gl.uniform1f(at.row, rowHeight());
    const gap = w < 520 ? 6 : 12;
    gl.uniform1f(at.gap, gap);
    gl.uniform1f(
      at.ends,
      Math.max(9, Math.round((w - 4 * gap) / 5 / Math.max(5.5, rowHeight() * 1.05))),
    );
    gl.uniform1f(at.top, top);
    gl.uniform1f(at.week, now);
    gl.uniform1fv(at.lay, lay);
    gl.uniform1fv(at.beat, beat);
    gl.uniform4f(at.fresh, fresh.person, fresh.from, fresh.to, fresh.t);
    gl.uniform1fv(at.lift, lift);
    gl.uniform1f(at.dim, dim);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function carry(x: number, y: number, show: boolean, flip: boolean) {
    shuttle.style.opacity = show ? "1" : "0";
    if (show)
      shuttle.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scaleX(${flip ? -1 : 1})`;
  }

  function step(t: number) {
    frame = 0;
    const dt = Math.min(0.04, (t - last) / 1000 || 0.016);
    last = t;
    let again = false;

    if (scroll.t < 1) {
      scroll.t = Math.min(1, scroll.t + dt / 0.55);
      top = scroll.from + (scroll.to - scroll.from) * ease(scroll.t);
      again = true;
    }

    // The shuttle: one flight for each day, there and back, then the reed beats the picks in.
    if (weave < 5.9) {
      weave += dt / 0.31;
      let flying = false;
      for (let d = 0; d < 5; d++) {
        const has = cloth[now].some((list) => list[d].length > 0);
        const f = Math.max(0, Math.min(1, weave - d));
        lay[d] = has ? f : 1;
        const since = weave - d - 0.95;
        beat[d] = since < 0 ? 1 : Math.exp(-since * 4.2) * Math.cos(since * 9);
        if (has && f > 0 && f < 1) {
          const y = pad + (d * dayRows + fullDay / 2) * rowHeight();
          const back = d % 2 === 1;
          const x = (back ? 1 - f * 1.12 : f * 1.12) * w;
          carry(x, y, true, back);
          flying = true;
        }
      }
      if (!flying) carry(0, 0, false, false);
      if (weave >= 5.9) {
        lay.fill(1);
        beat.fill(0);
      }
      again = true;
    }

    if (fresh.t < 1) {
      const n = fresh.to - fresh.from + 1;
      fresh.t = Math.min(1, fresh.t + dt / Math.min(1.4, 0.34 * n));
      const gap = w < 520 ? 6 : 12;
      const wide = (w - 4 * gap) / 5;
      const k = fresh.t * n;
      const r = Math.min(n - 1, Math.floor(k));
      const x = (fresh.from + r) % 2 ? k - r : 1 - (k - r);
      carry(
        fresh.person * (wide + gap) + x * wide,
        pad + (fresh.from + r + 0.5 - top) * rowHeight(),
        fresh.t < 1,
        (fresh.from + r) % 2 === 0,
      );
      if (fresh.t >= 1) fresh.person = -1;
      again = true;
    }

    // Yarn has some spring in it.
    for (let i = 0; i < lift.length; i++) {
      if (Math.abs(goal[i] - lift[i]) + Math.abs(speed[i]) < 0.002) {
        lift[i] = goal[i];
        continue;
      }
      for (let k = 0; k < 2; k++) {
        speed[i] += ((goal[i] - lift[i]) * 260 - speed[i] * 19) * (dt / 2);
        lift[i] += speed[i] * (dt / 2);
      }
      again = true;
    }
    if (Math.abs(wantDim - dim) > 0.003) {
      dim += (wantDim - dim) * (1 - Math.exp(-dt * 11));
      again = true;
    } else dim = wantDim;

    draw();
    if (again && seen) wake();
  }

  function wake() {
    if (!frame && seen && alive) {
      if (performance.now() - last > 60) last = performance.now() - 16;
      frame = requestAnimationFrame(step);
    }
  }

  function finish() {
    scroll.t = 1;
    top = scroll.to;
    weave = 99;
    lay.fill(1);
    beat.fill(0);
    fresh.t = 1;
    fresh.person = -1;
    goal.forEach((g, i) => {
      lift[i] = g;
      speed[i] = 0;
    });
    dim = wantDim;
    carry(0, 0, false, false);
    draw();
  }

  const size = new ResizeObserver(() => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    sharp = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * sharp);
    canvas.height = Math.round(h * sharp);
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  });
  size.observe(canvas);
  const eye = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    wake();
  });
  eye.observe(canvas);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    alive = false;
    canvas.style.opacity = "0";
  });
  fill();
  draw();

  let hinting = 0;

  return {
    /** Lifts one yarn for a moment, unless somebody is already at it. */
    hint(project: number) {
      if (calm.matches || goal.some(Boolean)) return;
      goal[project] = 1;
      wake();
      hinting = window.setTimeout(() => {
        goal[project] = 0;
        wake();
      }, 750);
    },
    lift(project: number, dimmed = true) {
      clearTimeout(hinting);
      goal.forEach((_, i) => {
        goal[i] = i === project ? 1 : 0;
      });
      wantDim = project >= 0 && dimmed ? 1 : 0;
      if (calm.matches) finish();
      else wake();
    },
    turnTo(next: number) {
      if (next === now) return;
      now = next;
      Object.assign(scroll, { from: top, to: next * stride, t: 0 });
      weave = -1.1;
      lay.fill(0);
      beat.fill(1);
      fresh.t = 1;
      fresh.person = -1;
      if (calm.matches) finish();
      else wake();
    },
    /** New cloth. With `where`, the last picks of that day are woven in one by one. */
    weave(next: Cloth, where?: { week: number; person: number; day: number; picks: number }) {
      cloth = next;
      fill();
      if (where) {
        const end =
          where.week * stride +
          where.day * dayRows +
          picksIn(next[where.week][where.person][where.day]);
        Object.assign(fresh, { person: where.person, from: end - where.picks, to: end - 1, t: 0 });
      }
      if (calm.matches || !where) finish();
      else wake();
    },
    stop() {
      alive = false;
      clearTimeout(hinting);
      cancelAnimationFrame(frame);
      size.disconnect();
      eye.disconnect();
    },
  };
}
