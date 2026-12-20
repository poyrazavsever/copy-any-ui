/**
 * The frame loop shared by the canvas backgrounds: it sizes the canvas to its box, draws
 * on every animation frame (capped to `fps`), and stops drawing while the canvas is out of
 * view or the tab is hidden. With reduced motion it draws one still frame and never starts
 * the loop. Returns a cleanup function for `useEffect`.
 */
export interface CanvasLoopOptions {
  /** Called with the box size in CSS px whenever it changes. Size the canvas here. */
  resize: (width: number, height: number) => void;
  /** Draw one frame. `t` is seconds since the loop began, `dt` seconds since the last frame. */
  draw: (t: number, dt: number) => void;
  /** Frames per second at most. */
  fps?: number;
}

export function reducedMotion() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function canvasLoop(el: HTMLCanvasElement, { resize, draw, fps = 60 }: CanvasLoopOptions) {
  const still = reducedMotion();
  let frame = 0;
  let visible = true;
  let last = 0;
  let t = 0;
  const step = 1000 / fps;

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - last < step - 2) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    t += dt;
    draw(t, dt);
  };
  const start = () => {
    if (still || frame || !visible || document.hidden) return;
    last = 0;
    frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const measure = () => {
    const box = el.getBoundingClientRect();
    resize(box.width, box.height);
    draw(t, 0);
  };

  measure();
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  io.observe(el);
  const ro = new ResizeObserver(measure);
  ro.observe(el);
  const onVisibility = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVisibility);
  start();

  return () => {
    stop();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

/** Size a canvas for sharp drawing on high-density screens and return its 2D context. */
export function fitCanvas(el: HTMLCanvasElement, width: number, height: number) {
  const ctx = el.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  el.width = Math.max(1, Math.round(width * dpr));
  el.height = Math.max(1, Math.round(height * dpr));
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/** Any CSS colour (oklch and variables resolved by the caller) as [r, g, b, a 0–255]. */
export function toRgba(color: string): [number, number, number, number] {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 1;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [128, 128, 128, 255];
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3]];
}
