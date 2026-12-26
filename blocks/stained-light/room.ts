import { sunAt } from "./day";
import { paintWindow, paneMap } from "./panes";
import { fragment, vertex } from "./shader";
import { type View, viewFor } from "./view";

const soon = () => new Promise((done) => setTimeout(done, 24));

type Setup = {
  canvas: HTMLCanvasElement;
  hour: number;
  calm: boolean;
  onHour: (hour: number) => void;
  onReady: () => void;
  onLost: () => void;
};

/** Draws the hall whenever something in it changes, and rests in between. */
export class Room {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private at: (name: string) => WebGLUniformLocation | null;
  private glow = new Float32Array(128);
  private bytes = new Uint8Array(128);
  private hour: number;
  private goal: number;
  private speed = 0;
  private frame = 0;
  private before = 0;
  private slow = 0;
  private quality = 1;
  private ready = false;
  private closed = false;
  private seen = true;
  private watch: ResizeObserver;
  private sight: IntersectionObserver;
  private size: [number, number] = [0, 0];
  view: View;

  constructor(private setup: Setup) {
    const { canvas, hour } = setup;
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!gl) throw new Error("no WebGL");
    this.gl = gl;
    this.hour = this.goal = hour;
    this.program = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind) as WebGLShader;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(this.program, shader);
    }
    gl.linkProgram(this.program);
    const places = new Map<string, WebGLUniformLocation | null>();
    this.at = (name) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(this.program, name));
      return places.get(name) ?? null;
    };
    this.view = viewFor(canvas.clientWidth, canvas.clientHeight);
    this.watch = new ResizeObserver(() => this.wake());
    this.watch.observe(canvas);
    this.sight = new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting;
      if (this.seen) this.wake();
    });
    this.sight.observe(canvas);
    canvas.addEventListener("webglcontextlost", this.lost);
    document.addEventListener("visibilitychange", this.wake);
    this.start();
  }

  private lost = (e?: Event) => {
    e?.preventDefault();
    if (this.closed) return;
    this.close();
    this.setup.onLost();
  };

  private async start() {
    const { gl, program } = this;
    const ask = gl.getExtension("KHR_parallel_shader_compile");
    if (ask)
      while (!gl.isContextLost() && !gl.getProgramParameter(program, ask.COMPLETION_STATUS_KHR))
        await soon();
    if (this.closed) return;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return this.lost();
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(program);

    const style = getComputedStyle(this.setup.canvas);
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const linear = (name: string) => {
      if (!probe) return [1, 1, 1];
      probe.fillStyle = style.getPropertyValue(name).trim();
      probe.fillRect(0, 0, 1, 1);
      return [...probe.getImageData(0, 0, 1, 1).data]
        .slice(0, 3)
        .map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    };
    gl.uniform3fv(this.at("wall"), linear("--hero-bg"));
    gl.uniform3fv(this.at("ground"), linear("--hero-floor"));
    gl.uniform3fv(this.at("wood"), linear("--hero-fg"));
    gl.uniform3fv(this.at("lead"), linear("--hero-lead"));

    const texture = (unit: number, name: string, filter: number, small = filter) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small);
      gl.uniform1i(this.at(name), unit);
    };
    const paint = (width: number, lead?: string) => {
      const picture = paintWindow(width, lead);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, picture);
      gl.generateMipmap(gl.TEXTURE_2D);
    };
    texture(0, "window", gl.LINEAR, gl.LINEAR_MIPMAP_LINEAR);
    paint(1024, style.getPropertyValue("--hero-lead").trim());
    texture(3, "light", gl.LINEAR, gl.LINEAR_MIPMAP_LINEAR);
    paint(512);
    texture(1, "map", gl.NEAREST);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const cells = paneMap(300, 460);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 300, 460, 0, gl.RED, gl.UNSIGNED_BYTE, cells);
    texture(2, "glow", gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 128, 1, 0, gl.RED, gl.UNSIGNED_BYTE, this.bytes);

    this.ready = true;
    this.draw(this.sharp());
    await this.drawn();
    const begun = performance.now();
    this.draw(this.sharp());
    await this.drawn();
    if (this.closed || gl.isContextLost()) return;
    const took = performance.now() - begun;
    if (took > 1200) return this.lost();
    this.quality = took > 260 ? 0.4 : took > 90 ? 0.65 : 1;
    this.setup.onReady();
    this.wake();
  }

  /** Resolves when everything asked for so far has really been drawn. */
  private async drawn() {
    const { gl } = this;
    const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    while (mark && !gl.isContextLost() && gl.getSyncParameter(mark, gl.SYNC_STATUS) !== gl.SIGNALED)
      await soon();
  }

  /** Canvas pixels per CSS pixel at rest: a little finer than the screen, for clean edges. */
  private sharp() {
    return Math.min(2, Math.max(1.5, devicePixelRatio));
  }

  private draw(ratio: number) {
    const { gl } = this;
    const { canvas } = this.setup;
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h) return;
    const [pw, ph] = [Math.round(w * ratio), Math.round(h * ratio)];
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    if (this.size[0] !== w || this.size[1] !== h) {
      this.size = [w, h];
      this.view = viewFor(w, h);
    }
    const v = this.view;
    gl.viewport(0, 0, pw, ph);
    gl.uniform2f(this.at("size"), w, h);
    gl.uniform1f(this.at("ratio"), pw / w);
    gl.uniform1f(this.at("zoom"), v.zoom);
    gl.uniform2fv(this.at("eye"), v.eye);
    for (const name of ["stand", "side", "back", "near", "sill", "stage"] as const)
      gl.uniform1f(this.at(name), v[name]);
    gl.uniform2fv(this.at("chair"), v.chair);
    gl.uniform3fv(this.at("sun"), sunAt(this.hour));
    for (let i = 0; i < 128; i++) this.bytes[i] = Math.min(1, this.glow[i]) * 255;
    gl.activeTexture(gl.TEXTURE2);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 128, 1, gl.RED, gl.UNSIGNED_BYTE, this.bytes);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private wake = () => {
    if (this.frame || !this.ready || this.closed || !this.seen || document.hidden) return;
    this.before = 0;
    this.frame = requestAnimationFrame(this.tick);
  };

  private tick = (now: number) => {
    this.frame = 0;
    if (this.closed || !this.seen || document.hidden) return;
    const gap = this.before ? now - this.before : 16;
    this.before = now;
    const dt = Math.min(0.04, gap / 1000);
    // A heavy frame or two in a row: draw a coarser picture while it moves.
    this.slow = gap > 30 ? this.slow + 1 : Math.max(0, this.slow - 0.25);
    if (this.slow > 5 && this.quality > 0.36) {
      this.quality *= 0.75;
      this.slow = 0;
    }
    let busy = false;
    const off = this.goal - this.hour;
    if (this.setup.calm) this.hour = this.goal;
    else if (Math.abs(off) > 0.0008 || Math.abs(this.speed) > 0.002) {
      // Critically damped: it follows the hand and glides to rest without a bounce.
      const pull = 9;
      for (let i = 0; i < 4; i++) {
        const force = (this.goal - this.hour) * pull * pull - 2 * pull * this.speed;
        this.speed += (force * dt) / 4;
        this.hour += (this.speed * dt) / 4;
      }
      busy = true;
    } else {
      this.hour = this.goal;
      this.speed = 0;
    }
    for (let i = 0; i < 128; i++) {
      if (!this.glow[i]) continue;
      this.glow[i] *= Math.exp(-dt * 2.1);
      if (this.glow[i] < 0.006) this.glow[i] = 0;
      else busy = true;
    }
    this.setup.onHour(this.hour);
    this.draw(busy ? this.sharp() * this.quality : this.sharp());
    if (busy) this.frame = requestAnimationFrame(this.tick);
  };

  setHour(hour: number) {
    this.goal = hour;
    this.wake();
  }

  /** Light one pane from behind; it fades by itself. */
  touch(id: number, strength = 1) {
    this.glow[id] = Math.max(this.glow[id], strength);
    this.wake();
  }

  close() {
    this.closed = true;
    cancelAnimationFrame(this.frame);
    this.watch.disconnect();
    this.sight.disconnect();
    this.setup.canvas.removeEventListener("webglcontextlost", this.lost);
    document.removeEventListener("visibilitychange", this.wake);
  }
}
