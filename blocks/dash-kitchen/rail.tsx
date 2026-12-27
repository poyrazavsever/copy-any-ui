"use client";

import { Check } from "lucide-react";
import {
  type Dispatch,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./dash-kitchen.module.css";
import { type Action, hhmm, isDone, type Kitchen, menu, mss, type Ticket } from "./kitchen";

/** One paper on the rail: it slides on a spring and swings from its clip. */
type Paper = { x: number; v: number; turn: number; spin: number };
type Hold = { id: number; from: number; grab: number; at: number; start: number; moved: boolean };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Minutes a guest may wait before the clock on the ticket turns amber, then red. */
const AMBER = 12;
const RED = 20;

export function Rail({
  k,
  send,
  picked,
  pick,
  bump,
}: {
  k: Kitchen;
  send: Dispatch<Action>;
  picked: number;
  pick: (id: number) => void;
  bump: (id: number, paper: HTMLElement) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const papers = useRef(new Map<number, Paper>());
  const order = useRef(k.rail.map((t) => t.id));
  const hold = useRef<Hold | null>(null);
  const frame = useRef(0);
  const refocus = useRef(0);
  /* While a ticket is in the hand, the elements keep their order in the page. */
  const [frozen, setFrozen] = useState<number[] | null>(null);
  const ids = k.rail.map((t) => t.id);
  const row = ids.join();
  order.current = ids;

  const pitch = useCallback(() => {
    const ul = list.current;
    return ul ? Number.parseFloat(getComputedStyle(ul).getPropertyValue("--pitch")) : 200;
  }, []);

  const wake = useCallback(() => {
    if (frame.current) return;
    let last = performance.now();
    const wide = pitch();
    const step = (time: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (time - last) / 1000));
      last = time;
      const box = scroller.current;
      const h = hold.current;
      if (h?.moved && box) {
        /* Near the edge of the screen the rail runs along. */
        const edge = box.getBoundingClientRect();
        const near = Math.min(0, h.at - edge.left - 70) + Math.max(0, h.at - edge.right + 70);
        if (near !== 0) box.scrollLeft += near * dt * 9;
      }
      let busy = Boolean(h?.moved);
      const still = calm();
      for (const li of list.current?.children ?? []) {
        const el = li as HTMLElement;
        const id = Number(el.dataset.id);
        const p = papers.current.get(id);
        if (!p) continue;
        const inHand = h?.moved && h.id === id;
        const goal =
          inHand && box ? h.at + box.scrollLeft - h.grab : order.current.indexOf(id) * wide;
        for (let i = 0; i < 4; i++) {
          const t = dt / 4;
          const before = p.v;
          const pull = inHand ? 900 : 210;
          p.v += ((goal - p.x) * pull - p.v * (inHand ? 52 : 25)) * t;
          p.x += p.v * t;
          /* The paper lags behind its clip, then swings out. */
          p.spin += (-p.turn * 120 - p.spin * 5.2 + ((p.v - before) / t) * 0.03) * t;
          p.turn = Math.max(-13, Math.min(13, p.turn + p.spin * t));
        }
        const quiet =
          Math.abs(goal - p.x) < 0.2 &&
          Math.abs(p.v) < 2 &&
          Math.abs(p.turn) < 0.04 &&
          Math.abs(p.spin) < 0.4;
        if (still || (quiet && !inHand)) {
          p.x = goal;
          p.v = p.turn = p.spin = 0;
        } else busy = true;
        el.style.transform = `translate3d(${p.x.toFixed(2)}px,0,0) rotate(${p.turn.toFixed(3)}deg)`;
      }
      frame.current = busy ? requestAnimationFrame(step) : 0;
    };
    frame.current = requestAnimationFrame(step);
  }, [pitch]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the order on the rail is what moves the papers
  useBefore(() => {
    const wide = pitch();
    const box = scroller.current;
    const first = papers.current.size === 0;
    const here = new Set(order.current);
    for (const id of papers.current.keys()) if (!here.has(id)) papers.current.delete(id);
    order.current.forEach((id, i) => {
      if (papers.current.has(id)) return;
      const edge = box ? box.scrollLeft + box.clientWidth + 60 : 0;
      const last = i === order.current.length - 1;
      /* A new ticket is pushed in from the right; one that comes back swings in its place. */
      papers.current.set(id, {
        x: !first && last ? Math.max(edge, i * wide) : i * wide,
        v: 0,
        turn: 0,
        spin: first || last ? 0 : 90,
      });
    });
    if (!first) wake();
    if (refocus.current) {
      const li = list.current?.querySelector<HTMLElement>(`[data-id="${refocus.current}"]`);
      li?.querySelector("button")?.focus({ preventScroll: true });
      if (box) {
        const x = order.current.indexOf(refocus.current) * wide;
        const behavior = calm() ? "auto" : "smooth";
        if (x < box.scrollLeft) box.scrollTo({ left: x - 20, behavior });
        else if (x + wide > box.scrollLeft + box.clientWidth)
          box.scrollTo({ left: x + wide - box.clientWidth + 20, behavior });
      }
      refocus.current = 0;
    }
  }, [row, wake, pitch]);

  useEffect(() => {
    /* The papers hang closer together on small screens. */
    const fit = () => {
      const wide = pitch();
      order.current.forEach((id, i) => {
        const p = papers.current.get(id);
        if (p) p.x = i * wide;
      });
      wake();
    };
    addEventListener("resize", fit);
    return () => {
      removeEventListener("resize", fit);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [wake, pitch]);

  const grab = (event: PointerEvent<HTMLElement>, id: number) => {
    const target = event.target as HTMLElement;
    if (event.button !== 0 || target.closest("[data-act]")) return;
    /* A finger moves the rail; only the big number picks a ticket up. */
    if (event.pointerType !== "mouse" && !target.closest(`.${s.grip}`)) return;
    const box = scroller.current;
    const p = papers.current.get(id);
    if (!box || !p) return;
    if (event.pointerType === "mouse" && !target.closest(`.${s.grip}`)) event.preventDefault();
    const h: Hold = {
      id,
      from: order.current.indexOf(id),
      grab: event.clientX + box.scrollLeft - p.x,
      at: event.clientX,
      start: event.clientX,
      moved: false,
    };
    hold.current = h;
    const move = (e: globalThis.PointerEvent) => {
      h.at = e.clientX;
      if (!h.moved) {
        if (Math.abs(h.at - h.start) < 5) return;
        h.moved = true;
        setFrozen(order.current);
        pick(id);
        wake();
      }
      const x = h.at + box.scrollLeft - h.grab;
      const to = Math.max(0, Math.min(order.current.length - 1, Math.round(x / pitch())));
      if (order.current.indexOf(id) !== to) send({ do: "slide", id, to });
    };
    const stop = (e?: Event) => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", stop);
      removeEventListener("pointercancel", stop);
      removeEventListener("keydown", drop);
      if (hold.current !== h) return;
      hold.current = null;
      if (!h.moved) return pick(id);
      setFrozen(null);
      if (e?.type === "pointerup") send({ do: "dropped", id, from: h.from });
      else send({ do: "slide", id, to: h.from });
      wake();
    };
    const drop = (e: globalThis.KeyboardEvent) => e.key === "Escape" && stop();
    addEventListener("pointermove", move);
    addEventListener("pointerup", stop);
    addEventListener("pointercancel", stop);
    addEventListener("keydown", drop);
  };

  const keys = (event: KeyboardEvent, id: number) => {
    const from = order.current.indexOf(id);
    const end = order.current.length - 1;
    const to = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: end }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    if (to < 0 || to > end || to === from) return;
    refocus.current = id;
    pick(id);
    send({ do: "slide", id, to });
    send({ do: "dropped", id, from });
  };

  const shown = frozen
    ? [...k.rail].sort((a, b) => {
        const place = (t: Ticket) => (frozen.includes(t.id) ? frozen.indexOf(t.id) : 99 + t.id);
        return place(a) - place(b);
      })
    : k.rail;

  return (
    <section className={s.railSide} aria-label="Tickets on the rail">
      <div ref={scroller} className={s.scroller}>
        <ul
          ref={list}
          className={s.rail}
          style={{ "--count": k.rail.length } as React.CSSProperties}
        >
          {shown.map((t) => (
            <li
              key={t.id}
              data-id={t.id}
              className={s.ticket}
              data-picked={t.id === picked || undefined}
              data-held={t.held || undefined}
              data-carried={(frozen !== null && t.id === picked) || undefined}
              style={{ "--i": ids.indexOf(t.id) } as React.CSSProperties}
              onPointerDown={(e) => grab(e, t.id)}
            >
              <Paper
                t={t}
                now={k.now}
                place={ids.indexOf(t.id) + 1}
                of={ids.length}
                picked={t.id === picked}
                pick={() => pick(t.id)}
                keys={(e) => keys(e, t.id)}
                send={send}
                bump={bump}
              />
            </li>
          ))}
        </ul>
      </div>
      <div className={s.bar} aria-hidden="true" />
    </section>
  );
}

function Paper({
  t,
  now,
  place,
  of,
  picked,
  pick,
  keys,
  send,
  bump,
}: {
  t: Ticket;
  now: number;
  place: number;
  of: number;
  picked: boolean;
  pick: () => void;
  keys: (event: KeyboardEvent) => void;
  send: Dispatch<Action>;
  bump: (id: number, paper: HTMLElement) => void;
}) {
  const done = isDone(t, now);
  const age = now - t.ordered;
  const level = t.held
    ? undefined
    : age >= RED * 60
      ? "red"
      : age >= AMBER * 60
        ? "amber"
        : undefined;
  return (
    <div className={s.paper}>
      <div className={s.head}>
        <button
          type="button"
          className={s.grip}
          aria-pressed={picked}
          aria-label={`Table ${t.table}, ${t.course.toLowerCase()}, place ${place} of ${of}. Arrow keys move the ticket.`}
          onClick={pick}
          onKeyDown={keys}
        >
          {t.table}
        </button>
        <span className={s.age} data-level={level}>
          <span className={s.hidden}>Waiting </span>
          {mss(age)}
        </span>
        <span className={s.course}>{t.course}</span>
      </div>
      {t.allergy && <p className={s.allergy}>Allergy: {t.allergy.toLowerCase()}</p>}
      <ul className={s.lines}>
        {t.lines.map((line, i) => {
          const bar = t.bars.find((b) => b.line === i);
          const long = menu[line.dish].minutes * 60;
          const left = bar ? bar.end - now : long;
          const on = bar !== undefined && bar.start <= now;
          const out = t.out.includes(i);
          return (
            <li key={line.dish} data-out={out || undefined}>
              <span className={s.dish}>
                <b>{line.count}</b> <span>{line.dish}</span>
              </span>
              {out ? (
                <span className={s.when}>Sold out, ask the table</span>
              ) : t.held || !bar ? (
                <span className={s.when}>{long / 60} min</span>
              ) : on && left <= 0 ? (
                <span className={s.when} data-done>
                  <Check aria-hidden="true" /> Done
                </span>
              ) : on ? (
                <span className={s.when} data-on>
                  <i style={{ "--part": 1 - left / long } as React.CSSProperties} />
                  {mss(left)}
                </span>
              ) : (
                <span className={s.when}>
                  Start in{" "}
                  <em data-soon={bar.start - now <= 60 || undefined}>{mss(bar.start - now)}</em>
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <div className={s.foot}>
        {done ? (
          <button
            type="button"
            data-act
            className={s.bump}
            onClick={(e) => {
              const li = e.currentTarget.closest("li");
              if (li) bump(t.id, li);
            }}
          >
            {t.begun ? "Bump" : "Clear"}
            <span className={s.hidden}> table {t.table}</span>
          </button>
        ) : t.held ? (
          <button
            type="button"
            data-act
            className={s.fire}
            onClick={() => {
              pick();
              send({ do: "fire", id: t.id });
            }}
          >
            Fire<span className={s.hidden}> table {t.table}</span>
          </button>
        ) : (
          <>
            <p className={s.ready}>
              Ready <strong>{t.ready === null ? "" : hhmm(t.ready)}</strong>
            </p>
            {!t.begun && (
              <button
                type="button"
                data-act
                className={s.holdIt}
                onClick={() => send({ do: "hold", id: t.id })}
              >
                Hold<span className={s.hidden}> table {t.table}</span>
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
