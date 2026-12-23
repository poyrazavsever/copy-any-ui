"use client";

import { Check } from "lucide-react";
import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import s from "./pricing.module.css";

export type Plan = {
  name: string;
  monthly: number;
  yearly: number;
  cta: string;
  features: string[];
  main?: boolean;
};

const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Rolls between two amounts. Transitions, not keyframes, so flipping the switch mid-roll is fine. */
function Price({ amount }: { amount: number }) {
  const wheels = [...String(amount)].map(Number);
  return (
    <p className={s.price}>
      <span className={s.srOnly}>${amount} per month</span>
      <span aria-hidden="true" className={s.amount}>
        $
        {wheels.map((d, i) => {
          const place = `place-${wheels.length - i}`;
          return (
            <span key={place} className={s.wheel} data-one={d === 1 || undefined}>
              <span style={{ "--digit": d, "--order": i } as CSSProperties}>
                {digits.map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
      <span aria-hidden="true" className={s.per}>
        /month
      </span>
    </p>
  );
}

/** Displacement map: red bends left and right edges inwards, green the top and bottom. */
function lensMap(w: number, h: number) {
  const edge = 46;
  const stops = (size: number, on: string, half: string) => {
    const e = edge / size;
    return `<stop offset="0" stop-color="${on}"/><stop offset="${e}" stop-color="${half}"/><stop offset="${1 - e}" stop-color="${half}"/><stop offset="1" stop-color="rgb(0,0,0)"/>`;
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="x">${stops(w, "rgb(255,0,0)", "rgb(128,0,0)")}</linearGradient><linearGradient id="y" x2="0" y2="1">${stops(h, "rgb(0,255,0)", "rgb(0,128,0)")}</linearGradient></defs><rect width="100%" height="100%" fill="url(#x)"/><rect width="100%" height="100%" fill="url(#y)" style="mix-blend-mode:screen"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function Glass({ plans }: { plans: Plan[] }) {
  const [yearly, setYearly] = useState(true);
  const [lens, setLens] = useState<{ w: number; h: number } | null>(null);
  const row = useRef<HTMLUListElement>(null);
  const lensId = `lens-${useId().replace(/[^a-z0-9]/gi, "")}`;

  useEffect(() => {
    const el = row.current;
    const root = el?.closest("section");
    if (!el || !root) return;
    const cards = [...el.children] as HTMLElement[];

    // Only Chromium can run an SVG filter on a backdrop. Everyone else keeps the plain blur.
    const ro = new ResizeObserver(() => {
      if ("userAgentData" in navigator)
        setLens({ w: cards[0].offsetWidth, h: cards[0].offsetHeight });
    });
    ro.observe(cards[0]);

    // The light trails the cursor a little and is shared by all three cards.
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let frame = 0;
    const paint = () => {
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const ease = still ? 1 : 0.16;
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      const base = el.getBoundingClientRect();
      for (const c of cards) {
        c.style.setProperty("--lx", `${x - base.left - c.offsetLeft}px`);
        c.style.setProperty("--ly", `${y - base.top - c.offsetTop}px`);
      }
      const moving = Math.abs(tx - x) + Math.abs(ty - y) > 0.4;
      frame = moving ? requestAnimationFrame(paint) : 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!root.dataset.light) {
        root.dataset.light = "on";
        x = tx;
        y = ty;
      }
      if (!frame) frame = requestAnimationFrame(paint);
    };
    root.addEventListener("pointermove", move);
    return () => {
      ro.disconnect();
      root.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={s.front}>
      {lens && (
        <svg className={s.defs} aria-hidden="true">
          <filter
            id={lensId}
            x="0"
            y="0"
            width={lens.w}
            height={lens.h}
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={lensMap(lens.w, lens.h)}
              x="0"
              y="0"
              width={lens.w}
              height={lens.h}
              result="map"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale="150"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      )}
      <ul
        ref={row}
        className={s.cards}
        style={lens ? ({ "--lens": `url(#${lensId})` } as CSSProperties) : undefined}
      >
        {plans.map((plan) => (
          <li key={plan.name} className={s.card} data-main={plan.main || undefined}>
            <span className={s.pane} aria-hidden="true" />
            <span className={s.rim} aria-hidden="true" />
            <span className={s.edge} aria-hidden="true" />
            <div className={s.top}>
              <h3 className={s.name}>{plan.name}</h3>
              <Price amount={yearly ? plan.yearly : plan.monthly} />
            </div>
            <ul className={s.features}>
              {plan.features.map((f) => (
                <li key={f}>
                  <span className={s.check}>
                    <Check aria-hidden="true" />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <a href={`#${plan.name.toLowerCase()}`} className={s.cta}>
              {plan.cta}
            </a>
          </li>
        ))}
      </ul>
      <div className={s.billing}>
        <button
          type="button"
          role="switch"
          aria-checked={yearly}
          className={s.switch}
          onClick={() => setYearly((v) => !v)}
        >
          <span className={s.track} aria-hidden="true">
            <span className={s.thumb} />
          </span>
          Billed yearly
        </button>
        <span className={s.saving} data-on={yearly || undefined}>
          Two months free
        </span>
      </div>
    </div>
  );
}
