import { type RefObject, useLayoutEffect, useRef } from "react";

/** Lets the children with `data-row` slide from their old place to the new. */
export function useGlide(list: RefObject<HTMLElement | null>, key: string) {
  const places = useRef(new Map<string, number>());
  const last = useRef(key);

  useLayoutEffect(() => {
    const rows = [...(list.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])];
    const now = new Map(rows.map((r) => [r.dataset.row ?? "", r.offsetTop]));
    const before = places.current;
    places.current = now;
    if (last.current === key) return;
    last.current = key;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Another day has no row in common: there the lines draw themselves.
    if (!rows.some((r) => before.has(r.dataset.row ?? ""))) return;
    const backgroundColor = "var(--sec-bg)";
    rows.forEach((row, i) => {
      const old = before.get(row.dataset.row ?? "");
      const place = now.get(row.dataset.row ?? "") ?? 0;
      const delay = Math.min(i, 12) * 16;
      if (old === undefined)
        row.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 300,
          delay: delay + 160,
          fill: "backwards",
        });
      else if (old !== place) {
        // A row that is still on its way goes on from where it is now.
        const on = new DOMMatrix(getComputedStyle(row).transform).m42;
        row.animate(
          [
            { transform: `translateY(${old + on - place}px)`, backgroundColor },
            { transform: "none", backgroundColor },
          ],
          {
            duration: 620,
            delay,
            easing: "cubic-bezier(.3,.0,.1,1)",
            fill: "backwards",
          },
        );
      }
    });
  });
}
