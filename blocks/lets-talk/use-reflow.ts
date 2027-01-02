import { type RefObject, useCallback, useLayoutEffect, useRef } from "react";

type Spot = { x: number; y: number; w: number; sheet: number };

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const TIME = 260;

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Lets a line of text re-set itself smoothly. Mark the moving pieces with data-token and
 * the white sheet inside a gap with data-sheet. Call the returned function right before a change.
 */
export function useReflow(box: RefObject<HTMLElement | null>, key: string) {
  const before = useRef<Map<Element, Spot> | null>(null);
  const running = useRef<Animation[]>([]);

  const read = useCallback(() => {
    const spots = new Map<Element, Spot>();
    const origin = box.current?.getBoundingClientRect();
    if (!box.current || !origin) return spots;
    for (const token of box.current.querySelectorAll("[data-token]")) {
      const at = token.getBoundingClientRect();
      const sheet = token.querySelector("[data-sheet]")?.getBoundingClientRect().width ?? 0;
      spots.set(token, { x: at.left - origin.left, y: at.top - origin.top, w: at.width, sheet });
    }
    return spots;
  }, [box]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: key is what changes the lines
  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || still()) return;
    for (const animation of running.current) animation.cancel();
    running.current = [];
    const play = (element: Element, frames: Keyframe[]) =>
      running.current.push(element.animate(frames, { duration: TIME, easing: EASE }));

    for (const [token, now] of read()) {
      const was = old.get(token);
      if (!was) continue;
      const dx = was.x - now.x;
      const dy = was.y - now.y;
      const block = token.getAttribute("data-token") === "block";
      if (!block && Math.abs(dy) > 20) {
        // Went to another line: it arrives there instead of flying across the sentence.
        const from = Math.sign(dy) * 14;
        play(token, [
          { opacity: 0.2, transform: `translateY(${from}px)` },
          { opacity: 1, transform: "none" },
        ]);
      } else if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        play(token, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }]);
      }
      const sheet = token.querySelector("[data-sheet]");
      if (sheet && Math.abs(was.sheet - now.sheet) > 0.5)
        play(sheet, [{ width: `${was.sheet}px` }, { width: `${now.sheet}px` }]);
    }
  }, [key, read]);

  return useCallback(() => {
    before.current = read();
  }, [read]);
}
