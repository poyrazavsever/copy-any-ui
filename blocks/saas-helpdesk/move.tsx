"use client";

import { useEffect, useRef, useState } from "react";
import s from "./saas-helpdesk.module.css";

const SOURCES = ["A mailbox we all log in to", "Another help desk", "A file"];
/** At 310 conversations a minute these are whole minutes. */
const SPANS = [
  { label: "3 months", count: 1240 },
  { label: "1 year", count: 4960 },
  { label: "Everything", count: 11780 },
];
const RATE = 310;
const number = (n: number) => n.toLocaleString("en-GB");

function Choice({
  name,
  options,
  value,
  onPick,
  locked,
}: {
  name: string;
  options: string[];
  value: string;
  onPick: (v: string) => void;
  locked: boolean;
}) {
  return (
    <fieldset className={s.choice} disabled={locked}>
      <legend className={s.hidden}>{name}</legend>
      {options.map((o) => (
        <label key={o}>
          <input type="radio" name={name} checked={value === o} onChange={() => onPick(o)} />
          <span>{o}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Move() {
  const [source, setSource] = useState(SOURCES[0]);
  const [span, setSpan] = useState(SPANS[1]);
  const [part, setPart] = useState<number | null>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const start = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setPart(1);
    const from = performance.now();
    const step = (now: number) => {
      const p = Math.min(Math.max((now - from) / 2600, 0), 1);
      setPart(p);
      if (p < 1) frame.current = requestAnimationFrame(step);
    };
    setPart(0);
    frame.current = requestAnimationFrame(step);
  };

  const done = part === 1;
  const busy = part !== null && !done;

  return (
    <section className={s.move} id="move" aria-labelledby="move-title">
      <h2 id="move-title">Move in before the coffee is cold</h2>
      <ol>
        <li>
          <h3>Say where your mail lives</h3>
          <Choice
            name="Where your mail lives"
            options={SOURCES}
            value={source}
            onPick={setSource}
            locked={part !== null}
          />
        </li>
        <li>
          <h3>Choose how far back to go</h3>
          <Choice
            name="How far back"
            options={SPANS.map((x) => x.label)}
            value={span.label}
            onPick={(v) => setSpan(SPANS.find((x) => x.label === v) ?? SPANS[0])}
            locked={part !== null}
          />
        </li>
        <li>
          <h3>Press the button once</h3>
          <div className={s.import}>
            <button
              type="button"
              className={s.solid}
              aria-disabled={busy}
              onClick={() => {
                if (done) setPart(null);
                else if (!busy) start();
              }}
            >
              {done
                ? "Try it again"
                : busy
                  ? "Copying"
                  : `Copy ${number(span.count)} conversations`}
            </button>
            <span className={s.bar} aria-hidden="true">
              <i style={{ transform: `scaleX(${part ?? 0})` }} />
            </span>
            <p>
              {part === null
                ? `In real life this takes about ${span.count / RATE} minutes. Here, three seconds.`
                : `${number(Math.round(span.count * part))} of ${number(span.count)} copied${done ? ". Your old inbox is exactly as it was." : ""}`}
            </p>
            <p className={s.hidden} role="status">
              {done ? "The practice copy is finished." : ""}
            </p>
          </div>
        </li>
      </ol>
    </section>
  );
}
