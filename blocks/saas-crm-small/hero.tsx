"use client";

import { ChevronDown, Phone, RotateCcw } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BOOKED, byId, CALLS, type Call, type CallId, DAYS, pounds } from "./data";
import s from "./saas-crm-small.module.css";
import { type Action, sums, useBook } from "./store";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const STRIKE = 340;
const FLIGHT = 760;
const SHOWN = 3;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Tick({ on }: { on?: boolean }) {
  return (
    <svg className={s.tick} viewBox="0 0 40 40" aria-hidden="true" data-on={on || undefined}>
      <path d="M9 21l8 8 15-18" pathLength={1} />
    </svg>
  );
}

/** Runs to a new sum instead of jumping. */
function Sum({ value }: { value: number }) {
  const out = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const from = shown.current;
    const el = out.current;
    if (!el || from === value) return;
    let frame = 0;
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const t = calm() ? 1 : Math.min((now - start) / 600, 1);
      shown.current = from + (value - from) * (1 - (1 - t) ** 3);
      el.textContent = pounds(shown.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <>
      <span ref={out} aria-hidden="true">
        {pounds(shown.current)}
      </span>
      <span className={s.hidden}>{pounds(value)}</span>
    </>
  );
}

function Week() {
  const { state } = useBook();
  const { done, drafts, open } = state;
  const { waiting, agreed } = sums(state);
  const step = (id: CallId) => byId(id).outcomes[drafts[id].outcome].next;

  return (
    <div className={s.week} data-week>
      <ol aria-label="The days ahead">
        {DAYS.map((d, i) => {
          const moved = done.filter((id) => drafts[id].day === i).reverse();
          const all = [
            ...moved.map((id) => ({
              id,
              surname: byId(id).surname,
              next: step(id),
              kind: "moved",
            })),
            ...(open && drafts[open].day === i
              ? [{ id: open, surname: byId(open).surname, next: step(open), kind: "plan" }]
              : []),
            ...BOOKED.filter((b) => b.day === i).map((b) => ({
              id: b.surname,
              surname: b.surname,
              next: b.next,
              kind: "booked",
            })),
          ];
          const rest = all.length - SHOWN;
          return (
            <li key={d.date}>
              <p className={s.dayName}>
                {d.short} <b>{d.date}</b>
              </p>
              <ul>
                {all.slice(0, SHOWN).map((e) => (
                  <li
                    key={e.id}
                    data-kind={e.kind}
                    data-entry={e.kind === "moved" ? e.id : undefined}
                    aria-hidden={e.kind === "plan" || undefined}
                  >
                    <b>{e.surname}</b>
                    <span>{e.next}</span>
                  </li>
                ))}
              </ul>
              {rest > 0 && <p className={s.more}>+{rest} more</p>}
            </li>
          );
        })}
      </ol>
      <dl className={s.sums}>
        <div>
          <dt>Waiting for a yes</dt>
          <dd>
            <Sum value={waiting} />
          </dd>
        </div>
        <div>
          <dt>Agreed today</dt>
          <dd>
            <Sum value={agreed} />
          </dd>
        </div>
      </dl>
    </div>
  );
}

function Worth({ call }: { call: Call }) {
  return (
    <span className={s.worth}>
      {call.worth > 0 && <b>{pounds(call.worth)}</b>} <span>{call.worthNote}</span>
    </span>
  );
}

function OpenCall({
  call: c,
  act,
  finish,
}: {
  call: Call;
  act: (a: Action) => void;
  finish: () => void;
}) {
  const { drafts } = useBook().state;
  const draft = drafts[c.id];
  const day = DAYS[draft.day];
  return (
    <>
      <button
        type="button"
        className={s.box}
        data-focus
        aria-label={`Tick off ${c.name}`}
        onClick={finish}
      >
        <Tick />
      </button>
      <h1 className={s.title} data-title>
        {c.before}
        <span data-surname>
          {c.surname}
          <i aria-hidden="true" />
        </span>
        {c.after}
      </h1>
      <Worth call={c} />
      <form
        className={s.result}
        data-result
        onSubmit={(e) => {
          e.preventDefault();
          finish();
        }}
      >
        <p className={s.why}>
          {c.why}{" "}
          <a href={`tel:+44${c.phone.replace(/\D/g, "").slice(1)}`}>
            <Phone size={17} aria-hidden="true" />
            {c.phone}
          </a>
        </p>
        <fieldset className={s.outcomes}>
          <legend className={s.hidden}>How did the call go?</legend>
          {c.outcomes.map((o, i) => (
            <label key={o.label}>
              <input
                type="radio"
                name={`outcome-${c.id}`}
                checked={draft.outcome === i}
                onChange={() => act({ type: "outcome", id: c.id, outcome: i })}
              />
              <span>{o.label}</span>
            </label>
          ))}
        </fieldset>
        <label className={s.note}>
          <span className={s.hidden}>What was said</span>
          <input
            type="text"
            value={draft.note}
            maxLength={60}
            placeholder="What was said"
            onChange={(e) => act({ type: "note", id: c.id, note: e.target.value })}
          />
        </label>
        <label className={s.when}>
          <span>{c.outcomes[draft.outcome].next}</span>
          <select
            value={draft.day}
            aria-label={`Day for the next step: ${c.outcomes[draft.outcome].next}`}
            onChange={(e) => act({ type: "day", id: c.id, day: Number(e.target.value) })}
          >
            {DAYS.map((d, i) => (
              <option key={d.date} value={i}>
                {d.short} {d.date} March
              </option>
            ))}
          </select>
          <ChevronDown size={18} aria-hidden="true" />
        </label>
        <button type="submit" className={s.solid}>
          Done, on to {day.short} {day.date}
        </button>
      </form>
    </>
  );
}

type Place = { top: number; font: number };

export function Hero() {
  const { state, act } = useBook();
  const { open, done, drafts } = state;
  const list = useRef<HTMLOListElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const before = useRef<Map<string, Place> | null>(null);
  const flying = useRef<{ id: CallId; rect: DOMRect; font: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [leaving, setLeaving] = useState<CallId | null>(null);
  const [said, setSaid] = useState("");

  const rows = () => [...(list.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])];

  /** Remembers where every row is, so the change can start from there. */
  const remember = () => {
    before.current = new Map(
      rows().map((row) => {
        const title = row.querySelector("[data-title]") ?? row;
        return [
          row.dataset.row as string,
          {
            top: row.getBoundingClientRect().top,
            font: Number.parseFloat(getComputedStyle(title).fontSize),
          },
        ];
      }),
    );
  };

  const commit = (id: CallId) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const surname = list.current?.querySelector(`[data-row="${id}"] [data-surname]`);
    if (surname && !calm())
      flying.current = {
        id,
        rect: surname.getBoundingClientRect(),
        font: Number.parseFloat(getComputedStyle(surname).fontSize),
      };
    remember();
    setLeaving(null);
    const c = byId(id);
    const d = drafts[id];
    setSaid(`${c.name}: ${c.outcomes[d.outcome].next}, ${DAYS[d.day].long}.`);
    act({ type: "finish", id });
  };

  const finish = (id: CallId) => {
    if (leaving) return;
    if (calm()) return commit(id);
    setLeaving(id);
    timer.current = setTimeout(() => commit(id), STRIKE);
  };

  const go = (action: Action) => {
    if (leaving) commit(leaving);
    else remember();
    sky.current?.replaceChildren();
    act(action);
  };

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once per change of the list
  useIsoLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old) return;

    const next = list.current?.querySelector<HTMLElement>("[data-focus]");
    next?.focus({ preventScroll: true });
    // On phones the week sticks to the top: the new sentence must not start underneath it.
    const week = sky.current?.parentElement?.querySelector("[data-week]");
    const row = next?.closest("li");
    if (week && row) {
      const under = week.getBoundingClientRect().bottom - row.getBoundingClientRect().top;
      if (under > 0) window.scrollBy({ top: -under, behavior: "instant" });
    }
    if (calm()) return;

    for (const row of rows()) {
      const was = old.get(row.dataset.row as string);
      for (const a of row.getAnimations()) a.cancel();
      const now = row.getBoundingClientRect().top;
      if (!was) continue;
      if (Math.abs(was.top - now) > 1)
        row.animate(
          { transform: [`translateY(${was.top - now}px)`, "none"] },
          { duration: 560, easing: EASE },
        );
      const title = row.querySelector<HTMLElement>("h1[data-title]");
      if (!title) continue;
      const font = Number.parseFloat(getComputedStyle(title).fontSize);
      if (was.font < font)
        title.animate(
          { transform: [`scale(${was.font / font})`, "none"] },
          { duration: 560, easing: EASE },
        );
      row
        .querySelector("[data-result]")
        ?.animate({ opacity: [0, 1] }, { duration: 320, delay: 140, fill: "backwards" });
    }

    // The surname leaves its sentence and lands on its new day.
    const from = flying.current;
    flying.current = null;
    const layer = sky.current;
    const entry = layer?.parentElement?.querySelector<HTMLElement>(`[data-entry="${from?.id}"]`);
    const target = entry?.querySelector("b");
    if (!from || !layer || !entry || !target) return;
    const base = layer.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const scale = Number.parseFloat(getComputedStyle(target).fontSize) / from.font;
    const across = document.createElement("span");
    const down = document.createElement("span");
    const line = document.createElement("i");
    down.textContent = byId(from.id).surname;
    down.append(line);
    across.append(down);
    across.style.left = `${from.rect.left - base.left}px`;
    across.style.top = `${from.rect.top - base.top}px`;
    down.style.fontSize = `${from.font}px`;
    down.style.lineHeight = `${from.rect.height}px`;
    layer.append(across);
    const timing = { duration: FLIGHT, fill: "forwards" } as const;
    const drop = to.top + to.height / 2 - (from.rect.top + (from.rect.height * scale) / 2);
    across.animate(
      { transform: ["none", `translateX(${to.left - from.rect.left}px)`] },
      { ...timing, easing: "cubic-bezier(0.5, 0, 0.15, 1)" },
    );
    const fall = down.animate(
      { transform: ["none", `translateY(${drop}px) scale(${scale})`] },
      { ...timing, easing: "cubic-bezier(0.3, 0, 0.1, 1)" },
    );
    line.animate({ opacity: [1, 1, 0] }, timing);
    entry.animate({ opacity: [0, 0, 1], offset: [0, 0.98, 1] }, timing);
    fall.finished.then(
      () => across.remove(),
      () => {},
    );
  }, [open, done]);

  return (
    <section className={s.hero} id="today" aria-label="Today">
      <div className={s.lead}>
        <p>
          Hallpad is the customer list for firms of five. It knows who to call today, what you
          promised and what it is worth.
        </p>
      </div>
      <Week />

      <div className={s.today}>
        <p className={s.date}>
          <b>Today, Monday 8 March</b>
          <span>
            {done.length === CALLS.length ? "all six called" : `${6 - done.length} to call`}
          </span>
        </p>
        <ol ref={list} className={s.calls}>
          {CALLS.map((c) => {
            const isDone = done.includes(c.id);
            const isOpen = open === c.id;
            const d = drafts[c.id];
            return (
              <li
                key={c.id}
                data-row={c.id}
                data-state={isOpen ? "open" : isDone ? "done" : "next"}
                data-leaving={leaving === c.id || undefined}
              >
                {isOpen && <OpenCall call={c} act={act} finish={() => finish(c.id)} />}
                {!isOpen && !isDone && (
                  <button
                    type="button"
                    className={s.row}
                    onClick={() => go({ type: "open", id: c.id })}
                  >
                    <Tick />
                    <b data-title>{c.name}</b>
                    <span className={s.rowWhy}>{c.why}</span>
                    <Worth call={c} />
                  </button>
                )}
                {isDone && (
                  <div className={s.row}>
                    <Tick on />
                    <b data-title>
                      <s>{c.name}</s>
                    </b>
                    <span className={s.rowWhy}>
                      {DAYS[d.day].short} {DAYS[d.day].date}: {c.outcomes[d.outcome].next}
                    </span>
                    <button
                      type="button"
                      className={s.undo}
                      aria-label={`Undo ${c.name}`}
                      onClick={() => go({ type: "undo", id: c.id })}
                    >
                      Undo
                    </button>
                  </div>
                )}
              </li>
            );
          })}
          {!open && (
            <li className={s.finished}>
              <h1>Nobody left to call.</h1>
              <button
                type="button"
                className={s.solid}
                data-focus
                onClick={() => go({ type: "reset" })}
              >
                <RotateCcw size={18} aria-hidden="true" /> Start Monday again
              </button>
            </li>
          )}
        </ol>
      </div>
      <div ref={sky} className={s.sky} aria-hidden="true" />
      <p className={s.hidden} role="status">
        {said}
      </p>
    </section>
  );
}
