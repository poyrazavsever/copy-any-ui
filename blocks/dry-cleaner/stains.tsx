"use client";

import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import s from "./dry-cleaner.module.css";

/** A soft closed outline through points on a wobbly circle. */
function blob(cx: number, cy: number, radii: number[]) {
  const points = radii.map((radius, index) => {
    const angle = (index / radii.length) * Math.PI * 2;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  });
  const middle = (a: number[], b: number[]) =>
    `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  const last = points[points.length - 1];
  return `M${middle(last, points[0])}${points
    .map((point, index) => {
      const next = points[(index + 1) % points.length];
      return `Q${point[0].toFixed(1)} ${point[1].toFixed(1)} ${middle(point, next)}`;
    })
    .join("")}Z`;
}

const STAINS: { id: string; name: string; art: ReactNode; now: string[]; not: string[] }[] = [
  {
    id: "coffee",
    name: "Coffee",
    art: (
      <>
        <path
          d={`${blob(196, 196, [140, 144, 139, 143, 140, 137, 142, 139, 144, 138, 141, 143])}${blob(199, 194, [131, 135, 124, 121, 132, 133, 130, 134, 131, 122, 128, 134])}`}
          fillRule="evenodd"
          fill="#8a5a3a"
        />
        <path
          d={blob(199, 194, [132, 136, 126, 123, 133, 134, 131, 135, 132, 124, 130, 135])}
          fill="#8a5a3a"
          opacity="0.13"
        />
        <path d={blob(338, 318, [20, 17, 22, 18, 21, 17])} fill="#8a5a3a" />
        <path d={blob(366, 284, [8, 7, 9, 7, 8])} fill="#8a5a3a" />
      </>
    ),
    now: [
      "Blot with a clean dry cloth, from the edge to the middle.",
      "Dab with cool water, then blot again.",
      "Milk in it? Tell us at the counter.",
    ],
    not: ["Do not rub. It pushes the coffee into the thread.", "No hot water and no iron."],
  },
  {
    id: "wine",
    name: "Red wine",
    art: (
      <>
        <path
          d={blob(196, 190, [150, 118, 132, 104, 146, 110, 128, 116, 154, 108, 122, 136, 104, 140])}
          fill="#8e2450"
        />
        <path
          d={blob(188, 184, [92, 78, 88, 70, 94, 74, 86, 80, 96, 72])}
          fill="#6f1740"
          opacity="0.45"
        />
        <path d={blob(352, 92, [20, 16, 21, 17, 19, 16])} fill="#8e2450" />
        <path d={blob(372, 136, [9, 8, 10, 8, 9])} fill="#8e2450" />
        <path d={blob(62, 340, [14, 12, 15, 11, 14])} fill="#8e2450" />
      </>
    ),
    now: [
      "Blot straight away and keep turning the cloth.",
      "Dab with cool water until no more colour comes up.",
      "Bring it in damp or dry, but soon.",
    ],
    not: [
      "No white wine on top. It only makes the wet patch bigger.",
      "No tumble dryer. Heat can set the colour.",
    ],
  },
  {
    id: "grease",
    name: "Grease",
    art: (
      <>
        <path
          d={blob(170, 176, [118, 108, 122, 104, 116, 110, 120, 106])}
          fill="#c9b458"
          opacity="0.42"
        />
        <path d={blob(268, 262, [78, 70, 82, 72, 76, 74])} fill="#c9b458" opacity="0.42" />
        <path d={blob(160, 168, [66, 60, 70, 58, 68])} fill="#a8923a" opacity="0.24" />
        <path d={blob(346, 120, [24, 21, 26, 22, 24])} fill="#c9b458" opacity="0.5" />
      </>
    ),
    now: [
      "Press kitchen paper on it. Do not wipe.",
      "Cover it with cornflour for fifteen minutes, then brush it off.",
      "Show us the spot, even if it seems gone.",
    ],
    not: [
      "Do not start with water. Grease and water do not mix.",
      "No iron. Heat drives the grease deeper.",
    ],
  },
];

export function Stains() {
  const [at, setAt] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const stain = STAINS[at];

  const onKeyDown = (event: KeyboardEvent) => {
    const steps: Record<string, number> = {
      ArrowDown: at + 1,
      ArrowRight: at + 1,
      ArrowUp: at - 1,
      ArrowLeft: at - 1,
      Home: 0,
      End: STAINS.length - 1,
    };
    if (!(event.key in steps)) return;
    event.preventDefault();
    const next = (steps[event.key] + STAINS.length) % STAINS.length;
    setAt(next);
    tabs.current[next]?.focus();
  };

  return (
    <section className={s.stains} id="stains" aria-labelledby="stains-title">
      <div className={s.stainsHead}>
        <h2 id="stains-title">Spilled something? Do this before you come.</h2>
        <div
          className={s.stainTabs}
          role="tablist"
          aria-label="Kind of stain"
          onKeyDown={onKeyDown}
        >
          {STAINS.map((item, index) => (
            <button
              key={item.id}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`dc-tab-${item.id}`}
              aria-selected={index === at}
              aria-controls="dc-stain"
              tabIndex={index === at ? 0 : -1}
              onClick={() => setAt(index)}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
      <div className={s.cloth} role="tabpanel" id="dc-stain" aria-labelledby={`dc-tab-${stain.id}`}>
        <svg key={stain.id} viewBox="20 20 372 346" aria-hidden="true">
          {stain.art}
        </svg>
        <div className={s.advice}>
          <div>
            <h3>Now</h3>
            <ol>
              {stain.now.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </div>
          <div>
            <h3>Not</h3>
            <ul>
              {stain.not.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
        <p>
          Silk, wool or a label that says dry clean only: just blot, use no water, and bring it in.
        </p>
      </div>
    </section>
  );
}
