"use client";

import { useState } from "react";
import s from "./backpack-shop.module.css";
import { SIZES, sizeFor } from "./data";
import { useShop } from "./shop";

const PER_CM = 5.4;
const NECK = 158;

/** Somebody's back, seen from behind. Only the length between neck and hips changes. */
function Back({ cm, fit }: { cm: number; fit: number }) {
  const hip = NECK + cm * PER_CM;
  const foot = NECK + fit * PER_CM;
  return (
    <svg
      viewBox="0 0 560 620"
      role="img"
      aria-label={`A back ${cm} centimetres long, with the bag`}
    >
      <g fill="none" stroke="var(--page-body)" strokeWidth="46" strokeLinecap="round">
        <path d={`M170 212C146 250 130 ${hip - 90} 127 ${hip - 10}L130 ${hip + 84}`} />
        <path d={`M390 212C414 250 430 ${hip - 90} 433 ${hip - 10}L430 ${hip + 84}`} />
      </g>
      <path
        d={`M246 96V146C244 168 206 172 178 184C156 192 148 206 154 226C178 250 195 290 192 ${hip - 60}C188 ${hip - 30} 176 ${hip - 6} 172 ${hip + 40}L166 640H394L388 ${hip + 40}C384 ${hip - 6} 372 ${hip - 30} 368 ${hip - 60}C365 290 382 250 406 226C412 206 404 192 382 184C354 172 316 168 314 146V96Z`}
        fill="var(--page-body)"
      />
      <path
        d={`M172 ${hip + 40}L166 640H394L388 ${hip + 40}C386 ${hip + 18} 380 ${hip + 2} 376 ${hip - 12}H184C180 ${hip + 2} 174 ${hip + 18} 172 ${hip + 40}Z`}
        fill="var(--page-body-deep)"
      />
      <path d={`M280 ${hip + 70}V640`} stroke="var(--page-body)" strokeWidth="5" />
      <path
        d="M232 78C226 76 224 88 230 98C234 104 238 102 238 98M328 78C334 76 336 88 330 98C326 104 322 102 322 98"
        fill="var(--page-body)"
      />
      <path
        d="M234 82C230 36 250 16 280 16S330 36 326 82C325 104 318 120 304 126Q280 132 256 126C242 120 235 104 234 82Z"
        fill="var(--page-fg)"
      />
      <g className={s.worn}>
        <path
          d={`M214 190Q280 202 346 190Q362 ${foot - 120} 360 ${foot - 4}Q360 ${foot + 22} 334 ${foot + 22}H226Q200 ${foot + 22} 200 ${foot - 4}Q198 ${foot - 120} 214 190Z`}
          fill="var(--cloth)"
          fillOpacity="0.55"
          stroke="var(--cloth-deep)"
          strokeWidth="4"
        />
      </g>
      <g stroke="var(--page-fg)" strokeWidth="3">
        <path d={`M280 ${NECK}V${hip}`} />
        <path d={`M262 ${NECK}H298M262 ${hip}H298`} strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function Size() {
  const { size, setSize } = useShop();
  const [cm, setCm] = useState(47);
  const fit = SIZES.find((x) => x.id === size)?.fit ?? 47;

  const measure = (n: number) => {
    setCm(n);
    setSize(sizeFor(n));
  };

  return (
    <section className={s.size} id="size" aria-labelledby="size-title">
      <div className={s.back}>
        <Back cm={cm} fit={fit} />
      </div>
      <div className={s.sizeText}>
        <h2 id="size-title">Measure your back, not your height</h2>
        <p>
          Tip your head forward and find the bump at the base of your neck. Measure down your spine
          to the line between the tops of your hips.
        </p>
        <label className={s.slider}>
          <span>
            My back is <output>{cm} cm</output>
          </span>
          <input
            type="range"
            min={40}
            max={55}
            value={cm}
            aria-valuetext={`${cm} centimetres, size ${sizeFor(cm)}`}
            onChange={(e) => measure(Number(e.target.value))}
          />
        </label>
        <fieldset className={s.sizes}>
          <legend className={s.srOnly}>Size</legend>
          {SIZES.map((x) => (
            <label key={x.id}>
              <input
                type="radio"
                name="size"
                checked={size === x.id}
                onChange={() => measure(x.fit)}
              />
              <span>
                <b>{x.id}</b>
                {x.from} to {x.to} cm
              </span>
            </label>
          ))}
        </fieldset>
        <p className={s.small}>All three hold the same 32 litres. Only the harness moves.</p>
      </div>
    </section>
  );
}
