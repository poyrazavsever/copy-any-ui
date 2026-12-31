"use client";

import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./payroll.module.css";
import { FLAGGED, money, PEOPLE, type Person, slip, sumOf } from "./run";

/** Runs to a new sum and can be interrupted on the way. */
function useSettling(target: number) {
  const [shown, setShown] = useState(target);
  const now = useRef(target);
  useEffect(() => {
    if (now.current === target) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.current = target;
      setShown(target);
      return;
    }
    const from = now.current;
    const start = performance.now();
    let id = requestAnimationFrame(function step(t) {
      const p = Math.min(1, Math.max(0, (t - start - 180) / 800));
      now.current = Math.round(from + (target - from) * (1 - (1 - p) ** 4));
      setShown(now.current);
      if (p < 1) id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [target]);
  return shown;
}

const signed = (n: number) => (n === 0 ? "same" : `${n > 0 ? "+" : "−"}${money(Math.abs(n))}`);

function Detail({
  person,
  onApprove,
  open,
}: {
  person: Person;
  onApprove: () => void;
  open: boolean;
}) {
  const last = slip(person.last);
  const now = slip(person.gross);
  const change = person.change;
  if (!change) return null;
  const sums = [
    { label: "Gross", a: last.gross, b: now.gross },
    { label: "Tax and insurance", a: last.tax + last.insurance, b: now.tax + now.insurance },
    { label: "Pension", a: last.pension, b: now.pension },
    { label: "Net", a: last.net, b: now.net },
  ];
  return (
    <div className={s.fold} id={`${person.id}-detail`} inert={!open}>
      <div>
        <div className={s.detail}>
          <table>
            <thead>
              <tr>
                <th scope="col">
                  <span className={s.hidden}>Line</span>
                </th>
                <th scope="col">April</th>
                <th scope="col">May</th>
                <th scope="col">Change</th>
              </tr>
            </thead>
            <tbody>
              {change.rows.map((r) => (
                <tr key={r.label} data-new={r.last !== r.now}>
                  <th scope="row">{r.label}</th>
                  <td>{r.last}</td>
                  <td>{r.now}</td>
                  <td>{r.last === r.now ? "same" : "new"}</td>
                </tr>
              ))}
              {sums.map((r) => (
                <tr key={r.label} data-net={r.label === "Net"}>
                  <th scope="row">{r.label}</th>
                  <td>{money(r.a)}</td>
                  <td>{money(r.b)}</td>
                  <td>{signed(r.b - r.a)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className={s.why}>
            <p>{change.why}</p>
            <button type="button" className={s.approve} onClick={onApprove}>
              <Check size={20} aria-hidden="true" />
              That is right
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PayRun() {
  const [approved, setApproved] = useState<string[]>([]);
  const [open, setOpen] = useState("");
  const [paid, setPaid] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const left = FLAGGED.length - approved.length;
  const ready = PEOPLE.filter((p) => !p.change || approved.includes(p.id));
  const total = sumOf("net", ready);
  const shown = useSettling(total);

  /* An opened row always ends above the pay bar. */
  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      list.current
        ?.querySelector(`[data-person="${open}"]`)
        ?.closest("li")
        ?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
    }, 420);
    return () => clearTimeout(id);
  }, [open]);

  const show = (id: string) =>
    list.current
      ?.querySelector<HTMLButtonElement>(`[data-person="${id}"]`)
      ?.focus({ preventScroll: true });

  const approve = (id: string) => {
    const next = [...approved, id];
    setApproved(next);
    setOpen("");
    const waiting = FLAGGED.find((p) => !next.includes(p.id));
    show(waiting ? waiting.id : id);
  };
  const check = () => {
    if (left === 0) {
      setPaid(true);
      setOpen("");
      return;
    }
    const waiting = FLAGGED.find((p) => !approved.includes(p.id));
    if (!waiting) return;
    setOpen(waiting.id);
    show(waiting.id);
  };

  return (
    <div className={s.run} id="run">
      <div className={s.columns} aria-hidden="true">
        <span>May 2027, 8 people</span>
        <span />
        <span>Gross</span>
        <span>Tax, insurance, pension</span>
        <span>Net</span>
      </div>
      <ul ref={list} className={s.list} data-paid={paid}>
        {PEOPLE.map((p, i) => {
          const pay = slip(p.gross);
          const done = approved.includes(p.id);
          const cells = (
            <>
              <span className={s.who}>
                <b>{p.name}</b>
                <small>{p.role}</small>
              </span>
              <span className={s.flag}>
                {p.change && !done && (
                  <>
                    {p.change.short}
                    <ChevronDown size={18} aria-hidden="true" />
                  </>
                )}
                {(!p.change || done) && (
                  <span className={s.ok} style={{ transitionDelay: `${paid ? i * 60 : 0}ms` }}>
                    <Check size={16} strokeWidth={3} aria-hidden="true" />
                    {paid ? "Goes out on Friday" : done ? "Checked" : "Same as April"}
                  </span>
                )}
              </span>
              <span className={s.gross}>
                <span className={s.hidden}>Gross </span>
                {money(pay.gross)}
              </span>
              <span className={s.cut}>
                <span className={s.hidden}>Tax, insurance and pension </span>
                {money(pay.gross - pay.net)}
              </span>
              <span className={s.net}>
                <span className={s.hidden}>Net </span>
                {money(pay.net)}
              </span>
            </>
          );
          return (
            <li key={p.id} data-flag={Boolean(p.change) && !done} data-open={open === p.id}>
              {p.change ? (
                <button
                  type="button"
                  className={s.row}
                  data-person={p.id}
                  aria-expanded={open === p.id}
                  aria-controls={`${p.id}-detail`}
                  onClick={() => setOpen(open === p.id ? "" : p.id)}
                >
                  {cells}
                </button>
              ) : (
                <div className={s.row}>{cells}</div>
              )}
              {p.change && (
                <Detail person={p} open={open === p.id} onApprove={() => approve(p.id)} />
              )}
            </li>
          );
        })}
      </ul>
      <div className={s.payBar}>
        <p>
          <span>{paid ? "Leaves on Friday 28 May" : "Ready to pay"}</span>
          <strong>{money(shown)}</strong>
        </p>
        <p className={s.of}>
          {left > 0
            ? `${ready.length} of 8 people. ${money(sumOf("net"))} when all are checked.`
            : `8 of 8 people. ${money(sumOf("gross"))} gross.`}
        </p>
        {paid ? (
          <button type="button" className={s.undo} onClick={() => setPaid(false)}>
            Take it back
          </button>
        ) : (
          <button type="button" className={s.pay} data-ready={left === 0} onClick={check}>
            {left > 0 ? (
              <>
                {left} left to check
                <ArrowRight size={20} aria-hidden="true" />
              </>
            ) : (
              "Pay everyone"
            )}
          </button>
        )}
      </div>
      <p className={s.hidden} role="status">
        {paid
          ? "All eight people will be paid on Friday 28 May"
          : approved.length > 0
            ? `${left} left to check, ${money(total)} ready`
            : ""}
      </p>
    </div>
  );
}
