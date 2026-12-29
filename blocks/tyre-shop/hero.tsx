"use client";

import { ChevronDown } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useShop } from "./shop-context";
import { label, profilesFor, rimMm, rimsFor, type Size, tallMm, wallMm, widths } from "./sizes";
import s from "./tyre-shop.module.css";
import { FrontView, type Part, SideView } from "./wheel";

/** Glides from the drawn size to the chosen one; a new choice starts from wherever it is. */
function useGlide(target: Size) {
  const [now, setNow] = useState(target);
  const live = useRef(target);
  useEffect(() => {
    const from = live.current;
    if (from.width === target.width && from.profile === target.profile && from.rim === target.rim)
      return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;
    const step = (t: number) => {
      const k = still ? 1 : Math.min(1, Math.max(0, (t - start) / 620));
      // Ends with a small settle, like rubber taking the weight.
      const e = k === 1 ? 1 : 1 - Math.exp(-6.5 * k) * Math.cos(k * 7.2);
      const mix = (a: number, b: number) => a + (b - a) * e;
      const next = {
        width: mix(from.width, target.width),
        profile: mix(from.profile, target.profile),
        rim: mix(from.rim, target.rim),
      };
      live.current = next;
      setNow(next);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return now;
}

export function Hero() {
  const { size, setSize } = useShop();
  const [part, setPart] = useState<Part>(null);
  const drawn = useGlide(size);
  const tall = tallMm(drawn);
  const wall = Math.round(wallMm(size));
  const rim = Math.round(rimMm(size));

  const fields: { id: "width" | "profile" | "rim"; name: string; list: number[]; text: string }[] =
    [
      {
        id: "width",
        name: "Width",
        list: widths,
        text: `${size.width} mm across the tyre, side wall to side wall.`,
      },
      {
        id: "profile",
        name: "Profile",
        list: profilesFor(size.width),
        text: `The side wall is ${size.profile}% of the width, so ${wall} mm tall.`,
      },
      {
        id: "rim",
        name: "Rim",
        list: rimsFor(size.width, size.profile),
        text: `Sits on a ${size.rim} inch wheel, ${rim} mm across.`,
      },
    ];

  const wallClass = part === "profile" ? s.on : undefined;

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.heroTop}>
        <div className={s.pitch}>
          <h1 id="hero-title">What does your tyre say?</h1>
          <p>
            Three numbers on the side wall decide what fits. Set them below and see what four cost,
            fitted at our bay in Hatherwick.
          </p>
          <a className={s.button} href="#tyres">
            See what fits
          </a>
        </div>

        <div
          className={s.stage}
          role="img"
          aria-label={`A ${label(size)} tyre from the side and from the front, ${Math.round(tallMm(size))} mm tall`}
          style={{ "--d": tall.toFixed(2), "--w": drawn.width.toFixed(2) } as CSSProperties}
        >
          <div className={s.roll}>
            <div className={s.spin}>
              <SideView R={tall / 2} r={rimMm(drawn) / 2} size={size} part={part} />
            </div>
          </div>
          <div className={s.ladder}>
            <span className={wallClass} style={{ flexGrow: wallMm(drawn) }}>
              {wall} mm
            </span>
            <span className={part === "rim" ? s.on : undefined} style={{ flexGrow: rimMm(drawn) }}>
              {rim} mm
            </span>
            <span className={wallClass} style={{ flexGrow: wallMm(drawn) }}>
              {wall} mm
            </span>
          </div>
          <div className={s.front}>
            <span className={part === "width" ? s.on : undefined}>{size.width} mm</span>
            <FrontView w={drawn.width} R={tall / 2} />
          </div>
        </div>
      </div>

      <div className={s.floor}>
        <fieldset className={s.numbers}>
          <legend className={s.hidden}>Your tyre size</legend>
          {fields.map((f) => (
            <div
              key={f.id}
              className={s.number}
              onPointerEnter={() => setPart(f.id)}
              onPointerLeave={() => setPart(null)}
            >
              <label htmlFor={`size-${f.id}`}>{f.name}</label>
              <div className={s.pick}>
                <select
                  id={`size-${f.id}`}
                  value={size[f.id]}
                  aria-describedby={`about-${f.id}`}
                  onFocus={() => setPart(f.id)}
                  onBlur={() => setPart(null)}
                  onChange={(e) => setSize({ [f.id]: Number(e.target.value) })}
                >
                  {f.list.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" size={26} strokeWidth={2.5} />
              </div>
              <p id={`about-${f.id}`}>{f.text}</p>
            </div>
          ))}
        </fieldset>
      </div>
    </section>
  );
}
