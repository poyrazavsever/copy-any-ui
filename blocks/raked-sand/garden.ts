import { aside, flow, type Grid, type Layout, letters, quiet, type Word } from "./field";
import { cover, ground, picture, rakeFragment, rakeVertex, rock, wind } from "./shaders";

/** Everything the sand needs to know about the page. Colours are 0 to 1. */
export type Scene = Layout & {
  words: Word[];
  font: string;
  spacing: string;
  fontSize: number;
  colors: Record<"sand" | "light" | "shade" | "basalt", [number, number, number]>;
};

/** How long marks stay untouched and how long the wind then needs, in seconds. */
const REST = 9;
const WEAR = 13;
const TINES = 7;
const STEP = 0.25;
const REACH = TINES / 2 + 1;

type Target = { texture: WebGLTexture; frame: WebGLFramebuffer; width: number; height: number };
type Program = { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };

const soon = () => new Promise((done) => setTimeout(done, 20));

/** Returns undefined when this browser or graphics chip cannot do it; the still picture stays. */
export async function createGarden(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return undefined;
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float"))
    return undefined;

  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const link = (vertex: string, fragment: string) => {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) continue;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    return program;
  };
  const linked = [
    link(cover, ground),
    link(cover, rock),
    link(cover, picture),
    link(cover, wind),
    link(rakeVertex, rakeFragment),
  ];
  if (parallel)
    while (
      !gl.isContextLost() &&
      !linked.every((p) => gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR))
    )
      await soon();
  if (gl.isContextLost() || !linked.every((p) => gl.getProgramParameter(p, gl.LINK_STATUS)))
    return undefined;
  const [groundPass, rockPass, picturePass, windPass, rakePass] = linked.map((program): Program => {
    const known = new Map<string, WebGLUniformLocation | null>();
    return {
      program,
      at: (name) => {
        if (!known.has(name)) known.set(name, gl.getUniformLocation(program, name));
        return known.get(name) ?? null;
      },
    };
  });

  const empty = gl.createVertexArray();
  const strip = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(strip);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const place = gl.getAttribLocation(rakePass.program, "at");
  gl.enableVertexAttribArray(place);
  gl.vertexAttribPointer(place, 4, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  let scene: Scene | undefined;
  let ratio = 1;
  let made: { base: Target; stone: Target; marks: Target; spare: Target } | undefined;
  let groove = 1.4;

  const target = (width: number, height: number, half: boolean): Target => {
    const texture = gl.createTexture();
    const frame = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, half ? gl.RGBA16F : gl.RGBA8, width, height);
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { texture, frame, width, height };
  };
  const free = (t: Target) => {
    gl.deleteTexture(t.texture);
    gl.deleteFramebuffer(t.frame);
  };
  const upload = (grid: Grid) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R32F, grid.width, grid.height);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, grid.width, grid.height, gl.RED, gl.FLOAT, grid.data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    return texture;
  };
  const pass = (p: Program, to: Target | null, textures: [string, WebGLTexture][] = []) => {
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(p.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to?.frame ?? null);
    gl.viewport(0, 0, to?.width ?? canvas.width, to?.height ?? canvas.height);
    for (const [i, [name, texture]] of textures.entries()) {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(p.at(name), i);
    }
    if (scene) gl.uniform2f(p.at("size"), scene.width, scene.height);
    gl.uniform1f(p.at("ratio"), (to?.width ?? canvas.width) / (scene?.width ?? 1));
  };
  const fill = () => {
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tell = (p: Program, s: Scene) => {
    gl.uniform4fv(
      p.at("stone"),
      s.stones.flatMap((k) => [k.x, k.y, k.r, k.seed]),
    );
    gl.uniform1fv(
      p.at("rings"),
      s.stones.map((k) => k.rings),
    );
    for (const [name, value] of Object.entries(s.colors)) gl.uniform3fv(p.at(name), value);
  };

  let turn = 0;
  /** Lays the garden out afresh, with pauses for the page. Marks do not survive it. */
  async function lay(next: Scene) {
    const mine = ++turn;
    const word = letters(next.words, next.font, next.spacing, next.width, next.height);
    await soon();
    const still = quiet(next, word, next.fontSize * 0.14, next.fontSize * 0.42);
    await soon();
    const lines = flow(next, still);
    if (!gl || gl.isContextLost() || mine !== turn) return;
    scene = next;
    const { width, height, pitch } = next;
    // big screens are drawn with fewer extra pixels
    ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    if (made) for (const t of Object.values(made)) free(t);
    const coarse = Math.min(ratio, 1.5);
    const [mw, mh] = [Math.round(width * coarse), Math.round(height * coarse)];
    made = {
      base: target(canvas.width, canvas.height, true),
      stone: target(canvas.width, canvas.height, false),
      marks: target(mw, mh, true),
      spare: target(mw, mh, true),
    };
    groove = pitch * 0.112;
    const [a, b, d] = [upload(lines), upload(word), upload(still)];
    gl.disable(gl.BLEND);
    pass(groundPass, made.base, [
      ["flow", a],
      ["word", b],
      ["still", d],
    ]);
    tell(groundPass, next);
    gl.uniform1f(groundPass.at("flowCell"), lines.cell);
    gl.uniform1f(groundPass.at("wordCell"), word.cell);
    gl.uniform1f(groundPass.at("stillCell"), still.cell);
    gl.uniform1f(groundPass.at("pitch"), pitch);
    gl.uniform1f(groundPass.at("groove"), groove);
    // half the width of a letter stroke, and how deep it is
    const tine = Math.max(2.7, next.fontSize * 0.0185);
    gl.uniform1f(groundPass.at("tine"), tine);
    gl.uniform1f(groundPass.at("depth"), tine * 1.12);
    fill();
    pass(rockPass, made.stone);
    tell(rockPass, next);
    fill();
    gl.deleteTexture(a);
    gl.deleteTexture(b);
    gl.deleteTexture(d);
  }

  function show() {
    if (!made || !scene || gl?.isContextLost()) return;
    gl?.disable(gl.BLEND);
    pass(picturePass, null, [
      ["ground", made.base.texture],
      ["marks", made.marks.texture],
      ["rock", made.stone.texture],
    ]);
    tell(picturePass, scene);
    fill();
  }

  /** One step of wind. A gust clears the marks sooner. */
  function blow(dt: number, gust = 1) {
    if (!made || !gl) return;
    gl.disable(gl.BLEND);
    pass(windPass, made.spare, [["marks", made.marks.texture]]);
    gl.uniform1f(windPass.at("dt"), dt / WEAR);
    gl.uniform1f(windPass.at("gust"), gust);
    fill();
    [made.marks, made.spare] = [made.spare, made.marks];
  }

  /** Points across the rake at one place, each moved out of the way of the stones. */
  const across = (x: number, y: number, angle: number, sunk: number) => {
    const s = scene as Scene;
    const [nx, ny] = [-Math.sin(angle) * s.pitch, Math.cos(angle) * s.pitch];
    const points: number[] = [];
    for (let u = -REACH; u <= REACH + 0.001; u += STEP)
      points.push(...aside(s.stones, x + nx * u, y + ny * u), u, sunk);
    return points;
  };
  let last: number[] | undefined;
  let pulled = 0;
  let lastPlace = { x: 0, y: 0, angle: 0 };

  /** Pulls the rake to a place. The first call of a stroke only sets it down. */
  function rake(x: number, y: number, angle: number, begin: boolean) {
    if (!made || !scene || !gl) return;
    if (begin || !last) {
      pulled = 0;
      last = across(x, y, angle, 0);
      lastPlace = { x, y, angle };
      return;
    }
    let turn = angle - lastPlace.angle;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    const far = Math.hypot(x - lastPlace.x, y - lastPlace.y);
    const steps = Math.max(1, Math.ceil(far / 2.5), Math.ceil(Math.abs(turn) / 0.06));
    const mesh: number[] = [];
    let before = last;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const now = across(
        lastPlace.x + (x - lastPlace.x) * t,
        lastPlace.y + (y - lastPlace.y) * t,
        lastPlace.angle + turn * t,
        Math.min(1, (pulled + far * t) / 18),
      );
      for (let k = 0; k + 7 < now.length; k += 4) {
        const [a, b, c, d] = [
          before.slice(k, k + 4),
          before.slice(k + 4, k + 8),
          now.slice(k, k + 4),
          now.slice(k + 4, k + 8),
        ];
        // a piece that would be torn across a stone is left out
        if (Math.hypot(c[0] - a[0], c[1] - a[1]) > scene.pitch * 2.5) continue;
        mesh.push(...a, ...b, ...c, ...b, ...d, ...c);
      }
      before = now;
    }
    last = before;
    pulled += far;
    lastPlace = { x, y, angle };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    pass(rakePass, made.marks);
    gl.uniform1f(rakePass.at("groove"), groove);
    gl.uniform1f(rakePass.at("hold"), 1 + REST / WEAR);
    gl.bindVertexArray(strip);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh), gl.STREAM_DRAW);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 4);
    gl.disable(gl.BLEND);
  }

  return {
    lay,
    show,
    blow,
    rake,
    /** True once the first picture has really reached the screen buffer. */
    drawn: async () => {
      const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      while (
        mark &&
        !gl.isContextLost() &&
        gl.getSyncParameter(mark, gl.SYNC_STATUS) !== gl.SIGNALED
      )
        await soon();
      return !gl.isContextLost();
    },
    lost: () => gl.isContextLost(),
    remove: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/** Seconds after the last stroke until nothing of it is left, in the calmest patch. */
export const CLEARED = (REST + WEAR) / 0.55;
export type Garden = NonNullable<Awaited<ReturnType<typeof createGarden>>>;
