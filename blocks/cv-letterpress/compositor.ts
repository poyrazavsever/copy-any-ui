/*
 * The compositor: takes the page apart and sets it again. Before a change it notes where every piece
 * is, afterwards it lets each piece travel from its old place. Letters look for the nearest letter
 * of the same kind in the old line, so words are really spelled again with the same type.
 */
type Spot = { el: HTMLElement; box: DOMRect };
type Plan = { letters: (Spot & { sign: string })[]; lines: Map<string, Spot> };

const MOVE = "cubic-bezier(0.5, 0, 0.12, 1)";
const all = (host: HTMLElement, q: string) => [...host.querySelectorAll<HTMLElement>(q)];

export function note(host: HTMLElement): Plan {
  return {
    letters: all(host, "[data-letter]").map((el) => ({
      el,
      box: el.getBoundingClientRect(),
      sign: el.dataset.letter ?? "",
    })),
    lines: new Map(
      all(host, "[data-slug]").map((el) => [
        el.dataset.slug ?? "",
        { el, box: el.getBoundingClientRect() },
      ]),
    ),
  };
}

/** Copies of the pieces that leave have to be made while they are still on the page. */
export function copy(plan: Plan) {
  return new Map(
    [...plan.letters, ...plan.lines.values()].map(({ el }) => {
      const c = el.cloneNode(true) as HTMLElement;
      c.removeAttribute("data-letter");
      c.removeAttribute("data-slug");
      return [el, c];
    }),
  );
}

/** Returns how long it takes until the last piece stands, in milliseconds. */
export function set(
  host: HTMLElement,
  tray: HTMLElement,
  was: Plan,
  copies: Map<HTMLElement, HTMLElement>,
) {
  for (const a of host.getAnimations({ subtree: true })) if (a.id === "set") a.cancel();
  tray.replaceChildren();
  const now = note(host);
  const ground = tray.getBoundingClientRect();
  let end = 0;
  const go = (
    el: HTMLElement,
    frames: Keyframe[],
    delay: number,
    duration: number,
    easing = MOVE,
  ) => {
    end = Math.max(end, delay + duration);
    return el.animate(frames, { id: "set", delay, duration, easing, fill: "backwards" });
  };
  const leave = (from: Spot, frames: Keyframe[], delay: number, duration: number) => {
    const c = copies.get(from.el);
    if (!c) return;
    Object.assign(c.style, {
      position: "absolute",
      margin: "0",
      left: `${from.box.left - ground.left}px`,
      top: `${from.box.top - ground.top}px`,
      width: `${from.box.width}px`,
      height: `${from.box.height}px`,
    });
    tray.append(c);
    const a = go(c, frames, delay, duration, "cubic-bezier(0.5, 0, 0.8, 0.3)");
    a.onfinish = () => c.remove();
  };

  /* Letters: the nearest one of the same kind is used again. */
  const spare = new Set(was.letters);
  now.letters.forEach((to, i) => {
    let best: (typeof was.letters)[number] | undefined;
    let far = Number.POSITIVE_INFINITY;
    for (const from of spare) {
      if (from.sign !== to.sign) continue;
      const d = Math.hypot(from.box.x - to.box.x, (from.box.y - to.box.y) * 1.6);
      if (d < far) [best, far] = [from, d];
    }
    const wait = 90 + i * 9;
    if (best) {
      spare.delete(best);
      const [x, y] = [best.box.x - to.box.x, best.box.y - to.box.y];
      const lift = Math.min(46, 10 + far * 0.12);
      go(
        to.el,
        [
          { transform: `translate(${x}px, ${y}px)` },
          {
            transform: `translate(${x * 0.45}px, ${y * 0.45 - lift}px) rotate(${x > 0 ? -5 : 5}deg)`,
            offset: 0.5,
          },
          { transform: "none" },
        ],
        wait,
        620,
      );
    } else
      go(
        to.el,
        [
          {
            transform: `translate(${(i % 5) * 9 - 18}px, 130px) rotate(${(i % 3) * 9 - 9}deg)`,
            opacity: 0,
          },
          { opacity: 1, offset: 0.35 },
          { transform: "none", opacity: 1 },
        ],
        wait + 120,
        560,
      );
  });
  [...spare].forEach((from, i) => {
    leave(
      from,
      [
        { transform: "none" },
        { opacity: 1, offset: 0.6 },
        {
          transform: `translate(${(i % 5) * 8 - 16}px, 120px) rotate(${(i % 3) * 12 - 12}deg)`,
          opacity: 0,
        },
      ],
      40 + i * 14,
      380,
    );
  });

  /* Lines are slugs: they slide along the frame, are pushed in from the side or drawn out of it. */
  let n = 0;
  for (const [key, from] of was.lines)
    if (!now.lines.has(key))
      leave(
        from,
        [
          { clipPath: "inset(0 0 0 0)", transform: "none" },
          { clipPath: "inset(0 0 0 100%)", transform: "translateX(-18px)" },
        ],
        n++ * 24,
        300,
      );
  n = 0;
  for (const [key, to] of now.lines) {
    const from = was.lines.get(key);
    if (from) {
      const [x, y] = [from.box.x - to.box.x, from.box.y - to.box.y];
      if (Math.abs(x) + Math.abs(y) > 0.5)
        go(to.el, [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], 200, 560);
    } else
      go(
        to.el,
        [
          { clipPath: "inset(0 100% 0 0)", transform: "translateX(36px)" },
          { clipPath: "inset(0 0 0 0)", transform: "none" },
        ],
        360 + n++ * 34,
        440,
        "cubic-bezier(0.2, 0.7, 0.2, 1)",
      );
  }
  return end;
}
