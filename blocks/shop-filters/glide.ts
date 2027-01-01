import { useLayoutEffect, useRef } from "react";

type Spot = { x: number; y: number; w: number };
const ease = "cubic-bezier(0.3, 1.12, 0.45, 1)";

/**
 * Tiles glide from where they were to where they are. Call `remember` just before the list changes;
 * it also reads tiles that are still on their way, so a quick second change never jumps.
 */
export function useGlide(change: unknown) {
  const list = useRef<HTMLUListElement>(null);
  const before = useRef<Map<string, Spot> | null>(null);

  const read = () => {
    const home = list.current?.getBoundingClientRect();
    const spots = new Map<string, Spot>();
    for (const el of list.current?.children ?? []) {
      const r = (el.firstElementChild ?? el).getBoundingClientRect();
      if (home)
        spots.set((el as HTMLElement).dataset.id ?? "", {
          x: r.x - home.x,
          y: r.y - home.y,
          w: r.width,
        });
    }
    return spots;
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: a changed list is the reason to run
  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tiles = [...(list.current?.children ?? [])] as HTMLElement[];
    for (const tile of tiles) for (const a of tile.getAnimations({ subtree: true })) a.cancel();
    const now = read();
    tiles.forEach((tile, i) => {
      const id = tile.dataset.id ?? "";
      const from = old.get(id);
      const to = now.get(id);
      if (!to) return;
      const timing = { duration: 620, easing: ease, delay: i * 18, fill: "backwards" as const };
      if (!from) {
        tile.animate([{ opacity: 0, transform: "translateY(24px)" }, {}], {
          ...timing,
          easing: "ease-out",
        });
        return;
      }
      if (from.x !== to.x || from.y !== to.y)
        tile.animate(
          [
            { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` },
            { transform: "none" },
          ],
          timing,
        );
      if (Math.abs(from.w - to.w) > 1) {
        const ground = tile.querySelector("[data-ground]");
        const seat = tile.querySelector("[data-seat]");
        ground?.animate([{ transform: `scaleX(${from.w / to.w})` }, { transform: "none" }], timing);
        seat?.animate(
          [{ transform: `translateX(${(from.w - to.w) / 2}px)` }, { transform: "none" }],
          timing,
        );
      }
    });
  }, [change]);

  return {
    list,
    remember: () => {
      before.current = read();
    },
  };
}
