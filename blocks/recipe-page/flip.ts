import { type RefObject, useLayoutEffect, useRef } from "react";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Things with `data-flip="id"` inside `box` glide from where they were to where they are.
 * Call `remember()` right before the change, pass whatever changes as `signal`.
 */
export function useFlip(box: RefObject<HTMLElement | null>, signal: unknown) {
  const before = useRef<Map<string, DOMRect> | null>(null);

  const remember = () => {
    const map = new Map<string, DOMRect>();
    for (const item of box.current?.querySelectorAll<HTMLElement>("[data-flip]") ?? [])
      map.set(item.dataset.flip ?? "", item.getBoundingClientRect());
    before.current = map;
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: the signal is what moved things
  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || calm()) return;
    let order = 0;
    for (const item of box.current?.querySelectorAll<HTMLElement>("[data-flip]") ?? []) {
      const from = old.get(item.dataset.flip ?? "");
      const to = item.getBoundingClientRect();
      if (!from) {
        item.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
        continue;
      }
      const x = from.left - to.left;
      const y = from.top - to.top;
      if (Math.abs(x) < 1 && Math.abs(y) < 1) continue;
      const jumps = item.dataset.place === "pan" && Math.abs(from.height - to.height) > 1;
      if (jumps) {
        item.style.zIndex = "2";
        const flight = item.animate(
          [
            { transform: `translate(${x}px, ${y}px)` },
            {
              transform: `translate(${x * 0.55 + 18}px, ${y * 0.62 - 26}px) scale(1.12)`,
              offset: 0.4,
            },
            { transform: "none" },
          ],
          {
            duration: 720,
            delay: order * 70,
            fill: "backwards",
            easing: "cubic-bezier(0.5, 0, 0.15, 1)",
          },
        );
        flight.onfinish = () => {
          item.style.zIndex = "";
        };
        order += 1;
      } else {
        item.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], {
          duration: 520,
          easing: "cubic-bezier(0.3, 0.8, 0.2, 1)",
        });
      }
    }
  }, [signal]);

  return remember;
}
