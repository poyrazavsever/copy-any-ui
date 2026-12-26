"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { type Board, makeBoard } from "./cords";
import { events, muted, places, type Quiet, spot, type Wire, wire } from "./lines";
import s from "./settings-switchboard.module.css";

/** The first picture: the same cords as plain curves, until the living ones take over. */
function FirstCords({ on, small }: { on: Set<Wire>; small?: boolean }) {
  return (
    <svg
      className={small ? s.firstSmall : s.first}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {events.flatMap((ev, e) =>
        places.map((pl, p) => {
          if (!on.has(wire(e, p)) || (small && e > 0)) return null;
          const x1 = small ? 20 : spot.outlet;
          const y1 = small ? 12.5 : spot.row(e);
          const x2 = small ? 47 : spot.hole(e);
          const y2 = spot.plate(p) + (small ? 7 : 4);
          const low = Math.max(y1, y2) + 9;
          return (
            <path
              key={`${ev.short}-${pl.name}`}
              data-cord={e % 5}
              d={`M${x1} ${y1}C${x1 + 3} ${low} ${x2 - 3} ${low + 4} ${x2} ${y2}`}
            />
          );
        }),
      )}
    </svg>
  );
}

export function Switchboard({
  on,
  quiet,
  test,
  change,
}: {
  on: Set<Wire>;
  quiet: Quiet;
  /** Goes up by one for every test. */
  test: number;
  change: (cut: Wire | null, add: Wire | null) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const board = useRef<Board | null>(null);
  const now = useRef({ on, quiet, change });
  now.current = { on, quiet, change };
  const [live, setLive] = useState(false);
  const [line, setLine] = useState(0);
  const [focus, setFocus] = useState<Wire>("0-0");
  const press = useRef<{ e: number; p: number | null; x: number; y: number; far: boolean } | null>(
    null,
  );
  const eaten = useRef(false);

  useEffect(() => {
    const el = root.current;
    const c = canvas.current;
    if (!el || !c) return;
    const hole = (id: Wire) => el.querySelector<HTMLElement>(`[data-hole="${id}"]`);
    const b = makeBoard(el, c, {
      move: (cut, add) => now.current.change(cut, add),
      lit: (id, yes) => hole(id)?.toggleAttribute("data-lit", yes),
      arrive: (id) => {
        const lamp = hole(id)?.querySelector("i");
        const big = el.querySelector(`[data-lamp="${id.slice(2)}"]`);
        for (const l of [lamp, big])
          l?.animate(
            [
              { boxShadow: "0 0 0 0 var(--sec-lamp)", filter: "brightness(1.5)" },
              { boxShadow: "0 0 1.4rem 0.5rem var(--sec-lamp)", filter: "brightness(1.35)" },
              { boxShadow: "0 0 0 0 transparent", filter: "none" },
            ],
            { duration: 620, easing: "ease-out" },
          );
      },
      near: (e, p) => {
        el.toggleAttribute("data-holding", e !== null);
        for (const h of el.querySelectorAll<HTMLElement>("[data-hole]")) {
          h.toggleAttribute("data-open", e !== null && h.dataset.hole?.startsWith(`${e}-`));
          h.toggleAttribute("data-near", e !== null && p !== null && h.dataset.hole === wire(e, p));
        }
      },
    });
    board.current = b;
    const place = (first: boolean) => {
      b.measure();
      const { on: set, quiet: q } = now.current;
      b.sync(set, (e, p) => muted(q, e, p), first);
    };
    place(true);
    setLive(true);
    let wide = c.offsetWidth;
    let high = c.offsetHeight;
    const watch = new ResizeObserver(() => {
      if (c.offsetWidth === wide && c.offsetHeight === high) return;
      wide = c.offsetWidth;
      high = c.offsetHeight;
      b.reset();
      place(true);
    });
    watch.observe(c);
    const seen = () => (document.hidden ? b.stop() : b.wake());
    document.addEventListener("visibilitychange", seen);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", seen);
      b.stop();
    };
  }, []);

  useEffect(() => {
    board.current?.paints();
    board.current?.sync(on, (e, p) => muted(quiet, e, p), false);
  }, [on, quiet]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: another line on a phone means other jacks
  useEffect(() => {
    if (!root.current || getComputedStyle(root.current).getPropertyValue("--one").trim() !== "1")
      return;
    board.current?.measure();
    board.current?.sync(now.current.on, (e, p) => muted(now.current.quiet, e, p), false);
  }, [line]);

  useEffect(() => {
    if (test) board.current?.test();
  }, [test]);

  const down = (e: number, p: number | null) => (ev: PointerEvent<HTMLButtonElement>) => {
    eaten.current = false;
    if (ev.button || (p !== null && !on.has(wire(e, p)))) return;
    if (p !== null && muted(quiet, e, p)) return;
    ev.currentTarget.setPointerCapture(ev.pointerId);
    press.current = { e, p, x: ev.clientX, y: ev.clientY, far: false };
  };
  const move = (ev: PointerEvent) => {
    const d = press.current;
    if (!d) return;
    if (!d.far) {
      if (Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 5) return;
      d.far = true;
      if (!board.current?.grab(d.e, d.p, ev.clientX, ev.clientY)) {
        press.current = null;
        return;
      }
    }
    board.current?.drag(ev.clientX, ev.clientY);
  };
  const up = () => {
    const d = press.current;
    press.current = null;
    if (!d?.far) return;
    eaten.current = true;
    board.current?.drop(d.p);
  };
  const hands = (e: number, p: number | null) => ({
    onPointerDown: down(e, p),
    onPointerMove: move,
    onPointerUp: up,
    onPointerCancel: up,
  });

  const toggle = (e: number, p: number) => {
    if (eaten.current) {
      eaten.current = false;
      return;
    }
    const id = wire(e, p);
    if (on.has(id)) change(id, null);
    else change(null, id);
  };

  const keys = (e: number, p: number) => (ev: KeyboardEvent) => {
    const by: Record<string, [number, number]> = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
    };
    const go = by[ev.key];
    if (!go) return;
    ev.preventDefault();
    const ne = (e + go[0] + events.length) % events.length;
    const np = (p + go[1] + places.length) % places.length;
    setFocus(wire(ne, np));
    setLine(ne);
    requestAnimationFrame(() =>
      root.current?.querySelector<HTMLElement>(`[data-hole="${wire(ne, np)}"]`)?.focus(),
    );
  };

  const turn = (by: number) => {
    const next = (line + by + events.length) % events.length;
    setLine(next);
    setFocus(wire(next, 0));
  };

  return (
    <div
      ref={root}
      className={s.board}
      data-live={live || undefined}
      data-quiet={quiet.on || undefined}
      data-line={line}
    >
      <div className={s.stepper}>
        <button type="button" onClick={() => turn(-1)} aria-label="Previous event">
          <ChevronLeft aria-hidden="true" />
        </button>
        <p aria-live="polite">
          <b>{events[line].name}</b>
          {line + 1} of {events.length}
        </p>
        <button type="button" onClick={() => turn(1)} aria-label="Next event">
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <div className={s.field}>
        <ul className={s.events}>
          {events.map((ev, e) => {
            const free = places.findIndex((_, p) => !on.has(wire(e, p)));
            return (
              <li key={ev.name} data-off={line !== e || undefined}>
                <span>{ev.name}</span>
                <button
                  type="button"
                  className={s.outlet}
                  data-cord={e % 5}
                  tabIndex={-1}
                  aria-label={
                    free < 0
                      ? `${ev.name}: every place is connected`
                      : `${ev.name}: connect ${places[free].name}`
                  }
                  {...hands(e, null)}
                  onClick={() => {
                    if (eaten.current) eaten.current = false;
                    else if (free >= 0) change(null, wire(e, free));
                  }}
                >
                  <i data-outlet={e} data-full={free < 0 || undefined} />
                </button>
              </li>
            );
          })}
        </ul>
        <fieldset className={s.places}>
          <legend>Connections. Use the arrow keys to move and Space to plug or unplug.</legend>
          {places.map((pl, p) => (
            <div key={pl.name} className={s.plate} data-plate={p}>
              <div className={s.strip} />
              {events.map((ev, e) => {
                const id = wire(e, p);
                return (
                  <button
                    key={ev.name}
                    type="button"
                    className={s.hole}
                    data-hole={id}
                    data-cord={e % 5}
                    data-off={line !== e || undefined}
                    data-lit={(on.has(id) && !muted(quiet, e, p)) || undefined}
                    tabIndex={focus === id ? 0 : -1}
                    aria-pressed={on.has(id)}
                    aria-label={`${ev.name}, ${pl.name}`}
                    onFocus={() => setFocus(id)}
                    onKeyDown={keys(e, p)}
                    {...hands(e, p)}
                    onClick={() => toggle(e, p)}
                  >
                    <i />
                  </button>
                );
              })}
              <div className={s.place}>
                <span
                  className={s.lamp}
                  data-lamp={p}
                  data-lit={
                    events.some((_, e) => on.has(wire(e, p)) && !muted(quiet, e, p)) || undefined
                  }
                />
                <h3>{pl.name}</h3>
                <p>{pl.how}</p>
              </div>
            </div>
          ))}
        </fieldset>
        <FirstCords on={on} />
        <FirstCords on={on} small />
        <canvas ref={canvas} className={s.canvas} />
      </div>
    </div>
  );
}
