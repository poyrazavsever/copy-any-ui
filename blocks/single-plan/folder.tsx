"use client";

import { ArrowUpRight } from "lucide-react";
import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from "react";
import s from "./single-plan.module.css";

export type Plan = {
  id: string;
  tab: string;
  name: string;
  note: string;
  price: string;
  features: string[];
};

function Check() {
  return (
    <svg className={s.check} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3.5 10.8 7.7 15 16.5 5" pathLength={1} />
    </svg>
  );
}

export function Folder({ plans }: { plans: [Plan, Plan] }) {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [bought, setBought] = useState<Record<string, boolean>>({});
  const folder = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  // One number drives everything: 0 is the first card in front, 1 is the second.
  const motion = useRef({ at: 0, speed: 0 });

  useEffect(() => setReady(true), []);

  useEffect(() => {
    const m = motion.current;
    const paint = () => {
      const apart = Math.sin(Math.PI * Math.min(1, Math.max(0, m.at)));
      folder.current?.style.setProperty("--p", m.at.toFixed(4));
      cards.current.forEach((card, i) => {
        if (!card) return;
        const side = i ? 1 : -1;
        const front = i ? m.at : 1 - m.at;
        // The cards clear each other completely halfway, which is when they trade places in depth.
        card.style.transform = `translate(${side * apart * 59}%, ${apart * 26}px) rotate(${side * apart * 4.5}deg) scale(${0.965 + 0.035 * front})`;
        card.style.zIndex = front >= 0.5 ? "2" : "1";
      });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      m.at = active;
      m.speed = 0;
      return paint();
    }
    let frame = 0;
    let before = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - before) / 1000);
      before = now;
      // Critically damped: it can be turned back at any moment and never overshoots.
      for (let n = 0; n < 4; n++) {
        m.speed += ((active - m.at) * 72 - m.speed * 17) * (dt / 4);
        m.at += m.speed * (dt / 4);
      }
      const done = Math.abs(active - m.at) < 0.0006 && Math.abs(m.speed) < 0.004;
      if (done) {
        m.at = active;
        m.speed = 0;
      }
      paint();
      if (!done) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  const onKey = (e: KeyboardEvent) => {
    const next = { ArrowLeft: 0, ArrowRight: 1, Home: 0, End: 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div ref={folder} className={s.folder}>
      <div className={s.sleeve} aria-hidden="true">
        <span className={s.tab} />
      </div>

      <div className={s.labels} role="tablist" aria-label="Licence size" onKeyDown={onKey}>
        {plans.map((plan, i) => (
          <button
            key={plan.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${plan.id}-tab`}
            aria-controls={`${plan.id}-card`}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {plan.tab}
          </button>
        ))}
      </div>

      {plans.map((plan, i) => {
        const done = Boolean(bought[plan.id]);
        return (
          <div
            key={plan.id}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className={s.card}
            role="tabpanel"
            id={`${plan.id}-card`}
            aria-labelledby={`${plan.id}-tab`}
            data-front={(ready && active === i) || undefined}
            inert={active !== i}
          >
            <h2 className={s.name}>{plan.name}</h2>
            <p className={s.note}>{plan.note}</p>
            <p className={s.cost}>
              <span className={s.price}>{plan.price}</span>
              <span className={s.terms}>
                paid once
                <small>plus local tax</small>
              </span>
            </p>
            <button
              type="button"
              className={s.buy}
              data-done={done || undefined}
              aria-label={
                done ? `${plan.name} is in your basket. Take it out` : `Buy the ${plan.name}`
              }
              onClick={(e) => {
                // The success colour opens from where the button was pressed.
                const box = e.currentTarget.getBoundingClientRect();
                const mouse = e.detail > 0;
                e.currentTarget.style.setProperty(
                  "--x",
                  `${mouse ? e.clientX - box.left : box.width / 2}px`,
                );
                e.currentTarget.style.setProperty(
                  "--y",
                  `${mouse ? e.clientY - box.top : box.height / 2}px`,
                );
                setBought((b) => ({ ...b, [plan.id]: !b[plan.id] }));
              }}
            >
              <span className={s.ask}>
                Buy now
                <ArrowUpRight size={22} strokeWidth={1.8} />
              </span>
              <span className={s.done}>
                <Check />
                In your basket
              </span>
            </button>
            <ul className={s.features}>
              {plan.features.map((f, n) => (
                <li key={f} style={{ "--n": n } as CSSProperties}>
                  <Check />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      <p className={s.srOnly} role="status">
        {bought[plans[active].id] ? `${plans[active].name} added to your basket` : ""}
      </p>
    </div>
  );
}
