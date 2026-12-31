"use client";

import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useMemo,
  useRef,
  useState,
} from "react";
import { Card, Letter } from "./detail";
import {
  DAYS,
  date,
  end,
  GOAL,
  load,
  move,
  type Person,
  type Placed,
  people,
  place,
  short,
  type Wish,
  weekday,
} from "./plan";
import s from "./project-planner.module.css";

const views = ["Timeline", "List", "People"] as const;
type View = (typeof views)[number];
const box = (from: number, days: number, row: number, depth: number) =>
  ({ "--from": from, "--days": days, "--row": row, "--wait": depth }) as CSSProperties;

export function Board({ children }: { children: ReactNode }) {
  const [wish, setWish] = useState<Wish>({});
  const [view, setView] = useState<View>("Timeline");
  const [who, setWho] = useState<Person | null>(null);
  const [open, setOpen] = useState("power");
  const plan = useMemo(() => place(wish), [wish]);
  const last = end(plan);
  const late = last > GOAL;
  const moved = Object.keys(wish).length > 0 && plan.some((p) => p.from !== p.start);
  const shift = (id: string, to: number) => setWish((w) => move(w, id, to));

  return (
    <>
      <section className={s.hero} aria-labelledby="hero-title">
        <h1 id="hero-title">
          Who does what by{" "}
          <span data-late={late || undefined}>
            {weekday(last)} {date(last)}
          </span>
        </h1>
        <div className={s.board}>
          <div className={s.bar}>
            <div role="tablist" aria-label="View" className={s.tabs}>
              {views.map((v, i) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  id={`tab-${v}`}
                  aria-selected={v === view}
                  aria-controls="board-view"
                  tabIndex={v === view ? 0 : -1}
                  onClick={() => setView(v)}
                  onKeyDown={(e) => {
                    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? 2 : 0;
                    if (!by) return;
                    const next = views[(i + by) % 3];
                    setView(next);
                    document.getElementById(`tab-${next}`)?.focus();
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
            <p className={s.state} role="status">
              {who
                ? `${who} works on ${load(plan, who).filter(Boolean).length} of ${GOAL + 1} days`
                : late
                  ? `${last - GOAL} working ${last - GOAL === 1 ? "day" : "days"} late`
                  : moved
                    ? "Moved, and still on time"
                    : "On time. Pull a job to the right."}
            </p>
            {moved && (
              <button type="button" className={s.back} onClick={() => setWish({})}>
                <RotateCcw aria-hidden="true" /> Put back
              </button>
            )}
            <fieldset className={s.faces} aria-label="Show the load of one person">
              {people.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={who === p}
                  onClick={() => setWho(who === p ? null : p)}
                >
                  {p}
                </button>
              ))}
            </fieldset>
          </div>
          <div role="tabpanel" id="board-view" aria-labelledby={`tab-${view}`}>
            {view === "Timeline" && (
              <Timeline plan={plan} who={who} shift={shift} open={open} setOpen={setOpen} />
            )}
            {view === "List" && <List plan={plan} who={who} shift={shift} />}
            {view === "People" && <People plan={plan} who={who} />}
          </div>
        </div>
      </section>
      <Card plan={plan} open={open} setOpen={setOpen} />
      <Letter plan={plan} />
      {children}
    </>
  );
}

function Scale() {
  return (
    <div className={s.scale} aria-hidden="true">
      {[0, 5, 10, 15, 20].map((d) => (
        <span key={d}>{date(d)}</span>
      ))}
    </div>
  );
}

type TimelineProps = {
  plan: Placed[];
  who: Person | null;
  shift: (id: string, to: number) => void;
  open: string;
  setOpen: (id: string) => void;
};

function Timeline({ plan, who, shift, open, setOpen }: TimelineProps) {
  const field = useRef<HTMLDivElement>(null);
  const grab = useRef<{ id: string; x: number; from: number } | null>(null);
  const [held, setHeld] = useState<string | null>(null);

  const down = (e: PointerEvent<HTMLButtonElement>, p: Placed) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { id: p.id, x: e.clientX, from: p.from };
    setHeld(p.id);
    setOpen(p.id);
  };
  const drag = (e: PointerEvent) => {
    const g = grab.current;
    if (!g || !field.current) return;
    shift(g.id, g.from + ((e.clientX - g.x) / field.current.clientWidth) * DAYS);
  };
  const drop = () => {
    grab.current = null;
    setHeld(null);
  };
  const key = (e: KeyboardEvent, p: Placed) => {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    setOpen(p.id);
    shift(p.id, p.from + by);
  };

  return (
    <div className={s.timeline}>
      <Scale />
      <div
        className={s.field}
        data-one={who ? "" : undefined}
        ref={field}
        style={{ "--rows": plan.length } as CSSProperties}
      >
        <div className={s.goal} aria-hidden="true" />
        {plan.flatMap((p, row) =>
          p.after.map((id) => {
            const above = plan.findIndex((x) => x.id === id);
            const b = plan[above];
            return (
              <i
                key={`${id}-${p.id}`}
                className={s.link}
                data-late={(p.late && b.late) || undefined}
                style={
                  {
                    ...box(b.to + 1, p.from - b.to - 1, above, p.depth),
                    "--span": row - above,
                  } as CSSProperties
                }
              />
            );
          }),
        )}
        <ul>
          {plan.map((p, row) => (
            <li
              key={p.id}
              style={box(p.from, p.days, row, p.depth)}
              data-dim={(who && who !== p.who) || undefined}
            >
              <button
                type="button"
                className={s.job}
                data-late={p.late || undefined}
                data-held={held === p.id || undefined}
                data-open={open === p.id || undefined}
                data-side={p.start > 11 ? "left" : undefined}
                aria-label={`${p.name}, ${p.who}, ${short(p.from)} to ${short(p.to)}${p.late ? ", late" : ""}. Arrow keys move it.`}
                onPointerDown={(e) => down(e, p)}
                onPointerMove={drag}
                onPointerUp={drop}
                onPointerCancel={drop}
                onKeyDown={(e) => key(e, p)}
              >
                <b aria-hidden="true">{p.who[0]}</b>
                <span aria-hidden="true">{p.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {who && <Load plan={plan} who={who} />}
    </div>
  );
}

function Load({ plan, who }: { plan: Placed[]; who: Person }) {
  const days = load(plan, who);
  const busy = days.filter(Boolean).length;
  const twice = days.filter((n) => n > 1).length;
  return (
    <div className={s.load}>
      <p>
        <strong>{who}</strong> {busy} of {GOAL + 1} days
        {twice ? <em>, two jobs at once on {twice}</em> : null}
      </p>
      <div aria-hidden="true">
        {days.map((n, d) => (
          <i key={short(d)} data-n={n} />
        ))}
      </div>
    </div>
  );
}

function People({ plan, who }: { plan: Placed[]; who: Person | null }) {
  return (
    <div className={s.crew}>
      <Scale />
      {people
        .filter((p) => !who || p === who)
        .map((p) => (
          <Load key={p} plan={plan} who={p} />
        ))}
    </div>
  );
}

function List({ plan, who, shift }: Pick<TimelineProps, "plan" | "who" | "shift">) {
  return (
    <table className={s.list}>
      <thead>
        <tr>
          <th scope="col">Job</th>
          <th scope="col">Who</th>
          <th scope="col">Starts</th>
          <th scope="col">Ends</th>
          <th scope="col">Move a day</th>
        </tr>
      </thead>
      <tbody>
        {plan
          .filter((p) => !who || p.who === who)
          .map((p) => (
            <tr key={p.id} data-late={p.late || undefined}>
              <th scope="row">{p.name}</th>
              <td>{p.who}</td>
              <td>{short(p.from)}</td>
              <td>{short(p.to)}</td>
              <td>
                <button
                  type="button"
                  aria-label={`${p.name}: a day earlier`}
                  onClick={() => shift(p.id, p.from - 1)}
                >
                  <ChevronLeft aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`${p.name}: a day later`}
                  onClick={() => shift(p.id, p.from + 1)}
                >
                  <ChevronRight aria-hidden="true" />
                </button>
              </td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}
