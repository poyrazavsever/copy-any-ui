"use client";

import {
  type CSSProperties,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

/**
 * A pile of cards that deals itself out into a list. Closed, the cards share one grid cell and
 * each one below the top sits a little lower and smaller, so it reads as a deck. Press the deck
 * and the cards take their own rows: each slot glides from where it was to where it lands
 * (measured once, then played with the Web Animations API, a step apart), while the card inside
 * grows back to full size. "Show less" gathers them back. Focus moves to whichever control
 * remains. Reduced motion: the list simply changes.
 */
const css = `
.drape-deck { display: grid; }
.drape-deck[data-open="false"] { padding-bottom: 1.25rem; }
.drape-deck[data-open="false"] > .drape-deck__slot { grid-area: 1 / 1; }
.drape-deck[data-open="true"] { gap: 0.5rem; }
.drape-deck__slot { position: relative; min-width: 0; z-index: var(--deck-z); }
.drape-deck__card { transform-origin: 50% 100%;
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)) var(--deck-delay, 0ms),
    opacity var(--dui-duration-base, 220ms) ease-out var(--deck-delay, 0ms); }
.drape-deck[data-open="false"] .drape-deck__card { transform: translateY(calc(var(--deck-depth) * 10px)) scale(calc(1 - var(--deck-depth) * 0.05)); }
.drape-deck[data-open="false"] .drape-deck__slot[data-deep="true"] .drape-deck__card { opacity: 0; }
.drape-deck[data-open="false"] .drape-deck__slot:not(:first-child) .drape-deck__card > * { opacity: 0; transition: opacity var(--dui-duration-fast, 150ms) ease-out; }
.drape-deck__card > * { transition: opacity var(--dui-duration-base, 220ms) ease-out var(--deck-delay, 0ms); }
@media (prefers-reduced-motion: reduce) { .drape-deck__card, .drape-deck__card > * { transition: none; } }
`;

const slotsOf = (el: HTMLElement | null) =>
  Array.from(el?.querySelectorAll<HTMLElement>(".drape-deck__slot") ?? []);

export interface DeckCard {
  id: string;
  content: ReactNode;
}

export function DeckFan({
  cards,
  title,
  className,
}: {
  cards: DeckCard[];
  /** The heading above the deck, e.g. "Notifications". */
  title: string;
  className?: string;
}) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const deck = useRef<HTMLDivElement>(null);
  const before = useRef<number[] | null>(null);
  const openBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);

  const toggle = (next: boolean) => {
    before.current = slotsOf(deck.current).map((s) => s.getBoundingClientRect().top);
    moveFocus.current = true;
    setOpen(next);
  };

  useLayoutEffect(() => {
    if (moveFocus.current) {
      moveFocus.current = false;
      (open ? closeBtn : openBtn).current?.focus();
    }
    const first = before.current;
    before.current = null;
    if (!first || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const style = getComputedStyle(document.documentElement);
    const slow = Number.parseFloat(style.getPropertyValue("--dui-duration-slow")) || 360;
    slotsOf(deck.current).forEach((s, i) => {
      const dy = (first[i] ?? 0) - s.getBoundingClientRect().top;
      if (Math.abs(dy) < 1) return;
      s.animate([{ transform: `translateY(${Math.round(dy)}px)` }, { transform: "none" }], {
        duration: slow * 1.4,
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        delay: (open ? i : cards.length - 1 - i) * 35,
        fill: "backwards",
      });
    });
  }, [open, cards.length]);

  return (
    <section aria-labelledby={`${uid}-h`} className={cn("min-w-0", className)}>
      <style href="drapeui-deck-fan" precedence="drapeui">
        {css}
      </style>
      <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
        <h3 id={`${uid}-h`} className="m-0 font-medium">
          {title} <span className="text-sm font-normal text-muted-foreground">{cards.length}</span>
        </h3>
        {open && (
          <button
            ref={closeBtn}
            type="button"
            aria-expanded
            aria-controls={`${uid}-list`}
            onClick={() => toggle(false)}
            className="rounded-full bg-muted px-3 py-1 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Show less
          </button>
        )}
      </div>
      <div ref={deck} id={`${uid}-list`} className="drape-deck relative" data-open={open}>
        {cards.map((c, i) => (
          <div
            key={c.id}
            className="drape-deck__slot"
            data-deep={i > 2}
            inert={!open}
            style={
              {
                "--deck-z": cards.length - i,
                "--deck-depth": Math.min(i, 2),
                "--deck-delay": `${(open ? i : 0) * 35}ms`,
              } as CSSProperties
            }
          >
            <div className="drape-deck__card rounded-2xl border bg-card text-card-foreground shadow-sm">
              <div>{c.content}</div>
            </div>
          </div>
        ))}
        {!open && (
          <button
            ref={openBtn}
            type="button"
            aria-expanded={false}
            aria-controls={`${uid}-list`}
            onClick={() => toggle(true)}
            className="absolute inset-0 z-50 cursor-pointer rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="sr-only">Show all {cards.length}</span>
          </button>
        )}
      </div>
    </section>
  );
}
