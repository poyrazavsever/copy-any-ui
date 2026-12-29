"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import s from "./tattoo-studio.module.css";

const STAGES = [
  {
    from: 1,
    to: 1,
    title: "Leave the cover on",
    text: "Keep the dressing on for as long as your artist told you. Then wash your hands, rinse the tattoo with lukewarm water and mild unscented soap, and pat it dry with clean kitchen paper.",
    normal: "Sore and red like sunburn, with a little clear fluid or ink.",
  },
  {
    from: 2,
    to: 3,
    title: "Wash, pat, thin layer",
    text: "Wash it gently twice a day with clean hands. Let it dry, then use a very thin layer of the aftercare cream from your pack. Loose, clean sleeves.",
    normal: "Still tender and warm, a bit less each day.",
  },
  {
    from: 4,
    to: 7,
    title: "Hands off",
    text: "Keep washing and keep the layer thin. Do not scratch, pick or shave. If it itches, a clean cool cloth laid on top can help.",
    normal: "Tight, dry and starting to flake.",
  },
  {
    from: 8,
    to: 14,
    title: "Let it flake",
    text: "Flakes with colour in them come off by themselves. Showers are fine. No baths, pools, sea or sauna until the skin has fully closed, and no direct sun.",
    normal: "Patchy and dull. The drawing is still there underneath.",
  },
  {
    from: 15,
    to: 28,
    title: "Nearly skin again",
    text: "Unscented moisturiser when it feels dry. Once it has healed, use a high factor sunscreen on it. Come by after day 28 and we look at it together, free of charge.",
    normal: "A little shiny. Deeper layers of skin take longer than the surface.",
  },
];

const DAYS = Array.from({ length: 28 }, (_, i) => i + 1);

export function Care() {
  const [day, setDay] = useState(1);
  const grid = useRef<HTMLDivElement>(null);
  const stage = STAGES.find((one) => day >= one.from && day <= one.to) ?? STAGES[0];

  const keys = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = Math.min(28, Math.max(1, day + by));
    setDay(next);
    grid.current?.querySelectorAll("button")[next - 1]?.focus();
  };

  return (
    <section className={s.care} id="aftercare" aria-labelledby="care-title">
      <h2 id="care-title">The first 28 days</h2>
      {/* biome-ignore lint/a11y/useSemanticElements: a group of day buttons, not a form */}
      <div className={s.days} ref={grid} role="group" aria-label="Pick a day" onKeyDown={keys}>
        {DAYS.map((d) => (
          <button
            type="button"
            key={d}
            tabIndex={d === day ? 0 : -1}
            aria-pressed={d === day}
            aria-label={`Day ${d}`}
            data-near={d >= stage.from && d <= stage.to ? "" : undefined}
            onClick={() => setDay(d)}
          >
            {d}
          </button>
        ))}
      </div>
      <div className={s.today} aria-live="polite">
        <h3>
          {stage.from === stage.to ? `Day ${stage.from}` : `Day ${stage.from} to ${stage.to}`}.{" "}
          {stage.title}
        </h3>
        <p>{stage.text}</p>
        <p>
          <b>Usual now:</b> {stage.normal}
        </p>
      </div>
      <p className={s.doctor}>
        <b>Get medical help, not studio advice,</b> if redness spreads, pain or swelling gets worse,
        there is pus, or you feel feverish: speak to your GP, a pharmacist or NHS 111. For trouble
        breathing or a swollen face or throat, call 999. This page is general guidance and does not
        replace the sheet your artist gives you.
      </p>
    </section>
  );
}
