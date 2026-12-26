/*
 * A square of paper folds twice, becomes a bird and leaves. `sheet` holds two halves; each half is a
 * triangle that turns around the crease between them, which is all a paper bird needs for wings.
 */

const ease = (t: number) => 1 - (1 - t) ** 3;
const part = (t: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (t - from) / (to - from)));

export function fly(bird: HTMLElement, from: DOMRect, to: DOMRect, landed: () => void) {
  const [left, right, body] = [...bird.children[0].children] as HTMLElement[];
  const start = [from.left + from.width / 2, from.top + from.height / 2];
  const over = [to.left + to.width * 0.62, to.top + to.height * 0.3];
  const out = [-160, to.top - 60];
  const began = performance.now();
  let frame = 0;
  const tick = (now: number) => {
    const t = (now - began) / 1000;
    const corners = ease(part(t, 0.15, 0.6));
    const crease = ease(part(t, 0.6, 1.05));
    const way = part(t, 1, 4.1);
    const go = way * way * (3 - 2 * way) * 0.35 + way * 0.65;
    // A curve that first climbs over the garden and then leaves the page on the left.
    const at = [0, 1].map(
      (i) => start[i] * (1 - go) ** 2 + 2 * over[i] * go * (1 - go) + out[i] * go ** 2,
    );
    const flap = Math.sin((t - 1) * 11) * 38 * crease;
    const wing = 24 * crease + flap;
    // The beak points where the curve is going.
    const ahead = [0, 1].map(
      (i) => -2 * start[i] * (1 - go) + 2 * over[i] * (1 - 2 * go) + 2 * out[i] * go,
    );
    const heading = (Math.atan2(ahead[1], ahead[0]) * 180) / Math.PI;
    const turn = -45 + (((heading + 45 + 540) % 360) - 180) * ease(part(t, 0.6, 1.5));
    const lift = Math.sin((t - 1) * 11 + 1.6) * -9 * crease;
    bird.style.opacity = String(part(t, 0, 0.15));
    bird.style.transform = `translate(${at[0]}px, ${at[1] + lift}px)`;
    (bird.children[0] as HTMLElement).style.transform =
      `rotateX(${48 * crease}deg) rotateZ(${turn}deg) scale(${1 + 0.25 * crease - 0.35 * go})`;
    left.style.transform = `rotateX(${wing}deg)`;
    right.style.transform = `rotateX(${-wing}deg)`;
    body.style.transform = `translateZ(1px) scale(${crease})`;
    bird.style.setProperty("--corner", String(corners));
    if (way < 1) frame = requestAnimationFrame(tick);
    else landed();
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
