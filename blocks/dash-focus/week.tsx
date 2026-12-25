"use client";

import { Check, Play } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./dash-focus.module.css";
import {
  type Block,
  clamp,
  DAY,
  days,
  long,
  loose,
  NOW,
  names,
  place,
  SHORTEST,
  SNAP,
  snap,
  span,
} from "./plan";

type Held = {
  id: string;
  part: "move" | "end";
  x: number;
  y: number;
  dx: number;
  dy: number;
  /** The week as it was when the block was picked up. */
  before: Block[];
  from: Block;
  moved: boolean;
  /** The day it is meant for, and whether the finger is on the day buttons right now. */
  day: number;
  aim: boolean;
  ox: number;
  oy: number;
};
/** A finger that rests this long on a block lifts it. */
const HOLD = 280;

export function Week({
  blocks,
  open,
  onChange,
  onStart,
  children,
}: {
  blocks: Block[];
  open: string | null;
  onChange: (blocks: Block[]) => void;
  onStart: (id: string) => void;
  children: ReactNode;
}) {
  const field = useRef<HTMLUListElement>(null);
  const [held, setHeld] = useState<Held | null>(null);
  const [day, setDay] = useState(NOW.day);
  const dragged = useRef(false);
  const head = useRef<HTMLDivElement>(null);
  const waiting = useRef<{ timer: number; x: number; y: number } | null>(null);
  const carried = useRef(false);
  const spot = useRef({ clientX: 0, clientY: 0 });
  const settled = useRef(blocks);

  // The blocks slide for half a second after every change of plan.
  // biome-ignore lint/correctness/useExhaustiveDependencies: putting a block down slides it too
  useLayoutEffect(() => {
    const el = field.current;
    if (!el || (settled.current === blocks && !dragged.current)) return;
    settled.current = blocks;
    el.dataset.slide = "";
    const over = setTimeout(() => {
      delete el.dataset.slide;
    }, 600);
    return () => clearTimeout(over);
  }, [blocks, held]);

  /** Width of a day and height of a minute, in pixels. On phones the field is one day wide. */
  const scale = () => {
    const el = field.current;
    const columns = el ? Number(getComputedStyle(el).getPropertyValue("--days")) : 5;
    return {
      columns,
      wide: (el?.clientWidth ?? 800) / columns,
      tall: (el?.clientHeight ?? 600) / DAY,
    };
  };

  const lift = (
    e: { x: number; y: number; id: number },
    el: HTMLElement,
    b: Block,
    end = false,
  ) => {
    el.setPointerCapture(e.id);
    carried.current = true;
    const r = el.getBoundingClientRect();
    setHeld({
      id: b.id,
      part: end ? "end" : "move",
      x: e.x,
      y: e.y + scrollY,
      dx: 0,
      dy: 0,
      before: blocks,
      from: b,
      moved: false,
      day: b.day,
      aim: false,
      ox: e.x - r.left,
      oy: e.y - r.top,
    });
  };
  const forget = () => {
    clearTimeout(waiting.current?.timer);
    waiting.current = null;
  };
  const grab = (e: PointerEvent<HTMLElement>, b: Block) => {
    dragged.current = false;
    if (e.button || !e.isPrimary || !loose(b)) return;
    const target = e.target as HTMLElement;
    const at = { x: e.clientX, y: e.clientY, id: e.pointerId };
    const end = Boolean(target.closest("[data-end]"));
    // By finger the handle lifts at once and the rest of the block after a moment, so that the
    // page can still be scrolled from anywhere.
    if (e.pointerType === "touch" && !end && !target.closest("[data-grip]")) {
      const el = e.currentTarget;
      forget();
      const timer = window.setTimeout(() => {
        waiting.current = null;
        dragged.current = true;
        lift(at, el, b);
      }, HOLD);
      waiting.current = { timer, x: at.x, y: at.y };
      return;
    }
    lift(at, e.currentTarget, b, end);
  };
  /** The first plan that works, looking outwards from the time the block had before. */
  const nearby = (before: Block[], next: Block) => {
    for (let off = 0; off <= DAY; off += SNAP)
      for (const at of [next.at + off, next.at - off]) {
        const plan = place(before, { ...next, at });
        if (plan) return plan;
      }
    return null;
  };
  const drag = (e: { clientX: number; clientY: number }) => {
    const wait = waiting.current;
    if (wait && Math.hypot(e.clientX - wait.x, e.clientY - wait.y) > 9) forget();
    if (!held) return;
    const [dx, dy] = [e.clientX - held.x, e.clientY + scrollY - held.y];
    if (!held.moved && Math.hypot(dx, dy) < 5) return;
    dragged.current = true;
    spot.current = { clientX: e.clientX, clientY: e.clientY };
    const { columns, wide, tall } = scale();
    const { from } = held;
    let { day: to, aim } = held;
    let plan: Block[] | null;
    if (held.part === "end") {
      const len = clamp(
        snap(from.at + from.len + dy / tall) - from.at,
        Math.max(SHORTEST, Math.ceil((from.worked + 1) / SNAP) * SNAP),
        DAY - from.at,
      );
      plan = place(held.before, { ...from, len });
    } else {
      aim = false;
      if (columns === 1) {
        // One day at a time: carried onto a day button, the block changes to that day.
        const over = [...(head.current?.children ?? [])].findIndex((one) => {
          const r = one.getBoundingClientRect();
          return e.clientX >= r.left && e.clientX <= r.right && e.clientY <= r.bottom + 6;
        });
        aim = over >= 0;
        if (aim) to = over;
      } else to = clamp(from.day + Math.round(dx / wide), 0, 4);
      const at = clamp(snap(from.at + dy / tall), 0, DAY - from.len);
      plan = aim
        ? nearby(held.before, { ...from, day: to })
        : place(held.before, { ...from, day: to, at });
      if (plan && columns === 1) setDay(to);
      else if (!plan && aim) to = held.day;
    }
    if (plan) onChange(plan);
    setHeld({ ...held, dx, dy, day: to, aim, moved: true });
  };
  const drop = () => {
    forget();
    carried.current = false;
    setHeld(null);
  };
  const follow = useRef(drag);
  follow.current = drag;
  const onPage = held?.moved && held.part === "move";

  // While a finger holds a block, the browser may not take the gesture for a scroll. The listener
  // is there from the start: some browsers ignore one that is added during a touch.
  useEffect(() => {
    const el = field.current;
    const keep = (e: TouchEvent) => {
      if (carried.current && e.cancelable) e.preventDefault();
    };
    el?.addEventListener("touchmove", keep, { passive: false });
    return () => el?.removeEventListener("touchmove", keep);
  }, []);

  // Near the upper or lower edge of the window the page moves along.
  useEffect(() => {
    if (!onPage) return;
    let frame = requestAnimationFrame(function step() {
      const { clientX, clientY } = spot.current;
      const by = clientY > innerHeight - 56 ? 7 : clientY < 24 ? -7 : 0;
      if (by) {
        const from = scrollY;
        scrollBy(0, by);
        if (scrollY !== from) follow.current({ clientX, clientY });
      }
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [onPage]);
  useEffect(() => () => clearTimeout(waiting.current?.timer), []);

  const nudge = (e: KeyboardEvent, b: Block) => {
    const by = {
      ArrowUp: [0, -SNAP],
      ArrowDown: [0, SNAP],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    }[e.key];
    if (!by || !loose(b)) return;
    e.preventDefault();
    const next = e.shiftKey
      ? { ...b, len: Math.max(SHORTEST, b.len + by[1]) }
      : { ...b, day: clamp(b.day + by[0], 0, 4), at: clamp(b.at + by[1], 0, DAY - b.len) };
    if (next.len <= b.worked) return;
    let plan = place(blocks, next);
    // A neighbour that will not move is stepped over.
    for (let at = next.at + by[1]; !plan && by[1] && !e.shiftKey; at += by[1]) {
      if (at < 0 || at + b.len > DAY) break;
      plan = place(blocks, { ...next, at });
    }
    if (!plan) return;
    onChange(plan);
    setDay(next.day);
  };

  /** Where the held block hangs, seen from the place it would drop into. */
  const hang = (b: Block) => {
    if (held?.id !== b.id || !held.moved || held.part === "end") return {};
    const { columns, wide, tall } = scale();
    return {
      "--ox": `${held.ox}px`,
      "--oy": `${held.oy}px`,
      "--dx": `${held.dx - (columns === 1 ? 0 : b.day - held.from.day) * wide}px`,
      "--dy": `${held.dy - (b.at - held.from.at) * tall}px`,
    };
  };
  const at = (b: Block) =>
    ({
      "--day": b.day,
      "--at": b.at / DAY,
      "--len": b.len / DAY,
      "--done": b.done ? 1 : b.worked / b.len,
    }) as CSSProperties;
  /** The block to start now: it shows its play sign without being asked. */
  const next = blocks
    .filter((b) => loose(b) && b.day * DAY + b.at + b.len > NOW.day * DAY + NOW.at)
    .sort((a, z) => a.day * DAY + a.at - z.day * DAY - z.at)[0]?.id;
  const target = held?.moved && held.part === "move" ? blocks.find((b) => b.id === held.id) : null;

  return (
    <section className={s.sheet} aria-label="This week" data-day={day}>
      <div className={s.week} inert={open !== null}>
        <div className={s.head} ref={head}>
          {days.map((d, i) => (
            <button
              key={d.short}
              type="button"
              aria-label={`${d.long} ${d.date} May${i === NOW.day ? ", today" : ""}`}
              aria-pressed={i === day}
              data-today={i === NOW.day ? "" : undefined}
              onClick={() => setDay(i)}
            >
              {d.short} <b>{d.date}</b>
            </button>
          ))}
        </div>
        <div className={s.hours} aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: ten fixed hours
            <span key={i}>{i + 8}:00</span>
          ))}
        </div>
        <div className={s.lanes} aria-hidden="true">
          {days.map((d, i) => (
            <span key={d.short} data-today={i === NOW.day ? "" : undefined} />
          ))}
        </div>
        <ul
          ref={field}
          className={s.field}
          style={{ "--shown": day } as CSSProperties}
          data-held={held?.moved ? held.part : undefined}
          aria-label="Blocks"
          onContextMenu={(e) => {
            if ((e.nativeEvent as globalThis.PointerEvent).pointerType !== "mouse")
              e.preventDefault();
          }}
        >
          {target && <li aria-hidden="true" className={s.slot} style={at(target)} />}
          {blocks.map((b) => {
            const free = loose(b);
            const size = b.len < 60 ? "low" : undefined;
            return (
              <li
                key={b.id}
                className={s.place}
                data-held={held?.id === b.id && held.moved ? "" : undefined}
                data-lifted={held?.id === b.id && held.part === "move" ? "" : undefined}
                data-aim={held?.id === b.id && held.aim ? "" : undefined}
                data-off={b.day === day ? undefined : ""}
                style={{ ...at(b), ...hang(b) } as CSSProperties}
              >
                <button
                  id={`focus-${b.id}`}
                  type="button"
                  className={s.block}
                  data-kind={b.kind}
                  data-done={b.done ? "" : undefined}
                  data-size={size}
                  data-next={b.id === next ? "" : undefined}
                  aria-disabled={!free}
                  aria-describedby={free ? "focus-help" : undefined}
                  aria-label={`${b.name}, ${names[b.kind]}, ${days[b.day].long} ${span(b)}${
                    b.done ? `, done in ${long(b.worked)}` : ""
                  }${!b.done && b.worked ? `, ${long(b.worked)} done` : ""}`}
                  onPointerDown={(e) => grab(e, b)}
                  onPointerMove={drag}
                  onPointerUp={drop}
                  onPointerCancel={drop}
                  onKeyDown={(e) => nudge(e, b)}
                  onClick={() => {
                    if (free && !dragged.current) onStart(b.id);
                    dragged.current = false;
                  }}
                >
                  {b.kind !== "fixed" && (
                    <span className={s.fill}>
                      <svg viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">
                        <path d="M0 5q25-9 50 0t50 0 50 0 50 0v6H0z" />
                      </svg>
                    </span>
                  )}
                  <span className={s.name}>{b.name}</span>
                  <span className={s.when}>
                    {b.done && b.worked < b.len ? `Done in ${long(b.worked)}` : span(b)}
                  </span>
                  {b.done && <Check className={s.sign} size={18} strokeWidth={2} />}
                  {free && (
                    <>
                      <Play className={s.sign} size={17} fill="currentColor" strokeWidth={0} />
                      <span className={s.grip} data-grip="" />
                      <span className={s.end} data-end="" />
                    </>
                  )}
                </button>
              </li>
            );
          })}
          <li className={s.now} aria-hidden="true" data-off={day === NOW.day ? undefined : ""} />
        </ul>
        <p id="focus-help" className={s.unseen}>
          Press Enter to start. By finger, hold a block to lift it. Arrow keys move it, Shift with
          up and down changes its length.
        </p>
      </div>
      {children}
    </section>
  );
}
