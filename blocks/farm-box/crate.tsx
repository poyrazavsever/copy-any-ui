"use client";

import { X } from "lucide-react";
import { useRef, useState } from "react";
import { useBox } from "./box";
import { type VegId, vegOf } from "./data";
import s from "./farm-box.module.css";
import { Heap } from "./heap";

const KEEP = ["one", "two", "three"];

/** The first screen: the crate from above. Press a vegetable, choose another, watch it go. */
export function Crate() {
  const { size, slots, spare, left, swap } = useBox();
  const [open, setOpen] = useState<VegId | null>(null);
  const under = useRef<HTMLDivElement>(null);
  const crate = useRef<HTMLFieldSetElement>(null);
  const slot = slots.find((o) => o.base === open);
  const full = slot !== undefined && left === 0 && slot.now === slot.base;

  return (
    <>
      <fieldset className={s.crate} data-kinds={size.kinds} ref={crate}>
        <legend className={s.hide}>The box of this week. Press a vegetable to swap it.</legend>
        <i className={s.plank} data-side="top" />
        <i className={s.plank} data-side="left" />
        <i className={s.plank} data-side="right" />
        <i className={s.plank} data-side="bottom" />
        <div className={s.inside}>
          {slots.map((o) => (
            <button
              key={o.base}
              type="button"
              data-base={o.base}
              aria-pressed={open === o.base}
              aria-label={`Swap ${vegOf(o.now).name}`}
              onClick={() => {
                setOpen(open === o.base ? null : o.base);
                if (innerWidth < 760)
                  requestAnimationFrame(() =>
                    under.current?.scrollIntoView({ block: "end", behavior: "smooth" }),
                  );
              }}
            >
              {o.was && <Heap key={`out-${o.turn}`} id={o.was} className={s.rolls} />}
              <Heap
                key={`in-${o.now}-${o.turn}`}
                id={o.now}
                className={o.turn ? s.drops : s.lies}
              />
            </button>
          ))}
        </div>
      </fieldset>

      <div className={s.under} ref={under} aria-live="polite">
        {slot ? (
          <div className={s.picker}>
            <p>
              {full
                ? "Three swaps is the most. Put one back and you can go on."
                : `No ${vegOf(slot.now).name.toLowerCase()}? Take this instead:`}
            </p>
            <button
              type="button"
              className={s.close}
              aria-label="Close"
              onClick={() => setOpen(null)}
            >
              <X aria-hidden="true" />
            </button>
            <ul>
              {(full
                ? slots.filter((o) => o.now !== o.base).map((o) => ({ base: o.base, to: o.base }))
                : spare.map((to) => ({ base: slot.base, to }))
              ).map(({ base, to }) => (
                <li key={to}>
                  <button
                    type="button"
                    onClick={() => {
                      swap(base, to);
                      setOpen(null);
                      const at = crate.current?.getBoundingClientRect();
                      if (at && at.top < 0)
                        crate.current?.scrollIntoView({ block: "start", behavior: "smooth" });
                    }}
                  >
                    <Heap id={to} single />
                    {full ? `${vegOf(to).name} back in` : vegOf(to).name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className={s.offer}>
            <p>
              Every Thursday, whatever is ripe.{" "}
              {left === 3
                ? "Something you do not like? Press it, and it leaves."
                : left
                  ? `You can swap ${KEEP[left - 1]} more.`
                  : "That was your third swap. It is your box now."}
            </p>
            <a className={s.button} href="#order">
              {size.name} box, £{size.price}
            </a>
          </div>
        )}
      </div>
    </>
  );
}
