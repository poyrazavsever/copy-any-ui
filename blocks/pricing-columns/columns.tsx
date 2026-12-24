"use client";

import { Check } from "lucide-react";
import { type CSSProperties, memo, useCallback, useEffect, useRef, useState } from "react";
import s from "./pricing-columns.module.css";

export type Plan = {
  name: string;
  price: number;
  unit: string;
  about: string;
  cta: string;
  /** The number of companies a month this plan is right for. */
  from: number;
  upTo: number;
  before?: string;
  list: string[];
};
type Cell = string | boolean;
export type Group = { name: string; rows: [string, Cell, Cell, Cell, Cell][] };

/** Every plan owns 100 steps of the slider, so the marker always stands on the line of its plan. */
const STEPS = 100;
const START = 249;
const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const planAt = (pos: number) => clamp(Math.ceil(pos / STEPS) - 1, 0, 3);

function companiesAt(pos: number, plans: Plan[]) {
  const { from, upTo } = plans[planAt(pos)];
  const share = pos / STEPS - planAt(pos);
  const raw = from + (upTo - from) * share;
  const round = upTo > 300 ? 10 : upTo > 25 ? 5 : 1;
  return clamp(Math.round(raw / round) * round, from, upTo);
}
const count = (n: number) => n.toLocaleString("en-US");

function Tick() {
  return (
    <span className={s.tick} aria-hidden="true">
      <Check />
    </span>
  );
}

function Features({ plan }: { plan: Plan }) {
  return (
    <>
      {plan.before && <p className={s.before}>{plan.before}</p>}
      <ul className={s.list}>
        {plan.list.map((f) => (
          <li key={f}>
            <Tick />
            {f}
          </li>
        ))}
      </ul>
    </>
  );
}

const Table = memo(function Table({ plans, groups }: { plans: Plan[]; groups: Group[] }) {
  return (
    <table className={s.table} aria-labelledby="compare">
      <colgroup>
        <col className={s.labelCol} />
        <col span={4} />
      </colgroup>
      <thead className={s.srOnly}>
        <tr>
          <th scope="col">Feature</th>
          {plans.map((p) => (
            <th key={p.name} scope="col">
              {p.name}
            </th>
          ))}
        </tr>
      </thead>
      {groups.map((g) => (
        <tbody key={g.name}>
          <tr className={s.group}>
            <th scope="rowgroup" colSpan={5}>
              {g.name}
            </th>
          </tr>
          {g.rows.map(([label, ...cells]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {cells.map((c, i) => (
                <td key={plans[i].name} data-col={i} data-no={c === false || undefined}>
                  {c === true && <Tick />}
                  {typeof c === "string" ? (
                    c
                  ) : (
                    <span className={s.srOnly}>{c ? "Included" : "Not included"}</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
});

export function Columns({ plans, groups }: { plans: Plan[]; groups: Group[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const bodies = useRef<HTMLDivElement>(null);
  const numbers = useRef<(HTMLElement | null)[]>([]);
  const [plan, setPlan] = useState(planAt(START));
  const [pos, setPos] = useState(START);
  const move = useRef({ at: START, to: START, ease: 60, frame: 0, last: 0 });

  const paint = useCallback(
    (at: number) => {
      rail.current?.style.setProperty("--m", `${at / (STEPS * 4)}`);
      for (const n of numbers.current) if (n) n.textContent = count(companiesAt(at, plans));
      setPlan(planAt(at));
    },
    [plans],
  );

  /** The marker runs after its target and can be sent elsewhere at any moment. */
  const send = useCallback(
    (to: number, ease: number) => {
      const m = move.current;
      m.to = to;
      m.ease = ease;
      if (still()) {
        m.at = to;
        paint(to);
        return;
      }
      if (m.frame) return;
      m.last = performance.now();
      const step = (now: number) => {
        m.at += (m.to - m.at) * (1 - Math.exp(-Math.min(now - m.last, 50) / m.ease));
        m.last = now;
        const done = Math.abs(m.to - m.at) < 0.15;
        if (done) m.at = m.to;
        paint(m.at);
        m.frame = done ? 0 : requestAnimationFrame(step);
      };
      m.frame = requestAnimationFrame(step);
    },
    [paint],
  );

  const choose = (to: number, ease = 45) => {
    setPos(to);
    send(to, ease);
  };

  // On arrival the marker walks in from the first plan.
  useEffect(() => {
    const m = move.current;
    if (!still() && scrollY < 200) {
      m.at = 0;
      paint(0);
      send(START, 260);
    }
    return () => {
      cancelAnimationFrame(m.frame);
      m.frame = 0;
      m.at = m.to;
    };
  }, [paint, send]);

  // Scrolling folds the heads (--p), then slides them over the columns of the table (--q).
  useEffect(() => {
    const el = rail.current;
    const low = bodies.current;
    if (!el || !low) return;
    let frame = 0;
    let tall = 0;
    let short = 0;
    let gap = 0;
    const measure = () => {
      const c = getComputedStyle(el);
      tall = Number.parseFloat(c.getPropertyValue("--tall"));
      short = Number.parseFloat(c.getPropertyValue("--short"));
      gap = Number.parseFloat(c.top);
      if (!frame) frame = requestAnimationFrame(fold);
    };
    const fold = () => {
      frame = 0;
      const { top, bottom } = low.getBoundingClientRect();
      let p = clamp((gap - top) / (tall - short));
      let q = clamp((gap + short - bottom) / 100);
      q = q * q * (3 - 2 * q);
      if (still()) {
        p = Math.floor(p);
        q = Math.round(q);
      }
      el.style.setProperty("--p", p.toFixed(4));
      el.style.setProperty("--q", q.toFixed(4));
      el.toggleAttribute("data-folded", p === 1);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(fold);
    };
    measure();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", measure);
    };
  }, []);

  const chosen = plans[plan];
  const companies = companiesAt(pos, plans);

  return (
    <div className={s.sheet} data-plan={plan}>
      <label htmlFor="companies" className={s.ask}>
        Slide to the number of companies one rep looks up in a month.
      </label>

      <div
        ref={rail}
        className={s.rail}
        style={{ "--m": START / (STEPS * 4), "--p": 0, "--q": 0 } as CSSProperties}
      >
        <p className={s.corner} aria-hidden="true">
          <span>
            <b
              ref={(n) => {
                numbers.current[1] = n;
              }}
            >
              {count(companiesAt(START, plans))}
            </b>{" "}
            companies a month
          </span>
          <span>{chosen.name} covers it</span>
        </p>

        {plans.map((p, i) => (
          <div
            key={p.name}
            className={s.head}
            data-on={i === plan || undefined}
            style={{ "--i": i, "--tone": `var(--sec-plan-${i + 1})` } as CSSProperties}
          >
            <h2 className={s.name}>{p.name}</h2>
            <p className={s.about}>{p.about}</p>
            <p className={s.price}>${p.price}</p>
            <p className={s.unit}>{p.unit}</p>
            <a href={`#${p.name.toLowerCase()}`} className={s.cta}>
              {p.cta}
            </a>
            <button
              type="button"
              className={s.pick}
              aria-pressed={i === plan}
              onClick={() => choose(i * STEPS + STEPS / 2, 90)}
            >
              <span>{p.name}</span>
              <span>${p.price}</span>
            </button>
          </div>
        ))}

        <div className={s.slider}>
          <input
            id="companies"
            type="range"
            min={0}
            max={STEPS * 4}
            value={pos}
            aria-valuetext={`${count(companies)} companies a month, ${plans[planAt(pos)].name} plan`}
            onChange={(e) => choose(Number(e.target.value))}
            onKeyDown={(e) => {
              const by = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
              if (!by) return;
              e.preventDefault();
              choose(clamp(pos + by, 0, STEPS * 4), 70);
            }}
          />
          <span
            className={s.marker}
            aria-hidden="true"
            style={{ "--tone": `var(--sec-plan-${plan + 1})` } as CSSProperties}
          >
            <span className={s.knob} />
          </span>
          <span className={s.flag} aria-hidden="true">
            <b
              ref={(n) => {
                numbers.current[0] = n;
              }}
            >
              {count(companiesAt(START, plans))}
            </b>{" "}
            companies
          </span>
        </div>
      </div>

      <div ref={bodies} className={s.bodies}>
        {plans.map((p) => (
          <div key={p.name} className={s.body}>
            <Features plan={p} />
          </div>
        ))}
      </div>

      <section key={chosen.name} className={s.single} aria-label={`${chosen.name} plan`}>
        <p className={s.about}>{chosen.about}</p>
        <p className={s.price}>${chosen.price}</p>
        <p className={s.unit}>{chosen.unit}</p>
        <a href={`#${chosen.name.toLowerCase()}`} className={s.cta}>
          {chosen.cta}
        </a>
        <Features plan={chosen} />
      </section>

      <h2 id="compare" className={s.compare}>
        Compare every feature
      </h2>
      <Table plans={plans} groups={groups} />
    </div>
  );
}
