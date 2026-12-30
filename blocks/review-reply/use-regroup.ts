import { type RefObject, useLayoutEffect, useRef } from "react";

const EASE = "cubic-bezier(0.25, 0.9, 0.25, 1)";
const GAP = 20;

type Spot = { x: number; y: number; slip: number };

/** Packs the notes into columns: each one goes under the shortest column, the first may be wide. */
function pack(list: HTMLElement) {
  const items = [...list.children] as HTMLElement[];
  /* Old places would keep columns alive that a narrow screen no longer has. */
  for (const item of items) item.style.gridArea = "";
  const columns = getComputedStyle(list).gridTemplateColumns.split(" ").length;
  const span = (i: number) => (i === 0 && columns > 1 ? 2 : 1);
  items.forEach((item, i) => {
    item.style.gridColumn = `1 / span ${span(i)}`;
  });
  list.dataset.packed = "";
  const heights = items.map((item) => Math.ceil(item.getBoundingClientRect().height));
  const ends = Array.from({ length: columns }, () => 0);
  items.forEach((item, i) => {
    const at = span(i) === 2 ? 0 : ends.indexOf(Math.min(...ends));
    const top = ends[at];
    item.style.gridColumn = `${at + 1} / span ${span(i)}`;
    item.style.gridRow = `${top + 1} / span ${heights[i] + GAP}`;
    for (let c = at; c < at + span(i); c++) ends[c] = top + heights[i] + GAP;
  });
}

const slipOf = (item: Element) => item.querySelector<HTMLElement>("[data-slip]");

/** Call `remember` before a change; after it the notes glide to their new places. */
export function useRegroup(list: RefObject<HTMLUListElement | null>, change: unknown) {
  const before = useRef<Map<string, Spot> | null>(null);
  const running = useRef<Animation[]>([]);

  const settle = () => {
    for (const animation of running.current) animation.cancel();
    running.current = [];
  };

  const look = () => {
    const spots = new Map<string, Spot>();
    const home = list.current?.getBoundingClientRect();
    if (!home || !list.current) return spots;
    for (const item of list.current.children) {
      const box = item.getBoundingClientRect();
      const slip = slipOf(item)?.getBoundingClientRect().bottom ?? box.top;
      spots.set((item as HTMLElement).dataset.id ?? "", {
        x: box.left - home.left,
        y: box.top - home.top,
        slip: slip - box.top,
      });
    }
    return spots;
  };

  const remember = () => {
    before.current = look();
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once for every change of the list
  useLayoutEffect(() => {
    const ul = list.current;
    if (!ul) return;
    settle();
    pack(ul);
    const old = before.current;
    before.current = null;
    if (!old || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const spots = look();
    const timing = { duration: 620, easing: EASE };
    for (const item of ul.children) {
      const id = (item as HTMLElement).dataset.id ?? "";
      const from = old.get(id);
      const to = spots.get(id);
      if (!to) continue;
      if (!from) {
        running.current.push(
          item.animate([{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1 }], {
            ...timing,
            duration: 420,
          }),
        );
        continue;
      }
      const x = from.x - to.x;
      const y = from.y - to.y;
      if (x || y) {
        running.current.push(
          item.animate(
            [{ transform: `translate(${x}px, ${y}px)` }, { transform: "translate(0, 0)" }],
            timing,
          ),
        );
      }
      const slip = from.slip - to.slip;
      if (Math.abs(slip) > 1) {
        const animation = slipOf(item)?.animate(
          [{ transform: `translateY(${slip}px)` }, { transform: "translateY(0)" }],
          timing,
        );
        if (animation) running.current.push(animation);
      }
    }
  }, [change]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: one observer for the life of the list
  useLayoutEffect(() => {
    const ul = list.current;
    if (!ul) return;
    let width = ul.clientWidth;
    const observer = new ResizeObserver(() => {
      if (ul.clientWidth === width) return;
      width = ul.clientWidth;
      settle();
      pack(ul);
    });
    observer.observe(ul);
    document.fonts?.ready.then(() => {
      if (!running.current.length) pack(ul);
    });
    return () => observer.disconnect();
  }, []);

  return remember;
}
