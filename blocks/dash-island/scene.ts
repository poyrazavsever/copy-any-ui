import { HIGH, heightAt, type Land, loadLand, RISE, SLAB, WIDE, woods } from "./land";
import * as glsl from "./shaders";

/**
 * Draws the island and nothing else: no library, one canvas, painted only while something moves.
 * The eye is described by five numbers; each follows its goal, so a new choice can come at any time.
 */

type Eye = { x: number; y: number; z: number; far: number; yaw: number; pitch: number };
export type Box = { x: number; y: number; w: number; h: number };
export type Spot = { x: number; y: number; hidden: boolean };

const LENS = 0.3;
const REST: Eye = { x: 0, y: 0.03, z: 0.02, far: 1, yaw: 0, pitch: 0.92 };
const MAP = 1.5;

const program = (gl: WebGL2RenderingContext, vertex: string, fragment: string) => {
  const p = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) throw new Error("no shader");
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(p, shader);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(p) || "The island could not be drawn");
  const seen = new Map<string, WebGLUniformLocation | null>();
  return {
    use: () => gl.useProgram(p),
    at: (name: string) => {
      if (!seen.has(name)) seen.set(name, gl.getUniformLocation(p, name));
      return seen.get(name) ?? null;
    },
  };
};

const shape = (gl: WebGL2RenderingContext, data: Float32Array, sizes: number[]) => {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const stride = sizes.reduce((a, b) => a + b) * 4;
  let from = 0;
  sizes.forEach((n, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, from);
    from += n * 4;
  });
  return vao;
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);

export type Scene = Awaited<ReturnType<typeof makeScene>>;

export async function makeScene(
  canvas: HTMLCanvasElement,
  src: string,
  colour: string,
  calm: boolean,
  painted: () => void,
) {
  const context = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
  if (!context) throw new Error("no WebGL");
  const gl = context;
  const land: Land = await loadLand(src);

  const ground = program(gl, glsl.groundVertex, glsl.groundFragment);
  const wall = program(gl, glsl.wallVertex, glsl.wallFragment);
  const shade = program(gl, glsl.shadeVertex, glsl.shadeFragment);
  const line = program(gl, glsl.pathVertex, glsl.pathFragment);

  const groundShape = shape(gl, land.ground, [3]);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, land.index, gl.STATIC_DRAW);
  const wallShape = shape(gl, land.wall, [3, 2]);
  const shadeShape = shape(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [2]);

  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const picture = (unit: number, repeat: boolean, mips: boolean, fill: () => void) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    fill();
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
    );
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  };
  const bytes = gl.UNSIGNED_BYTE;
  picture(0, false, true, () =>
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, WIDE, HIGH, 0, gl.RGBA, bytes, land.skin),
  );
  picture(1, false, false, () =>
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, WIDE, HIGH, 0, gl.RED, gl.FLOAT, land.height),
  );
  picture(2, true, true, () =>
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, bytes, woods()),
  );
  picture(3, false, false, () =>
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, WIDE, HIGH, 0, gl.RED, bytes, land.shade),
  );

  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const lime = [1, 3, 5].map((i) => Number.parseInt(colour.slice(i, i + 2), 16) / 255);
  const eye: Eye = { ...REST };
  const goal: Eye = { ...REST };
  const hole: Box = { x: 0, y: 0, w: 1, h: 1 };
  const holeGoal: Box = { ...hole };
  const matrix = new Float32Array(16);
  let place = [0, 0, 0];
  let path: { vao: WebGLVertexArrayObject; count: number; points: number[][] } | null = null;
  let shown = 0;
  let drawing = 0;
  let onDraw: (at: number) => void = () => {};
  let held = false;
  let spin = 0;
  let frame = 0;
  let then = 0;
  let seen = true;
  let flat = false;
  let ratio = 1;
  let placed = false;
  let slow = 0;

  /** Looks at the target from the side, and moves the picture so the target sits in the free area. */
  function aim() {
    const { width, height } = canvas;
    const [cy, sy, cp, sp] = [
      Math.cos(eye.yaw),
      Math.sin(eye.yaw),
      Math.cos(eye.pitch),
      Math.sin(eye.pitch),
    ];
    // How far the eye must be so that 2.9 units fill the free area, whichever side is the tight one.
    const fit = Math.max(
      (2.95 * height) / (hole.w * ratio),
      (1.8 * height * (sp * 0.75 + 0.25)) / (hole.h * ratio),
    );
    const far = (eye.far * fit) / (2 * LENS);
    const back = [sy * cp, sp, cy * cp];
    place = [eye.x + back[0] * far, eye.y + back[1] * far, eye.z + back[2] * far];
    const right = [cy, 0, -sy];
    const up = [-sy * sp, cp, -cy * sp];
    const f = 1 / LENS;
    const a = (f * height) / width;
    const [near, end] = [far * 0.2, far * 3];
    const [c, d] = [(end + near) / (near - end), (2 * end * near) / (near - end)];
    const sx = ((hole.x + hole.w / 2) * ratio * 2) / width - 1;
    const sz = 1 - ((hole.y + hole.h / 2) * ratio * 2) / height;
    const dot = (v: number[]) => -(v[0] * place[0] + v[1] * place[1] + v[2] * place[2]);
    const rows = [
      [...right, dot(right)],
      [...up, dot(up)],
      [...back, dot(back)],
    ];
    for (let k = 0; k < 4; k++) {
      const [r, u, b] = [rows[0][k], rows[1][k], rows[2][k]];
      matrix[k * 4] = a * r - sx * b;
      matrix[k * 4 + 1] = f * u - sz * b;
      matrix[k * 4 + 2] = c * b + (k === 3 ? d : 0);
      matrix[k * 4 + 3] = -b;
    }
  }

  function paint() {
    aim();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // The sun belongs to the room, not to the island: turn the island and the light moves over it.
    const turn = eye.yaw - 2.25;
    const low = 0.6;
    const sun = [
      Math.sin(turn) * Math.cos(low),
      Math.sin(low),
      Math.cos(turn) * Math.cos(low),
    ] as const;

    gl.enable(gl.BLEND);
    gl.depthMask(false);
    shade.use();
    gl.uniformMatrix4fv(shade.at("view"), false, matrix);
    gl.uniform1i(shade.at("shade"), 3);
    gl.uniform3f(shade.at("drop"), -sun[0] * 0.13, -SLAB - 0.13, -sun[2] * 0.13);
    gl.bindVertexArray(shadeShape);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.depthMask(true);
    gl.disable(gl.BLEND);

    wall.use();
    gl.uniformMatrix4fv(wall.at("view"), false, matrix);
    gl.uniform1i(wall.at("woods"), 2);
    gl.uniform3f(wall.at("sun"), ...sun);
    gl.uniform1f(wall.at("slab"), SLAB);
    gl.bindVertexArray(wallShape);
    gl.drawArrays(gl.TRIANGLES, 0, land.wall.length / 5);

    ground.use();
    gl.uniformMatrix4fv(ground.at("view"), false, matrix);
    gl.uniform1i(ground.at("skin"), 0);
    gl.uniform1i(ground.at("field"), 1);
    gl.uniform1i(ground.at("woods"), 2);
    gl.uniform3f(ground.at("sun"), ...sun);
    gl.uniform3f(ground.at("eye"), place[0], place[1], place[2]);
    gl.uniform1f(ground.at("rise"), RISE);
    gl.bindVertexArray(groundShape);
    gl.drawElements(gl.TRIANGLES, land.index.length, gl.UNSIGNED_INT, 0);

    if (path) {
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      line.use();
      gl.uniformMatrix4fv(line.at("view"), false, matrix);
      gl.uniform2f(line.at("size"), canvas.width, canvas.height);
      gl.uniform1f(line.at("shown"), shown);
      gl.bindVertexArray(path.vao);
      // Behind a ridge the path is only hinted at.
      for (const [test, wide, faint, tint] of [
        [gl.ALWAYS, 3, 0.34, lime],
        [gl.LEQUAL, 7.5, 0.35, [0.05, 0.1, 0.03]],
        [gl.LEQUAL, 4.2, 1, lime],
      ] as const) {
        gl.depthFunc(test);
        gl.uniform1f(line.at("wide"), wide * ratio);
        gl.uniform1f(line.at("faint"), faint);
        gl.uniform3f(line.at("colour"), tint[0], tint[1], tint[2]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, path.count);
      }
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    painted();
  }

  function step(now: number) {
    frame = 0;
    const dt = Math.min(0.05, (now - then) / 1000 || 0.016);
    // A weak graphics card gets fewer pixels rather than fewer frames.
    slow = now - then > 45 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 5 && ratio > 0.5) {
      ratio *= 0.75;
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      slow = 0;
    }
    then = now;
    let moving = held;
    if (!held && Math.abs(spin) > 0.002) {
      goal.yaw += spin * dt;
      eye.yaw += spin * dt;
      spin *= Math.exp(-dt * 2.4);
      moving = true;
    }
    const follow = calm ? 1 : 1 - Math.exp(-dt * (held ? 22 : 3.6));
    for (const key of ["x", "y", "z", "far", "yaw", "pitch"] as const) {
      const gap = goal[key] - eye[key];
      eye[key] += gap * follow;
      if (Math.abs(gap) > 0.0004) moving = true;
      else eye[key] = goal[key];
    }
    for (const key of ["x", "y", "w", "h"] as const) {
      const gap = holeGoal[key] - hole[key];
      hole[key] += gap * follow;
      if (Math.abs(gap) > 0.3) moving = true;
      else hole[key] = holeGoal[key];
    }
    if (drawing < 1 && path) {
      drawing = calm ? 1 : Math.min(1, drawing + dt / 2.8);
      shown = ease(drawing);
      onDraw(shown);
      moving = true;
    }
    paint();
    if (moving && seen) wake();
  }

  function wake() {
    if (!frame && seen) {
      frame = requestAnimationFrame(step);
    }
  }
  const start = () => {
    if (!frame) then = performance.now();
    wake();
  };

  const spot = (x: number, y: number, z: number): Spot => {
    const m = matrix;
    const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    const px = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w;
    const py = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
    // Is there a mountain between this place and the eye?
    let hidden = false;
    for (let t = 0.02; t < 0.4 && !hidden; t += 0.016) {
      const l = Math.hypot(place[0] - x, place[1] - y, place[2] - z);
      const k = t / l;
      const q = y + 0.012 + (place[1] - y) * k;
      hidden = heightAt(land.height, x + (place[0] - x) * k, z + (place[2] - z) * k) * RISE > q;
    }
    return {
      x: (((px + 1) / 2) * canvas.width) / ratio,
      y: (((1 - py) / 2) * canvas.height) / ratio,
      hidden,
    };
  };

  return {
    size(w: number, h: number, free: Box) {
      ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (w * h)));
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      Object.assign(holeGoal, free);
      if (!placed) Object.assign(hole, free);
      placed = true;
      if (frame) cancelAnimationFrame(frame);
      then = performance.now();
      step(then);
    },
    /** Lays a new path on the ground and draws it from its start. */
    walk(points: [number, number][], tell: (at: number) => void) {
      const fine: number[][] = [];
      const last = points.length - 1;
      for (let i = 0; i <= last * 4; i++) {
        const k = Math.min(last - 1, Math.floor(i / 4));
        const f = i / 4 - k;
        const x = points[k][0] + (points[k + 1][0] - points[k][0]) * f;
        const z = points[k][1] + (points[k + 1][1] - points[k][1]) * f;
        fine.push([x, heightAt(land.height, x, z) * RISE + 0.0035, z]);
      }
      const data: number[] = [];
      fine.forEach((p, i) => {
        const a = fine[Math.max(0, i - 1)];
        const b = fine[Math.min(fine.length - 1, i + 1)];
        for (const side of [-1, 1]) data.push(...p, ...a, ...b, side, i / (fine.length - 1));
      });
      if (path) gl.deleteVertexArray(path.vao);
      path = {
        vao: shape(gl, new Float32Array(data), [3, 3, 3, 2]),
        count: fine.length * 2,
        points: fine,
      };
      drawing = 0;
      shown = 0;
      onDraw = tell;
      start();
    },
    /** Where a part of the current path is on the screen. */
    along(at: number) {
      if (!path) return null;
      const i = Math.round(at * (path.points.length - 1));
      return spot(path.points[i][0], path.points[i][1], path.points[i][2]);
    },
    on: (x: number, z: number) => spot(x, heightAt(land.height, x, z) * RISE, z),
    /** Brings a round piece of ground into the middle. */
    look(x: number, z: number, radius: number, yaw: number) {
      spin = 0;
      const turn = Math.PI * 2;
      Object.assign(goal, {
        x,
        z,
        y: heightAt(land.height, x, z) * RISE * 0.6,
        far: radius / (flat ? 1.15 : 1.5),
        // The short way round.
        yaw: yaw + Math.round((eye.yaw - yaw) / turn) * turn,
        pitch: flat ? MAP : 0.74,
      });
      start();
    },
    whole() {
      spin = 0;
      const turn = Math.PI * 2;
      Object.assign(goal, REST, {
        yaw: Math.round(eye.yaw / turn) * turn,
        pitch: flat ? MAP : REST.pitch,
      });
      start();
    },
    flat(on: boolean) {
      flat = on;
      goal.pitch = on ? MAP : 0.8;
      start();
    },
    zoom(by: number) {
      goal.far = Math.min(1.25, Math.max(0.22, goal.far * by));
      start();
    },
    turn(by: number) {
      spin = 0;
      goal.yaw += by;
      start();
    },
    grab() {
      held = true;
      spin = 0;
      goal.yaw = eye.yaw;
      goal.pitch = eye.pitch;
      start();
    },
    drag(dx: number, dy: number) {
      goal.yaw -= dx * 0.0062;
      if (!flat) goal.pitch = Math.min(1.35, Math.max(0.36, goal.pitch + dy * 0.005));
      start();
    },
    drop(speed: number) {
      held = false;
      spin = calm ? 0 : Math.max(-5, Math.min(5, -speed * 0.0062));
      start();
    },
    show(on: boolean) {
      seen = on;
      if (on) start();
    },
    end() {
      cancelAnimationFrame(frame);
      seen = false;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
