import { type RefObject, useCallback, useLayoutEffect, useRef } from "react";

type Seen = { x: number; y: number; h: number; opacity: string };
const HOLD = 260;

/**
 * Lets everything marked data-flip travel from where it was to where it is now.
 * Call `before()` just ahead of the state change. A change in the middle of a move starts from the middle.
 */
export function useTighten(root: RefObject<HTMLElement | null>) {
  const seen = useRef<Map<string, Seen> | null>(null);
  const hold = useRef(0);
  const running = useRef<Animation[]>([]);

  const parts = useCallback(
    () =>
      [...(root.current?.querySelectorAll<HTMLElement>("[data-flip]") ?? [])].filter(
        (e) => e.offsetParent,
      ),
    [root],
  );
  const look = useCallback((e: HTMLElement): Seen => {
    const r = e.getBoundingClientRect();
    return { x: r.left, y: r.top + scrollY, h: r.height, opacity: getComputedStyle(e).opacity };
  }, []);

  const before = useCallback(
    (strike: boolean) => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const moving = running.current.some((a) => a.playState === "running");
      hold.current = strike && !moving ? HOLD : 0;
      seen.current = new Map(parts().map((e) => [e.dataset.flip as string, look(e)]));
    },
    [parts, look],
  );

  useLayoutEffect(() => {
    const was = seen.current;
    if (!was) return;
    seen.current = null;
    for (const a of running.current) a.cancel();
    running.current = [];
    const now = parts().map((e) => [e, look(e)] as const);
    for (const [e, to] of now) {
      const from = was.get(e.dataset.flip as string);
      const timing = {
        duration: 560,
        delay: hold.current,
        easing: "cubic-bezier(.22,1,.3,1)",
        fill: "backwards" as const,
      };
      if (!from) {
        running.current.push(
          e.animate([{ opacity: 0 }, { opacity: 1 }], {
            ...timing,
            delay: hold.current + 160,
            duration: 260,
          }),
        );
        continue;
      }
      const k = e.dataset.scale === undefined || !to.h ? 1 : from.h / to.h;
      // What leaves goes at once and on the spot, what returns waits until there is room for it.
      if (from.opacity === "0" && to.opacity !== "0") {
        running.current.push(
          e.animate([{ opacity: 0 }, { opacity: 1 }], { ...timing, delay: 200, duration: 260 }),
        );
        continue;
      }
      const dx = from.x - to.x;
      const dy = from.y - to.y;
      if (from.opacity === "0" && to.opacity === "0") continue;
      if (
        Math.abs(dx) + Math.abs(dy) < 0.5 &&
        Math.abs(k - 1) < 0.004 &&
        from.opacity === to.opacity
      )
        continue;
      const start = `translate(${dx}px,${dy}px) scale(${k})`;
      running.current.push(
        to.opacity === "0"
          ? e.animate(
              [
                { transform: start, opacity: from.opacity, visibility: "visible" },
                { transform: start, opacity: 0, visibility: "visible" },
              ],
              { ...timing, delay: Math.max(0, hold.current - 80), duration: 140, easing: "linear" },
            )
          : e.animate([{ transform: start }, { transform: "none" }], timing),
      );
    }
  });

  return before;
}
