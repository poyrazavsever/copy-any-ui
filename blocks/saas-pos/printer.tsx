"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { item, pounds } from "./data";
import s from "./saas-pos.module.css";
import { LAST_SALE, type Sale, useDay } from "./store";

const LINE_MS = 92;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The receipt climbs out of the slot one printed row at a time, then rips from left to right and hangs loose.
 * A new sale during any of this takes the old paper away and starts again.
 */
export function Printer() {
  const [day] = useDay();
  const latest = day.sales.at(-1) ?? LAST_SALE;
  const [job, setJob] = useState<{ sale: Sale; id: number }>({ sale: LAST_SALE, id: 0 });
  const [again, setAgain] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const fit = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const seen = useRef(`${latest.no}-${again}`);

  // Take the last receipt away, then hand the new one to the printer.
  useEffect(() => {
    const key = `${latest.no}-${again}`;
    if (seen.current === key) return;
    seen.current = key;
    const view = slot.current;
    const old = paper.current;
    if (!view || !old) return;
    const r = view.getBoundingClientRect();
    if (r.top < 0 || r.bottom + 60 > innerHeight)
      box.current?.scrollIntoView({ block: "center", behavior: still() ? "auto" : "smooth" });
    const load = () => setJob((j) => ({ sale: latest, id: j.id + 1 }));
    if (still()) {
      load();
      return;
    }
    const at = getComputedStyle(old).transform;
    for (const a of old.getAnimations()) a.cancel();
    delete view.dataset.printing;
    const away = old.animate(
      [
        { transform: at, opacity: 1 },
        { transform: "translate(40px, -90px) rotate(9deg)", opacity: 0 },
      ],
      { duration: 240, easing: "cubic-bezier(.5,0,.9,.5)", fill: "forwards" },
    );
    away.onfinish = load;
    return () => {
      away.onfinish = null;
    };
  }, [latest, again]);

  useLayoutEffect(() => {
    const view = slot.current;
    const p = paper.current;
    if (!view || !p) return;
    const high = p.offsetHeight;
    fit.current?.style.setProperty("--fit", String(Math.min(1, (view.clientHeight - 24) / high)));
    if (!job.id) return;
    for (const a of p.getAnimations()) a.cancel();
    if (still()) return;

    const rows = [...p.querySelectorAll<HTMLElement>("[data-row]")];
    const frames: Keyframe[] = [{ transform: `translateY(${high}px)`, offset: 0 }];
    let y = high;
    rows.forEach((row, i) => {
      const to = i === rows.length - 1 ? 0 : high - row.offsetTop - row.offsetHeight;
      frames.push({
        transform: `translateY(${y}px)`,
        offset: (i + 0.35) / rows.length,
        easing: "cubic-bezier(.2,.8,.3,1)",
      });
      frames.push({ transform: `translateY(${to}px)`, offset: (i + 1) / rows.length });
      y = to;
    });
    view.dataset.printing = "";
    const print = p.animate(frames, {
      duration: rows.length * LINE_MS,
      fill: "forwards",
      id: "print",
    });
    print.onfinish = () => {
      delete view.dataset.printing;
      print.cancel();
      p.animate(
        [
          { transform: "none", transformOrigin: "100% 100%", easing: "cubic-bezier(.6,0,.8,.4)" },
          {
            transform: "rotate(3.4deg)",
            transformOrigin: "100% 100%",
            offset: 0.36,
            easing: "cubic-bezier(.1,.7,.3,1)",
          },
          {
            transform: "translate(6px, -44px) rotate(1.5deg)",
            transformOrigin: "100% 100%",
            offset: 0.62,
            easing: "cubic-bezier(.4,0,.2,1)",
          },
          { transform: getComputedStyle(p).transform, transformOrigin: "100% 100%" },
        ],
        { duration: 760, id: "tear" },
      );
    };
    return () => {
      print.onfinish = null;
    };
  }, [job]);

  return (
    <div className={s.printer} ref={box}>
      <div className={s.slotView} ref={slot}>
        <i className={s.stub} aria-hidden="true" />
        <div className={s.fit} ref={fit}>
          <div className={s.paper} ref={paper}>
            <Receipt sale={job.sale} />
          </div>
        </div>
      </div>
      <div className={s.machine}>
        <button type="button" onClick={() => setAgain((n) => n + 1)}>
          Print it again
        </button>
        <a href="#till" className={s.toTill}>
          {day.view === "split" ? "Next guest" : "Back to the till"}
        </a>
      </div>
    </div>
  );
}

function Receipt({ sale }: { sale: Sale }) {
  const whole = sale.part?.of ?? sale.amount;
  return (
    <>
      <p data-row="" className={s.shop}>
        Dunnock Café
      </p>
      <p data-row="">12 Weir Street, Corrowby</p>
      <p data-row="" className={s.rowGap}>
        <span>{sale.table}</span>
        <span>14 May, {sale.time}</span>
      </p>
      <p data-row="" className={s.rule}>
        <span>{sale.guest ? `Guest ${sale.guest}` : "Receipt"}</span>
        <span>No. {sale.no}</span>
      </p>
      {sale.lines.map((l) => (
        <p data-row="" key={l.id}>
          <span>
            {l.qty} {item(l.id).name}
            {l.note && <small>{l.note}</small>}
          </span>
          <span>{pounds(l.qty * item(l.id).price)}</span>
        </p>
      ))}
      {sale.part && (
        <p data-row="" className={s.over}>
          <span>Whole table</span>
          <span>{pounds(whole)}</span>
        </p>
      )}
      <p data-row="" className={s.sum}>
        <span>{sale.part ? `Share ${sale.part.label}` : "Total"}</span>
        <span>{pounds(sale.amount)}</span>
      </p>
      <p data-row="">
        <span>{sale.method === "cash" ? "Cash" : "Card"}</span>
        <span>{pounds(sale.given)}</span>
      </p>
      {sale.method === "cash" && (
        <p data-row="">
          <span>Change</span>
          <span>{pounds(sale.given - sale.amount)}</span>
        </p>
      )}
      <p data-row="">
        <span>VAT in it, 20%</span>
        <span>{pounds(Math.round(sale.amount / 6))}</span>
      </p>
      <p data-row="" className={s.bye}>
        Thank you, mind the step.
      </p>
    </>
  );
}
