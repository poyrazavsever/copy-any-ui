"use client";

import { useEffect, useRef, useState } from "react";
import { Chair } from "./chair";
import { euro, evening } from "./data";
import s from "./furniture.module.css";
import { useAdd } from "./shop";

const LINE = "The Evening Set. Forty of each // ";

/** Running text that rests while it is off screen. */
function Runner({ back }: { back?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={s.runner}
      data-run={run || undefined}
      data-back={back || undefined}
      aria-hidden="true"
    >
      <div>
        <span>{LINE.repeat(3)}</span>
        <span>{LINE.repeat(3)}</span>
      </div>
    </div>
  );
}

export function Evening() {
  const add = useAdd();
  const [kept, setKept] = useState<string[]>([]);
  return (
    <>
      <section id="evening" className={s.evening} aria-labelledby="evening-title">
        <Runner />
        <div className={`${s.wrap} ${s.eveningGrid}`}>
          {/* biome-ignore lint/performance/noImgElement: static local webp at display size */}
          <img
            className={s.tall}
            src="/pages/furniture/evening.webp"
            alt="Green two seater with an oat throw over the arm, long evening light on the rug"
            width={800}
            height={1080}
            loading="lazy"
          />
          <div className={s.eveningText}>
            <h2 id="evening-title">
              Sit down. Put your feet up.
              <br />
              The day is over.
            </h2>
            <p>
              Three low pieces for the last two hours of the day. We made forty of each, numbered
              under the seat, and we will not make them again.
            </p>
          </div>
          <ul className={s.plate}>
            {evening.map((e) => {
              const has = kept.includes(e.id);
              return (
                <li key={e.id}>
                  <Chair id={e.id} tone={e.tone} alt={`${e.name}, ${e.what.toLowerCase()}`} />
                  <h3>{e.name}</h3>
                  <p>
                    {e.what}, {euro(e.price)}
                  </p>
                  <button
                    type="button"
                    disabled={has}
                    aria-label={has ? `${e.name} is in your cart` : `Add ${e.name} to cart`}
                    onClick={() => {
                      setKept((k) => [...k, e.id]);
                      add({ name: e.name, note: "Evening Set, numbered", price: e.price });
                    }}
                  >
                    {has ? "In your cart" : "Take one"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <Runner back />
    </>
  );
}
