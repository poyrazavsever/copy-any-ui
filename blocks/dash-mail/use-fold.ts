import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const EASE = "cubic-bezier(0.3, 0, 0.1, 1)";
const TIME = 460;

type Row = { el: HTMLElement; top: number; height: number };

/**
 * Moves the rows of a list when one leaves or comes back.
 * The leaving row folds flat and slides out, all rows below close the gap in the same move.
 * Rows carry `data-row`. When `view` changes (another folder, a search) nothing moves.
 */
export function useFold(list: RefObject<HTMLElement | null>, view: string, ids: string) {
  const before = useRef({ view, rows: new Map<string, Row>() });

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new list of ids is the reason to run
  useIsoLayoutEffect(() => {
    const box = list.current;
    if (!box) return;
    const old = before.current;
    const rows = new Map<string, Row>();
    for (const el of box.querySelectorAll<HTMLElement>("[data-row]")) {
      rows.set(el.dataset.row ?? "", { el, top: el.offsetTop, height: el.offsetHeight });
    }
    before.current = { view, rows };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (old.view !== view || calm || !old.rows.size) return;

    for (const [id, row] of rows) {
      const was = old.rows.get(id);
      if (!was) {
        row.el.animate(
          [
            { transform: "translateX(48px) scaleY(0)", opacity: 0 },
            { transform: "none", opacity: 1 },
          ],
          { duration: TIME, easing: EASE },
        );
        continue;
      }
      // A row may still be on its way: start from where it is now.
      const shift = new DOMMatrix(getComputedStyle(row.el).transform).m42;
      const from = was.top + shift - row.top;
      for (const a of row.el.getAnimations()) if (!(a instanceof CSSTransition)) a.cancel();
      if (Math.abs(from) > 0.5)
        row.el.animate([{ transform: `translateY(${from}px)` }, { transform: "none" }], {
          duration: TIME,
          easing: EASE,
        });
    }

    for (const [id, was] of old.rows) {
      if (rows.has(id)) continue;
      const ghost = was.el.cloneNode(true) as HTMLElement;
      ghost.removeAttribute("data-row");
      ghost.setAttribute("aria-hidden", "true");
      ghost.inert = true;
      Object.assign(ghost.style, {
        position: "absolute",
        insetInline: "0",
        top: `${was.top}px`,
        height: `${was.height}px`,
        transformOrigin: "50% 0",
        pointerEvents: "none",
        zIndex: "1",
      });
      box.append(ghost);
      const gone = () => ghost.remove();
      ghost
        .animate(
          [
            { transform: "perspective(700px) rotateX(0deg)", opacity: 1, easing: EASE },
            {
              transform: "perspective(700px) translateX(18%) rotateX(-62deg) scaleY(0.55)",
              opacity: 1,
              offset: 0.5,
              easing: "ease-in",
            },
            {
              transform: "perspective(700px) translateX(104%) rotateX(-86deg) scaleY(0.2)",
              opacity: 0.2,
            },
          ],
          { duration: TIME },
        )
        .finished.then(gone, gone);
    }
  }, [view, ids]);
}
