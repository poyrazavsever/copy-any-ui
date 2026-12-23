"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { CLASSES } from "./data";
import s from "./gym.module.css";
import { usePlan } from "./plan";

/** Four photo panels. One is open; hovering, tapping or focusing another slides it open. */
export function Classes() {
  const [open, setOpen] = useState(0);
  const { classes, toggle } = usePlan();

  return (
    <div className={s.panels}>
      {CLASSES.map((c, i) => {
        const on = open === i;
        const added = classes.includes(c.id);
        return (
          <article
            key={c.id}
            className={s.panel}
            data-open={on}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
          >
            {/* biome-ignore lint/performance/noImgElement: local webp sized for this panel */}
            <img
              src={`/blocks/gym/${c.photo}.webp`}
              alt={c.alt}
              width={1000}
              height={1250}
              loading="lazy"
            />
            <h3>
              <button type="button" aria-expanded={on} onClick={() => setOpen(i)}>
                <span>{c.name}</span>
              </button>
            </h3>
            <div className={s.panelBody} inert={!on}>
              <p>{c.text}</p>
              <button
                type="button"
                className={s.btnLight}
                aria-pressed={added}
                onClick={() => toggle(c.id)}
              >
                {added ? "On your bar" : "Add to my bar"}
                {added ? <Check size={16} aria-hidden /> : <Plus size={16} aria-hidden />}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
