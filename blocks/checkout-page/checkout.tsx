"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Basket } from "./basket";
import s from "./checkout-page.module.css";
import { arrival, check, type Order, pounds, type Step, start, sums, writeDate } from "./data";
import { Parcel } from "./parcel";
import { inShort, Pay, titles, Where, Who, type Wrong } from "./steps";

const order: Step[] = ["who", "where", "pay"];
const bodies = { who: Who, where: Where, pay: Pay };

export function Checkout() {
  const [data, setData] = useState<Order>(start);
  const [open, setOpen] = useState<Step>("where");
  const [finished, setFinished] = useState<Step[]>(["who"]);
  const [wrong, setWrong] = useState<Wrong>({});
  const [done, setDone] = useState(false);
  const parcel = useRef<HTMLDivElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const { total, goods } = sums(data);

  const change = (part: Partial<Order>) => {
    setData((d) => ({ ...d, ...part }));
    // A mark goes away as soon as its field is touched.
    setWrong((w) => {
      const next = { ...w };
      for (const key of Object.keys(part)) delete next[key as keyof Wrong];
      return next;
    });
  };

  const go = (step: Step) => {
    moved.current = true;
    setWrong({});
    setOpen(step);
  };

  // The keyboard follows to the first field of the part that has just opened.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a newly opened part is the reason to run
  useEffect(() => {
    if (!moved.current) return;
    form.current
      ?.querySelector<HTMLElement>("form input:checked, form input")
      ?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!done) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    thanks.current?.focus({ preventScroll: true });
    parcel.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }, [done]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = check(open, data);
    setWrong(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`checkout-${first}`)?.focus();
      return;
    }
    const now = finished.includes(open) ? finished : [...finished, open];
    setFinished(now);
    const next = order.find((step) => !now.includes(step) || Object.keys(check(step, data)).length);
    if (next) go(next);
    else if (open === "pay") {
      if (goods) setDone(true);
    } else go("pay");
  };

  const again = () => {
    setData(start);
    setFinished(["who"]);
    setOpen("where");
    setDone(false);
  };

  const Body = bodies[open];

  return (
    <div className={s.page}>
      <div className={s.main} ref={form}>
        <header className={s.header}>
          <a href="#basket">Claywick</a>
        </header>
        {done ? (
          <div className={s.thanks}>
            <h1 ref={thanks} tabIndex={-1}>
              It is packed, {data.name.trim().split(" ")[0]}
            </h1>
            <p>
              Order 20418 {data.delivery === "point" ? "is ready for you on" : "arrives on"}{" "}
              <b>{writeDate(arrival(data.delivery))}</b>.{" "}
              {data.pay === "later"
                ? `The invoice for ${pounds(total)} comes with it.`
                : `You paid ${pounds(total)} with the test card.`}
            </p>
            {data.gift && (
              <p>The card says: {data.giftNote.trim() || "nothing yet, we put in a blank one."}</p>
            )}
            <p>In this demo nothing was sent or charged.</p>
            <button type="button" onClick={again}>
              Start again
            </button>
          </div>
        ) : (
          <>
            <h1>The last step</h1>
            <ol className={s.steps}>
              {order.map((step) => {
                const isOpen = open === step;
                const ready = finished.includes(step);
                return (
                  <li key={step} data-open={isOpen}>
                    <div className={s.head}>
                      <h2>{titles[step]}</h2>
                      {!isOpen && ready && (
                        <>
                          <p>{inShort(step, data)}</p>
                          <button type="button" onClick={() => go(step)}>
                            Change<span className={s.hidden}> {titles[step].toLowerCase()}</span>
                          </button>
                        </>
                      )}
                    </div>
                    {isOpen && (
                      <form onSubmit={submit} noValidate>
                        <Body order={data} wrong={wrong} onChange={change} />
                        <button
                          className={s.button}
                          type="submit"
                          disabled={step === "pay" && !goods}
                        >
                          {step !== "pay"
                            ? "Continue"
                            : goods
                              ? `Place the order, ${pounds(total)}`
                              : "The parcel is empty"}
                        </button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>

      <div className={s.side} id="basket">
        <div className={s.stage} ref={parcel}>
          <Parcel order={data} closed={done} />
        </div>
        <Basket
          order={data}
          done={done}
          onCount={(id, n) => change({ counts: { ...data.counts, [id]: n } })}
          onDiscount={(discount) => change({ discount })}
        />
      </div>
    </div>
  );
}
