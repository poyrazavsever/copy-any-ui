"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { tokenEase, tokenMs, trapTab, useEscape } from "./overlay-utils";

/**
 * A gallery whose photos open by growing out of their thumbnails. The big picture is
 * measured, then started at the thumbnail's exact place and size and played to its own
 * (FLIP), so it looks like the thumbnail itself lifted off the grid. Arrow keys or the
 * side buttons step through the set; closing shrinks the picture back into whichever
 * thumbnail it is now, and focus returns to that thumbnail.
 *
 * Thumbnails and the big picture share one aspect ratio (`ratio`), so the zoom never
 * stretches. Only transform and opacity animate; with reduced motion it simply fades.
 */
const css = `
.drape-lb__thumb[data-lifted] { visibility: hidden; }
.drape-lb { position: absolute; inset: 0; z-index: 30; display: grid; place-items: center; container-type: size; }
.drape-lb__backdrop { position: absolute; inset: 0; background: rgb(9 9 11 / 0.92);
  animation: drape-lb-fade var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) both; }
.drape-lb[data-state="closed"] { pointer-events: none; }
.drape-lb[data-state="closed"] .drape-lb__backdrop, .drape-lb[data-state="closed"] .drape-lb__chrome {
  animation: drape-lb-out var(--dui-duration-base, 220ms) ease-in both; }
.drape-lb__chrome { animation: drape-lb-fade var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out) var(--dui-duration-base, 220ms) both; }
.drape-lb__frame { position: relative; width: min(92cqw, calc((100cqh - 7.5rem) * var(--lb-ratio, 1.333))); aspect-ratio: var(--lb-ratio, 1.333);
  overflow: hidden; border-radius: 0.75rem; transform-origin: 0 0; }
.drape-lb__img { position: absolute; inset: 0; }
.drape-lb__img[data-dir] { animation: drape-lb-swap var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) both; }
@keyframes drape-lb-fade { from { opacity: 0; } }
@keyframes drape-lb-out { to { opacity: 0; } }
@keyframes drape-lb-swap { from { opacity: 0; transform: translateX(calc(var(--dir, 1) * 24px)) scale(1.02); } }
@media (prefers-reduced-motion: reduce) {
  .drape-lb__img[data-dir] { animation-name: drape-lb-fade; }
}
`;

export interface LightboxItem {
  id: string;
  alt: string;
  caption?: ReactNode;
  /** The picture; it fills its box at any size. */
  image: ReactNode;
}

interface ZoomLightboxProps {
  items: LightboxItem[];
  /** Width over height of every picture. */
  ratio?: number;
  /** Classes for the grid of thumbnails. */
  className?: string;
  thumbClassName?: string;
}

export function ZoomLightbox({
  items,
  ratio = 4 / 3,
  className = "",
  thumbClassName = "",
}: ZoomLightboxProps) {
  const [index, setIndex] = useState<number | null>(null);
  const [closing, setClosing] = useState(false);
  const [dir, setDir] = useState(0);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const frame = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);
  const returnTo = useRef<number | null>(null);

  // Back to the thumbnail once it is visible again.
  useEffect(() => {
    if (index !== null || returnTo.current === null) return;
    thumbs.current[returnTo.current]?.focus({ preventScroll: true });
    returnTo.current = null;
  }, [index]);

  /** Transform that puts the frame exactly over thumbnail `i`. */
  const overThumb = useCallback((i: number) => {
    const f = frame.current;
    const t = thumbs.current[i];
    if (!f || !t) return null;
    const fr = f.getBoundingClientRect();
    const tr = t.getBoundingClientRect();
    const sx = tr.width / fr.width;
    const sy = tr.height / fr.height;
    return `translate(${tr.left - fr.left}px, ${tr.top - fr.top}px) scale(${sx}, ${sy})`;
  }, []);

  // Open: play from the thumbnail to the frame's own place. Runs once per opening.
  useLayoutEffect(() => {
    if (index === null) {
      opened.current = false;
      return;
    }
    if (opened.current) return;
    opened.current = true;
    const f = frame.current;
    const from = overThumb(index);
    closeBtn.current?.focus({ preventScroll: true });
    if (!f || !from) return;
    f.animate([{ transform: from }, { transform: "none" }], {
      duration: tokenMs(f, "--dui-duration-slow", 360) * 1.25,
      easing: tokenEase(f, "--dui-ease-spring", "cubic-bezier(0.2, 0.8, 0.2, 1)"),
    });
  }, [index, overThumb]);

  const close = useCallback(() => {
    if (index === null || closing) return;
    setClosing(true);
    const f = frame.current;
    const to = overThumb(index);
    const done = () => {
      setIndex(null);
      setClosing(false);
      setDir(0);
      returnTo.current = index;
    };
    if (!f || !to) return done();
    const ms = tokenMs(f, "--dui-duration-slow", 360);
    if (!ms) return done();
    const a = f.animate([{ transform: "none" }, { transform: to }], {
      duration: ms,
      easing: tokenEase(f, "--dui-ease-out", "cubic-bezier(0.2, 0.8, 0.2, 1)"),
      fill: "forwards",
    });
    a.onfinish = done;
  }, [index, closing, overThumb]);

  const step = (d: number) => {
    if (index === null || closing) return;
    setDir(d);
    setIndex((index + d + items.length) % items.length);
  };

  useEscape(index !== null, close);

  const item = index === null ? null : items[index];
  return (
    <>
      <style href="drapeui-zoom-lightbox" precedence="drapeui">
        {css}
      </style>
      <div className={className}>
        {items.map((it, i) => (
          <button
            key={it.id}
            ref={(el) => {
              thumbs.current[i] = el;
            }}
            type="button"
            aria-label={`Open ${it.alt}`}
            className={`drape-lb__thumb relative block overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring ${thumbClassName}`}
            style={{ aspectRatio: ratio }}
            data-lifted={index === i || undefined}
            onClick={() => {
              setDir(0);
              setIndex(i);
            }}
          >
            {it.image}
          </button>
        ))}
      </div>
      {item && index !== null && (
        <div
          className="drape-lb"
          data-state={closing ? "closed" : "open"}
          role="dialog"
          aria-modal="true"
          aria-label={item.alt}
          style={{ "--lb-ratio": ratio } as React.CSSProperties}
          onKeyDown={(e) => {
            trapTab(e);
            if (e.key === "ArrowRight") step(1);
            if (e.key === "ArrowLeft") step(-1);
          }}
        >
          <div className="drape-lb__backdrop" aria-hidden onPointerDown={close} />
          <div className="relative grid w-full min-w-0 justify-items-center gap-3">
            <div ref={frame} className="drape-lb__frame">
              <div
                key={item.id}
                className="drape-lb__img"
                data-dir={dir || undefined}
                style={{ "--dir": dir } as React.CSSProperties}
              >
                {item.image}
              </div>
            </div>
            <div className="drape-lb__chrome flex w-[min(92cqw,40rem)] min-w-0 items-center justify-between gap-3 px-1 text-sm text-white">
              <p className="min-w-0 truncate">
                {item.caption ?? item.alt}
                <span className="ml-2 text-white/55 tabular-nums">
                  {index + 1} / {items.length}
                </span>
              </p>
              <div className="flex shrink-0 gap-1">
                <LbButton label="Previous photo" onClick={() => step(-1)}>
                  <ChevronLeft className="size-4" />
                </LbButton>
                <LbButton label="Next photo" onClick={() => step(1)}>
                  <ChevronRight className="size-4" />
                </LbButton>
                <LbButton label="Close" onClick={close} buttonRef={closeBtn}>
                  <X className="size-4" />
                </LbButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function LbButton({
  label,
  onClick,
  children,
  buttonRef,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  buttonRef?: React.Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
    >
      {children}
    </button>
  );
}
