"use client";

import { ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import s from "./fintech.module.css";
import { useCard } from "./use-card";

const MAP = [
  "#############",
  "#############",
  "#############",
  "#############",
  "#############",
  "#############",
  "#############",
  "#############",
  "#############",
  "########k####",
  "#############",
  "###k######k##",
  "#############",
  "######l####k#",
  "#k########k##",
  "####k###k####",
  "##k####kk##l#",
  "k####l##k#kk#",
  "#kk#k##kkk#k#",
  "###kkl#k#kk##",
  "##kk#kk#lk###",
];

/** Order form on black. The card pulls itself together as you arrive, and prints what you type. */
export function Order() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);

  const { card, wake } = useCard({
    canvas,
    spot,
    look: () => ({
      map: MAP,
      dark: false,
      angle: -Math.PI / 15,
      name: "Your name",
      number: "5312 0447 •••• ••••",
      until: "Valid five years",
      fall: [0.15, -0.5],
    }),
    loose: (r) => {
      if (r.top + 190 > innerHeight) return 0;
      const middle = (r.top + r.height * 0.5) / innerHeight;
      return Math.min(0.6, Math.max(0, (middle - 0.7) * 1.4));
    },
  });

  return (
    <section className={s.order} id="order" aria-labelledby="order-title">
      <div>
        <h2 id="order-title">Put your name on one</h2>
        {sent ? (
          <div className={s.sent} role="status">
            <p>
              Done, {name.trim().split(" ")[0]}. We cut cards on Tuesdays and Fridays, so yours is
              in the post within four days. The account opens as soon as you confirm your email.
            </p>
            <button type="button" className={s.outline} onClick={() => setSent(false)}>
              Change something
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
              wake.current();
            }}
          >
            <label>
              Name on the card
              <input
                name="name"
                autoComplete="name"
                maxLength={22}
                required
                value={name}
                placeholder="As in your passport"
                onChange={(e) => {
                  setName(e.target.value);
                  card.current?.print(e.target.value.trim() || "Your name");
                  wake.current();
                }}
              />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@post.eu"
              />
            </label>
            <button type="submit" className={s.lime}>
              Order the card <ArrowUpRight aria-hidden="true" />
            </button>
            <p>Free, and free to send back. No credit check for a debit card.</p>
          </form>
        )}
      </div>
      <div className={s.orderScene}>
        <div ref={spot} className={s.orderSpot} />
        <canvas ref={canvas} />
      </div>
    </section>
  );
}
