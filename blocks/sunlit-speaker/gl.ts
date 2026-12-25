import { airFrag, dustFrag, dustVert, quadVert, sceneFrag } from "./shaders";

/** What the picture depends on. */
export type View = {
  /** Where the sun stands along its line, 0 to 1. */
  sun: number;
  cone: number;
  time: number;
  waves: Float32Array;
};

type Program = { id: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };

const DUST = 620;

function link(gl: WebGL2RenderingContext, vert: string, frag: string): Program | null {
  const id = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(id, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(id);
  const known = new Map<string, WebGLUniformLocation | null>();
  return {
    id,
    at: (name) => {
      if (!known.has(name)) known.set(name, gl.getUniformLocation(id, name));
      return known.get(name) ?? null;
    },
  };
}

/** Sun direction and colour for a place on the day line. */
export function sunAt(u: number) {
  const side = (u - 0.5) * 2 * 1.02;
  const height = 0.1 + Math.sin(Math.PI * u) * 0.5;
  const dir = [
    Math.sin(side) * Math.cos(height),
    Math.sin(height),
    Math.cos(side) * Math.cos(height),
  ];
  const day = Math.min(1, Math.max(0, (height - 0.1) / 0.46));
  const warm = 1 - day ** 1.8;
  const evening = u > 0.5 ? 1 : 0.55;
  const power = 2.3 + 1.2 * Math.min(1, day * 2.2);
  return {
    dir,
    color: [
      power,
      power * (0.9 - 0.36 * warm * evening),
      power * (0.7 - 0.44 * warm * evening + 0.1 * (1 - evening)),
    ],
  };
}

/** Linear value of a custom property. */
function readColor(el: Element, name: string) {
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!c) return [0.5, 0.5, 0.5];
  c.fillStyle = getComputedStyle(el).getPropertyValue(name).trim();
  c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => (v / 255) ** 2.2);
}

export function createRoom(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return null;
  const scene = link(gl, quadVert, sceneFrag);
  const air = link(gl, quadVert, airFrag);
  const dust = link(gl, dustVert, dustFrag);
  if (!scene || !air || !dust) return null;

  const colors = Object.entries({
    uWall: "--sec-wall",
    uFloor: "--sec-floor",
    uCabinet: "--sec-cabinet",
    uHorn: "--sec-horn",
    uConeColor: "--sec-cone",
    uWood: "--sec-wood",
  }).map(([uniform, name]) => [uniform, readColor(canvas, name)] as const);

  const empty = gl.createVertexArray();
  const specks = gl.createVertexArray();
  gl.bindVertexArray(specks);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  const seeds = new Float32Array(DUST * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = (Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
  gl.bufferData(gl.ARRAY_BUFFER, seeds.map(Math.abs), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

  const paint = gl.createTexture();
  const target = gl.createFramebuffer();
  let tw = 0;
  let th = 0;
  let dpr = 1;
  let shift = [0, 0];
  let zoom = 3;

  const frame = (p: Program, v: View, w: number, h: number) => {
    const sun = sunAt(v.sun);
    gl.useProgram(p.id);
    gl.uniform2f(p.at("uRes"), w, h);
    gl.uniform2f(p.at("uShift"), shift[0], shift[1]);
    gl.uniform1f(p.at("uZoom"), zoom);
    gl.uniform3fv(p.at("uSun"), sun.dir);
    gl.uniform3fv(p.at("uSunColor"), sun.color);
  };

  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  return {
    /** null while the shaders are still being compiled, then whether they can be used. */
    ready() {
      const all = [scene.id, air.id, dust.id];
      if (parallel && !all.every((p) => gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)))
        return null;
      return all.every((p) => gl.getProgramParameter(p, gl.LINK_STATUS) as boolean);
    },
    resize(width: number, height: number) {
      dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (width * height)));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const wide = width / height;
      if (wide > 1) {
        // The speaker keeps to the right third, wherever that is.
        shift = [Math.min(wide * 0.31, wide - 0.62), 0.01];
        zoom = 3.3;
      } else {
        shift = [wide > 0.68 ? 0.34 : 0.05, 0.22];
        zoom = 2.3;
      }
    },
    /** The costly part: the room itself. `part` limits it to the woofer. */
    paint(v: View, quality: number, samples: number, part: boolean) {
      const w = Math.round(canvas.width * quality);
      const h = Math.round(canvas.height * quality);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      if (w !== tw || h !== th) {
        gl.bindTexture(gl.TEXTURE_2D, paint);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, paint, 0);
        tw = w;
        th = h;
      }
      gl.disable(gl.BLEND);
      gl.viewport(0, 0, w, h);
      frame(scene, v, w, h);
      for (const [uniform, value] of colors) gl.uniform3fv(scene.at(uniform), value);
      gl.uniform1f(scene.at("uCone"), v.cone);
      gl.uniform1i(scene.at("uSamples"), samples);
      if (part) {
        const unit = (h / 2) * (zoom / 4.02);
        const x = w / 2 + (shift[0] * h) / 2 + 0.096 * unit;
        const y = h / 2 + (shift[1] * h) / 2 - 0.28 * unit;
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(x - 0.25 * unit, y - 0.25 * unit, 0.5 * unit, 0.5 * unit);
      }
      gl.bindVertexArray(empty);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.SCISSOR_TEST);
    },
    show(v: View) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      gl.bindTexture(gl.TEXTURE_2D, paint);
      frame(air, v, canvas.width, canvas.height);
      gl.uniform1fv(air.at("uWaves[0]"), v.waves);
      gl.bindVertexArray(empty);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      frame(dust, v, canvas.width, canvas.height);
      gl.uniform1fv(dust.at("uWaves[0]"), v.waves);
      gl.uniform1f(dust.at("uTime"), v.time);
      gl.uniform1f(dust.at("uDpr"), dpr);
      gl.bindVertexArray(specks);
      gl.drawArrays(gl.POINTS, 0, DUST);
    },
  };
}
