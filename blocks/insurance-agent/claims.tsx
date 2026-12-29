"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { CLAIMS } from "./data";
import s from "./insurance-agent.module.css";
import { AskLink } from "./topic";

export function Claims() {
  const [id, setId] = useState(CLAIMS[0].id);
  const [ready, setReady] = useState<string[]>([]);
  const claim = CLAIMS.find((c) => c.id === id) ?? CLAIMS[0];
  const key = (paper: string) => (paper === "Policy number" ? paper : `${id} ${paper}`);
  const count = claim.papers.filter((p) => ready.includes(key(p))).length;
  const toggle = (k: string) =>
    setReady((r) => (r.includes(k) ? r.filter((x) => x !== k) : [...r, k]));

  return (
    <section className={s.claims} id="claims" aria-labelledby="claims-title">
      <div className={s.claimsIn}>
        <h2 id="claims-title">It has happened. What now?</h2>
        <fieldset className={s.cases}>
          <legend className={s.hide}>What happened</legend>
          {CLAIMS.map((c) => (
            <button key={c.id} type="button" aria-pressed={c.id === id} onClick={() => setId(c.id)}>
              {c.label}
            </button>
          ))}
        </fieldset>
        <ol className={s.doing} key={claim.id}>
          {claim.steps.map(([what, how]) => (
            <li key={what}>
              <h3>{what}</h3>
              <p>{how}</p>
            </li>
          ))}
        </ol>
        <div className={s.papers}>
          <h3>
            <span>Papers to find</span>
            <span aria-live="polite">
              {count} of {claim.papers.length}
            </span>
          </h3>
          <ul>
            {claim.papers.map((p) => (
              <li key={p}>
                <label>
                  <input
                    type="checkbox"
                    checked={ready.includes(key(p))}
                    onChange={() => toggle(key(p))}
                  />
                  <span className={s.tick} aria-hidden="true">
                    <Check size={18} strokeWidth={3} />
                  </span>
                  <span>{p}</span>
                </label>
              </li>
            ))}
          </ul>
          <p>
            {count === claim.papers.length
              ? "That is all of it. Ring us and we will go through it together."
              : "Missing one? Ring anyway. Most of them can follow later."}
          </p>
          <AskLink topic="A claim" className={s.button}>
            Get help with this claim
          </AskLink>
        </div>
      </div>
    </section>
  );
}
