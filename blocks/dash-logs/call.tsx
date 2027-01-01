"use client";

import { Check, Copy, X } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./dash-logs.module.css";
import { type Call, failed, fullClock, keys, meaning, stepNames, thousands } from "./data";

function Json({ value }: { value: object | null }) {
  if (!value) return <pre className={s.json}>(empty)</pre>;
  const lines = JSON.stringify(value, null, 2).split("\n");
  const seen = new Map<string, number>();
  return (
    <pre className={s.json}>
      {lines.map((line) => {
        const n = (seen.get(line) ?? 0) + 1;
        seen.set(line, n);
        const [, name, rest] = line.match(/^(\s*"[^"]+": )(.*)$/) ?? ["", "", line];
        return (
          <span key={`${line}${n}`}>
            <i>{name}</i>
            {rest}
            {"\n"}
          </span>
        );
      })}
    </pre>
  );
}

export function OpenCall({ call, onClose }: { call: Call; onClose: () => void }) {
  const [side, setSide] = useState<"reply" | "request">("reply");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const longest = stepNames.reduce((x, y) => (call.steps[y[0]] > call.steps[x[0]] ? y : x));
  let before = 0;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(call[side], null, 2));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={s.call}>
      <header>
        <h2>
          <span>{call.method}</span> {call.path}
        </h2>
        <button type="button" className={s.close} onClick={onClose} aria-label="Close this call">
          <X aria-hidden="true" />
        </button>
        <p>
          <b data-bad={failed(call)}>{call.code}</b> {meaning[call.code]}, {fullClock(call.t)},{" "}
          {keys.find((k) => k.id === call.key)?.name}
        </p>
      </header>

      <section aria-label="Where the time went">
        <p className={s.took}>
          <strong>{thousands(call.ms)} ms</strong>
          {call.steps.database === 0
            ? "It never reached the database."
            : `${Math.round((call.steps[longest[0]] / call.ms) * 100)}% of it in ${longest[0] === "database" ? "the database" : longest[1].toLowerCase()}.`}
        </p>
        <ol className={s.stairs} key={call.id}>
          {stepNames.map(([id, name]) => {
            const left = (before / call.ms) * 100;
            before += call.steps[id];
            return (
              <li key={id} data-most={id === longest[0]}>
                <span>{name}</span>
                <i>
                  <i style={{ left: `${left}%`, width: `${(call.steps[id] / call.ms) * 100}%` }} />
                </i>
                <span>{thousands(call.steps[id])}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className={s.body} aria-label="Request and answer">
        <div className={s.sides}>
          {(["reply", "request"] as const).map((x) => (
            <button key={x} type="button" aria-pressed={side === x} onClick={() => setSide(x)}>
              {x === "reply" ? "Answer" : "Request"}
            </button>
          ))}
          <button type="button" className={s.copy} onClick={copy}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
        <Json value={call[side]} />
      </section>
    </div>
  );
}
