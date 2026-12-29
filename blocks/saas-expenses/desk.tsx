"use client";

import { Check } from "lucide-react";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { add, DINNER_LIMIT, pounds, TRIP, vatOf, weekday } from "./data";
import { Receipt } from "./receipt";
import s from "./saas-expenses.module.css";

const TILT: Record<string, number> = { rail: -5, dinner: 1.5, pens: 5 };
const GLIDE = "cubic-bezier(.22,.8,.24,1)";
const TRAVEL = 460;
const SCAN = 1050;
const FLY = 620;

type Drag = { id: string; pointer: number; x: number; y: number; dx: number; dy: number };

export function Desk() {
  const [order, setOrder] = useState<string[]>([]);
  const [reading, setReading] = useState<string | null>(null);
  const [view, setView] = useState<"you" | "manager">("you");
  const [toLimit, setToLimit] = useState(false);
  const [approved, setApproved] = useState(false);
  const [over, setOver] = useState(false);
  const [news, setNews] = useState("");

  const panel = useRef<HTMLDivElement>(null);
  const bay = useRef<HTMLDivElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const table = useRef<HTMLDivElement>(null);
  const papers = useRef(new Map<string, HTMLButtonElement>());
  const drag = useRef<Drag | null>(null);
  const dragged = useRef(false);
  /** Lands whatever is being read right now. */
  const land = useRef<(() => void) | null>(null);
  const filed = useRef<string[]>([]);

  useEffect(() => () => land.current?.(), []);

  const done = order.length === TRIP.length && !reading;
  const paid = (id: string, pence: number) =>
    id === "dinner" && toLimit ? Math.min(pence, DINNER_LIMIT) : pence;
  const total = add(
    TRIP.filter((x) => order.includes(x.id) && x.id !== reading).map((x) => paid(x.id, x.pence)),
  );

  const read = (id: string, dx = 0, dy = 0) => {
    if (filed.current.includes(id)) return;
    land.current?.();
    const el = papers.current.get(id);
    const slip = TRIP.find((x) => x.id === id);
    if (!el || !slip) return;
    const hadFocus = document.activeElement === el;
    filed.current = [...filed.current, id];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    flushSync(() => {
      setView("you");
      setOrder(filed.current);
      setReading(id);
      setOver(false);
    });

    const running: Animation[] = [];
    let landed = false;
    const finish = () => {
      if (landed) return;
      landed = true;
      land.current = null;
      for (const a of running) a.cancel();
      el.style.transform = "";
      setReading(null);
      setNews(
        `${slip.shop}, ${pounds(slip.pence)}, ${slip.category}, filed.${
          id === "dinner" ? ` ${pounds(slip.pence - DINNER_LIMIT)} over the dinner limit.` : ""
        }`,
      );
      if (hadFocus)
        requestAnimationFrame(() => {
          const next = TRIP.find((x) => !filed.current.includes(x.id));
          (next ? papers.current.get(next.id) : action.current)?.focus({ preventScroll: true });
        });
    };
    land.current = finish;

    const box = panel.current?.getBoundingClientRect();
    if (box && (box.bottom > innerHeight || box.top < 0) && innerWidth < 1100)
      panel.current?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
    if (still || !bay.current) return finish();

    // Where the paper has to go: the middle of the reader, no larger than it.
    el.style.transform = "none";
    const home = el.getBoundingClientRect();
    const goal = bay.current.getBoundingClientRect();
    const k = Math.min(1.1, (goal.width * 0.88) / home.width, (goal.height * 0.94) / home.height);
    const x = goal.left + goal.width / 2 - home.left - home.width / 2;
    const y = goal.top + goal.height / 2 - home.top - home.height / 2;
    const under = `translate(${x}px, ${y}px) rotate(0deg) scale(${k})`;
    el.style.transform = under;
    const sheet = el.getBoundingClientRect();
    const play = (node: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const a = node.animate(frames, { fill: "backwards", ...options });
      running.push(a);
      return a;
    };

    play(
      el,
      [
        { transform: `translate(${dx}px, ${dy}px) rotate(${TILT[id]}deg) scale(1)` },
        { transform: under },
      ],
      { duration: TRAVEL, easing: GLIDE },
    );

    const beam = el.querySelector("[data-beam]");
    if (beam)
      play(
        beam,
        [
          { transform: "translateY(0)", opacity: 0 },
          { transform: "translateY(4%)", opacity: 1, offset: 0.04 },
          { transform: "translateY(97%)", opacity: 1, offset: 0.97 },
          { transform: "translateY(100%)", opacity: 0 },
        ],
        { duration: SCAN, delay: TRAVEL },
      );

    const row = panel.current?.querySelector(`[data-row="${id}"]`);
    for (const word of el.querySelectorAll("[data-fly]")) {
      const field = row?.querySelector(`[data-field="${word.getAttribute("data-fly")}"]`);
      if (!field) continue;
      const from = word.getBoundingClientRect();
      const to = field.getBoundingClientRect();
      const at = TRAVEL + ((from.top + from.height / 2 - sheet.top) / sheet.height) * SCAN;
      const size = from.height / to.height;
      const mx = from.left - to.left;
      const my = from.top + from.height / 2 - to.top - to.height / 2;
      const lit = { background: "var(--sec-accent)", color: "var(--sec-accent-fg)" };
      play(word, [{ background: "transparent" }, { background: "var(--sec-accent)" }], {
        duration: 80,
        delay: at,
        fill: "both",
      });
      play(
        field,
        [
          { transform: `translate(${mx}px, ${my}px) scale(${size})`, opacity: 0, ...lit },
          {
            transform: `translate(${mx}px, ${my}px) scale(${size})`,
            opacity: 1,
            offset: 0.02,
            easing: "cubic-bezier(.5,0,.16,1)",
            ...lit,
          },
          { transform: "none", opacity: 1, offset: 0.82, ...lit },
          { transform: "none", opacity: 1, background: "transparent" },
        ],
        { duration: FLY, delay: at + 60 },
      );
    }
    for (const late of row?.querySelectorAll("[data-late]") ?? [])
      play(late, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: TRAVEL + SCAN + 200 });

    // Read: the paper shrinks into the little sheet at the start of its line.
    const thumb = row?.querySelector("[data-thumb]");
    if (thumb) {
      const t = thumb.getBoundingClientRect();
      const tx = x + t.left + t.width / 2 - goal.left - goal.width / 2;
      const ty = y + t.top + t.height / 2 - goal.top - goal.height / 2;
      const away = TRAVEL + SCAN + 220;
      play(thumb, [{ opacity: 0 }, { opacity: 1 }], { duration: 90, delay: away + 330 });
      const last = play(
        el,
        [
          { transform: under, opacity: 1 },
          {
            transform: `translate(${tx}px, ${ty}px) rotate(0deg) scale(${t.width / home.width}, ${t.height / home.height})`,
            opacity: 1,
          },
        ],
        { duration: 400, delay: away, easing: "cubic-bezier(.55,0,.2,1)", fill: "forwards" },
      );
      last.finished.then(finish, () => {});
    } else finish();
  };

  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    d.dx = e.clientX - d.x;
    d.dy = e.clientY - d.y;
    if (!dragged.current && Math.hypot(d.dx, d.dy) < 6) return;
    dragged.current = true;
    e.currentTarget.style.transform = `translate(${d.dx}px, ${d.dy}px) rotate(${(TILT[d.id] ?? 0) * 0.4}deg) scale(1.03)`;
    e.currentTarget.dataset.held = "";
    setOver(inside(e));
  };
  const inside = (e: PointerEvent) => {
    const r = panel.current?.getBoundingClientRect();
    return (
      !!r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom
    );
  };
  const drop = (e: PointerEvent<HTMLButtonElement>, gone = false) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !dragged.current) return;
    const el = e.currentTarget;
    delete el.dataset.held;
    if (!gone && inside(e)) return read(d.id, d.dx, d.dy);
    const from = el.style.transform;
    el.style.transform = "";
    setOver(false);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      el.animate([{ transform: from }, { transform: `rotate(${TILT[d.id]}deg)` }], {
        duration: 420,
        easing: GLIDE,
      });
  };

  const restart = () => {
    land.current?.();
    filed.current = [];
    flushSync(() => {
      setOrder([]);
      setView("you");
      setToLimit(false);
      setApproved(false);
      setNews("The three receipts are back on the table.");
    });
    papers.current.get("rail")?.focus({ preventScroll: true });
    if (innerWidth < 1100) table.current?.scrollIntoView({ block: "center" });
  };

  const missing = TRIP.length - order.length;

  return (
    <div className={s.desk}>
      <div className={s.table} ref={table}>
        {TRIP.map((slip) =>
          order.includes(slip.id) && reading !== slip.id ? null : (
            <button
              key={slip.id}
              type="button"
              ref={(el) => {
                if (el) papers.current.set(slip.id, el);
                else papers.current.delete(slip.id);
              }}
              className={s.slip}
              data-id={slip.id}
              data-reading={reading === slip.id || undefined}
              aria-label={`Read the receipt from ${slip.shop}, ${pounds(slip.pence)}`}
              onPointerDown={(e) => {
                dragged.current = false;
                if (e.button !== 0 || reading === slip.id) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = {
                  id: slip.id,
                  pointer: e.pointerId,
                  x: e.clientX,
                  y: e.clientY,
                  dx: 0,
                  dy: 0,
                };
              }}
              onPointerMove={move}
              onPointerUp={drop}
              onPointerCancel={(e) => drop(e, true)}
              onClick={() => {
                if (!dragged.current) read(slip.id);
                dragged.current = false;
              }}
            >
              <span aria-hidden="true">
                <Receipt slip={slip} />
                <span className={s.beam} data-beam />
              </span>
            </button>
          ),
        )}
        {done && (
          <div className={s.clear}>
            <p>No paper left.</p>
            <button type="button" className={s.outline} onClick={restart}>
              Put the receipts back
            </button>
          </div>
        )}
      </div>

      <div className={s.app} ref={panel} data-over={over || undefined}>
        <div className={s.appHead}>
          <h2>Brackholt trip</h2>
          <fieldset className={s.views}>
            <legend className={s.hidden}>Who is looking</legend>
            {(["you", "manager"] as const).map((v) => (
              <label key={v}>
                <input
                  type="radio"
                  name="expense-view"
                  checked={view === v}
                  onChange={() => {
                    land.current?.();
                    setView(v);
                  }}
                />
                <span>{v === "you" ? "You" : "Manager"}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className={s.bay} ref={bay} data-state={view === "you" && !done ? "open" : "note"}>
          {view === "you" && !done && !reading && (
            <p className={s.hint}>
              {missing === 3 ? "Drag a receipt here, or tap it" : `${missing} to go`}
            </p>
          )}
          {view === "you" && done && (
            <div className={s.note}>
              <h3>All three are in</h3>
              <p>One is over the limit. Your manager sees the same reason you do.</p>
            </div>
          )}
          {view === "manager" && !done && (
            <div className={s.note}>
              <h3>Nothing to approve yet</h3>
              <p>
                {missing} of {TRIP.length} receipts still to come.
              </p>
            </div>
          )}
          {view === "manager" && done && !approved && (
            <fieldset className={s.note}>
              <legend>Dinner is {pounds(4680 - DINNER_LIMIT)} over</legend>
              <p>Yusra wrote: “The kitchen by the station had closed at eight.”</p>
              <label>
                <input
                  type="radio"
                  name="expense-dinner"
                  checked={!toLimit}
                  onChange={() => setToLimit(false)}
                />
                <span>Pay all of it</span>
                <b>{pounds(4680)}</b>
              </label>
              <label>
                <input
                  type="radio"
                  name="expense-dinner"
                  checked={toLimit}
                  onChange={() => setToLimit(true)}
                />
                <span>Pay the limit</span>
                <b>{pounds(DINNER_LIMIT)}</b>
              </label>
            </fieldset>
          )}
          {view === "manager" && done && approved && (
            <div className={s.note}>
              <Check className={s.tick} size={72} strokeWidth={2.5} aria-hidden="true" />
              <h3>Approved</h3>
              <p>Three lines add up to {pounds(total)}. The report says the same.</p>
            </div>
          )}
        </div>

        <ol className={s.rows}>
          {[0, 1, 2].map((slot) => {
            const slip = TRIP.find((x) => x.id === order[slot]);
            if (!slip) return <li key={slot} className={s.blank} aria-hidden="true" />;
            const pay = paid(slip.id, slip.pence);
            return (
              <li key={slot} data-row={slip.id}>
                <i className={s.thumb} data-thumb aria-hidden="true" />
                <p className={s.rowShop}>
                  <span data-field="shop">{slip.shop}</span>
                </p>
                <p className={s.rowAmount}>
                  {pay !== slip.pence && <s>{pounds(slip.pence)}</s>}
                  <span data-field="amount">{pounds(pay)}</span>
                </p>
                <p className={s.rowWhen}>
                  <span data-field="date">
                    {weekday(slip.day)} {slip.day} Oct
                  </span>
                  <span data-late>{slip.category}</span>
                </p>
                <p className={s.rowVat}>
                  <span data-late>VAT</span> <span data-field="vat">{pounds(vatOf(slip))}</span>
                </p>
                {slip.id === "dinner" && (
                  <p className={s.flag} data-late>
                    {pounds(slip.pence - DINNER_LIMIT)} over the {pounds(DINNER_LIMIT)} dinner limit
                  </p>
                )}
              </li>
            );
          })}
        </ol>

        <div className={s.appFoot}>
          <p>
            <span>Total</span>
            <output>{pounds(total)}</output>
          </p>
          {view === "you" ? (
            <button
              ref={action}
              type="button"
              className={s.solid}
              disabled={!done}
              onClick={() => {
                flushSync(() => setView("manager"));
                action.current?.focus({ preventScroll: true });
                // On a phone the question sits above the button that was just pressed.
                const box = panel.current;
                if (box && box.getBoundingClientRect().top < 0)
                  box.scrollIntoView({ block: "start" });
              }}
            >
              Send to manager
            </button>
          ) : (
            <button
              ref={action}
              type="button"
              className={s.solid}
              disabled={!done || approved}
              onClick={() => {
                setApproved(true);
                setNews(`Approved, ${pounds(total)}. The sum agrees.`);
              }}
            >
              {approved ? "Approved" : "Approve"}
              {done && !approved && <span className={s.wide}>{pounds(total)}</span>}
            </button>
          )}
        </div>
      </div>
      <p className={s.hidden} aria-live="polite">
        {news}
      </p>
    </div>
  );
}
