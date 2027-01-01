"use client";

import { Bookmark, ChevronDown } from "lucide-react";
import {
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./job-board.module.css";
import { DAYS, fullDay, JOBS, type Job, match, PART_HOURS, PARTS, pounds } from "./jobs";

const CELLS = Array.from({ length: 21 }, (_, i) => i);
const FIRST_WEEK = [0, 1, 3, 4, 6, 7, 9, 10, 12];
const MAX_KM = 10;

function MiniWeek({ job, week }: { job: Job; week: ReadonlySet<number> }) {
  return (
    <span className={s.mini} aria-hidden="true">
      {CELLS.map((c) => (
        <i key={c} data-job={job.blocks.includes(c) ? (week.has(c) ? "hit" : "miss") : undefined} />
      ))}
    </span>
  );
}

function Apply({ job }: { job: Job }) {
  const [sent, setSent] = useState("");
  const done = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (sent) done.current?.focus({ preventScroll: true });
  }, [sent]);
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("name")).trim() || "there");
  };
  if (sent) {
    return (
      <p className={s.sent} ref={done} tabIndex={-1}>
        Thank you, {sent}. {job.at} has your note and answers within three working days.
      </p>
    );
  }
  return (
    <form className={s.apply} onSubmit={send}>
      <label>
        Your name
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        Phone number
        <input name="phone" type="tel" required autoComplete="tel" />
      </label>
      <label>
        One sentence about you
        <input name="about" required maxLength={160} />
      </label>
      <button type="submit">Send to {job.at}</button>
    </form>
  );
}

export function Board() {
  const [week, setWeek] = useState<ReadonlySet<number>>(() => new Set(FIRST_WEEK));
  const [km, setKm] = useState(5);
  const [pay, setPay] = useState(12.5);
  const [saved, setSaved] = useState<string[]>([]);
  const [onlySaved, setOnlySaved] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [focusCell, setFocusCell] = useState(0);
  const stroke = useRef<{ on: boolean; from: number; moved: boolean } | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const tops = useRef(new Map<string, number>());

  const all = useMemo(() => match(week, km, pay), [week, km, pay]);
  const shown = onlySaved
    ? JOBS.filter((j) => saved.includes(j.id)).map((job) => ({
        job,
        hits: job.blocks.filter((b) => week.has(b)).length,
      }))
    : all;
  const full = all.filter((m) => m.hits === m.job.blocks.length).length;
  const order = shown.map((m) => m.job.id).join();

  /* Rows glide from where they are now to where they belong. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the order or the open row changes
  useLayoutEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = new Map<string, number>();
    for (const [id, el] of rows.current) next.set(id, el.offsetTop);
    for (const [id, el] of rows.current) {
      const was = tops.current.get(id);
      const now = next.get(id) ?? 0;
      if (still || !tops.current.size || was === now) continue;
      const running = new DOMMatrixReadOnly(getComputedStyle(el).transform).f;
      for (const a of el.getAnimations()) a.cancel();
      el.animate(
        was === undefined
          ? [
              { opacity: 0, transform: "translateY(24px)" },
              { opacity: 1, transform: "none" },
            ]
          : [{ transform: `translateY(${was + running - now}px)` }, { transform: "none" }],
        { duration: 520, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" },
      );
    }
    tops.current = next;
  }, [order, open]);

  const paint = (cell: number, on: boolean) =>
    setWeek((w) => {
      if (w.has(cell) === on) return w;
      const n = new Set(w);
      if (on) n.add(cell);
      else n.delete(cell);
      return n;
    });

  const cellAt = (e: PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-cell]");
    return el && grid.current?.contains(el) ? Number(el.dataset.cell) : null;
  };

  const down = (e: PointerEvent) => {
    const c = cellAt(e);
    if (c === null || e.button) return;
    stroke.current = { on: !week.has(c), from: c, moved: false };
    /* A finger may still be about to scroll, so it paints on the first move or on release. */
    if (e.pointerType === "mouse") paint(c, !week.has(c));
  };
  const move = (e: PointerEvent) => {
    const k = stroke.current;
    const c = k && cellAt(e);
    if (!k || c === null || c === undefined || (c === k.from && !k.moved)) return;
    k.moved = true;
    paint(k.from, k.on);
    paint(c, k.on);
  };
  const up = () => {
    const k = stroke.current;
    if (k && !k.moved) paint(k.from, k.on);
    stroke.current = null;
  };

  const keys = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -3, ArrowRight: 3, ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const to = focusCell + step;
    if (to < 0 || to > 20) return;
    setFocusCell(to);
    grid.current?.querySelector<HTMLElement>(`[data-cell="${to}"]`)?.focus();
  };

  return (
    <section className={s.board} id="top">
      <div className={s.ask}>
        <h1>Work near you</h1>
        <p>Paint the hours you have. The jobs that fit come to the top.</p>

        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot carry the grid layout in every browser */}
        <div
          className={s.week}
          ref={grid}
          role="group"
          aria-label="Hours you can work"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={() => {
            stroke.current = null;
          }}
          onPointerCancel={() => {
            stroke.current = null;
          }}
          onKeyDown={keys}
        >
          <div className={s.parts} aria-hidden="true">
            {PARTS.map((p, i) => (
              <span key={p}>
                <b>{p}</b>
                <small>{PART_HOURS[i]}</small>
              </span>
            ))}
          </div>
          {DAYS.map((d, x) => (
            <div key={d} className={s.day}>
              <span aria-hidden="true">{d}</span>
              {PARTS.map((p, y) => {
                const c = x * 3 + y;
                return (
                  <button
                    key={p}
                    type="button"
                    data-cell={c}
                    tabIndex={focusCell === c ? 0 : -1}
                    aria-pressed={week.has(c)}
                    aria-label={`${fullDay(x)}, ${p.toLowerCase()}`}
                    onFocus={() => setFocusCell(c)}
                    onClick={(e) => e.detail === 0 && paint(c, !week.has(c))}
                  />
                );
              })}
            </div>
          ))}
        </div>

        <div className={s.limits}>
          <svg viewBox="-110 -110 220 220" className={s.ring} aria-hidden="true">
            <circle r="106" className={s.far} />
            <circle r={(km / MAX_KM) * 106} className={s.near} />
            {JOBS.map((j) => {
              const a = (j.angle * Math.PI) / 180;
              const r = (j.km / MAX_KM) * 106;
              return (
                <circle
                  key={j.id}
                  cx={(Math.cos(a) * r).toFixed(1)}
                  cy={(Math.sin(a) * r).toFixed(1)}
                  r="5"
                  className={s.spot}
                  data-in={j.km <= km || undefined}
                />
              );
            })}
            <path d="M0 -9L9 0V9H-9V0Z" className={s.home} />
          </svg>
          <div>
            <label>
              <span>
                How far <b>{km} km</b>
              </span>
              <input
                type="range"
                min={1}
                max={MAX_KM}
                step={0.5}
                value={km}
                aria-valuetext={`${km} kilometres`}
                onChange={(e) => setKm(+e.target.value)}
              />
            </label>
            <label>
              <span>
                At least <b>{pounds(pay)}</b> an hour
              </span>
              <input
                type="range"
                min={12.5}
                max={20}
                step={0.25}
                value={pay}
                aria-valuetext={`${pounds(pay)} an hour`}
                onChange={(e) => setPay(+e.target.value)}
              />
            </label>
          </div>
        </div>
      </div>

      <div className={s.answer}>
        <div className={s.answerHead}>
          <h2 aria-live="polite">
            {onlySaved
              ? `${saved.length} saved`
              : week.size
                ? `${full} fit, ${all.length - full} fit in part`
                : `${all.length} ${all.length === 1 ? "job" : "jobs"}`}
          </h2>
          <button type="button" aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}>
            Saved ({saved.length})
          </button>
        </div>
        {shown.length === 0 && (
          <p className={s.none}>
            {onlySaved
              ? "Nothing saved yet. Use the bookmark on a job."
              : "No job fits this. Paint one more block, or go a little further."}
          </p>
        )}
        <ul className={s.list}>
          {shown.map(({ job, hits }) => {
            const isOpen = open === job.id;
            const keep = saved.includes(job.id);
            return (
              <li
                key={job.id}
                ref={(el) => {
                  if (el) rows.current.set(job.id, el);
                  return () => {
                    rows.current.delete(job.id);
                  };
                }}
                data-fit={hits === job.blocks.length || undefined}
              >
                <div className={s.row}>
                  <button
                    type="button"
                    className={s.head}
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : job.id)}
                  >
                    <span className={s.pay}>
                      <b>{pounds(job.pay)}</b>
                      <small>{job.hours} h a week</small>
                    </span>
                    <span className={s.what}>
                      <b>{job.title}</b>
                      <small>
                        {job.at}, {job.km} km
                      </small>
                    </span>
                    <MiniWeek job={job} week={week} />
                    <span className={s.hidden}>
                      {hits} of {job.blocks.length} blocks fit your week
                    </span>
                    <ChevronDown size={22} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={s.save}
                    aria-pressed={keep}
                    aria-label={`Save ${job.title}`}
                    onClick={() =>
                      setSaved(keep ? saved.filter((v) => v !== job.id) : [...saved, job.id])
                    }
                  >
                    <Bookmark size={22} aria-hidden="true" />
                  </button>
                </div>
                {isOpen && (
                  <div className={s.more}>
                    <p>
                      <b>{job.when}.</b> About £{Math.round(job.hours * job.pay)} a week before tax.
                    </p>
                    <p>{job.text}</p>
                    <p>{job.need}</p>
                    <Apply job={job} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
