"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./fintech.module.css";
import { useCard } from "./use-card";

/** Drawn by hand: a clean face on top, loose squares in the middle, a torn lower edge. */
const MAP = [
  "#############",
  "#############",
  "#############",
  "#############",
  "#############",
  "#############",
  "#############",
  "#v##v########",
  "#####v####v##",
  "v##v#########",
  "#l######v####",
  "#########v##v",
  "l####v#######",
  "####v##v##v##",
  "#v##vv##l####",
  "vvv##v#v###v#",
  "vv#vl#vv#v##v",
  "#vv#v#v##vv#v",
  ".#vlvv#v#v#v#",
  "#.vv#.vv.lv#.",
  ".#.v#..l#v.v#",
  "..#...vv..v..",
  "......#..v#..",
];

const till = [
  { what: "Coffee", price: "€3.40" },
  { what: "Tram", price: "€2.10" },
  { what: "Bread", price: "€4.80" },
  { what: "Stamps", price: "€7.20" },
];

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const spot = useRef<HTMLButtonElement>(null);
  const reader = useRef<HTMLDivElement>(null);
  const [next, setNext] = useState(0);
  const [state, setState] = useState<"idle" | "sending" | "paid">("idle");
  const timers = useRef<number[]>([]);

  const { card, wake } = useCard({
    canvas,
    spot,
    gather: true,
    look: () => ({
      map: MAP,
      dark: true,
      angle: Math.PI / 6,
      name: "Noor Visser",
      number: "5312 0447 1196 8820",
      until: "09 / 29",
      fall: [-0.32, 0.9],
      crumbs: [
        [-9.6, 7.4, 1.05, 0.12, "v"],
        [-8, 9.3, 0.62, 0.75, "k"],
        [-4.4, 11.2, 0.8, 0.02, "v"],
        [-4.2, 13.3, 1.05, -0.3, "l"],
        [-5.5, 15, 1.3, 0.6, "v"],
        [-0.6, 14.8, 1.1, 0.12, "v"],
        [3, 13.6, 0.6, 0.5, "k"],
        [-2.2, -13.6, 0.75, 0.1, "l"],
        [4.4, -11.8, 0.55, 0.6, "v"],
        [-6, -5.4, 0.55, 0.3, "v"],
      ],
    }),
    loose: (r) => Math.min(1, Math.max(0, -r.top / (innerHeight * 0.95))),
  });

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pay = () => {
    const cv = canvas.current?.getBoundingClientRect();
    const to = reader.current?.getBoundingClientRect();
    if (state !== "idle" || !cv || !to) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still)
      card.current?.pay(
        performance.now() / 1000,
        to.left - cv.left + to.width * 0.62,
        to.top - cv.top + to.height / 2,
      );
    wake.current();
    setState("sending");
    timers.current = [
      window.setTimeout(() => setState("paid"), still ? 0 : 1250),
      window.setTimeout(
        () => {
          setState("idle");
          setNext((n) => n + 1);
        },
        still ? 1400 : 2900,
      ),
    ];
  };

  const at = (i: number) => till[(next + i) % till.length];
  const now = at(0);

  return (
    <section className={s.hero}>
      <div className={s.heroText}>
        <h1>
          Small money,
          <br />
          squared away
        </h1>
        <p>
          Tessel is a bank account with a card you tap and forget. Every payment is sorted before
          you have put the card back in your pocket.
        </p>
        <div className={s.actions}>
          <a href="#order" className={s.lime}>
            Get the card <ArrowUpRight aria-hidden="true" />
          </a>
          <button type="button" className={s.quiet} onClick={pay} disabled={state !== "idle"}>
            Pay {now.price} for {now.what.toLowerCase()}
          </button>
        </div>
      </div>

      <div className={s.scene}>
        <svg className={s.wires} viewBox="0 0 560 560" fill="none" aria-hidden="true">
          <path d="M428 6v62h76v78M20 262l30 72" />
          <path className={s.violet} d="M423 1h10v10h-10zM419 59h18v18h-18zM29 284l9-4 4 9-9 4z" />
          <path className={s.limeFill} d="M499 63h10v10h-10z" />
          <path className={s.inkFill} d="M15 258l9-4 4 9-9 4z" />
        </svg>
        <div className={s.till}>
          <div ref={reader} className={s.reader} data-state={state} role="status">
            {state === "paid" ? (
              <span className={s.paid}>
                <Check aria-hidden="true" /> Paid
              </span>
            ) : (
              <span key={next}>
                {now.what}
                <b>{now.price}</b>
              </span>
            )}
          </div>
          <div className={s.queue} aria-hidden="true">
            <span key={`a${next}`}>{at(1).price}</span>
          </div>
          <div className={s.queue} aria-hidden="true" />
        </div>
        <button
          ref={spot}
          type="button"
          className={s.cardSpot}
          onClick={pay}
          aria-label={`Tap the card to pay ${now.price} for ${now.what.toLowerCase()}`}
        />
      </div>
      <canvas ref={canvas} className={s.squares} />
    </section>
  );
}
