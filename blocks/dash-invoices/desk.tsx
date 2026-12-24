"use client";

import { ArrowUpRight, BellRing, Check } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./dash-invoices.module.css";
import { Mark, type MarkName } from "./marks";
import { useLiquid } from "./use-liquid";

export type Invoice = {
  id: string;
  client: string;
  person: string;
  mark: MarkName;
  due: string;
  when: string;
  late?: boolean;
  paid?: string;
  sent: string;
  opened?: string;
  waited: number;
  lines: [string, number][];
};
type Filter = "All" | "Unpaid" | "Paid";

const TODAY = "14 Nov";
const filters: Filter[] = ["All", "Unpaid", "Paid"];
const accounts = [
  { name: "Current", tail: "4443" },
  { name: "Savings", tail: "7210" },
  { name: "Tax", tail: "1221" },
];
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const total = (i: Invoice) => i.lines.reduce((sum, [, n]) => sum + n, 0);
const sum = (list: Invoice[]) => list.reduce((n, i) => n + total(i), 0);
const inFilter = (i: Invoice, f: Filter) => f === "All" || (f === "Paid") === Boolean(i.paid);
const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("");

const write = (n: number) => Math.round(n).toLocaleString("en-US");

/** A sum of money that counts to its new value. A rise can wait for the drop that brings it. */
function Money({ value, wait = 0 }: { value: number; wait?: number }) {
  const out = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const from = shown.current;
    const el = out.current;
    if (!el || from === value) return;
    let frame = 0;
    const start = performance.now() + (value > from ? wait : 0);
    const step = (now: number) => {
      const t = still() ? 1 : Math.min(1, Math.max(0, (now - start) / 750));
      shown.current = from + (value - from) * (1 - (1 - t) ** 4);
      el.textContent = write(shown.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, wait]);
  return (
    <span className={s.money}>
      <span className={s.srOnly}>${write(value)}</span>
      <span aria-hidden="true">
        <i>$</i>
        <span ref={out}>{write(value)}</span>
        <i>.00</i>
      </span>
    </span>
  );
}

function RowFace({ i }: { i: Invoice }) {
  return (
    <>
      <Mark name={i.mark} className={s.mark} />
      <span className={s.who}>
        <span className={s.client}>{i.client}</span>
        <span className={s.when} data-late={(i.late && !i.paid) || undefined}>
          {i.when}
        </span>
      </span>
      <span className={s.amount}>
        <i>$</i>
        {write(total(i))}
      </span>
    </>
  );
}

export function Desk({ invoices }: { invoices: Invoice[] }) {
  const [list, setList] = useState(invoices);
  const [filter, setFilter] = useState<Filter>("All");
  const [chosenId, setChosen] = useState("121");
  const [account, setAccount] = useState(0);
  const [sentOut, setSentOut] = useState<string[]>([]);
  const [reminded, setReminded] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const leave = useRef<ReturnType<typeof setTimeout>>(undefined);

  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const sheet = useRef<SVGPathElement>(null);
  const pill = useRef<SVGRectElement>(null);
  const panel = useRef<SVGPathElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const payButton = useRef<HTMLButtonElement>(null);
  const flyer = useRef<HTMLSpanElement>(null);
  const ready = useRef<HTMLParagraphElement>(null);

  const shown = list.filter((i) => inFilter(i, filter));
  const chosen = list.find((i) => i.id === chosenId) ?? list[0];
  const amount = total(chosen);
  const unpaid = list.filter((i) => !i.paid);
  const paid = list.filter((i) => i.paid);
  const waiting = paid.filter((i) => !sentOut.includes(i.id));
  const average = Math.round(paid.reduce((n, i) => n + i.waited, 0) / Math.max(1, paid.length));

  useLiquid(
    { box, svg, sheet, pill, panel, rows, copy, detail, scroller },
    chosenId,
    filter,
    shown.length,
  );
  useEffect(() => () => clearTimeout(leave.current), []);

  // Rows that stay in the list slide to their new place, new ones fade in.
  const places = useRef(new Map<string, [number, number]>());
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the list changes
  useLayoutEffect(() => {
    const before = places.current;
    const now = new Map<string, [number, number]>();
    for (const el of rows.current?.querySelectorAll<HTMLElement>("[data-key]") ?? []) {
      const key = el.dataset.key ?? "";
      now.set(key, [el.offsetLeft, el.offsetTop]);
      if (!before.size || still()) continue;
      const was = before.get(key);
      if (was && was[0] === el.offsetLeft && was[1] === el.offsetTop) continue;
      const frames = was
        ? [{ transform: `translate(${was[0] - el.offsetLeft}px, ${was[1] - el.offsetTop}px)` }, {}]
        : [{ opacity: 0 }, {}];
      el.animate(frames, { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
    places.current = now;
  }, [filter, shown.length]);

  function choose(id: string, focus = false) {
    clearTimeout(leave.current);
    const target = list.find((i) => i.id === id);
    if (target && !inFilter(target, filter)) setFilter("All");
    setChosen(id);
    requestAnimationFrame(() => {
      const el = rows.current?.querySelector<HTMLElement>(`[data-row="${id}"]`);
      const strip = scroller.current;
      if (focus) el?.focus({ preventScroll: true });
      if (el && strip && strip.scrollWidth > strip.clientWidth + 1)
        strip.scrollTo({
          left: el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2,
          behavior: still() ? "auto" : "smooth",
        });
    });
  }

  function open(f: Filter) {
    clearTimeout(leave.current);
    setFilter(f);
    const first = list.find((i) => inFilter(i, f));
    if (!inFilter(chosen, f) && first) setChosen(first.id);
  }

  function keys(e: KeyboardEvent) {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const at = shown.findIndex((i) => i.id === chosenId);
    choose(shown[(at + by + shown.length) % shown.length].id, true);
  }

  /** The sum leaves the button as a drop and lands in the payout total. */
  function fly() {
    const a = payButton.current?.getBoundingClientRect();
    const b = ready.current?.getBoundingClientRect();
    const el = flyer.current;
    if (!a || !b || !el || still()) return;
    const x = a.left + a.width / 2;
    const y = a.top + a.height / 2;
    const dx = b.left + b.width / 2 - x;
    const dy = b.top + b.height / 2 - y;
    el.textContent = `$${write(amount)}`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    const spot = (px: number, py: number, scale: string) =>
      `translate(-50%, -50%) translate(${px}px, ${py}px) scale(${scale})`;
    el.animate(
      [
        { transform: spot(0, 0, "1, 1"), opacity: 1, easing: "cubic-bezier(0.3, 0, 0.7, 0.4)" },
        {
          transform: spot(dx * 0.35 + 30, dy * 0.5, "0.86, 1.16"),
          opacity: 1,
          offset: 0.5,
          easing: "cubic-bezier(0.3, 0.5, 0.3, 1)",
        },
        { transform: spot(dx, dy, "0.7, 0.7"), opacity: 1, offset: 0.9 },
        { transform: spot(dx, dy, "0.5, 0.5"), opacity: 0 },
      ],
      { duration: 780 },
    );
    ready.current?.animate(
      [
        {},
        { transform: "scale(1.07, 0.94)", offset: 0.25 },
        { transform: "scale(0.98, 1.03)", offset: 0.6 },
        {},
      ],
      { duration: 420, delay: 690, easing: "ease-out" },
    );
  }

  function settleUp() {
    if (chosen.paid) {
      const before = invoices.find((i) => i.id === chosen.id);
      const when = before?.paid ? `Due ${chosen.due}` : before?.when;
      setList((l) =>
        l.map((i) => (i.id === chosen.id ? { ...i, paid: undefined, when: when ?? i.when } : i)),
      );
      setNote(`Invoice ${chosen.id} is unpaid again`);
      if (filter === "Paid") {
        const next = paid.find((i) => i.id !== chosen.id);
        if (next) setChosen(next.id);
        else setFilter("All");
      }
      return;
    }
    fly();
    setList((l) =>
      l.map((i) => (i.id === chosen.id ? { ...i, paid: TODAY, when: "Paid today" } : i)),
    );
    setNote(`Invoice ${chosen.id} is paid, $${write(amount)} added to your payout`);
    if (filter === "Unpaid") {
      const next = unpaid.find((i) => i.id !== chosen.id);
      if (next) setChosen(next.id);
      else setFilter("All");
    }
  }

  const locked = sentOut.includes(chosen.id);
  const byDate = [...list].sort((a, b) => days(a.due) - days(b.due));
  const steps = [
    ["Sent", chosen.sent],
    ["Opened", chosen.opened],
    reminded.includes(chosen.id) && !chosen.paid
      ? ["Reminded", TODAY]
      : [chosen.late && !chosen.paid ? "Was due" : "Due", chosen.due],
    ["Paid", chosen.paid],
  ];
  const reached = chosen.paid
    ? 3
    : reminded.includes(chosen.id) || chosen.late
      ? 2
      : chosen.opened
        ? 1
        : 0;

  return (
    <main className={s.desk}>
      <header className={s.top}>
        <a href="#desk" className={s.brand}>
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <path
              d="M14 2v24M2 14h24M5.500 5.500l17 17M22.500 5.500l-17 17"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </svg>
          Osk Studio
        </a>
        <nav aria-label="Main" className={s.nav}>
          <a href="#estimates">Estimates</a>
          <a href="#invoices" aria-current="page">
            Invoices
          </a>
          <a href="#payments">Payments</a>
          <a href="#clients">Clients</a>
        </nav>
        <span className={s.me}>
          <span className={s.srOnly}>Signed in as Lena Osk</span>
          <span aria-hidden="true">LO</span>
        </span>
      </header>

      <h1 className={s.title}>Invoices</h1>

      <section className={s.sums} aria-label="Money still to come">
        <dl>
          <div>
            <dt>Overdue</dt>
            <dd>
              <Money value={sum(unpaid.filter((i) => i.late))} />
            </dd>
          </div>
          <div>
            <dt>Due in the next 30 days</dt>
            <dd>
              <Money value={sum(unpaid.filter((i) => !i.late))} />
            </dd>
          </div>
          <div>
            <dt>Time to get paid</dt>
            <dd>
              {average} <i>days</i>
            </dd>
          </div>
        </dl>
        <ul className={s.line} aria-label="Invoices by due date">
          {byDate.map((i) => (
            <li key={i.id} style={{ flexGrow: total(i) }}>
              <button
                type="button"
                aria-label={`${i.client}, due ${i.due}, ${i.paid ? "paid" : "not paid"}`}
                aria-current={i.id === chosenId || undefined}
                data-paid={i.paid ? true : undefined}
                onClick={() => choose(i.id)}
              >
                <span className={s.date}>{i.due}</span>
                <span className={s.bar} />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.payout} aria-label="Payout">
        <h2>Ready to pay out</h2>
        <p ref={ready} className={s.ready}>
          <Money value={sum(waiting)} wait={640} />
        </p>
        <div className={s.accounts}>
          {accounts.map((a, i) => (
            <button
              key={a.tail}
              type="button"
              aria-pressed={i === account}
              aria-label={`Pay out to ${a.name}, account ending ${a.tail}`}
              onClick={() => setAccount(i)}
            >
              <span>{a.tail}</span>
              <span>{a.name}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className={s.payNow}
          disabled={!waiting.length}
          onClick={() => {
            setSentOut((ids) => [...ids, ...waiting.map((i) => i.id)]);
            setNote(`$${write(sum(waiting))} is on its way to ${accounts[account].name}`);
          }}
        >
          {waiting.length ? "Pay out" : "On its way"}
        </button>
      </section>

      <section ref={box} className={s.sheet} aria-label="All invoices">
        <svg ref={svg} className={s.shapes} aria-hidden="true">
          <path ref={sheet} className={s.sheetShape} />
          <rect ref={pill} className={s.pill} />
          <path ref={panel} className={s.panelShape} />
        </svg>

        <h2 className={s.sheetTitle}>{filter === "All" ? "All invoices" : `${filter} invoices`}</h2>
        <fieldset className={s.filters}>
          <legend className={s.srOnly}>Show</legend>
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              data-filter={f}
              aria-pressed={f === filter}
              disabled={f !== "All" && !list.some((i) => inFilter(i, f))}
              onClick={() => open(f)}
            >
              {f}
              <span>{list.filter((i) => inFilter(i, f)).length}</span>
            </button>
          ))}
        </fieldset>

        <div ref={scroller} className={s.scroller}>
          <div ref={rows} className={s.rows}>
            <ul onKeyDown={keys}>
              {shown.map((i) => (
                <li key={i.id} data-key={`a${i.id}`}>
                  <button
                    type="button"
                    className={s.row}
                    data-row={i.id}
                    aria-current={i.id === chosenId || undefined}
                    tabIndex={i.id === chosenId ? 0 : -1}
                    onClick={() => choose(i.id)}
                  >
                    <RowFace i={i} />
                  </button>
                </li>
              ))}
            </ul>
            <div ref={copy} className={s.copy} aria-hidden="true">
              {shown.map((i) => (
                <div key={i.id} className={s.row} data-key={`b${i.id}`}>
                  <RowFace i={i} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <article ref={detail} className={s.detail} aria-label={`Invoice ${chosen.id}`}>
          <div key={chosen.id} className={s.swap}>
            <header className={s.head}>
              <div>
                <h3>
                  <i>#</i>
                  {chosen.id}
                </h3>
                <span className={s.state} data-state={chosen.paid ? "paid" : chosen.late && "late"}>
                  {chosen.paid ? "Paid" : chosen.late ? "Late" : "Unpaid"}
                </span>
              </div>
              <p>
                <span>
                  <strong>{chosen.person}</strong>
                  {chosen.client}
                </span>
                <span className={s.face} aria-hidden="true">
                  {initials(chosen.person)}
                </span>
              </p>
            </header>
            <ul className={s.lines}>
              {chosen.lines.map(([name, n]) => (
                <li key={name}>
                  <span className={s.lineSum}>
                    <i>$</i>
                    {write(n)}
                    <i>.00</i>
                  </span>
                  <span>{name}</span>
                </li>
              ))}
            </ul>
          </div>

          <ol className={s.steps} style={{ "--reached": reached } as CSSProperties}>
            {steps.map(([name, date], n) => (
              <li key={n === 2 ? "due" : name} data-done={n <= reached && date ? true : undefined}>
                <span>{name}</span>
                <span>{date ?? "Not yet"}</span>
              </li>
            ))}
          </ol>

          <footer className={s.foot}>
            <dl>
              <div>
                <dt>Billed</dt>
                <dd>
                  <Money value={amount} />
                </dd>
              </div>
              <div>
                <dt>Still due</dt>
                <dd>
                  <Money value={chosen.paid ? 0 : amount} />
                </dd>
              </div>
            </dl>
            <div className={s.acts}>
              {!chosen.paid && (
                <button
                  type="button"
                  className={s.remind}
                  disabled={reminded.includes(chosen.id)}
                  onClick={() => {
                    setReminded((r) => [...r, chosen.id]);
                    setNote(`Reminder sent to ${chosen.person}`);
                  }}
                >
                  {reminded.includes(chosen.id) ? (
                    <Check aria-hidden="true" />
                  ) : (
                    <BellRing aria-hidden="true" />
                  )}
                  <span>{reminded.includes(chosen.id) ? "Reminded" : "Remind"}</span>
                </button>
              )}
              <button
                ref={payButton}
                type="button"
                className={s.pay}
                data-paid={chosen.paid ? true : undefined}
                disabled={locked}
                onClick={settleUp}
              >
                {locked ? "Paid out" : chosen.paid ? "Mark as unpaid" : "Mark as paid"}
                {!chosen.paid && <ArrowUpRight aria-hidden="true" />}
              </button>
            </div>
          </footer>
        </article>
      </section>

      <span ref={flyer} className={s.flyer} aria-hidden="true" />
      <p className={s.srOnly} aria-live="polite">
        {note}
      </p>
    </main>
  );
}

/** Order of a date such as 8 Dec within this autumn. */
function days(date: string) {
  const [d, m] = date.split(" ");
  return Number(d) + (m === "Dec" ? 30 : 0);
}
