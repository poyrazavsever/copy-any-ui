import { type KeyboardEvent, type PointerEvent, useRef } from "react";
import {
  type CallTime,
  caller,
  clock,
  DAY_END,
  DAY_START,
  type Day,
  isOpen,
  nextOpening,
  SHORTEST,
} from "./data";
import s from "./feature-switch.module.css";

const SPAN = DAY_END - DAY_START;
const pct = (m: number) => `${((m - DAY_START) / SPAN) * 100}%`;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const snapTo = (v: number, step: number) => Math.round(v / step) * step;

/** Down and right are later, as in the picture. */
const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };

export function Hours({
  call,
  onCall,
  onDrag,
  onWeek,
  week,
}: {
  call: CallTime;
  onCall: (c: CallTime) => void;
  onDrag: (on: boolean) => void;
  onWeek: (w: Day[]) => void;
  week: Day[];
}) {
  const field = useRef<HTMLDivElement>(null);
  /** Distance between the finger and the thing it holds, in minutes. */
  const grab = useRef<number | null>(null);

  const timeAt = (y: number) => {
    const r = field.current?.getBoundingClientRect();
    return r ? DAY_START + ((y - r.top) / r.height) * SPAN : DAY_START;
  };

  function setDay(i: number, change: Partial<Day>) {
    onWeek(week.map((d, n) => (n === i ? { ...d, ...change } : d)));
  }

  function setEnd(i: number, end: "from" | "to", minutes: number) {
    const d = week[i];
    const m = snapTo(minutes, 30);
    setDay(
      i,
      end === "from"
        ? { from: clamp(m, DAY_START, d.to - SHORTEST) }
        : { to: clamp(m, d.from + SHORTEST, DAY_END) },
    );
  }

  /** The same pointer handling for the ends of a day and for the call. */
  const drag = (value: number, move: (m: number, x: number) => void) => ({
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      grab.current = timeAt(e.clientY) - value;
      onDrag(true);
    },
    onPointerMove(e: PointerEvent<HTMLButtonElement>) {
      if (grab.current !== null) move(timeAt(e.clientY) - grab.current, e.clientX);
    },
    onLostPointerCapture() {
      grab.current = null;
      onDrag(false);
    },
  });

  function moveCall(minutes: number, x: number) {
    const r = field.current?.getBoundingClientRect();
    if (!r) return;
    const day = clamp(Math.floor(((x - r.left) / r.width) * 7), 0, 6);
    const at = clamp(snapTo(minutes, 10), DAY_START + 50, DAY_END - 50);
    if (day !== call.day || at !== call.at) onCall({ day, at });
  }

  function callKey(e: KeyboardEvent) {
    const side = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const step = steps[e.key] ?? 0;
    if (!side && !step) return;
    e.preventDefault();
    onCall({
      day: (call.day + side + 7) % 7,
      at: clamp(call.at + step * 10, DAY_START + 50, DAY_END - 50),
    });
  }

  const open = isOpen(week, call);
  const next = nextOpening(week, call);
  const when = `${week[call.day].name}, ${clock(call.at)}.`;

  const end = (d: Day, i: number, which: "from" | "to") => (
    <button
      aria-label={`${d.name}, ${which === "from" ? "opens" : "closes"}`}
      aria-orientation="vertical"
      aria-valuemax={which === "from" ? d.to - SHORTEST : DAY_END}
      aria-valuemin={which === "from" ? DAY_START : d.from + SHORTEST}
      aria-valuenow={d[which]}
      aria-valuetext={clock(d[which])}
      className={s.end}
      onKeyDown={(e) => {
        const step = steps[e.key];
        if (!step) return;
        e.preventDefault();
        setEnd(i, which, d[which] + step * 30);
      }}
      role="slider"
      type="button"
      {...drag(d[which], (m) => setEnd(i, which, m))}
    >
      {clock(d[which])}
    </button>
  );

  return (
    <>
      <p aria-live="polite" className={s.say}>
        {when}{" "}
        {open
          ? "You are open, so the phones ring."
          : next
            ? `${caller.first} hears that you open ${next}.`
            : `${caller.first} hears that you are closed.`}
      </p>
      <div className={s.middle}>
        <div className={s.week}>
          <div className={s.field} ref={field}>
            {week.map((d, i) => (
              <div className={s.day} key={d.id}>
                {d.open && (
                  <div
                    className={s.open}
                    style={{
                      top: pct(d.from),
                      height: `${((d.to - d.from) / SPAN) * 100}%`,
                    }}
                  >
                    {end(d, i, "from")}
                    {end(d, i, "to")}
                  </div>
                )}
              </div>
            ))}
            <button
              aria-label={`The call from ${caller.name}`}
              aria-orientation="vertical"
              aria-valuemax={DAY_END - 50}
              aria-valuemin={DAY_START + 50}
              aria-valuenow={call.at}
              aria-valuetext={`${week[call.day].name} ${clock(call.at)}`}
              className={s.timeDock}
              data-dock=""
              onKeyDown={callKey}
              role="slider"
              style={{
                left: `${((call.day + 0.5) / 7) * 100}%`,
                top: pct(call.at),
              }}
              type="button"
              {...drag(call.at, moveCall)}
            />
          </div>
          <div className={s.names}>
            {week.map((d, i) => (
              <button
                aria-label={`Open on ${d.name}`}
                aria-pressed={d.open}
                key={d.id}
                onClick={() => setDay(i, { open: !d.open })}
                type="button"
              >
                {d.id}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={s.foot}>
        <p>Drag the hours or the yellow call. Press a day to close it.</p>
      </div>
    </>
  );
}
