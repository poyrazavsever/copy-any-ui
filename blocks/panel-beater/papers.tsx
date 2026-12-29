"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import s from "./panel-beater.module.css";

const PAPERS = [
  ["Policy number", "On your certificate or in the insurer's app"],
  ["Claim reference", "You get it when you report the damage"],
  ["Date, time and place", "Write it down while you still remember"],
  ["Photos from the spot", "Both cars, the road, the number plates"],
  ["The other driver", "Name, address, number plate and insurer"],
  ["Police reference", "Only if the police were involved"],
];

export function Papers() {
  const [ready, setReady] = useState<string[]>([]);
  return (
    <section className={s.papers} id="insurers" aria-labelledby="papers-title">
      <div className={s.papersText}>
        <h2 id="papers-title">Six things your insurer will ask</h2>
        <p>
          Bring what you have. We add the estimate and our photos and send the file to the insurer
          for you.
        </p>
        <p>
          Going with your own repairer can change your excess on some policies. Ask your insurer
          before we start.
        </p>
        <p className={s.count} aria-live="polite">
          <strong>{ready.length}</strong> of {PAPERS.length} ready
        </p>
      </div>
      <ul>
        {PAPERS.map(([name, hint]) => (
          <li key={name}>
            <label>
              <input
                type="checkbox"
                checked={ready.includes(name)}
                onChange={() =>
                  setReady(
                    ready.includes(name) ? ready.filter((item) => item !== name) : [...ready, name],
                  )
                }
              />
              <i aria-hidden="true">
                <Check size={20} strokeWidth={3} />
              </i>
              <span>
                <b>{name}</b>
                <small>{hint}</small>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
