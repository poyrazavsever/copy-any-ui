"use client";

import { type CSSProperties, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { Paper } from "./papers";
import s from "./press.module.css";

/** Where each throw comes to rest. The pile cycles through these, so it never lines up. */
const rests = [
  { x: -7, y: 1.4, r: -5.5 },
  { x: 6, y: -0.6, r: 4.2 },
  { x: 0, y: 0, r: -1.6 },
  { x: 4.5, y: 1, r: 2.6 },
  { x: -4, y: -0.4, r: -3.4 },
];
const DEPTH = 5;
const LAND = 860;

type Throw = { key: number; paper: Paper; old?: boolean };

function Page({ paper }: { paper: Paper }) {
  return (
    <div className={s.page} data-stock={paper.stock} data-layout={paper.layout}>
      <p className={s.mast} data-face={paper.face}>
        {paper.name}
      </p>
      <p className={s.strip}>
        <span>{paper.city}</span>
        <span>{paper.date}</span>
        <span>{paper.price}</span>
      </p>
      <div className={s.story}>
        <h3 className={s.headline}>{paper.headline}</h3>
        <p className={s.byline}>{paper.byline}</p>
        {/* biome-ignore lint/performance/noImgElement: static halftone print, no optimisation needed */}
        <img className={s.photo} src={`/sections/press/${paper.photo}.webp`} alt={paper.alt} />
        <div className={s.body}>
          {paper.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * One paper on the pile. It spins in folded in half, hits the pile, then the lower half swings
 * down from behind. The two halves are the same page, each showing its own part.
 */
function Newspaper({ paper, rest, top, old, fly }: ThrownProps) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !fly || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const get = (name: string) => el.querySelector<HTMLElement>(`[data-part="${name}"]`);
    const wait = fly === "first" ? 260 : 0;
    const swing = { duration: 620, delay: wait + LAND - 60, fill: "backwards" as const };
    const runs = [
      get("spin")?.animate(
        [
          {
            transform: "translate(-24%, 30%) rotate(-1090deg) scale(0.03)",
            easing: "cubic-bezier(0.22, 0.61, 0.4, 1)",
          },
          {
            transform: "translate(0, -1.5%) rotate(5deg) scale(1.1)",
            offset: 0.82,
            easing: "cubic-bezier(0.5, 0, 0.9, 0.6)",
          },
          { transform: "none" },
        ],
        { duration: LAND, delay: wait, fill: "backwards" },
      ),
      get("lower")?.animate(
        [
          {
            transform: "perspective(150em) rotateX(180deg)",
            easing: "cubic-bezier(0.5, 0, 0.3, 1)",
          },
          {
            transform: "perspective(150em) rotateX(-7deg)",
            offset: 0.76,
            easing: "cubic-bezier(0.3, 0, 0.4, 1)",
          },
          { transform: "perspective(150em) rotateX(0deg)" },
        ],
        swing,
      ),
      get("shade")?.animate(
        [{ opacity: 0.55 }, { opacity: 0.35, offset: 0.4 }, { opacity: 0 }],
        swing,
      ),
      get("shadow")?.animate(
        [
          { transform: "scaleY(0.5)" },
          { transform: "scaleY(0.5)", offset: 0.35 },
          { transform: "none" },
        ],
        swing,
      ),
    ];
    // The papers underneath take the knock.
    const below = [...(el.parentElement?.children ?? [])].filter((x) => x !== el);
    below.forEach((x, i) => {
      const side = i % 2 ? 1 : -1;
      runs.push(
        x.querySelector('[data-part="spin"]')?.animate(
          [
            { transform: "none", easing: "ease-out" },
            {
              transform: `translate(${side * 0.7}%, 0.6%) rotate(${side * 0.7}deg)`,
              offset: 0.25,
              easing: "cubic-bezier(0.3, 0, 0.2, 1)",
            },
            { transform: "none" },
          ],
          { duration: 460, delay: wait + LAND - 20 },
        ),
      );
    });
    return () => {
      for (const a of runs) a?.cancel();
    };
  }, [fly]);

  const style = {
    "--x": `${rest.x}em`,
    "--y": `${rest.y}em`,
    "--r": `${rest.r}deg`,
  } as CSSProperties;

  return (
    <div
      ref={root}
      className={s.throw}
      style={style}
      data-old={old || undefined}
      aria-hidden={!top || undefined}
    >
      <div className={s.spin} data-part="spin">
        <div className={s.shadow} data-part="shadow" />
        <article className={s.half} aria-label={paper.name}>
          <Page paper={paper} />
        </article>
        <div className={s.half} data-lower="" data-part="lower" aria-hidden="true">
          <Page paper={paper} />
          <span className={s.shade} data-part="shade" />
        </div>
      </div>
    </div>
  );
}
type ThrownProps = {
  paper: Paper;
  rest: (typeof rests)[number];
  top: boolean;
  /** A newer copy of the same paper has been thrown. */
  old?: boolean;
  fly: false | "first" | "next";
};

export function NewsPile({ papers, children }: { papers: Paper[]; children: ReactNode }) {
  const [pile, setPile] = useState<Throw[]>(() =>
    [papers[2], papers[1], papers[0]].map((paper, key) => ({ key, paper })),
  );
  const current = pile[pile.length - 1];

  function toss(paper: Paper) {
    if (paper.id === current.paper.id) return;
    setPile((p) => [
      ...p
        .filter((t) => !t.old)
        .slice(1 - DEPTH)
        .map((t) => (t.paper.id === paper.id ? { ...t, old: true } : t)),
      { key: p[p.length - 1].key + 1, paper },
    ]);
  }

  return (
    <div className={s.layout}>
      <div className={s.head}>{children}</div>
      <ul className={s.list} aria-label="Papers that wrote about us">
        {papers.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              className={s.outlet}
              aria-pressed={p.id === current.paper.id}
              onClick={() => toss(p)}
            >
              <span className={s.name} data-face={p.face}>
                {p.name}
              </span>
              <span className={s.date}>{p.short}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className={s.pile}>
        {pile.map((t) => (
          <Newspaper
            key={t.key}
            paper={t.paper}
            rest={rests[t.key % rests.length]}
            top={t.key === current.key}
            old={t.old}
            fly={t.key < 2 ? false : t.key === 2 ? "first" : "next"}
          />
        ))}
      </div>
      <p className={s.srOnly} role="status">
        {`${current.paper.name}: ${current.paper.headline}`}
      </p>
    </div>
  );
}
