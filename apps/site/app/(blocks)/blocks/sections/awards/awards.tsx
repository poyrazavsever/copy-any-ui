"use client";

import { ArrowUpRight } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import s from "./awards.module.css";
import { useLanyard } from "./use-lanyard";

const awards = [
  {
    year: "2026",
    body: "Northlight",
    prize: "Site of the year",
    project: "Fjord Ferries",
    date: "12 March 2026",
    text: "for a ferry timetable that loads before the boat leaves.",
    tone: s.toneA,
  },
  {
    year: "2025",
    body: "Type Assembly",
    prize: "Best small type",
    project: "Kiosk Weekly",
    date: "4 October 2025",
    text: "for a newspaper you can read on a moving tram.",
    tone: s.toneB,
  },
  {
    year: "2024",
    body: "Folio Annual",
    prize: "Interaction prize",
    project: "Museum of Salt",
    date: "21 May 2024",
    text: "for a museum map that visitors draw as they walk.",
    tone: s.toneC,
  },
  {
    year: "2022",
    body: "Meridian",
    prize: "New studio",
    project: "Ostra Studio",
    date: "9 June 2022",
    text: "for our first year: three people, one table, five sites.",
    tone: s.toneD,
  },
];

/** One plain geometric seal per prize, cropped by the edge of the badge. */
function Seal({ n }: { n: number }) {
  return (
    <svg className={s.seal} viewBox="0 0 330 230" aria-hidden="true">
      {n === 0 && (
        <g fill="none" stroke="currentColor" strokeWidth="26">
          <circle cx="215" cy="195" r="40" />
          <circle cx="215" cy="195" r="98" />
          <circle cx="215" cy="195" r="156" />
        </g>
      )}
      {n === 1 && (
        <path
          fill="currentColor"
          d="M88 230V150h60v80zM160 230v-116h60v116zM232 230V150h60v80zM88 138a30 30 0 0 1 60 0zM160 102a30 30 0 0 1 60 0zM232 138a30 30 0 0 1 60 0z"
        />
      )}
      {n === 2 && (
        <g fill="none" stroke="currentColor" strokeWidth="24">
          <path d="M238 230v-46h92M184 230V130h146M130 230V76h200" />
        </g>
      )}
      {n === 3 && (
        <g fill="currentColor">
          <circle cx="210" cy="200" r="58" />
          <path d="M197 20h26v96h-26zM40 187h96v26H40zM284 187h46v26h-46zM76 84l18-18 68 68-18 18zM344 84l-18-18-68 68 18 18z" />
        </g>
      )}
    </svg>
  );
}

export function Awards({ children }: { children: ReactNode }) {
  const [picked, setPicked] = useState(0);
  const [shown, setShown] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const strap = useRef<SVGSVGElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const swap = useLanyard({ stage, card, strap });
  const a = awards[shown];

  const pick = (i: number) => {
    if (i === picked) return;
    setPicked(i);
    swap(() => setShown(i));
  };
  const onKey = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const i = (picked + by + awards.length) % awards.length;
    pick(i);
    (tabs.current?.children[i] as HTMLElement | undefined)?.focus();
  };

  return (
    <>
      <div className={s.intro}>
        {children}
        <div ref={tabs} role="tablist" aria-label="Year" className={s.years} onKeyDown={onKey}>
          {awards.map((it, i) => (
            <button
              key={it.year}
              type="button"
              role="tab"
              id={`award-tab-${it.year}`}
              aria-controls="award-panel"
              aria-selected={i === picked}
              tabIndex={i === picked ? 0 : -1}
              onClick={() => pick(i)}
            >
              {it.year}
            </button>
          ))}
        </div>
      </div>

      <div ref={stage} className={s.stage} aria-hidden="true">
        <svg ref={strap} className={s.strap} aria-hidden="true">
          <path className={s.strapEdge} />
          <path className={s.strapBand} />
          <path className={s.strapLine} id="award-strap" />
          <text dy="4.5">
            <textPath href="#award-strap" startOffset="8">
              Ostra Studio&nbsp;&nbsp;&nbsp;&nbsp;Ostra Studio&nbsp;&nbsp;&nbsp;&nbsp;Ostra
              Studio&nbsp;&nbsp;&nbsp;&nbsp;Ostra Studio
            </textPath>
          </text>
        </svg>
        <div ref={card} className={s.hang}>
          <span className={s.crimp} />
          <span className={s.hook} />
          <div className={`${s.badge} ${a.tone}`}>
            <span className={s.slot} />
            <p className={s.issuer}>{a.body}</p>
            <p className={s.lines}>
              <span>{a.prize}</span>
              <span>{a.date}</span>
              {a.project}
            </p>
            <Seal n={shown} />
            <span className={s.sheen} />
          </div>
        </div>
      </div>

      <div
        id="award-panel"
        role="tabpanel"
        aria-labelledby={`award-tab-${a.year}`}
        className={s.detail}
      >
        <div key={a.year}>
          <p>
            <b>{a.body}</b> {a.prize}, {a.text}
          </p>
          <a href={`#${a.project.toLowerCase().replaceAll(" ", "-")}`} className={s.visit}>
            See {a.project}
            <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </>
  );
}
