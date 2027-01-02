import { useCallback, useLayoutEffect, useRef } from "react";

const EASE = "cubic-bezier(0.2, 0.8, 0.15, 1)";
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Letters glide from where they were to where React puts them next.
 * Call `remember` right before a change. A glide can be caught half-way.
 */
export function useGlide() {
  const nodes = useRef(new Map<string, HTMLLIElement>());
  const before = useRef<Map<string, { rect: DOMRect; paper: string }> | null>(null);

  const hold = useCallback(
    (id: string) => (node: HTMLLIElement) => {
      nodes.current.set(id, node);
      return () => {
        if (nodes.current.get(id) === node) nodes.current.delete(id);
      };
    },
    [],
  );

  const remember = useCallback(() => {
    before.current = new Map();
    for (const [id, node] of nodes.current) {
      before.current.set(id, {
        rect: node.getBoundingClientRect(),
        paper: getComputedStyle(node).backgroundColor,
      });
    }
  }, []);

  useLayoutEffect(() => {
    const old = before.current;
    if (!old) return;
    before.current = null;
    for (const node of nodes.current.values()) for (const a of node.getAnimations()) a.cancel();
    if (still()) return;
    for (const [id, node] of nodes.current) {
      const was = old.get(id);
      if (!was) {
        node.animate({ opacity: [0, 1] }, { duration: 300, easing: "ease-out" });
        continue;
      }
      const now = node.getBoundingClientRect();
      const x = was.rect.left - now.left;
      const y = was.rect.top - now.top;
      if (Math.abs(x) < 1 && Math.abs(y) < 1) continue;
      const far = Math.abs(x) > 40;
      const paper = getComputedStyle(node).backgroundColor;
      node.animate(
        [
          {
            transform: `translate(${x}px, ${y}px)`,
            backgroundColor: was.paper,
            zIndex: far ? 3 : 1,
          },
          { transform: "none", backgroundColor: paper, zIndex: far ? 3 : 1 },
        ],
        { duration: far ? 560 : 380, easing: EASE },
      );
    }
  });

  /** A letter that leaves the board shrinks into the tally. */
  const leave = useCallback((id: string, target: HTMLElement | null) => {
    const node = nodes.current.get(id);
    if (!node || !target || still()) return;
    const a = node.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const ghost = node.cloneNode(true) as HTMLElement;
    ghost.inert = true;
    ghost.removeAttribute("data-letter");
    ghost.removeAttribute("data-deal");
    Object.assign(ghost.style, {
      position: "fixed",
      left: `${a.left}px`,
      top: `${a.top}px`,
      width: `${a.width}px`,
      height: `${a.height}px`,
      translate: "none",
      margin: "0",
      zIndex: "6",
      transformOrigin: "0 0",
      pointerEvents: "none",
    });
    // outside the window, whose containment would catch a fixed child
    node.closest("main")?.append(ghost);
    const go = ghost.animate(
      [
        { transform: "none", opacity: 1 },
        { opacity: 0.9, offset: 0.6 },
        {
          transform: `translate(${b.right - a.width * 0.16 - a.left}px, ${b.top - a.top}px) scale(0.16)`,
          opacity: 0,
        },
      ],
      { duration: 460, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "forwards" },
    );
    go.onfinish = () => ghost.remove();
    go.oncancel = () => ghost.remove();
  }, []);

  return { hold, remember, leave };
}
