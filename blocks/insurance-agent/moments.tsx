"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { MOMENTS } from "./data";
import s from "./insurance-agent.module.css";
import { AskLink } from "./topic";

function Points({ title, items, skip }: { title: string; items: [string, string][]; skip?: true }) {
  return (
    <div className={skip ? s.skip : s.look}>
      <h4>{title}</h4>
      <ul>
        {items.map(([what, why]) => (
          <li key={what}>
            <b>{what}</b>
            <span>{why}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Moments() {
  const [open, setOpen] = useState<string | null>(MOMENTS[0].id);
  return (
    <section className={s.moments} id="moments" aria-labelledby="moments-title">
      <h2 id="moments-title">Something just changed?</h2>
      {MOMENTS.map((m) => {
        const on = open === m.id;
        return (
          <div key={m.id} className={on ? `${s.moment} ${s.momentOn}` : s.moment}>
            <h3>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`moment-${m.id}`}
                onClick={() => setOpen(on ? null : m.id)}
              >
                {m.title}
                <Plus size={32} strokeWidth={2.25} aria-hidden="true" />
              </button>
            </h3>
            <div className={s.fold} id={`moment-${m.id}`} hidden={!on}>
              <Points title="Look at" items={m.look} />
              <Points title="You can probably skip" items={m.skip} skip />
              <AskLink topic={m.topic} className={s.textLink}>
                Talk it through with us
              </AskLink>
            </div>
          </div>
        );
      })}
    </section>
  );
}
