"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import s from "./feature-tabs.module.css";

// Unsplash photos without people, see the ids for credits.
const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=1400&h=1100&fit=crop&q=80&auto=format`;

const cabins = [
  {
    name: "Forest",
    text: "A log house under old pines. The stove is laid when you arrive, and the nearest road is a walk away.",
    fact: "Sleeps 2",
    photo: photo("1449158743715-0a90ebb6d2d8"),
    focus: "46% 60%",
  },
  {
    name: "Lake",
    text: "Built on stilts over the water. Swim from the deck before breakfast, row across for bread.",
    fact: "Sleeps 4",
    photo: photo("1482192505345-5655af888cc4"),
    focus: "55% 60%",
  },
  {
    name: "Moor",
    text: "One red house and a lot of weather. Bring a thick jumper and the book you keep putting off.",
    fact: "Sleeps 3",
    photo: photo("1518780664697-55e3ad937233"),
    focus: "50% 60%",
  },
  {
    name: "Snow",
    text: "Lamps on by four, sauna by five. We clear the path each morning so you can go nowhere slowly.",
    fact: "Sleeps 6",
    photo: photo("1510798831971-661eb04b3739"),
    focus: "50% 50%",
  },
];

/**
 * A horizontal accordion. Widths flow by flex-grow; the photo keeps one fixed size and slides against the opening
 * column, so it reads as a window widening onto a scene rather than a picture being stretched.
 */
export function Columns() {
  const [active, setActive] = useState(1);
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => still.matches && setAuto(false);
    sync();
    still.addEventListener("change", sync);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => {
      io.disconnect();
      still.removeEventListener("change", sync);
    };
  }, []);

  const pick = (i: number) => {
    setAuto(false);
    setActive(i);
  };

  const onKey = (e: KeyboardEvent) => {
    const to = {
      ArrowRight: (active + 1) % cabins.length,
      ArrowDown: (active + 1) % cabins.length,
      ArrowLeft: (active - 1 + cabins.length) % cabins.length,
      ArrowUp: (active - 1 + cabins.length) % cabins.length,
      Home: 0,
      End: cabins.length - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to);
    buttons.current[to]?.focus();
  };

  return (
    <div ref={root} className={s.columns} data-running={seen}>
      {cabins.map((c, i) => {
        const on = i === active;
        return (
          <div
            key={c.name}
            className={s.column}
            data-on={on}
            data-side={i < active ? "left" : i > active ? "right" : undefined}
          >
            <div className={s.card}>
              <div className={s.window} aria-hidden="true">
                {/* biome-ignore lint/performance/noImgElement: remote photo in a copy-paste block */}
                <img src={c.photo} alt="" style={{ objectPosition: c.focus }} />
              </div>
              <h3 className={s.name}>
                <button
                  ref={(el) => {
                    buttons.current[i] = el;
                  }}
                  type="button"
                  aria-expanded={on}
                  aria-controls={`cabin-${i}`}
                  onClick={() => pick(i)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && setAuto(false)}
                  onKeyDown={onKey}
                >
                  {c.name}
                </button>
              </h3>
              <p className={s.fact}>{c.fact}</p>
              <section id={`cabin-${i}`} aria-label={c.name} aria-hidden={!on} className={s.body}>
                <p>{c.text}</p>
              </section>
              {on && auto && (
                <span className={s.progress} aria-hidden="true">
                  <i onAnimationEnd={() => setActive((active + 1) % cabins.length)} />
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
