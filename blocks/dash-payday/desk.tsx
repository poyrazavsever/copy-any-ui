"use client";

import { Check, Download, Minus, Plus, Undo2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar } from "./calendar";
import s from "./dash-payday.module.css";
import {
  accounts,
  budget,
  cost,
  crew,
  groups,
  leftOn,
  money,
  nth,
  type Service,
  services,
} from "./data";
import { type Flow, glasses, pipe } from "./liquid";
import { Card, Mark, Money, Ring, Roll } from "./parts";

const FULL = 1200;
const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.trim().slice(i, i + 2), 16));

export function Desk() {
  const [list, setList] = useState(services);
  const [past, setPast] = useState<{ list: Service[]; open: string }[]>([]);
  const [open, setOpen] = useState("tanglo");
  const [group, setGroup] = useState<(typeof groups)[number]>("All");
  const [approved, setApproved] = useState<string[]>([]);
  const [said, setSaid] = useState("");

  const canvas = useRef<HTMLCanvasElement>(null);
  const tube = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const labels = useRef<(HTMLElement | null)[]>([]);
  const knots = useRef<(HTMLElement | null)[]>([]);
  const water = useRef<ReturnType<typeof glasses>>(undefined);
  const flowing = useRef<ReturnType<typeof pipe>>(undefined);
  const flow = useRef<Flow>(undefined);
  const stir = useRef(0);
  const mark = useRef("");

  const v = list.find((x) => x.id === open) ?? list[0];
  const left = useMemo(() => leftOn(list, v.day), [list, v.day]);
  const month = list.reduce((sum, x) => sum + (x.on ? cost(x) : 0), 0);
  const spare = budget - month * 12;
  const short = v.on && left[v.from] < 0;
  const done = approved.includes(v.id);
  const busy = useMemo(() => {
    const map = new Map<number, string>();
    for (const x of list) if (x.on && x.id !== open) map.set(x.day, x.name);
    return map;
  }, [list, open]);
  const shown = group === "All" ? list : list.filter((x) => x.group === group);

  useEffect(() => {
    if (!canvas.current || !tube.current || !line.current) return;
    const ink = getComputedStyle(canvas.current);
    const wet = glasses(canvas.current, () => labels.current, {
      rest: rgb(ink.getPropertyValue("--sec-glass")),
      picked: rgb(ink.getPropertyValue("--sec-glass-picked")),
    });
    const run = pipe(line.current, tube.current, () => knots.current);
    water.current = wet;
    flowing.current = run;
    return () => {
      wet.stop();
      run.stop();
    };
  }, []);

  useEffect(() => {
    water.current?.set(
      left.map((n) => n / FULL),
      v.from,
      flow.current,
      stir.current,
    );
    flow.current = undefined;
    stir.current = 0;
  }, [left, v.from]);

  /** One change to one service. Dragging through the days counts as a single step back. */
  const change = (id: string, next: Partial<Service>, what: string) => {
    const old = list.find((x) => x.id === id);
    if (!old) return;
    if (mark.current !== what) setPast((p) => [...p.slice(-29), { list, open }]);
    mark.current = what.startsWith("day") ? what : "";
    setList(list.map((x) => (x.id === id ? { ...x, ...next } : x)));
    setApproved((a) => a.filter((x) => x !== id));
    setSaid("");
    if (id !== v.id) return;

    const more = cost({ ...old, ...next }) - cost(old);
    if (next.day) flowing.current?.run(0, 1);
    else if (next.from !== undefined)
      flow.current = old.on ? { from: next.from, to: old.from, size: 7 } : undefined;
    else if (more && old.on) {
      const size = Math.min(9, 4.5 + Math.abs(more) / 40);
      flow.current =
        more > 0 ? { from: old.from, to: "pipe", size } : { from: "pipe", to: old.from, size };
      flowing.current?.run(more > 0 ? 1 : 0.5, more > 0 ? 0.5 : 1);
    } else if (next.on !== undefined)
      flow.current = next.on
        ? { from: old.from, to: "pipe", size: 8 }
        : { from: "pipe", to: old.from, size: 8 };
  };
  const edit = (next: Partial<Service>, what: string) => change(v.id, next, what);

  const pick = (id: string) => {
    stir.current = 150;
    mark.current = "";
    setOpen(id);
    setSaid("");
  };
  const narrow = (g: (typeof groups)[number]) => {
    setGroup(g);
    const first = list.find((x) => g === "All" || x.group === g);
    if (first && g !== "All" && v.group !== g) pick(first.id);
  };
  const back = () => {
    const prior = past.at(-1);
    if (!prior) return;
    mark.current = "";
    setPast(past.slice(0, -1));
    setList(prior.list);
    setOpen(prior.open);
    setApproved([]);
    setSaid("Last change taken back");
  };
  const save = () => {
    const rows = list.map((x) =>
      [
        x.name,
        x.plans[x.plan].name,
        x.count,
        x.day,
        accounts[x.from].name,
        x.on ? cost(x) : 0,
      ].join(","),
    );
    const file = new Blob([["Service,Plan,Units,Day,Account,Per month", ...rows].join("\n")], {
      type: "text/csv",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = "payments.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setSaid("List saved as payments.csv");
  };
  const approve = () => {
    setApproved((a) => [...a, v.id]);
    setSaid(`${v.name} goes out on the ${v.day}${nth(v.day)}, ${money(cost(v))} dollars`);
  };

  return (
    <div className={s.desk}>
      <header className={s.top}>
        <h1>Auto payment</h1>
        <Ring list={list} open={v.id} />
        <dl className={s.sums}>
          <div>
            <dt>This year</dt>
            <dd>
              <Money value={month * 12} />
            </dd>
          </div>
          <div>
            <dt>Each month</dt>
            <dd>
              <Money value={month} />
            </dd>
          </div>
          <div>
            <dt>{spare < 0 ? "Over the budget" : "Left in the budget"}</dt>
            <dd>
              <Money value={spare} />
            </dd>
          </div>
        </dl>
      </header>

      <div className={s.rail}>
        <fieldset className={s.groups}>
          <legend className={s.sr}>Show services for</legend>
          {groups.map((g) => (
            <label key={g}>
              <input
                type="radio"
                name="payday-group"
                checked={g === group}
                onChange={() => narrow(g)}
              />
              <span>{g}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" className={s.round} onClick={back} disabled={!past.length}>
          <Undo2 aria-hidden="true" />
          <span className={s.sr}>Undo the last change</span>
        </button>
        <button type="button" className={s.round} onClick={save}>
          <Download aria-hidden="true" />
          <span className={s.sr}>Save the list as a file</span>
        </button>
      </div>

      <section className={s.main} aria-label={v.name} data-off={!v.on}>
        <div className={s.who}>
          <Mark id={v.id} />
          <div>
            <h2>{v.name}</h2>
            <p>{v.kind}</p>
          </div>
          {v.group !== "Office" && (
            <ul className={s.crew} aria-hidden="true">
              {crew.slice(0, Math.min(v.count, v.count > 6 ? 5 : 6)).map((c) => (
                <li key={c}>{c}</li>
              ))}
              {v.count > 6 && <li>+{v.count - 5}</li>}
            </ul>
          )}
        </div>

        <div className={s.pipe} aria-hidden="true">
          <svg ref={tube} aria-hidden="true">
            <path ref={line} />
          </svg>
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ left: `${(i * 2 + 1) * (100 / 6)}%` }}>
              <i
                ref={(el) => {
                  knots.current[i] = el;
                }}
              >
                <Check />
              </i>
            </span>
          ))}
        </div>

        <div className={s.trio}>
          <div className={s.dark}>
            <h3>Goes out on</h3>
            <Calendar day={v.day} busy={busy} pick={(day) => edit({ day }, `day ${v.id}`)} />
          </div>

          <div className={s.dark}>
            <h3>Plan</h3>
            <fieldset className={s.plans}>
              <legend className={s.sr}>Plan</legend>
              {v.plans.map((p, i) => (
                <label key={p.name}>
                  <input
                    type="radio"
                    name="payday-plan"
                    checked={i === v.plan}
                    onChange={() => edit({ plan: i }, "plan")}
                  />
                  <span>{p.name}</span>
                </label>
              ))}
            </fieldset>
            <p className={s.price}>
              <Money value={v.plans[v.plan].price} />
              <span>a {v.unit[0]}</span>
            </p>
            <div className={s.count}>
              <button
                type="button"
                onClick={() => edit({ count: v.count - 1 }, "count")}
                disabled={v.count < 2}
              >
                <Minus aria-hidden="true" />
                <span className={s.sr}>One {v.unit[0]} less</span>
              </button>
              <output>
                <Roll value={v.count} /> {v.count === 1 ? v.unit[0] : v.unit[1]}
              </output>
              <button
                type="button"
                onClick={() => edit({ count: v.count + 1 }, "count")}
                disabled={v.count > 11}
              >
                <Plus aria-hidden="true" />
                <span className={s.sr}>One {v.unit[0]} more</span>
              </button>
            </div>
          </div>

          <div className={s.lime}>
            <h3>
              Left on the {v.day}
              {nth(v.day)}
            </h3>
            <div className={s.glasses}>
              <canvas ref={canvas} />
              {accounts.map((a, i) => (
                <p
                  key={a.name}
                  ref={(el) => {
                    labels.current[i] = el;
                  }}
                  data-short={left[i] < 0}
                >
                  <span className={s.sr}>{a.name}: </span>
                  {left[i] < 0 && <span>short </span>}
                  <Money value={left[i]} />
                </p>
              ))}
            </div>
            <fieldset className={s.from}>
              <legend className={s.sr}>Pay from</legend>
              {accounts.map((a, i) => (
                <label key={a.name}>
                  <input
                    type="radio"
                    name="payday-from"
                    checked={i === v.from}
                    onChange={() => edit({ from: i }, "from")}
                  />
                  <span>{a.name}</span>
                </label>
              ))}
            </fieldset>
          </div>
        </div>

        <dl className={s.facts}>
          <div>
            <dt>Payday</dt>
            <dd>
              <Roll value={v.day} />
              <sup>{nth(v.day)}</sup>
            </dd>
          </div>
          <div>
            <dt>A month</dt>
            <dd>
              <Money value={cost(v)} />
            </dd>
          </div>
          <div>
            <dt>A year</dt>
            <dd>
              <Money value={cost(v) * 12} />
            </dd>
          </div>
          <div>
            <dt>Paid from</dt>
            <dd>{accounts[v.from].name}</dd>
          </div>
        </dl>
        {v.on ? (
          <button
            type="button"
            className={s.approve}
            onClick={approve}
            disabled={short}
            aria-disabled={done}
            data-done={done}
          >
            {!short && <Check aria-hidden="true" />}
            {short ? "Not enough in there" : done ? "Approved" : "Approve"}
          </button>
        ) : (
          <button type="button" className={s.approve} onClick={() => edit({ on: true }, "on")}>
            Switch on
          </button>
        )}
      </section>

      <ul className={s.cards} aria-label="Services">
        {shown.map((x) => (
          <Card
            key={x.id}
            v={x}
            picked={x.id === v.id}
            pick={() => pick(x.id)}
            flip={() => change(x.id, { on: !x.on }, "on")}
          />
        ))}
      </ul>
      <p className={s.sr} aria-live="polite">
        {said}
      </p>
    </div>
  );
}
