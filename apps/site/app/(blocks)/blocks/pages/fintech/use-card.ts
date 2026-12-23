import { type RefObject, useEffect, useRef } from "react";
import { type Card, type CardLook, createCard } from "./card-engine";

type Options = {
  canvas: RefObject<HTMLCanvasElement | null>;
  spot: RefObject<HTMLElement | null>;
  look: () => Omit<CardLook, "colors" | "font" | "face" | "sheen" | "print"> & { dark: boolean };
  /** How far the card has come apart, 0 to 1, from the canvas position on screen. */
  loose: (rect: DOMRect) => number;
  /** Lets the squares fly together once when the page opens. */
  gather?: boolean;
};

/** Runs one card: sizes it to its placeholder, follows the pointer, and rests when off screen. */
export function useCard({ canvas, spot, look, loose, gather }: Options) {
  const card = useRef<Card | null>(null);
  const wake = useRef<() => void>(() => {});
  const options = useRef({ look, loose, gather });

  useEffect(() => {
    const cv = canvas.current;
    const at = spot.current;
    if (!cv || !at) return;
    const css = getComputedStyle(cv);
    const v = (n: string) => css.getPropertyValue(n).trim();
    const { dark, ...rest } = options.current.look();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = createCard(
      cv,
      {
        ...rest,
        face: dark ? v("--page-fg") : v("--page-accent"),
        sheen: dark ? v("--card-sheen") : v("--card-blue-sheen"),
        print: dark
          ? [v("--page-spark"), v("--page-on-dark"), v("--card-date")]
          : [v("--card-ink"), v("--card-ink"), v("--card-ink")],
        font: css.fontFamily,
        colors: {
          v: v("--page-accent"),
          l: v("--page-spark"),
          k: v(dark ? "--page-fg" : "--page-blue-ink"),
        },
      },
      still,
    );
    if (!c) return;
    card.current = c;
    let frame = 0;
    let seen = true;
    let first = true;
    const begin = performance.now();

    const measure = () => {
      const a = cv.getBoundingClientRect();
      const b = at.getBoundingClientRect();
      c.resize(cv.clientWidth, cv.clientHeight, {
        x: b.left - a.left + b.width / 2,
        y: b.top - a.top + b.height / 2,
        w: at.clientWidth,
      });
    };
    const tick = (now: number) => {
      const t = now / 1000;
      const opening = options.current.gather ? Math.max(0, 1 - (now - begin) / 900) * 0.9 : 0;
      const l = still ? 0 : options.current.loose(cv.getBoundingClientRect());
      c.draw(t, Math.max(l, still ? 0 : opening, 0));
      first = false;
      frame = seen && !still ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    wake.current = kick;
    measure();
    if (options.current.gather) kick();
    else c.draw(0, 0);
    // The card is printed on a canvas, so it is redrawn once the web font is there.
    document.fonts.ready.then(() => {
      measure();
      if (!frame) c.draw(0, 0);
    });

    const ro = new ResizeObserver(() => {
      measure();
      if (!first) kick();
      else c.draw(0, 0);
    });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) kick();
      else if (!options.current.gather) c.settle();
    });
    io.observe(cv);
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = cv.getBoundingClientRect();
      c.point(e.clientX - r.left, e.clientY - r.top);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      card.current = null;
    };
  }, [canvas, spot]);

  return { card, wake };
}
