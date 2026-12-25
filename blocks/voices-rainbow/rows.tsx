"use client";

import { X } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { Face } from "./face";
import { rows } from "./letters";
import { useBelt } from "./use-belt";
import s from "./voices-rainbow.module.css";

const colors = ["coral", "blue", "yellow", "violet", "orange", "green", "pink"];
/** Seven colours, warm next to cool; the second row starts further on. */
const colorOf = (row: number, i: number) => `var(--sec-${colors[(i + row * 3) % 7]})`;

type Spot = { row: number; i: number };

export function Rows({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<Spot | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const flood = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const belt = useBelt(root);

  /** The new colour runs out from the card, or back into it. */
  const paint = (spot: Spot | null, at: { x: number; y: number }) => {
    const top = flood.current;
    const low = under.current;
    if (!top || !low) return;
    const from = `circle(0px at ${at.x}px ${at.y}px)`;
    const to = `circle(150vmax at ${at.x}px ${at.y}px)`;
    low.style.setProperty(
      "--c",
      spot && open ? top.style.getPropertyValue("--c") : "var(--sec-bg)",
    );
    if (spot) top.style.setProperty("--c", colorOf(spot.row, spot.i));
    for (const a of top.getAnimations()) a.cancel();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    top.style.clipPath = spot ? "none" : from;
    if (!still)
      top.animate(
        { clipPath: spot ? [from, to] : [to, from] },
        {
          duration: spot ? 1100 : 700,
          easing: spot ? "cubic-bezier(.3,.1,.2,1)" : "cubic-bezier(.4,0,.2,1)",
        },
      );
  };

  const pick = (spot: Spot) => {
    if (open?.row === spot.row && open.i === spot.i) return;
    paint(spot, belt.grow(spot.row, spot.i));
    setOpen(spot);
  };

  const shut = (refocus = true) => {
    if (!open) return;
    paint(null, belt.shrink());
    if (refocus)
      belt.card(open.row, open.i)?.querySelector("button")?.focus({ preventScroll: true });
    setOpen(null);
  };

  useEffect(() => {
    if (open) close.current?.focus({ preventScroll: true });
  }, [open]);

  const keys = (e: KeyboardEvent) => {
    if (!open) return;
    if (e.key === "Escape") shut();
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (by) {
      e.preventDefault();
      pick({ row: open.row, i: (open.i + by + 7) % 7 });
    }
  };

  const down = (e: PointerEvent, row: number) => {
    if (e.button || (e.target as Element).closest(`.${s.full}`)) return;
    belt.hold(row, e.nativeEvent, () => shut(false));
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Escape and the arrows work anywhere inside
    <div className={s.stage} ref={root} onKeyDown={keys} data-open={!!open || undefined}>
      <div className={s.ground} ref={under} />
      <div className={s.ground} ref={flood} />
      <header className={s.head}>{children}</header>
      <div className={s.rows}>
        {rows.map((row, r) => (
          <div
            key={row[0].name}
            className={s.row}
            data-row={r}
            onPointerDown={(e) => down(e, r)}
            onPointerEnter={(e) => e.pointerType === "mouse" && belt.rest(r, true)}
            onPointerLeave={() => belt.rest(r, false)}
          >
            <ul>
              {row.map((l, i) => {
                const on = open?.row === r && open.i === i;
                const name = (
                  <span className={s.who}>
                    <strong>{l.name}</strong>
                    {l.town}
                  </span>
                );
                return (
                  <li
                    key={l.name}
                    className={s.card}
                    data-on={on || undefined}
                    style={
                      { "--c": colorOf(r, i), "--w": l.wide, "--x": before(r, i) } as CSSProperties
                    }
                  >
                    <button
                      type="button"
                      className={s.front}
                      aria-expanded={on}
                      tabIndex={on ? -1 : undefined}
                      onClick={(e) => {
                        if (belt.moved() && e.detail) return;
                        pick({ row: r, i });
                      }}
                      onFocus={(e) => e.currentTarget.matches(":focus-visible") && belt.show(r, i)}
                    >
                      <span className={s.quote}>{l.short}</span>
                      {name}
                    </button>
                    <div className={s.face}>
                      <Face look={l.look} />
                    </div>
                    {on && (
                      // biome-ignore lint/a11y/useSemanticElements: a group inside a list item
                      <div className={s.full} role="group" aria-label={`Letter from ${l.name}`}>
                        <p className={s.letter}>{l.long}</p>
                        <p className={s.who}>
                          <strong>{l.name}</strong>
                          {l.town}
                          <br />
                          {l.bought}
                        </p>
                        <button
                          type="button"
                          ref={close}
                          className={s.close}
                          aria-label="Close the letter"
                          onClick={() => shut()}
                        >
                          <X aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Widths of the cards before this one, for the first picture without a script. */
const before = (r: number, i: number) => rows[r].slice(0, i).reduce((n, l) => n + l.wide, 0);
