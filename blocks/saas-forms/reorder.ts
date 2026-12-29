/**
 * Both lists, the editor and the live form, are moved by the same few functions,
 * so a question always travels in one rhythm on both sides.
 *
 * [data-list] is a moving area, [data-flip="editor:<id>"] a row inside it.
 */
const TIME = 440;
const EASE = "cubic-bezier(0.3, 1.2, 0.4, 1)";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const rowsOf = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>("[data-flip]")];
const topOf = (el: HTMLElement) =>
  el.getBoundingClientRect().top - (el.closest("[data-list]")?.getBoundingClientRect().top ?? 0);
const isFor = (el: HTMLElement, id: string) => el.dataset.flip?.endsWith(`:${id}`);

function stop(el: HTMLElement) {
  for (const a of el.getAnimations()) if (a.id === "flip") a.cancel();
}

/** Runs an update and lets every row glide from where it was to where it now belongs. */
export function flip(root: HTMLElement | null, update: () => void, held?: string) {
  if (!root) return update();
  const before = new Map(rowsOf(root).map((el) => [el.dataset.flip, topOf(el)]));
  root.removeAttribute("data-dragging");
  update();
  const rows = rowsOf(root);
  for (const el of rows) {
    stop(el);
    el.style.transform = "";
    el.removeAttribute("data-held");
  }
  if (calm()) return;
  const after = rows.map(topOf);
  let fresh = 0;
  rows.forEach((el, i) => {
    const was = before.get(el.dataset.flip);
    const from = was === undefined ? 0 : was - after[i];
    if (was !== undefined && Math.abs(from) < 0.5) return;
    const move = el.animate(
      was === undefined
        ? [
            { opacity: 0, transform: "translateY(-18px)" },
            { opacity: 1, transform: "none" },
          ]
        : [{ transform: `translateY(${from}px)` }, { transform: "none" }],
      { id: "flip", duration: TIME, easing: EASE },
    );
    if (was === undefined) {
      // New rows follow each other, counted separately on each side.
      const side = el.dataset.flip?.startsWith("editor") ? fresh++ : 0;
      move.effect?.updateTiming({ delay: side * 30, fill: "backwards" });
    }
    if (held && isFor(el, held)) {
      el.setAttribute("data-held", "");
      move.onfinish = () => el.removeAttribute("data-held");
    }
  });
}

type Track = { els: HTMLElement[]; tops: number[]; heights: number[]; base: number };

export type Drag = { move: (y: number) => void; to: () => number; from: number };

/** Picks a row up. The returned object follows the pointer until flip() puts the row down. */
export function pickUp(root: HTMLElement, id: string, startY: number): Drag {
  const startScroll = scrollY;
  const tracks: Track[] = ["editor", "form"].map((side) => {
    const els = [...root.querySelectorAll<HTMLElement>(`li[data-flip^="${side}:"]`)];
    const mine = els.find((el) => isFor(el, id));
    const seen = mine ? topOf(mine) : 0;
    els.forEach(stop);
    const tops = els.map(topOf);
    return {
      els,
      tops,
      heights: els.map((el) => el.offsetHeight),
      base: mine ? seen - tops[els.indexOf(mine)] : 0,
    };
  });
  const main = tracks[0];
  const from = main.els.findIndex((el) => isFor(el, id));
  let to = from;
  root.setAttribute("data-dragging", "");
  for (const t of tracks) t.els[from]?.setAttribute("data-held", "");

  const room = (t: Track) => {
    const last = t.els.length - 1;
    return {
      up: t.tops[from] - t.tops[0],
      down: t.tops[last] + t.heights[last] - t.tops[from] - t.heights[from],
    };
  };
  const limits = room(main);

  const move = (y: number) => {
    const raw = main.base + y - startY + scrollY - startScroll;
    const dy = Math.max(-limits.up, Math.min(limits.down, raw));
    const middle = main.tops[from] + main.heights[from] / 2 + dy;
    to = from;
    main.tops.forEach((top, i) => {
      const line = top + main.heights[i] / 2;
      if (i < from && middle < line + main.heights[from] / 2) to = Math.min(to, i);
      if (i > from && middle > line - main.heights[from] / 2) to = Math.max(to, i);
    });
    for (const t of tracks) {
      const own = room(t);
      const share = dy < 0 ? own.up / Math.max(1, limits.up) : own.down / Math.max(1, limits.down);
      t.els.forEach((el, i) => {
        let shift = 0;
        if (i === from) shift = dy * share;
        else if (i > from && i <= to) shift = -t.heights[from];
        else if (i < from && i >= to) shift = t.heights[from];
        el.style.transform = shift ? `translateY(${shift}px)` : "";
      });
    }
  };
  move(startY);
  return { move, to: () => to, from };
}
