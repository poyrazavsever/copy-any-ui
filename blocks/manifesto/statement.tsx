"use client";

import { Fragment, type ReactNode, useEffect, useRef } from "react";
import s from "./manifesto.module.css";

/** A word, or a photo that sits in the line like a word. */
export type Piece = string | { src: string };

/** How many pieces are part-way lit at the same time. */
const SPREAD = 3.2;
/** Pieces already lit before any scroll. */
const HEAD_START = 7.4;
/** The last stretch of the scroll holds the finished statement. */
const HOLD = 0.9;
const PALE = 0.15;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => n * n * (3 - 2 * n);

interface Item {
  el: HTMLElement;
  img: HTMLElement | null;
  line: number;
  width: number;
}

export function Statement({
  pieces,
  footer,
  className,
}: {
  pieces: Piece[];
  footer: ReactNode;
  className: string;
}) {
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const section = root.current;
    const heading = text.current;
    if (!section || !heading) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let items: Item[] = [];
    let raf = 0;
    let visible = true;
    let shown = 0;
    let last = 0;
    const total = pieces.length + SPREAD;

    // The type is laid out once with every photo open. Closing a photo only pulls its line together with
    // transforms, so nothing reflows and no word ever jumps to another line.
    const measure = () => {
      // The space between the first two words, so a closed photo leaves exactly one space behind.
      const [first, second] = heading.querySelectorAll<HTMLElement>("[data-piece]");
      const gap = second ? second.offsetLeft - first.offsetLeft - first.offsetWidth : 0;
      let line = -1;
      let bottom = Number.NEGATIVE_INFINITY;
      items = [...heading.querySelectorAll<HTMLElement>("[data-piece]")].map((el) => {
        const middle = el.offsetTop + el.offsetHeight / 2;
        if (middle > bottom) {
          line += 1;
          bottom = el.offsetTop + el.offsetHeight;
        }
        const img = el.querySelector<HTMLElement>("img");
        return { el, img, line, width: img ? el.offsetWidth + gap : 0 };
      });
    };

    const target = () => {
      const run = section.offsetHeight - innerHeight;
      const p = run > 0 ? clamp(-section.getBoundingClientRect().top / (run * HOLD)) : 1;
      return HEAD_START + (total - HEAD_START) * p;
    };

    const paint = () => {
      const open = items.map((_, i) => smooth(clamp((shown - i) / SPREAD)));
      items.forEach((it, i) => {
        let x = 0;
        items.forEach((other, j) => {
          if (other.line !== it.line || !other.img || i === j) return;
          x += ((1 - open[j]) * other.width * (j > i ? 1 : -1)) / 2;
        });
        it.el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
        if (it.img) {
          const cut = (1 - open[i]) * 50;
          it.el.style.clipPath = `inset(0 ${cut.toFixed(2)}% round var(--photo-radius))`;
          it.img.style.transform = `scale(${(1.5 - 0.5 * open[i]).toFixed(3)})`;
        } else {
          it.el.style.opacity = (PALE + (1 - PALE) * open[i]).toFixed(3);
        }
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(48, now - last || 16);
      last = now;
      const to = target();
      shown += (to - shown) * (1 - Math.exp(-dt / 130));
      if (Math.abs(to - shown) < 0.004) shown = to;
      paint();
      raf = visible && shown !== to ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const relayout = () => {
      measure();
      paint();
      wake();
    };

    relayout();
    document.fonts.ready.then(relayout);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    io.observe(section);
    const ro = new ResizeObserver(relayout);
    ro.observe(heading);
    addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      removeEventListener("scroll", wake);
    };
  }, [pieces]);

  return (
    <section ref={root} className={className}>
      <div className={s.stage}>
        <h2 ref={text} className={s.statement}>
          {pieces.map((p, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the statement is fixed and words repeat
            <Fragment key={i}>
              {typeof p === "string" ? (
                <span data-piece className={s.word}>
                  {p}
                </span>
              ) : (
                <span data-piece className={s.photo}>
                  {/* biome-ignore lint/performance/noImgElement: small remote photo inside a line of type */}
                  <img src={p.src} alt="" />
                </span>
              )}{" "}
            </Fragment>
          ))}
        </h2>
        {footer}
      </div>
    </section>
  );
}
