import type { Frame, Lens } from "./goods";
import { build, type Mesh } from "./model";
import { acetate, bare, body, cover, glass, land, lay } from "./shaders";

type Box = { x: number; y: number; w: number; h: number };
export type Pose = { x: number; y: number; unit: number; yaw: number; pitch: number; roll: number };
export type Look = { was: Lens | Frame; now: Lens | Frame; turned: number };

const STRIPS = 14;
/** The haze that fills the panel until the view is ready. */
const BLANK = [0.72, 0.8, 0.85];

/** Everything WebGL: the view, the frame and the two lenses. Returns null where it cannot run. */
export function makeScene(canvas: HTMLCanvasElement, painted: () => void) {
  const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
  if (!gl) return null;

  const aside = gl.getExtension("KHR_parallel_shader_compile");
  const program = (vertex: string, fragment: string) => {
    const p = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind);
      if (!shader) continue;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    const places = new Map<string, WebGLUniformLocation | null>();
    const at = (name: string) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(p, name));
      return places.get(name) ?? null;
    };
    return { p, at };
  };
  const [viewer, layer, eye, plate, lens] = [
    program(cover, land),
    program(cover, lay),
    program(cover, bare),
    program(body, acetate),
    program(body, glass),
  ];

  const empty = gl.createVertexArray();
  const load = (mesh: Mesh) => {
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, mesh.points, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.STATIC_DRAW);
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
    }
    return { array, count: mesh.index.length };
  };
  const model = build();
  const [frame, steel, panes] = [load(model.frame), load(model.steel), load(model.lens)];

  const sheet = (w: number, h: number) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const buffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { texture, buffer, w, h };
  };
  type Sheet = ReturnType<typeof sheet>;
  const drop = (s: Sheet | null) => {
    if (!s) return;
    gl.deleteTexture(s.texture);
    gl.deleteFramebuffer(s.buffer);
  };

  let picture: Sheet | null = null;
  let coming: Sheet | null = null;
  let strip = 0;
  let work = 0;
  let flat: Sheet | null = null;
  let rich: {
    buffer: WebGLFramebuffer;
    color: WebGLRenderbuffer;
    depth: WebGLRenderbuffer;
  } | null = null;
  let [w, h, sharp] = [1, 1, 1];
  let panel: Box = { x: 0, y: 0, w: 1, h: 1 };

  /**
   * The view is marched strip by strip, so that no single frame has to carry it. Its program is a
   * big one: where the browser can build it on the side, the page waits without standing still.
   */
  const march = () => {
    work = 0;
    if (!coming || gl.isContextLost()) return;
    if (aside && !gl.getProgramParameter(viewer.p, aside.COMPLETION_STATUS_KHR)) {
      work = requestAnimationFrame(march);
      return;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, coming.buffer);
    gl.viewport(0, 0, coming.w, coming.h);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.enable(gl.SCISSOR_TEST);
    const tall = Math.ceil(coming.h / STRIPS);
    gl.scissor(0, coming.h - tall * (strip + 1), coming.w, tall);
    // biome-ignore lint/correctness/useHookAtTopLevel: this is WebGL, not React
    gl.useProgram(viewer.p);
    gl.uniform2f(viewer.at("size"), coming.w, coming.h);
    gl.uniform1f(viewer.at("focus"), Math.max(coming.w * 1.02, coming.h * 0.74));
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
    strip++;
    if (strip < STRIPS) {
      work = requestAnimationFrame(march);
      return;
    }
    drop(picture);
    picture = coming;
    coming = null;
    painted();
  };

  const size = (nw: number, nh: number, ns: number, box: Box) => {
    [w, h, sharp, panel] = [nw, nh, ns, box];
    const [pw, ph] = [Math.round(w * sharp), Math.round(h * sharp)];
    if (!flat || flat.w !== pw || flat.h !== ph) {
      canvas.width = pw;
      canvas.height = ph;
      drop(flat);
      flat = sheet(pw, ph);
      if (rich) {
        gl.deleteFramebuffer(rich.buffer);
        gl.deleteRenderbuffer(rich.color);
        gl.deleteRenderbuffer(rich.depth);
      }
      const [buffer, color, depth] = [
        gl.createFramebuffer(),
        gl.createRenderbuffer(),
        gl.createRenderbuffer(),
      ];
      const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      for (const [store, kind, place] of [
        [color, gl.RGBA8, gl.COLOR_ATTACHMENT0],
        [depth, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT],
      ] as const) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, store);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, kind, pw, ph);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, place, gl.RENDERBUFFER, store);
      }
      rich = { buffer, color, depth };
    }
    // The view is soft by nature: a good million pixels is plenty.
    const fine = Math.min(sharp, Math.sqrt(1300000 / (box.w * box.h)));
    const [vw, vh] = [Math.round(box.w * fine), Math.round(box.h * fine)];
    const same = (s: Sheet | null) => s && s.w === vw && s.h === vh;
    if (same(coming) || (!coming && same(picture))) return;
    drop(coming);
    coming = sheet(vw, vh);
    strip = 0;
    if (!work) work = requestAnimationFrame(march);
  };

  const draw = (pose: Pose, lensLook: Look, frameLook: Look, time: number, shown: number) => {
    if (!rich || !flat || gl.isContextLost()) return;
    const [cy, sy, cp, sp, cr, sr] = [
      Math.cos(pose.yaw),
      Math.sin(pose.yaw),
      Math.cos(pose.pitch),
      Math.sin(pose.pitch),
      Math.cos(pose.roll),
      Math.sin(pose.roll),
    ];
    // Roll, then pitch, then yaw, column by column.
    const turn = [
      cr * cy + sr * sp * sy,
      sr * cp,
      -cr * sy + sr * sp * cy,
      -sr * cy + cr * sp * sy,
      cr * cp,
      sr * sy + cr * sp * cy,
      cp * sy,
      -sp,
      cp * cy,
    ];
    const use = (k: ReturnType<typeof program>) => {
      // biome-ignore lint/correctness/useHookAtTopLevel: this is WebGL, not React
      gl.useProgram(k.p);
      gl.uniform2f(k.at("size"), canvas.width, canvas.height);
      gl.uniform4f(
        k.at("panel"),
        panel.x * sharp,
        panel.y * sharp,
        panel.w * sharp,
        panel.h * sharp,
      );
      gl.uniform3f(k.at("spot"), pose.x * sharp, pose.y * sharp, pose.unit * sharp);
      gl.uniformMatrix3fv(k.at("pose"), false, turn);
      return k;
    };
    const show = (m: { array: WebGLVertexArrayObject; count: number }) => {
      gl.bindVertexArray(m.array);
      gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
    };
    const solid = (alpha: number) => {
      gl.enable(gl.DEPTH_TEST);
      const k = use(plate);
      gl.uniform4fv(k.at("was"), (frameLook.was as Frame).plate);
      gl.uniform4fv(k.at("now"), (frameLook.now as Frame).plate);
      gl.uniform1f(k.at("turned"), frameLook.turned);
      gl.uniform1f(k.at("solid"), alpha);
      gl.uniform1f(k.at("steel"), 0);
      show(frame);
      gl.uniform1f(k.at("steel"), 1);
      show(steel);
      gl.disable(gl.DEPTH_TEST);
    };

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0);

    // First what lies behind the lenses, without its glare.
    gl.bindFramebuffer(gl.FRAMEBUFFER, rich.buffer);
    gl.clearColor(1, 1, 1, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const l = use(layer);
    gl.uniform3fv(l.at("blank"), BLANK);
    gl.uniform1f(l.at("shown"), picture ? shown : 0);
    gl.bindTexture(gl.TEXTURE_2D, picture?.texture ?? null);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    solid(0);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, rich.buffer);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat.buffer);
    const [pw, ph] = [canvas.width, canvas.height];
    gl.blitFramebuffer(0, 0, pw, ph, 0, 0, pw, ph, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    // Then the page itself: bare picture, frame, and the lenses that look at the first pass.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, flat.texture);
    const b = use(eye);
    gl.uniform1f(b.at("time"), time);
    gl.uniform2f(b.at("lean"), pose.yaw, pose.pitch);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    solid(1);
    gl.enable(gl.DEPTH_TEST);
    const g = use(lens);
    gl.uniform3fv(g.at("was"), (lensLook.was as Lens).tint);
    gl.uniform3fv(g.at("now"), (lensLook.now as Lens).tint);
    gl.uniform1f(g.at("turned"), lensLook.turned);
    show(panes);
  };

  return {
    size,
    draw,
    free: () => {
      cancelAnimationFrame(work);
      for (const s of [picture, coming, flat]) drop(s);
    },
  };
}
