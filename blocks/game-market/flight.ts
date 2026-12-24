/* The bought thing leaves the sheet, hangs from nothing for a moment, and swings into the bag. */

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export function fly(
  layer: HTMLElement,
  from: DOMRect,
  to: DOMRect,
  art: string,
  glow: string,
  landed: () => void,
) {
  const base = layer.getBoundingClientRect();
  const el = document.createElement("div");
  el.innerHTML = `<i></i><svg viewBox="0 0 120 120"><use href="#${art}"/></svg>`;
  el.style.width = `${from.width}px`;
  el.style.height = `${from.height}px`;
  el.style.setProperty("--tone", glow);
  layer.append(el);

  const x0 = from.left - base.left;
  const y0 = from.top - base.top;
  const small = Math.min(0.62, (to.width * 0.6) / from.width);
  const x1 = to.left - base.left + to.width / 2 - from.width / 2;
  // The mouth of the bag, and then its bottom.
  const mouth = to.top - base.top - from.height * 0.5 - from.height * small * 0.42;
  const deep = mouth + to.height * 0.75;

  let frame = 0;
  let start = 0;
  let last = 0;
  let angle = 0;
  let spin = 0;
  let px = x0;
  let pv = 0;
  const step = (now: number) => {
    start ||= now;
    const dt = Math.min(0.032, (now - (last || now)) / 1000);
    last = now;
    const t = now - start;
    const up = ease(Math.min(1, t / 380));
    const over = ease(Math.min(1, Math.max(0, (t - 300) / 720)));
    const down = Math.min(1, Math.max(0, (t - 1080) / 260)) ** 2;
    // A wide arc: it swings out past the bag and comes back over it.
    const x = x0 + (x1 - x0) * over - Math.sin(over * Math.PI) * 90;
    const lift = 26 * up + Math.sin(over * Math.PI) * 30;
    const y = y0 + (mouth - y0) * over - lift * (1 - over) + (deep - mouth) * down;
    const k = 1 + 0.07 * up - (1.07 - small) * over;
    if (dt) {
      const v = (x - px) / dt;
      const push = Math.max(-9000, Math.min(9000, (v - pv) / dt));
      pv = v;
      spin += (-angle * 130 - spin * 7 - push * 0.022) * dt;
      angle += spin * dt;
    }
    px = x;
    el.style.transform = `translate(${x}px, ${y}px) rotate(${Math.max(-0.7, Math.min(0.7, angle))}rad) scale(${k})`;
    el.style.setProperty("--glow", `${Math.min(1, up) * (1 - down)}`);
    if (t < 1340) frame = requestAnimationFrame(step);
    else {
      el.remove();
      landed();
    }
  };
  frame = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(frame);
    el.remove();
  };
}
