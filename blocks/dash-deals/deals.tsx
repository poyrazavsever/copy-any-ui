"use client";

import { Check, X } from "lucide-react";
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./dash-deals.module.css";
import {
  expected,
  type Offer,
  OLD,
  owners,
  pounds,
  type Stage,
  stageName,
  stages,
  start,
  step,
  tell,
  total,
} from "./data";
import { Forecast } from "./forecast";
import { Panel } from "./panel";
import { useDrag } from "./use-drag";

const EDGES = ["won", "lost"] as const;

export function Deals() {
  const [offers, setOffers] = useState(start);
  const [owner, setOwner] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>("papadakis");
  /** On a small screen the panel lies over the page, so it opens only when asked for. */
  const [open, setOpen] = useState(false);
  const [told, setTold] = useState<{ text: string; before: Offer[] } | null>(null);
  const [flight, setFlight] = useState<{ id: string; from: DOMRect } | null>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const focus = useRef<string | null>(null);

  // Undo is offered for a while, then the note leaves by itself.
  useEffect(() => {
    if (!told) return;
    const wait = setTimeout(() => setTold(null), 9000);
    return () => clearTimeout(wait);
  }, [told]);

  const list = offers.filter((o) => !owner || o.owner === owner);
  const one = offers.find((o) => o.id === chosen);
  const change = (id: string, next: Partial<Offer>) =>
    setOffers(offers.map((o) => (o.id === id ? { ...o, ...next } : o)));

  const move = (id: string, to: Stage, from?: DOMRect) => {
    const o = offers.find((x) => x.id === id);
    if (!o || o.stage === to) return;
    const row = from ?? root.current?.querySelector(`[data-row="${id}"]`)?.getBoundingClientRect();
    setTold({ text: `${o.name}: ${stageName(to).toLowerCase()}.`, before: offers });
    change(id, { stage: to, quiet: 0, past: tell(o, stageName(to)) });
    setChosen(id);
    if (row && to !== "lost") setFlight({ id, from: row });
  };

  // The offer travels from where it was let go into its new place in the forecast.
  useLayoutEffect(() => {
    if (focus.current) {
      root.current?.querySelector<HTMLElement>(`[data-row="${focus.current}"]`)?.focus();
      focus.current = null;
    }
    const block = flight && root.current?.querySelector<HTMLElement>(`[data-block="${flight.id}"]`);
    const el = flyer.current;
    if (!flight) return;
    if (!block || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFlight(null);
      return;
    }
    // Without its transition the block already stands where it will end.
    block.style.transition = "none";
    const to = block.getBoundingClientRect();
    const from = flight.from;
    const high = Math.min(from.height, 64);
    const tone = getComputedStyle(block).backgroundColor;
    const at = (x: number, y: number, w: number, h: number) => ({
      transform: `translate(${x}px, ${y}px)`,
      width: `${w}px`,
      height: `${h}px`,
    });
    const half = Math.max(to.width, (from.width + to.width) / 2.4);
    const run = el.animate(
      [
        { ...at(from.left, from.top, from.width, high), easing: "cubic-bezier(0.5, 0, 0.6, 1)" },
        {
          ...at(
            from.left + (to.left - from.left) * 0.55,
            from.top + (to.top - from.top) * 0.62 - 24,
            half,
            52,
          ),
          background: tone,
          offset: 0.5,
          easing: "cubic-bezier(0.2, 0.6, 0.2, 1)",
        },
        { ...at(to.left, to.top, to.width, to.height), background: tone },
      ],
      { duration: 820 },
    );
    run.onfinish = () => {
      block.style.transition = "";
      setFlight(null);
    };
    return () => {
      run.cancel();
      block.style.transition = "";
    };
  }, [flight]);

  const drag = useDrag(move, (id) => {
    const o = offers.find((x) => x.id === id);
    return o && <Row offer={o} />;
  });
  const choose = (id: string) => {
    setChosen(id);
    setOpen(true);
  };
  const undo = () => {
    if (told) setOffers(told.before);
    setTold(null);
  };
  const flying = offers.find((o) => o.id === flight?.id);

  return (
    <div className={s.desk} ref={root}>
      <header className={s.head}>
        <h1>Offers out</h1>
        <p>Fennimore Garden Rooms, Monday 1 March</p>
        <fieldset>
          <legend className={s.hidden}>Whose offers</legend>
          {[null, ...owners].map((name) => (
            <button
              key={name ?? "all"}
              type="button"
              aria-pressed={owner === name}
              onClick={() => setOwner(name)}
            >
              {name ?? "Everyone"}
            </button>
          ))}
        </fieldset>
      </header>

      <Forecast offers={list} chosen={chosen} flying={flight?.id ?? null} onChoose={choose} />

      <div className={s.board}>
        {stages.map((stage, i) => {
          const column = list.filter((o) => o.stage === i);
          return (
            <section
              key={stage.name}
              className={s.column}
              data-to={i}
              data-over={drag.over === i}
              style={{ "--ground": `var(--sec-ground-${i})` } as CSSProperties}
            >
              <header>
                <h2>{stage.name}</h2>
                <p>{pounds(total(column))}</p>
              </header>
              <ul>
                {column.map((o) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      className={s.row}
                      data-row={o.id}
                      data-held={drag.held === o.id}
                      aria-pressed={o.id === chosen}
                      aria-describedby="deals-keys"
                      onPointerDown={(e) => drag.take(e, o.id, o.stage)}
                      onContextMenu={(e) => drag.moved() && e.preventDefault()}
                      onClick={() => !drag.moved() && choose(o.id)}
                      onKeyDown={(e) => {
                        const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                        if (!by) return;
                        e.preventDefault();
                        focus.current = o.id;
                        move(o.id, step(o.stage, by));
                      }}
                    >
                      <Row offer={o} />
                    </button>
                  </li>
                ))}
              </ul>
              {column.length === 0 && <p className={s.none}>Nothing here</p>}
            </section>
          );
        })}
        <div className={s.edges}>
          {EDGES.map((to) => {
            const gone = list.filter((o) => o.stage === to);
            return (
              <section key={to} className={s.edge} data-to={to} data-over={drag.over === to}>
                {to === "won" ? <Check aria-hidden /> : <X aria-hidden />}
                <h2>{stageName(to)}</h2>
                <p>{gone.length ? pounds(total(gone)) : "None"}</p>
                {gone.length > 0 && (
                  <ul>
                    {gone.map((o) => (
                      <li key={o.id}>
                        <button type="button" data-row={o.id} onClick={() => choose(o.id)}>
                          {o.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      </div>
      <p className={s.hidden} id="deals-keys">
        Arrow right moves the offer one column on, arrow left one back.
      </p>

      <Panel
        key={chosen}
        offer={one}
        open={open}
        onClose={() => setOpen(false)}
        onChange={(next) => {
          if (one) change(one.id, next);
          // An undo after this would throw the new words away.
          setTold(null);
        }}
        onMove={(to) => one && move(one.id, to)}
      />

      {told && (
        <div className={s.told} role="status">
          <span>
            {told.text} Forecast {pounds(expected(list))}.
          </span>
          <button type="button" onClick={undo}>
            Undo
          </button>
          <button type="button" onClick={() => setTold(null)}>
            <X aria-hidden />
            <span className={s.hidden}>Close</span>
          </button>
        </div>
      )}
      {flying && (
        <div ref={flyer} className={s.flyer} aria-hidden="true">
          {flying.name}
        </div>
      )}
      {drag.ghost}
    </div>
  );
}

function Row({ offer: o }: { offer: Offer }) {
  const old = o.quiet >= OLD;
  return (
    <>
      <b>{o.name}</b>
      <span className={s.price}>{pounds(o.sum)}</span>
      <span className={s.room}>{o.room.split(",")[0]}</span>
      <span className={s.quiet} data-old={old}>
        {o.quiet === 0 ? "today" : `${o.quiet} ${o.quiet === 1 ? "day" : "days"}`}
        <span className={s.hidden}> since we last spoke</span>
      </span>
      <i
        className={s.age}
        data-old={old}
        style={{ "--age": Math.min(1, o.quiet / 28) } as CSSProperties}
      />
    </>
  );
}
