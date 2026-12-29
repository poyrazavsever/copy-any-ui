"use client";

import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Scoop } from "./art";
import { CANDIDATES } from "./data";
import s from "./ice-cream-parlour.module.css";

const STORE = "pocolento-votes";
const SHOWN = 10;
const SLOTS = Array.from({ length: SHOWN }, (_, i) => i);

type Votes = Record<string, number>;

export function Vote() {
  const [votes, setVotes] = useState<Votes>({});

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORE) ?? "{}");
      if (!saved || typeof saved !== "object") return;
      const clean: Votes = {};
      for (const { id } of CANDIDATES) {
        const n = (saved as Votes)[id];
        if (Number.isInteger(n) && n > 0) clean[id] = n;
      }
      setVotes(clean);
    } catch {
      // Private windows may refuse storage: the count then lasts as long as the page.
    }
  }, []);

  function keep(next: Votes) {
    setVotes(next);
    try {
      localStorage.setItem(STORE, JSON.stringify(next));
    } catch {
      // see above
    }
  }

  const count = (id: string) => votes[id] ?? 0;
  const total = CANDIDATES.reduce((sum, c) => sum + count(c.id), 0);
  const best = Math.max(...CANDIDATES.map((c) => count(c.id)));
  const ahead = CANDIDATES.filter((c) => count(c.id) === best);
  const result = !total
    ? "No votes on this phone yet."
    : ahead.length > 1
      ? `A tie at ${best} each. Somebody has to change their mind.`
      : `${ahead[0].name} leads with ${best} of ${total}.`;

  return (
    <section className={s.vote} id="vote" aria-labelledby="icp-vote">
      <div className={s.voteHead}>
        <h2 id="icp-vote">Who gets tub sixteen next week?</h2>
        <p>
          This week it is quince. Pass the phone round the table, one tap each, and tell us your
          winner at the till by Sunday. The count starts at zero and stays on this device.
        </p>
      </div>
      <ul className={s.race}>
        {CANDIDATES.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => keep({ ...votes, [c.id]: count(c.id) + 1 })}>
              <span className={s.runner}>
                <span className={s.srOnly}>Vote for </span>
                {c.name} <small>{c.note}</small>
              </span>
              <span className={s.pile} aria-hidden="true">
                {SLOTS.map((i) =>
                  i < count(c.id) ? (
                    <svg key={`full-${i}`} viewBox="-74 -62 148 110" aria-hidden="true">
                      <Scoop id={c.id} tones={c.tones} />
                    </svg>
                  ) : (
                    <svg
                      key={`free-${i}`}
                      className={s.free}
                      viewBox="-74 -62 148 110"
                      aria-hidden="true"
                    >
                      <use href="#icp-scoop" fill="currentColor" />
                    </svg>
                  ),
                )}
              </span>
              <span className={s.count}>
                {count(c.id)}
                <span className={s.srOnly}> votes</span>
              </span>
              <span className={s.plus}>
                <Plus size={22} aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className={s.result}>
        <p aria-live="polite">{result}</p>
        {total > 0 && (
          <button type="button" className={s.quiet} onClick={() => keep({})}>
            Back to zero
          </button>
        )}
      </div>
    </section>
  );
}
