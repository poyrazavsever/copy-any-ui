"use client";

import { Check, RotateCcw, TriangleAlert, Undo2 } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import {
  check,
  DAYS,
  FIRST_DATE,
  hoursOf,
  type Issue,
  inCell,
  KINDS,
  nameOf,
  PEOPLE,
  PER_CELL,
  place,
  pounds,
  problems,
  type Shift,
  START,
  span,
  totals,
} from "./rota";
import s from "./saas-shifts.module.css";

type Cell = { who: string | null; day: number };
/** The shift in the hand: dragged with a pointer, or picked up with a tap or the keyboard. */
type Held = { id: string; mode: "drag" | "pick"; over: Cell };
type Grab = {
  id: string;
  el: HTMLElement;
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  live: boolean;
  timer?: number;
};

const ROWS: (string | null)[] = [null, ...PEOPLE.map((p) => p.id)];
const SUNDAY = 6;
const FIRST = "open-6";
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

function answer(list: Shift[], issues: Issue[]) {
  const opener = list.find((x) => x.kind === "open" && x.day === SUNDAY && x.who);
  if (!opener) return "Nobody yet";
  const name = nameOf(opener.who);
  const types = issues.filter((i) => i.ids.includes(opener.id)).map((i) => i.type);
  if (types.includes("holiday")) return `${name}, by postcard`;
  if (types.includes("rest")) return `${name}, half asleep`;
  if (types.includes("overlap")) return `${name}, twice`;
  if (types.includes("long")) return `${name}, till 21:00`;
  return `${name} does`;
}

export function Board() {
  const [shifts, setShifts] = useState(START);
  const [past, setPast] = useState<Shift[][]>([]);
  const [held, setHeld] = useState<Held | null>(null);
  const [day, setDay] = useState(SUNDAY);
  const [active, setActive] = useState(FIRST);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const layer = useRef<HTMLDivElement>(null);
  const chips = useRef(new Map<string, HTMLButtonElement>());
  const grab = useRef<Grab | null>(null);
  const skipClick = useRef(false);

  // A held finger drags the shift, a moving finger scrolls the page.
  useEffect(() => {
    const el = layer.current;
    const stop = (e: TouchEvent) => {
      if (grab.current?.live && e.cancelable) e.preventDefault();
    };
    el?.addEventListener("touchmove", stop, { passive: false });
    return () => {
      el?.removeEventListener("touchmove", stop);
      window.clearTimeout(grab.current?.timer);
    };
  }, []);

  const get = (id: string) => shifts.find((x) => x.id === id) as Shift;
  const full = (id: string, c: Cell) =>
    inCell(
      shifts.filter((x) => x.id !== id),
      c.who,
      c.day,
    ).length >= PER_CELL;

  /** The week as it would be if the hand let go now. */
  const shown =
    held && !full(held.id, held.over)
      ? place(shifts, held.id, held.over.who, held.over.day)
      : shifts;
  const issues = check(shown);
  const all = totals(shown);
  const heldShift = held ? get(held.id) : null;
  const moved =
    held && heldShift && (held.over.who !== heldShift.who || held.over.day !== heldShift.day);
  const wrong = held ? problems(shifts, held.id, held.over.who, held.over.day) : [];

  function settle(id: string, to: Cell) {
    const old = get(id);
    setHeld(null);
    if (old.who === to.who && old.day === to.day) {
      setNote(`${KINDS[old.kind].name} stays where it was.`);
      return;
    }
    const where = to.who ? nameOf(to.who) : "Not given out";
    if (full(id, to)) {
      setNote(`${where} already has two shifts on ${DAYS[to.day]}. Nothing moved.`);
      return;
    }
    const next = place(shifts, id, to.who, to.day);
    const bad = problems(shifts, id, to.who, to.day);
    const sum = totals(next);
    setPast((p) => [...p.slice(-30), shifts]);
    setShifts(next);
    setSent(false);
    setNote(
      `${KINDS[old.kind].name}, ${DAYS[to.day]}: ${where}. ${bad.map((i) => i.text).join(" ")} The week is ${sum.hours} hours and ${pounds(sum.cost)}.`,
    );
  }

  function cellAt(x: number, y: number): Cell | null {
    const el = layer.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const one = getComputedStyle(el).getPropertyValue("--cols").trim() === "1";
    const col = one ? 0 : Math.floor(((x - r.left) / r.width) * 7);
    const row = Math.floor(((y - r.top) / r.height) * ROWS.length);
    if (x < r.left || x > r.right || col < 0 || col > 6 || row < 0 || row >= ROWS.length)
      return null;
    return { who: ROWS[row], day: one ? day : col };
  }

  function lift(g: Grab) {
    // Catch the shift where it is on screen, even if it is still settling from the last drop.
    const now = g.el.getBoundingClientRect();
    g.el.style.transition = "none";
    g.el.style.translate = "0px 0px";
    const home = g.el.getBoundingClientRect();
    g.baseX = now.left - home.left;
    g.baseY = now.top - home.top;
    g.el.style.translate = `${g.baseX}px ${g.baseY}px`;
    // Where the hand holds it, so it can get smaller without slipping out from under the pointer.
    g.el.style.setProperty("--gx", `${Math.min(1, Math.max(0, (g.x - now.left) / now.width))}`);
    g.el.style.setProperty("--gy", `${Math.min(1, Math.max(0, (g.y - now.top) / now.height))}`);
    g.live = true;
    skipClick.current = true;
    const { who, day: d } = get(g.id);
    setHeld({ id: g.id, mode: "drag", over: { who, day: d } });
  }

  function down(e: PointerEvent<HTMLButtonElement>, id: string) {
    skipClick.current = false;
    if (e.button !== 0 || grab.current || held) return;
    const g: Grab = {
      id,
      el: e.currentTarget,
      x: e.clientX,
      y: e.clientY,
      baseX: 0,
      baseY: 0,
      live: false,
    };
    grab.current = g;
    setActive(id);
    if (e.pointerType === "touch") g.timer = window.setTimeout(() => lift(g), 230);
    else e.currentTarget.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent<HTMLButtonElement>) {
    const g = grab.current;
    if (!g) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.live) {
      if (Math.hypot(dx, dy) < (e.pointerType === "touch" ? 9 : 4)) return;
      if (e.pointerType === "touch") {
        window.clearTimeout(g.timer);
        grab.current = null;
        return;
      }
      lift(g);
    }
    g.el.style.translate = `${g.baseX + dx}px ${g.baseY + dy}px`;
    const c = cellAt(e.clientX, e.clientY);
    const over = c ?? { who: get(g.id).who, day: get(g.id).day };
    setHeld((h) =>
      h && h.over.who === over.who && h.over.day === over.day
        ? h
        : { id: g.id, mode: "drag", over },
    );
  }

  function up(e: PointerEvent<HTMLButtonElement>, dropped: boolean) {
    const g = grab.current;
    if (!g) return;
    window.clearTimeout(g.timer);
    grab.current = null;
    if (!g.live) return;
    const old = get(g.id);
    const to = (dropped && cellAt(e.clientX, e.clientY)) || { who: old.who, day: old.day };
    // From here CSS carries it home: the offset and the cell change on the same curve.
    g.el.style.transition = "";
    g.el.style.translate = "0px 0px";
    settle(g.id, to);
  }

  function pick(id: string) {
    const x = get(id);
    setActive(id);
    setHeld({ id, mode: "pick", over: { who: x.who, day: x.day } });
    setNote(
      `${KINDS[x.kind].name}, ${DAYS[x.day]}, picked up. Move with the arrow keys, Enter puts it down, Escape cancels.`,
    );
  }

  function click(id: string) {
    if (skipClick.current) {
      skipClick.current = false;
      return;
    }
    if (!held) pick(id);
    else if (held.id === id) settle(id, held.over);
    else settle(held.id, { who: get(id).who, day: get(id).day });
  }

  function key(e: KeyboardEvent, id: string) {
    const arrow = ARROWS[e.key];
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (held) settle(held.id, held.over);
      else pick(id);
    } else if (e.key === "Escape" && held) {
      if (held.mode === "drag") return;
      setHeld(null);
      setNote("Put back.");
    } else if (arrow) {
      e.preventDefault();
      if (held?.mode === "drag") return;
      if (held) {
        const over = {
          who: ROWS[Math.min(ROWS.length - 1, Math.max(0, ROWS.indexOf(held.over.who) + arrow[1]))],
          day: Math.min(6, Math.max(0, held.over.day + arrow[0])),
        };
        const bad = problems(shifts, held.id, over.who, over.day);
        setHeld({ ...held, over });
        setDay(over.day);
        setNote(
          `${over.who ? nameOf(over.who) : "Not given out"}, ${DAYS[over.day]}. ${bad.map((i) => i.text).join(" ")}`,
        );
        return;
      }
      const at = get(id);
      const score = (x: Shift) => {
        const dx = x.day - at.day;
        const dy = ROWS.indexOf(x.who) - ROWS.indexOf(at.who);
        const along = dx * arrow[0] + dy * arrow[1];
        return along > 0 ? along + 3 * Math.abs(arrow[0] ? dy : dx) : Infinity;
      };
      const next = shifts.reduce((a, b) => (score(b) < score(a) ? b : a));
      if (score(next) === Infinity) return;
      flushSync(() => {
        setActive(next.id);
        setDay(next.day);
      });
      chips.current.get(next.id)?.focus();
    }
  }

  const reset = (to: Shift[], left: Shift[][], text: string) => {
    setHeld(null);
    setShifts(to);
    setPast(left);
    setSent(false);
    setNote(text);
  };

  const picking = held?.mode === "pick";
  const says = answer(shown, issues);
  const helper = held && !moved;

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.opening}>
        <div className={s.question}>
          <h1 id="hero-title">Who opens on Sunday?</h1>
          <p className={s.answer} data-empty={says === "Nobody yet" || undefined}>
            <span key={says}>{says}</span>
          </p>
        </div>
        <div className={s.pitch}>
          <p>
            Oddhour is the rota for cafes and shops. Move the yellow shift to somebody and watch the
            week add up again.
          </p>
          <a className={s.button} href="#start">
            Start free
          </a>
        </div>
      </div>

      <fieldset className={s.tabs} aria-label="Day">
        {DAYS.map((name, d) => (
          <button
            key={name}
            type="button"
            aria-pressed={day === d}
            aria-label={`${name} ${FIRST_DATE + d} April${issues.some((i) => i.day === d) ? ", something to sort out" : ""}`}
            onClick={() => setDay(d)}
          >
            {name.slice(0, 2)}
            <b>{FIRST_DATE + d}</b>
            {issues.some((i) => i.day === d) && <i />}
          </button>
        ))}
      </fieldset>

      <section
        className={s.board}
        aria-label="Rota for Tilda's cafe, 12 to 18 April"
        data-held={held?.mode}
        data-live={held || past.length ? "" : undefined}
      >
        <div className={s.head}>
          <span className={s.cafe}>
            Tilda’s <span>April</span>
          </span>
          {DAYS.map((name, d) => (
            <span key={name} className={s.day} data-sunday={d === SUNDAY || undefined}>
              {name.slice(0, 3)} <b>{FIRST_DATE + d}</b>
            </span>
          ))}
          <span className={s.sumHead}>Week</span>
        </div>

        <div className={s.rows}>
          {ROWS.map((who) => {
            const p = PEOPLE.find((x) => x.id === who);
            const sum = totals(shown.filter((x) => x.who === who));
            return (
              <div className={s.row} key={who ?? "nobody"} data-nobody={!who || undefined}>
                <div className={s.who}>
                  <b>{p ? p.name : "Nobody yet"}</b>
                  {p && (
                    <span>
                      £{p.wage} an hour<em>, {sum.hours} h</em>
                    </span>
                  )}
                </div>
                {DAYS.map((name, d) => {
                  const over = held && held.over.who === who && held.over.day === d;
                  const common = {
                    className: s.cell,
                    "data-off": p?.holiday.includes(d) || undefined,
                    "data-today": day === d || undefined,
                    "data-over": over
                      ? wrong.length || full(held.id, held.over)
                        ? "bad"
                        : "good"
                      : undefined,
                  };
                  const off = p?.holiday.includes(d) && <span>Holiday</span>;
                  return picking ? (
                    <button
                      key={name}
                      type="button"
                      tabIndex={-1}
                      aria-label={`Put it here: ${p?.name ?? "nobody yet"}, ${name}`}
                      onClick={() => settle(held.id, { who, day: d })}
                      {...common}
                    >
                      {off}
                    </button>
                  ) : (
                    <div key={name} {...common}>
                      {off}
                    </div>
                  );
                })}
                <div className={s.sum}>
                  {p ? (
                    <>
                      <b key={sum.hours}>{sum.hours} h</b>
                      <span>{pounds(sum.cost)}</span>
                    </>
                  ) : (
                    <span>{shown.filter((x) => !x.who).length} left</span>
                  )}
                </div>
              </div>
            );
          })}

          <div className={s.layer} ref={layer}>
            {shifts.map((real) => {
              const mine = held?.id === real.id;
              // A dragged shift keeps its old slot and hangs on the pointer; the others lay out around it.
              const list = mine && held.mode === "drag" ? shifts : shown;
              const x = list.find((y) => y.id === real.id) as Shift;
              const mates = inCell(list, x.who, x.day);
              const row = ROWS.indexOf(x.who);
              let lx = 0;
              let ly = 0;
              if (held && moved && !mine) {
                const dc = x.day - held.over.day;
                const dr = row - ROWS.indexOf(held.over.who);
                if (dr === 0 && Math.abs(dc) === 1) lx = dc * 7;
                if (dc === 0 && Math.abs(dr) === 1) ly = dr * 4;
              }
              const bad = issues.filter((i) => i.type !== "nobody" && i.ids.includes(x.id));
              const k = KINDS[x.kind];
              return (
                <button
                  key={real.id}
                  ref={(el) => {
                    if (el) chips.current.set(real.id, el);
                    else chips.current.delete(real.id);
                  }}
                  type="button"
                  className={s.chip}
                  data-kind={x.kind}
                  data-held={mine ? held.mode : undefined}
                  data-today={x.day === day || (mine && picking) || undefined}
                  data-half={mates.length > 1 || undefined}
                  data-tight={
                    (mine &&
                      held.mode === "drag" &&
                      moved &&
                      mates.length === 1 &&
                      inCell(shown, held.over.who, held.over.day).length > 1) ||
                    undefined
                  }
                  data-bad={bad.length ? "" : undefined}
                  tabIndex={active === real.id ? 0 : -1}
                  aria-pressed={mine}
                  aria-describedby="rota-help"
                  aria-label={`${k.name}, ${k.from}:00 to ${k.to}:00, ${DAYS[x.day]}, ${x.who ? nameOf(x.who) : "nobody yet"}${bad.length ? `. ${bad.map((i) => i.text).join(" ")}` : ""}`}
                  style={
                    {
                      "--d": x.day,
                      "--r": row,
                      "--i": mates.findIndex((m) => m.id === x.id),
                      "--n": mates.length,
                      "--lx": lx,
                      "--ly": ly,
                    } as CSSProperties
                  }
                  onPointerDown={(e) => down(e, real.id)}
                  onPointerMove={move}
                  onPointerUp={(e) => up(e, true)}
                  onPointerCancel={(e) => up(e, false)}
                  onContextMenu={(e) => e.preventDefault()}
                  onClick={() => click(real.id)}
                  onKeyDown={(e) => key(e, real.id)}
                >
                  <span className={s.face}>
                    <b>{k.name}</b>
                    <span>{span(x.kind)}</span>
                  </span>
                  {bad.length > 0 && <i className={s.flag}>!</i>}
                </button>
              );
            })}
          </div>
        </div>

        <div className={s.foot}>
          <span className={s.footName}>Each day</span>
          {DAYS.map((name, d) => {
            const t = totals(shown.filter((x) => x.day === d));
            return (
              <span key={name} className={s.dayTotal} data-today={day === d || undefined}>
                <em>{name}</em>
                <b key={t.hours}>{t.hours} h</b>
                <span key={`c${t.cost}`}>{pounds(t.cost)}</span>
              </span>
            );
          })}
          <span className={s.weekTotal}>
            <em>Week</em>
            <b key={all.hours}>{all.hours} h</b>
            <span key={`c${all.cost}`}>{pounds(all.cost)}</span>
          </span>
        </div>
      </section>

      <div className={s.status}>
        <div className={s.reasons}>
          {helper ? (
            <p>
              <b>{`${KINDS[get(held.id).kind].name}, ${hoursOf(get(held.id))} hours.`}</b> Now
              choose a place for it.
            </p>
          ) : issues.length ? (
            <ul>
              {issues.slice(0, 3).map((i) => (
                <li key={i.key} data-type={i.type}>
                  <TriangleAlert size={18} aria-hidden="true" />
                  {i.text}
                </li>
              ))}
              {issues.length > 3 && <li>And {issues.length - 3} more.</li>}
            </ul>
          ) : sent ? (
            <p>
              <Check size={18} aria-hidden="true" />
              Sent to five phones. Next week is done.
            </p>
          ) : (
            <p>
              <Check size={18} aria-hidden="true" />
              Every shift has somebody, and everybody gets their rest.
            </p>
          )}
        </div>
        <div className={s.tools}>
          {past.length > 0 && (
            <>
              <button
                type="button"
                className={s.quiet}
                onClick={() => reset(past[past.length - 1], past.slice(0, -1), "Undone.")}
              >
                <Undo2 size={18} aria-hidden="true" />
                Undo
              </button>
              <button
                type="button"
                className={s.quiet}
                onClick={() => reset(START, [], "The week is back to the start.")}
              >
                <RotateCcw size={18} aria-hidden="true" />
                Start again
              </button>
            </>
          )}
          {!issues.length && !held && !sent && (
            <button
              type="button"
              className={s.send}
              onClick={() => {
                setSent(true);
                setNote("Sent to five phones.");
              }}
            >
              Send the rota
            </button>
          )}
          {!past.length && (
            <p id="rota-help" className={s.help}>
              <span>Drag a shift, or select it and use the arrow keys.</span>
              <span>Tap a shift, then tap a person. Or hold it and drag.</span>
            </p>
          )}
          {past.length > 0 && (
            <p id="rota-help" className={s.hidden}>
              Press Enter to pick up, arrow keys to move, Enter to put down.
            </p>
          )}
        </div>
      </div>
      <p className={s.hidden} aria-live="polite">
        {note}
      </p>
    </section>
  );
}
