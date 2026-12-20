"use client";

import { type CSSProperties, type ReactNode, useRef, useState } from "react";

/**
 * A pile of cards you flick through, and nothing is thrown away: drag the top card and it
 * follows your finger with a slight tilt; let go past a third of its width, or flick it
 * fast, and it keeps the speed you gave it, flies off that way, then tucks in behind the
 * pile and springs into last place. Let go early and it springs back. The cards behind sit
 * a step lower and smaller and move up one step as each card leaves.
 *
 * Arrow keys send the top card left or right, Backspace (or the Back button you render with
 * `back`) brings the last one to the front, and each new top card is announced.
 */
const css = `
.drape-cstack { display: grid; outline: none; border-radius: 1rem; padding-bottom: calc(var(--cstack-gap, 14px) * 3); }
.drape-cstack:focus-visible { box-shadow: 0 0 0 2px var(--background, #fff), 0 0 0 4px var(--ring, #888); }
.drape-cstack__card { grid-area: 1 / 1; min-width: 0; user-select: none; -webkit-user-select: none; touch-action: pan-y;
  transform: translateY(calc(var(--d) * var(--cstack-gap, 14px))) scale(calc(1 - var(--d) * 0.06));
  transition: transform calc(var(--dui-duration-slow, 400ms) * 1.4) var(--cstack-ease, cubic-bezier(0.34, 1.4, 0.64, 1)),
    opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out),
    filter var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out);
  filter: brightness(calc(1 - var(--d) * 0.08)); }
.drape-cstack__card[data-top] { cursor: grab; }
.drape-cstack__card[data-drag] { cursor: grabbing; transition: none; }
.drape-cstack__card[data-fly] { transition: transform calc(var(--dui-duration-slow, 400ms) * 0.9) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)); }
@media (prefers-reduced-motion: reduce) {
  .drape-cstack__card, .drape-cstack__card[data-fly] { transition: opacity var(--dui-duration-base, 200ms) linear; }
}
`;

export interface StackCard {
  id: string;
  label: string;
  content: ReactNode;
}

type Track = {
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  t: number;
  vx: number;
  vy: number;
};

export function CycleStack({
  cards,
  label,
  className = "",
  back,
}: {
  cards: StackCard[];
  label: string;
  className?: string;
  /** Render a control that brings the last card back: `back={(fn) => <Button onClick={fn}>Back</Button>}`. */
  back?: (bringBack: () => void) => ReactNode;
}) {
  const [order, setOrder] = useState(() => cards.map((c) => c.id));
  const [moved, setMoved] = useState(false);
  const [flying, setFlying] = useState<string | null>(null);
  const els = useRef(new Map<string, HTMLDivElement>());
  const track = useRef<Track | null>(null);
  const byId = new Map(cards.map((c) => [c.id, c]));
  const topId = order[0];

  const finishFly = (id: string) => {
    const el = els.current.get(id);
    setOrder((o) => [...o.slice(1), o[0]]);
    setFlying(null);
    setMoved(true);
    if (el) {
      el.removeAttribute("data-fly");
      el.style.transform = "";
    }
  };

  const fly = (id: string, toX: number, toY: number) => {
    const el = els.current.get(id);
    if (!el || flying) return;
    setFlying(id);
    el.setAttribute("data-fly", "");
    el.style.transform = `translate(${Math.round(toX)}px, ${Math.round(toY)}px) rotate(${Math.round(toX / 14)}deg)`;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => finishFly(id), reduce ? 0 : 300);
  };

  const send = (side: 1 | -1) => {
    const el = els.current.get(topId);
    if (!el) return;
    fly(topId, side * el.offsetWidth * 1.25, -20);
  };

  const bringBack = () => {
    if (flying) return;
    setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]);
    setMoved(true);
  };

  return (
    <div className={`grid justify-items-center gap-5 ${className}`}>
      <style href="drapeui-cycle-stack" precedence="drapeui">
        {css}
      </style>
      <section
        aria-roledescription="carousel"
        aria-label={label}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the pile takes arrow keys
        tabIndex={0}
        className="drape-cstack w-full"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            send(e.key === "ArrowRight" ? 1 : -1);
          } else if (e.key === "Backspace") {
            e.preventDefault();
            bringBack();
          }
        }}
      >
        {order.map((id, depth) => {
          const card = byId.get(id);
          if (!card) return null;
          const top = depth === 0;
          return (
            // biome-ignore lint/a11y/useSemanticElements: a carousel slide, not a form fieldset
            <div
              key={id}
              ref={(el) => {
                if (el) els.current.set(id, el);
                else els.current.delete(id);
              }}
              role="group"
              aria-roledescription="card"
              aria-label={card.label}
              aria-hidden={!top}
              data-top={top ? "" : undefined}
              className="drape-cstack__card"
              style={
                {
                  "--d": depth,
                  zIndex: id === flying ? order.length + 1 : order.length - depth,
                  opacity: depth > 3 ? 0 : 1,
                } as CSSProperties
              }
              onPointerDown={(e) => {
                if (!top || flying || e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                e.currentTarget.setAttribute("data-drag", "");
                track.current = {
                  id,
                  x: e.clientX,
                  y: e.clientY,
                  dx: 0,
                  dy: 0,
                  t: e.timeStamp,
                  vx: 0,
                  vy: 0,
                };
              }}
              onPointerMove={(e) => {
                const t = track.current;
                if (!t || t.id !== id) return;
                const dx = e.clientX - t.x;
                const dy = e.clientY - t.y;
                const dt = Math.max(1, e.timeStamp - t.t);
                // Smooth the velocity a little so one jittery event doesn't decide the throw.
                t.vx = t.vx * 0.4 + ((dx - t.dx) / dt) * 0.6;
                t.vy = t.vy * 0.4 + ((dy - t.dy) / dt) * 0.6;
                t.dx = dx;
                t.dy = dy;
                t.t = e.timeStamp;
                e.currentTarget.style.transform = `translate(${dx}px, ${dy * 0.5}px) rotate(${(dx / 18).toFixed(2)}deg)`;
              }}
              onPointerUp={(e) => {
                const t = track.current;
                track.current = null;
                e.currentTarget.removeAttribute("data-drag");
                if (!t || t.id !== id) return;
                const w = e.currentTarget.offsetWidth;
                if (Math.abs(t.dx) > w * 0.33 || Math.abs(t.vx) > 0.55) {
                  const side = Math.sign(t.vx || t.dx) || 1;
                  fly(id, side * w * 1.2 + t.vx * 140, t.dy * 0.5 + t.vy * 140);
                } else {
                  e.currentTarget.style.transform = "";
                }
              }}
              onPointerCancel={(e) => {
                track.current = null;
                e.currentTarget.removeAttribute("data-drag");
                e.currentTarget.style.transform = "";
              }}
            >
              {card.content}
            </div>
          );
        })}
      </section>
      <p aria-live="polite" className="sr-only">
        {moved ? `Now showing ${byId.get(topId)?.label}` : ""}
      </p>
      {back?.(bringBack)}
    </div>
  );
}
