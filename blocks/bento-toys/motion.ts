export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

/** One number on a spring. It sleeps when it arrives and jumps when motion is unwanted. */
export function spring(show: (v: number) => void, stiff = 320, damp = 14, start = 0) {
  let at = start;
  let to = start;
  let speed = 0;
  let frame = 0;
  let last = 0;
  const tick = (now: number) => {
    let left = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    while (left > 0) {
      const dt = Math.min(left, 0.006);
      left -= dt;
      speed += ((to - at) * stiff - speed * damp) * dt;
      at += speed * dt;
    }
    const still = Math.abs(to - at) < 0.002 && Math.abs(speed) < 0.02;
    if (still) {
      at = to;
      speed = 0;
    }
    show(at);
    frame = still ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => {
    if (calm()) {
      at = to;
      speed = 0;
      show(at);
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };
  return {
    to(v: number) {
      to = v;
      wake();
    },
    kick(v: number) {
      speed += v;
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
export type Spring = ReturnType<typeof spring>;
