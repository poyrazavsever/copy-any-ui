/** The hop: a bread leaves the shelf, flies in an arc and drops into the paper bag. */

export const FLIGHT = 680;
const CROUCH = 0.13;
const STEPS = 26;

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The next one steps forward once the first is gone; until then the neighbours lean into the gap. */
const timers = new WeakMap<Element, number>();

function closeGap(cell: HTMLElement) {
  const row = [...(cell.parentElement?.children ?? [])].filter(
    (c): c is HTMLElement => c instanceof HTMLElement && c.offsetTop === cell.offsetTop,
  );
  const at = row.indexOf(cell);
  for (const [i, other] of row.entries()) {
    const far = Math.abs(i - at);
    if (!far || far > 2) continue;
    const bread = other.querySelector<HTMLElement>("[data-lean]");
    if (!bread) continue;
    bread.style.translate = `${Math.sign(at - i) * (far === 1 ? 26 : 9)}px 0`;
    clearTimeout(timers.get(bread));
    timers.set(
      bread,
      window.setTimeout(() => {
        bread.style.translate = "";
      }, 520),
    );
  }
}

export function hop(cell: HTMLElement, root: HTMLElement) {
  const bread = cell.querySelector<SVGSVGElement>("[data-bread]");
  const mouth = [...root.querySelectorAll<HTMLElement>("[data-mouth]")].find(
    (m) => m.getBoundingClientRect().width > 0,
  );
  if (!bread || !mouth || still()) return;

  // The place on the shelf, untouched by a bread that is still stepping forward.
  const box = (bread.parentElement ?? bread).getBoundingClientRect();
  const goal = mouth.getBoundingClientRect();
  const x0 = box.left + box.width / 2 - goal.left;
  const y0 = box.bottom - goal.top;
  const small = (goal.width * 0.62) / 300 / (box.width / bread.viewBox.baseVal.width);
  const x1 = goal.width / 2;
  const y1 = goal.width * 0.42;
  const top = Math.min(y0, 0) - Math.min(130, innerHeight * 0.13);
  const up = Math.sqrt(y0 - top);
  const peak = up / (up + Math.sqrt(y1 - top));
  const turn = x1 > x0 ? 1 : -1;

  const flyer = bread.cloneNode(true) as SVGSVGElement;
  flyer.removeAttribute("data-bread");
  Object.assign(flyer.style, {
    position: "absolute",
    left: `${-box.width / 2}px`,
    top: `${-box.height}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    maxWidth: "none",
    transformOrigin: "50% 100%",
    willChange: "transform",
    pointerEvents: "none",
  });
  mouth.append(flyer);

  const frames: Keyframe[] = [
    { transform: `translate(${x0}px, ${y0}px)`, offset: 0, easing: "ease-out" },
    {
      transform: `translate(${x0}px, ${y0}px) scale(1.08, 0.84)`,
      offset: CROUCH * 0.7,
      easing: "ease-in",
    },
  ];
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    const y =
      t < peak
        ? top + (y0 - top) * ((peak - t) / peak) ** 2
        : top + (y1 - top) * ((t - peak) / (1 - peak)) ** 2;
    const size = 1 + (small - 1) * t * t * (3 - 2 * t);
    const stretch = 1 + 0.1 * Math.sin(Math.min(1, t * 3) * Math.PI);
    frames.push({
      transform: `translate(${x0 + (x1 - x0) * t}px, ${y}px) rotate(${turn * 26 * Math.sin(t * Math.PI * 1.15)}deg) scale(${size / stretch}, ${size * stretch})`,
      offset: CROUCH + (1 - CROUCH) * t,
    });
  }
  const flight = flyer.animate(frames, { duration: FLIGHT, fill: "both" });
  const land = () => flyer.remove();
  flight.finished.then(land, land);

  // The next one comes from the back of the shelf.
  bread.getAnimations().forEach((a) => {
    a.cancel();
  });
  bread.animate(
    [
      { opacity: 0, transform: "scale(0.72)", offset: 0 },
      { opacity: 0, transform: "scale(0.72)", offset: 0.55, easing: "cubic-bezier(.2,1.5,.4,1)" },
      { opacity: 1, offset: 0.68 },
      { opacity: 1, transform: "none", offset: 1 },
    ],
    { duration: 960 },
  );
  closeGap(cell);

  const front = mouth.parentElement?.querySelector("[data-front]");
  front?.animate(
    [
      { transform: "none" },
      { transform: "scale(1.035, 0.95)", offset: 0.28 },
      { transform: "scale(0.99, 1.02)", offset: 0.62 },
      { transform: "none" },
    ],
    { duration: 420, delay: FLIGHT - 70, easing: "ease-out" },
  );
}
