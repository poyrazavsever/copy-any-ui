/*
 * Dust in the beam. Specks live in the beam's own space: `t` runs from the lens to the screen and
 * `u` across the cone, so they are only ever seen where there is light.
 */
type Speck = { t: number; u: number; r: number; a: number; dt: number; du: number; w: number };
type Ring = { x: number; y: number; r: number };

const COUNT = 74;
const FRAME = 1000 / 40;
const REST = 45000;

export function floatDust(canvas: HTMLCanvasElement, rings: () => { from: Ring; to: Ring }) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { stir: () => {}, stop: () => {} };

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const specks: Speck[] = Array.from({ length: COUNT }, () => ({
    t: 0.05 + Math.random() * 0.9,
    u: Math.random() * 1.9 - 0.95,
    r: 0.5 + Math.random() ** 3 * 2.4,
    a: 0.25 + Math.random() * 0.7,
    dt: (Math.random() - 0.35) * 0.008,
    du: (Math.random() - 0.5) * 0.03,
    w: Math.random() * 6.28,
  }));

  let from: Ring = { x: 0, y: 0, r: 1 };
  let to: Ring = from;
  let raf = 0;
  let last = 0;
  let awake = performance.now();
  let inView = true;
  let wind = 0;

  const measure = () => {
    const dpr = Math.min(1.5, devicePixelRatio);
    const box = canvas.getBoundingClientRect();
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ({ from, to } = rings());
    draw(0);
  };

  const draw = (dt: number) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = getComputedStyle(canvas).color;
    for (const k of specks) {
      k.w += dt * 0.9;
      k.t += (k.dt + wind * 0.02) * dt;
      k.u += (k.du + Math.sin(k.w) * 0.012) * dt;
      if (k.t > 0.97) k.t = 0.04;
      if (k.t < 0.03) k.t = 0.96;
      if (Math.abs(k.u) > 0.96) k.u *= -0.98;
      const r = from.r + (to.r - from.r) * k.t;
      const x = from.x + dx * k.t - (dy / len) * k.u * r;
      const y = from.y + dy * k.t + (dx / len) * k.u * r;
      // specks do not cross the picture itself
      if (Math.hypot(x - to.x, y - to.y) < to.r + 3) continue;
      ctx.globalAlpha = k.a * (1 - Math.abs(k.u) ** 4) * (0.55 + 0.45 * Math.sin(k.w * 1.7));
      if (ctx.globalAlpha <= 0) continue;
      ctx.beginPath();
      ctx.arc(x, y, k.r, 0, 6.29);
      ctx.fill();
    }
    wind *= Math.exp(-dt * 1.4);
  };

  const step = (now: number) => {
    raf = 0;
    if (now - awake > REST || !inView || document.hidden) return;
    if (now - last >= FRAME) {
      draw(Math.min(0.1, (now - last) / 1000));
      last = now;
    }
    raf = requestAnimationFrame(step);
  };
  const wake = () => {
    awake = performance.now();
    if (!raf && !calm && inView && !document.hidden) {
      last = awake;
      raf = requestAnimationFrame(step);
    }
  };

  const size = new ResizeObserver(measure);
  size.observe(canvas);
  const sight = new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (inView) wake();
  });
  sight.observe(canvas);
  addEventListener("pointermove", wake, { passive: true });
  document.addEventListener("visibilitychange", wake);
  wake();

  return {
    /** A moving slide pushes the air along. */
    stir: (speed: number) => {
      wind = Math.max(-14, Math.min(14, wind + speed));
      wake();
    },
    stop: () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      sight.disconnect();
      removeEventListener("pointermove", wake);
      document.removeEventListener("visibilitychange", wake);
    },
  };
}
