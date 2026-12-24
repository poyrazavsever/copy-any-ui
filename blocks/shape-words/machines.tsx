"use client";

import { useEffect, useRef } from "react";
import s from "./shape-words.module.css";
import { build, type Toy } from "./toys";

const LAST = [..."misbehave"];
const TEETH = Array.from({ length: 8 }, (_, i) => i * 45);

export function Machines() {
  const root = useRef<HTMLDivElement>(null);
  const press = useRef<(el: HTMLElement) => void>(() => {});

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const toys = build(box);
    let frame = 0;
    let then = 0;

    const run = (t: number) => {
      const dt = Math.min(0.032, then ? (t - then) / 1000 : 0.016);
      then = t;
      let busy = false;
      for (const toy of toys) {
        let moving = false;
        for (const spring of toy.springs) {
          for (let i = 0; i < 4; i++) moving = spring.tick(dt / 4) || moving;
          if (!moving) spring.land();
        }
        toy.draw();
        busy ||= moving;
      }
      frame = busy ? requestAnimationFrame(run) : 0;
      if (!frame) then = 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };
    const poke = (toy: Toy) => {
      toy.press();
      if (!calm.matches) return wake();
      // Without movement a toy goes straight to its next position.
      for (let i = 0; i < 2; i++) {
        for (const spring of toy.springs) spring.land();
        toy.draw();
      }
    };
    press.current = (el) => {
      const toy = toys.find((t) => t.el === el);
      if (toy) poke(toy);
    };

    const move = (e: PointerEvent) => {
      if (calm.matches || e.pointerType === "touch") return;
      const em = Number.parseFloat(getComputedStyle(box).fontSize);
      for (const toy of toys) {
        const r = toy.el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / em;
        const y = (e.clientY - r.top - r.height / 2) / em;
        const out = Math.hypot(
          Math.max(0, Math.abs(x) - r.width / em / 2),
          Math.max(0, Math.abs(y) - r.height / em / 2),
        );
        toy.feel(Math.max(0, 1 - out / 0.5), x, y);
      }
      wake();
    };
    const leave = () => {
      for (const toy of toys) toy.feel(0, 0, 0);
      wake();
    };
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);

    // On arrival one press runs through all of them, in reading order.
    const wave = calm.matches
      ? []
      : toys.map((toy, i) => setTimeout(() => poke(toy), 500 + i * 190));

    // The cog stands at the end of a line that grows with the page.
    const ro = new ResizeObserver(() => {
      for (const toy of toys) toy.draw();
    });
    ro.observe(box);

    return () => {
      cancelAnimationFrame(frame);
      wave.forEach(clearTimeout);
      ro.disconnect();
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  const toy = (name: string, label: string) => ({
    type: "button" as const,
    "data-toy": name,
    "aria-label": label,
    className: `${s.toy} ${s[name]}`,
    onClick: (e: { currentTarget: HTMLElement }) => press.current(e.currentTarget),
  });

  return (
    <div ref={root} className={s.lines}>
      <div className={s.line}>
        <button {...toy("key", "Turn the key")}>
          <svg viewBox="0 0 187 94" aria-hidden="true">
            <path data-part="up" d="M93 47.5a47 47 0 0 1 94 0Z" className={s.pale} />
            <path data-part="low" d="M93 47a47 47 0 0 0 94 0Z" className={s.pale} />
            <g data-part="shaft" transform="translate(0 47)" className={s.stroke}>
              <circle cx="24" r="18" />
              <path d="M42 0H143M119 -24 143 0 119 24" />
            </g>
          </svg>
        </button>
        <span className={`${s.word} ${s.make}`} aria-hidden="true">
          make
        </span>
        <button {...toy("arrow", "Shoot the arrow")}>
          <svg viewBox="0 0 56 94" aria-hidden="true">
            <path data-part="head" d="M7 61 46 22M15 20H48V53" className={s.stroke} />
            <path data-part="string" d="M6 88Q28 88 50 88" className={s.stroke} />
          </svg>
        </button>
        <button {...toy("eyes", "Make the eyes blink")}>
          <svg viewBox="0 0 143 48" aria-hidden="true">
            {["left", "right"].map((side, i) => (
              <g key={side} data-part={side} transform={`translate(${i ? 119 : 24} 24)`}>
                <circle r="24" className={s.pale} />
                <circle data-part={`see-${side}`} r="10.5" className={s.solid} />
              </g>
            ))}
            <path
              data-part="nose"
              d="M-8 -8 8 8M8 -8 -8 8"
              transform="translate(71.5 24)"
              className={s.stroke}
            />
          </svg>
        </button>
      </div>

      <div className={s.line}>
        <span className={`${s.word} ${s.drawings}`} aria-hidden="true">
          drawings
        </span>
        <button {...toy("bubble", "Flip the switch in the bubble")}>
          <svg viewBox="0 0 200 94" aria-hidden="true">
            <g data-part="shell">
              <path
                d="M60 0H153A47 47 0 0 1 153 94H4C-1 94 -2 90 2 87C10 80 13 71 13 60V47A47 47 0 0 1 60 0Z"
                className={s.solid}
              />
              <circle cx="60" cy="47" r="34" className={s.pale} />
              <circle cx="146" cy="47" r="34" className={s.pale} />
              <g className={s.stroke}>
                <path data-part="rod" d="M129 47H66" />
                <circle data-part="ring" r="13" transform="translate(146 47)" />
              </g>
              <circle data-part="dot" r="6" transform="translate(46 47)" className={s.solid} />
            </g>
          </svg>
        </button>
      </div>

      <div className={`${s.line} ${s.inset}`}>
        <button {...toy("halves", "Roll the half circles")}>
          <svg viewBox="0 0 94 94" aria-hidden="true">
            <path data-part="one" d="M0 0A47 47 0 0 1 0 94Z" className={s.pale} />
            <path data-part="two" d="M47 0A47 47 0 0 1 47 94Z" className={s.pale} />
          </svg>
        </button>
        <span className={`${s.word} ${s.that}`} aria-hidden="true">
          that
        </span>
        <button {...toy("sails", "Tip the triangles over")}>
          <svg viewBox="0 0 160 80" aria-hidden="true">
            <path data-part="one" d="M0 0H80V80Z" className={s.pale} />
            <path data-part="two" d="M80 0H160V80Z" className={s.pale} />
          </svg>
        </button>
      </div>

      <div className={`${s.line} ${s.inset} ${s.end}`}>
        <span className={s.word} aria-hidden="true">
          {LAST.map((l, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the letters of one fixed word
            <span key={i} data-letter>
              {l}
            </span>
          ))}
        </span>
        <button {...toy("cog", "Send the cog along the line")}>
          <span data-part="wheel" className={s.wheel}>
            <svg viewBox="-12 -12 24 24" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M-8.5 0a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0ZM-3.4 0a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z"
              />
              {TEETH.map((a) => (
                <rect
                  key={a}
                  x="-2.2"
                  y="-12"
                  width="4.4"
                  height="5.5"
                  rx="1.4"
                  transform={`rotate(${a})`}
                />
              ))}
            </svg>
          </span>
        </button>
      </div>
    </div>
  );
}
