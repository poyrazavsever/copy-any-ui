import type { ReactNode } from "react";
import s from "./swim-lido.module.css";

const waves = "M8 78q7-7 14 0t14 0 14 0 14 0 14 0 14 0";

/* Eight signs on one grid of 100: a round head of 8, limbs 9 thick, water as one wavy line. */
const rules: { name: string; why: string; sign: ReactNode }[] = [
  {
    name: "Shower first",
    why: "Sun cream floats, and then everyone wears yours.",
    sign: (
      <>
        <path d="M26 90V20q0-10 10-10h14q10 0 10 10v4" />
        <path d="M46 26h28" />
        <path d="M50 40v7M60 40v7M70 40v7M46 56v7M60 56v7M74 56v7M50 72v7M70 72v7" data-thin="" />
      </>
    ),
  },
  {
    name: "Walk",
    why: "Wet tiles are quicker than you.",
    sign: (
      <>
        <circle cx="52" cy="17" r="8" />
        <path d="M50 34 47 58 60 72 62 90M47 58 40 74 28 88M50 36 63 46 70 56M49 36 36 46 33 58" />
      </>
    ),
  },
  {
    name: "Keep to the right",
    why: "Up one side of the lane, down the other.",
    sign: (
      <>
        <path d="M32 24v46q0 12 -0 12M68 76V24" />
        <path d="M20 68 32 82 44 68M56 32 68 18 80 32" />
        <path d="M50 12v8M50 32v8M50 52v8M50 72v8" data-thin="" />
      </>
    ),
  },
  {
    name: "Dive at the deep end",
    why: "The other end stops at 0.9 metres.",
    sign: (
      <>
        <path d="M10 34h22v12" />
        <circle cx="68" cy="52" r="8" />
        <path d="M34 22 54 30 62 42M54 30 78 38" />
        <path d={waves} data-thin="" />
      </>
    ),
  },
  {
    name: "Glass stays home",
    why: "Tins and flasks are welcome on the grass.",
    sign: (
      <>
        <path d="M42 12h16v18q10 6 10 18v34q0 6-6 6H38q-6 0-6-6V48q0-12 10-18Z" />
        <path d="M32 56h36" data-thin="" />
        <path d="M14 86 86 14" data-red="" />
      </>
    ),
  },
  {
    name: "Under 8s bring a grown-up",
    why: "In the water, not on a towel.",
    sign: (
      <>
        <circle cx="36" cy="24" r="8" />
        <circle cx="68" cy="44" r="7" />
        <path d="M36 42v24M36 44 56 62 68 60M68 60v8M36 46 22 60" />
        <path d={waves} data-thin="" />
      </>
    ),
  },
  {
    name: "No phones at the edge",
    why: "People here are mostly in swimsuits.",
    sign: (
      <>
        <path d="M36 14h28q6 0 6 6v60q0 6-6 6H36q-6 0-6-6V20q0-6 6-6Z" />
        <path d="M46 74h8" data-thin="" />
        <path d="M14 86 86 14" data-red="" />
      </>
    ),
  },
  {
    name: "Thunder means out",
    why: "All of you, and at once. Tea is on us.",
    sign: (
      <>
        <path d="M30 48q-16 0-16-14 0-13 14-14 5-12 19-12 15 0 19 13 18 0 18 14 0 13-15 13" />
        <path d="M54 38 42 58h15L46 78" data-red="" />
        <path d="M8 90q7-7 14 0t14 0 14 0 14 0 14 0 14 0" data-thin="" />
      </>
    ),
  },
];

export function Rules() {
  return (
    <section className={s.deck} data-deck data-sun="" aria-labelledby="rules-title">
      <h2 id="rules-title">Eight rules, no whistle needed</h2>
      <ul className={s.rules}>
        {rules.map((r) => (
          <li key={r.name}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              {r.sign}
            </svg>
            <h3>{r.name}</h3>
            <p>{r.why}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
