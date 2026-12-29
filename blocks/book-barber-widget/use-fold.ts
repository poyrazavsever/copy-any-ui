import { useCallback, useLayoutEffect, useRef } from "react";

/**
 * The signature motion. `before` is called in the click, with the element that was picked;
 * after React has drawn the next state the picked word flies from where it was pressed into
 * its place in the sentence, the other words make room, and the old sheet folds up.
 */
type Shot = {
  word?: string;
  from?: { left: number; top: number; size: number };
  parts: Map<string, DOMRect>;
  sheet: HTMLElement;
};

const EASE = "cubic-bezier(.22,.8,.24,1)";
const size = (node: Element) => Number.parseFloat(getComputedStyle(node).fontSize);
const parts = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>("[data-part]")];

export function useFold(leaving: string) {
  const root = useRef<HTMLElement>(null);
  const shot = useRef<Shot | null>(null);
  const old = useRef<HTMLElement | null>(null);

  const before = useCallback(
    (word?: string, pressed?: Element | null) => {
      const node = root.current;
      const sheet = node?.querySelector<HTMLElement>("[data-sheet]");
      if (!node || !sheet) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const source = pressed?.querySelector("[data-word]") ?? pressed;
      const box = source?.getBoundingClientRect();
      const copy = sheet.cloneNode(true) as HTMLElement;
      for (const el of copy.querySelectorAll("[id]")) el.removeAttribute("id");
      copy.removeAttribute("data-sheet");
      copy.classList.add(leaving);
      copy.inert = true;
      copy.setAttribute("aria-hidden", "true");
      copy.style.height = `${sheet.offsetHeight}px`;
      shot.current = {
        word,
        from: box && source ? { left: box.left, top: box.top, size: size(source) } : undefined,
        parts: new Map(parts(node).map((p) => [p.dataset.part ?? "", p.getBoundingClientRect()])),
        sheet: copy,
      };
    },
    [leaving],
  );

  useLayoutEffect(() => {
    const node = root.current;
    const now = shot.current;
    if (!node || !now) return;
    shot.current = null;
    const moving = parts(node);
    for (const part of moving) for (const a of part.getAnimations()) a.cancel();

    for (const part of moving) {
      const key = part.dataset.part ?? "";
      const box = part.getBoundingClientRect();
      const was = now.parts.get(key);
      if (key === now.word && now.from) {
        const style = getComputedStyle(part);
        const scale = now.from.size / size(part);
        const x = now.from.left - box.left;
        const y = now.from.top - box.top;
        part.animate(
          [
            {
              transform: `translate(${x}px, ${y}px) scale(${scale})`,
              color: style.getPropertyValue("--sec-flight"),
            },
            { color: style.getPropertyValue("--sec-flight"), offset: 0.35 },
            { transform: "none", color: style.color },
          ],
          { duration: 620, easing: EASE },
        );
      } else if (was) {
        const x = was.left - box.left;
        const y = was.top - box.top;
        if (Math.abs(y) > box.height / 2) {
          // It changed line: crossing the other words would be a mess, so it only appears.
          part.animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], {
            duration: 480,
            easing: "ease-out",
          });
        } else if (Math.abs(x) + Math.abs(y) > 1) {
          part.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], {
            duration: 480,
            easing: EASE,
          });
        }
      }
    }

    old.current?.remove();
    const copy = now.sheet;
    old.current = copy;
    node.querySelector("[data-stage]")?.append(copy);
    copy.animate(
      [
        { transform: "perspective(1500px) rotateX(0deg)", filter: "brightness(1)" },
        { transform: "perspective(1500px) rotateX(-89deg)", filter: "brightness(.62)" },
      ],
      { duration: 560, easing: "cubic-bezier(.5,.05,.3,1)", fill: "forwards" },
    ).onfinish = () => copy.remove();
  });

  return { root, before };
}
