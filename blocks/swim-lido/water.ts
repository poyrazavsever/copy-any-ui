import { Ripples } from "./ripples";
import { lightFragment, lightVertex, waterFragment, waterVertex } from "./shaders";

const NET = 512;
const FOLDS = 144;
/** The canvas is a little taller than the window, so a fast scroll never shows its edge. */
export const SPARE = 110;

export type Rope = { x: number; top: number; bottom: number; radius: number };

export type Basin = {
  /** Size of one square of water on the screen. */
  square: number;
  width: number;
  page: number;
  ropes: Rope[];
  winter: [number, number];
  /** How far the water reaches from the left at a height of the page. */
  waterAt: (y: number) => number;
};

type Word = { el: HTMLElement; text: string; box: [number, number, number, number] };

type Uniforms = (name: string) => WebGLUniformLocation | null;

function build(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind) as WebGLShader;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "spot");
  gl.linkProgram(program);
  return program;
}

const placesOf = (gl: WebGL2RenderingContext, program: WebGLProgram): Uniforms => {
  const known = new Map<string, WebGLUniformLocation | null>();
  return (name) => {
    if (!known.has(name)) known.set(name, gl.getUniformLocation(program, name));
    return known.get(name) ?? null;
  };
};

/** Draws the part of the pool that is in the window. */
export class Water {
  private gl: WebGL2RenderingContext;
  private net: WebGLProgram;
  private pool: WebGLProgram;
  private netAt: Uniforms;
  private poolAt: Uniforms;
  private sheet: WebGLBuffer;
  private full: WebGLBuffer;
  private target: WebGLFramebuffer;
  private textures: WebGLTexture[] = [];
  private basin?: Basin;
  /** Up to two elements on the floor at a time, each with a texture of its own. */
  private words: (Word | undefined)[] = [];
  private tall = 0;
  private slow = 0;
  private quality = 1;
  ripples?: Ripples;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!gl) throw new Error("no WebGL");
    this.gl = gl;
    this.net = build(gl, lightVertex, lightFragment);
    this.pool = build(gl, waterVertex, waterFragment);
    this.netAt = placesOf(gl, this.net);
    this.poolAt = placesOf(gl, this.pool);

    const wide = 1.3;
    const spots = new Float32Array(FOLDS * FOLDS * 12);
    let n = 0;
    for (let j = 0; j < FOLDS; j++)
      for (let i = 0; i < FOLDS; i++)
        for (const [x, y] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 0],
          [1, 1],
          [0, 1],
        ]) {
          spots[n++] = ((i + x) / FOLDS) * wide - 0.15;
          spots[n++] = ((j + y) / FOLDS) * wide - 0.15;
        }
    const buffer = (data: Float32Array<ArrayBuffer>) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return b;
    };
    this.sheet = buffer(spots);
    this.full = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
    gl.enableVertexAttribArray(0);

    const texture = (unit: number, wrap: number, small: number = gl.LINEAR) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, unit === 1 ? gl.REPEAT : wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      this.textures[unit] = t;
    };
    texture(0, gl.REPEAT, gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, NET, NET, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    texture(1, gl.CLAMP_TO_EDGE);
    for (const unit of [2, 3]) {
      texture(unit, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(4));
    }
    this.target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      this.textures[0],
      0,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /** Waits for the shaders without holding up the page. False if they do not work here. */
  async ready() {
    const { gl } = this;
    const ask = gl.getExtension("KHR_parallel_shader_compile");
    for (const program of [this.net, this.pool]) {
      if (ask)
        while (!gl.isContextLost() && !gl.getProgramParameter(program, ask.COMPLETION_STATUS_KHR))
          await new Promise((done) => setTimeout(done, 24));
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    }
    return !gl.isContextLost();
  }

  fill(basin: Basin) {
    const { gl } = this;
    this.basin = basin;
    this.tall = innerHeight + SPARE * 2;
    this.canvas.style.height = `${this.tall}px`;
    this.words = [];
    const cell = Math.max(6, basin.width / 200);
    this.ripples = new Ripples(cell, basin.width, this.tall, basin.page, basin.waterAt);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.textures[1]);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const { cols, rows, shape } = this.ripples;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, cols, rows, 0, gl.RGBA, gl.FLOAT, shape);

    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(this.pool);
    const at = this.poolAt;
    const style = getComputedStyle(this.canvas);
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const paint = (name: string) => {
      if (!probe) return [1, 1, 1];
      probe.fillStyle = style.getPropertyValue(name).trim();
      probe.fillRect(0, 0, 1, 1);
      return [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255);
    };
    gl.uniform3fv(at("shallow"), paint("--page-bg"));
    gl.uniform3fv(at("deep"), paint("--page-deep"));
    gl.uniform3fv(at("cold"), paint("--page-cold"));
    gl.uniform3fv(at("letter"), paint("--page-letter"));
    gl.uniform3fv(at("red"), paint("--page-red"));
    gl.uniform3fv(at("yellow"), paint("--page-yellow"));
    gl.uniform1i(at("light"), 0);
    gl.uniform1i(at("ripple"), 1);
    gl.uniform1i(at("words"), 2);
    gl.uniform1i(at("others"), 3);
    gl.uniform1f(at("page"), basin.page);
    gl.uniform1f(at("square"), basin.square);
    gl.uniform1f(at("cell"), cell);
    gl.uniform2f(at("grid"), cols, rows);
    gl.uniform2fv(at("winter"), basin.winter);
    const ropes = new Float32Array(16);
    basin.ropes.slice(0, 4).forEach((r, i) => {
      ropes.set([r.x, r.top, r.bottom, r.radius], i * 4);
    });
    gl.uniform4fv(at("ropes"), ropes);
  }

  /** Lays the words of these elements on the floor of the pool, in their own font and place. */
  write(elements: HTMLElement[], origin: DOMRect) {
    for (const slot of [0, 1]) {
      const old = this.words[slot];
      if (!old || elements.includes(old.el)) continue;
      old.el.removeAttribute("data-wet");
      this.words[slot] = undefined;
    }
    for (const el of elements.slice(0, 2)) {
      const known = this.words.findIndex((w) => w?.el === el);
      const slot = known >= 0 ? known : this.words[0] ? 1 : 0;
      if (known < 0 || this.words[slot]?.text !== el.textContent) this.lay(el, slot, origin);
    }
  }

  private lay(el: HTMLElement, slot: number, origin: DOMRect) {
    const { gl } = this;
    const r = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const room = Number.parseFloat(style.fontSize) * 0.3;
    const sharp = Math.min(Math.max(devicePixelRatio, 1.5), 2, 3200 / (r.width + room * 2));
    const pen = document.createElement("canvas");
    pen.width = Math.ceil((r.width + room * 2) * sharp);
    pen.height = Math.ceil((r.height + room * 2) * sharp);
    const ctx = pen.getContext("2d");
    if (!ctx) return;
    ctx.scale(sharp, sharp);
    ctx.fillStyle = "#fff";
    // A hint of blur: the shader draws the edge again, clean at any bend.
    ctx.filter = `blur(${sharp}px)`;
    // Every line has its own size and stands where it stands in the page.
    for (const line of el.querySelectorAll<HTMLElement>("[data-line]")) {
      const own = getComputedStyle(line);
      ctx.font = `${own.fontWeight} ${own.fontSize} ${own.fontFamily}`;
      ctx.letterSpacing = own.letterSpacing;
      const box = line.getBoundingClientRect();
      const m = ctx.measureText(line.textContent);
      const up = m.fontBoundingBoxAscent;
      const base = (box.height - up - m.fontBoundingBoxDescent) / 2 + up;
      ctx.fillText(line.textContent, box.left - r.left + room, box.top - r.top + base + room);
    }
    gl.activeTexture(gl.TEXTURE2 + slot);
    gl.bindTexture(gl.TEXTURE_2D, this.textures[2 + slot]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, pen);
    const box: [number, number, number, number] = [
      r.left - origin.left - room,
      r.top - origin.top - room,
      r.width + room * 2,
      r.height + room * 2,
    ];
    this.words[slot] = { el, text: el.textContent, box };
    el.setAttribute("data-wet", "");
  }

  /** `scroll` is how far the window is down the page. */
  draw(scroll: number, time: number) {
    const { gl, canvas, basin, ripples } = this;
    if (!basin || !ripples || gl.isContextLost()) return;
    const top = scroll - SPARE;
    canvas.style.transform = `translateY(${top}px)`;
    const ratio = Math.min(devicePixelRatio, 2) * this.quality;
    const [w, h] = [Math.round(basin.width * ratio), Math.round(this.tall * ratio)];
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.textures[0]);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
    gl.viewport(0, 0, NET, NET);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(this.net);
    gl.uniform1f(this.netAt("t"), time);
    gl.uniform1f(this.netAt("pixels"), NET);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.sheet);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, FOLDS * FOLDS * 6);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.generateMipmap(gl.TEXTURE_2D);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.textures[1]);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      ripples.cols,
      ripples.rows,
      gl.RGBA,
      gl.FLOAT,
      ripples.carve(),
    );

    gl.viewport(0, 0, w, h);
    // Beside the white decks only the lane is water; the rest is not drawn.
    let reach = 0;
    for (let y = Math.max(0, top); y < top + this.tall; y += 24)
      reach = Math.max(reach, basin.waterAt(y));
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, Math.ceil((reach + 40) * ratio), h);
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(this.pool);
    const at = this.poolAt;
    gl.uniform2f(at("size"), basin.width, h / ratio);
    gl.uniform1f(at("ratio"), ratio);
    gl.uniform1f(at("top"), top);
    gl.uniform1f(at("t"), time);
    gl.uniform4fv(at("wordBox"), this.words[0]?.box ?? [0, 0, 0, 0]);
    gl.uniform4fv(at("otherBox"), this.words[1]?.box ?? [0, 0, 0, 0]);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.full);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Frames that come late make the picture a little coarser. False when it is hopeless. */
  pace(gap: number) {
    this.slow = gap > 34 ? this.slow + 1 : Math.max(0, this.slow - 0.3);
    if (this.slow < 8) return true;
    this.slow = 0;
    if (this.quality <= 0.4) return gap < 220;
    this.quality *= 0.75;
    return true;
  }

  close() {
    for (const w of this.words) w?.el.removeAttribute("data-wet");
    for (const t of this.textures) this.gl.deleteTexture(t);
    for (const p of [this.net, this.pool]) this.gl.deleteProgram(p);
    for (const b of [this.sheet, this.full]) this.gl.deleteBuffer(b);
    this.gl.deleteFramebuffer(this.target);
  }
}
