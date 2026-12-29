"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { CallLink } from "./call";
import { SITUATIONS } from "./data";
import s from "./funeral-home.module.css";
import { Scene } from "./scene";

export function FirstSteps() {
  const [open, setOpen] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent) => {
    const n = SITUATIONS.length;
    const next = {
      ArrowRight: (open + 1) % n,
      ArrowLeft: (open + n - 1) % n,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setOpen(next);
    tabs.current[next]?.focus();
  };

  return (
    <Scene
      className={s.first}
      from={0.12}
      to={0.5}
      sky={
        <>
          <div className={s.opening}>
            <h1>
              One step <br />
              at a time.
            </h1>
            <div className={s.answer}>
              <p>
                If someone has died, call us. <br />
                One of us answers, day and night.
              </p>
              <CallLink />
            </div>
          </div>
          <div className={s.shore} id="now">
            <h2 id="now-title">What to do now, if it happened</h2>
            <div aria-labelledby="now-title" className={s.tabs} role="tablist">
              {SITUATIONS.map((x, i) => (
                <button
                  aria-controls={`steps-${x.id}`}
                  aria-selected={open === i}
                  id={`tab-${x.id}`}
                  key={x.id}
                  onClick={() => setOpen(i)}
                  onKeyDown={onKey}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  tabIndex={open === i ? 0 : -1}
                  type="button"
                >
                  {x.tab}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      sea={
        <div className={s.panels}>
          {SITUATIONS.map((x, i) => (
            <div
              aria-labelledby={`tab-${x.id}`}
              className={s.panel}
              data-open={open === i}
              id={`steps-${x.id}`}
              key={x.id}
              role="tabpanel"
            >
              <ol>
                {x.steps.map((step, n) => (
                  <li key={step.title}>
                    <span aria-hidden="true">{n + 1}</span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      }
    />
  );
}
