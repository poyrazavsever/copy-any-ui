"use client";

import { useState } from "react";
import { Hero } from "./hero";
import s from "./phone-plans.module.css";
import { cost, money, type Plan, START } from "./plan";
import { Coverage, Family, Order, Questions, Switching, YourWeek } from "./sections";

const LINKS = [
  { to: "#amount", name: "How much data" },
  { to: "#coverage", name: "Coverage" },
  { to: "#family", name: "Family" },
  { to: "#switch", name: "Switching" },
  { to: "#questions", name: "Questions" },
];

/** The plan lives here; every section reads it and may change it. */
export function Site() {
  const [plan, setPlan] = useState<Plan>(START);
  const change = (part: Partial<Plan>) => setPlan((old) => ({ ...old, ...part }));
  return (
    <>
      <header className={s.top}>
        <a href="#plan" className={s.brand}>
          Tootle
        </a>
        <nav aria-label="On this page">
          {LINKS.map((link) => (
            <a key={link.to} href={link.to}>
              {link.name}
            </a>
          ))}
        </nav>
        <a href="#order" className={s.topPrice}>
          Take it for <b>{money(cost(plan).total)}</b>
        </a>
      </header>
      <main>
        <Hero plan={plan} onPlan={change} />
        <YourWeek plan={plan} onPlan={change} />
        <Coverage />
        <Family plan={plan} onPlan={change} />
        <Switching />
        <Questions />
        <Order plan={plan} />
      </main>
      <footer className={s.foot}>
        <span className={s.brand}>Tootle</span>
        <p>A mobile network for Fenwold. Help every day from 8:00 to 20:00 on 01632 960131.</p>
        <nav aria-label="Footer">
          {LINKS.map((link) => (
            <a key={link.to} href={link.to}>
              {link.name}
            </a>
          ))}
        </nav>
      </footer>
    </>
  );
}
