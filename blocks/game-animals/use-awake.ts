import { type RefObject, useEffect } from "react";

/** Slow loops rest while nobody looks: off screen, or after half a minute without a hand on it. */
export function useAwake(ref: RefObject<HTMLElement | null>, wait = 30000) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let seen = true;
    let timer = 0;
    const set = (still: boolean) => el.toggleAttribute("data-still", still);
    const poke = () => {
      clearTimeout(timer);
      set(!seen);
      if (seen) timer = window.setTimeout(() => set(true), wait);
    };
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      poke();
    });
    eye.observe(el);
    addEventListener("pointermove", poke, { passive: true });
    addEventListener("pointerdown", poke, { passive: true });
    addEventListener("keydown", poke);
    return () => {
      clearTimeout(timer);
      eye.disconnect();
      removeEventListener("pointermove", poke);
      removeEventListener("pointerdown", poke);
      removeEventListener("keydown", poke);
    };
  }, [ref, wait]);
}
