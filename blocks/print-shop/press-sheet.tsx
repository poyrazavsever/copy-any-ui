"use client";

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { INKS, type Ink } from "./art";
import { PRODUCTS, type ProductId } from "./data";
import { useOrder } from "./order";
import s from "./print-shop.module.css";

/** SRA3, the sheet the press takes, in mm. */
const W = 450;
const H = 320;
const BLEED = 3;

type Spec = { product: ProductId; tone: string; finish: string };

const useIsoEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** How far each plate is out at first: x and y in per cent of the sheet, then degrees. */
const ERROR: Record<Ink, [number, number, number]> = {
  c: [-4.2, 2.6, -1.1],
  m: [3.6, -3.4, 0.9],
  y: [-2.4, -4.6, 0.7],
  k: [4.4, 3.8, -0.6],
};
const off = (ink: Ink, amount: number) => {
  const [x, y, r] = ERROR[ink];
  return `translate(${x * amount}%, ${y * amount}%) rotate(${r * amount}deg)`;
};

function cells(product: ProductId) {
  const { cell, cols, rows, art } = PRODUCTS[product];
  const [w, h] = cell;
  const left = (W - w * cols) / 2;
  const top = (H - h * rows) / 2;
  return Array.from({ length: cols * rows }, (_, i) => ({
    id: `${i % cols}-${Math.floor(i / cols)}`,
    x: left + (i % cols) * w,
    y: top + Math.floor(i / cols) * h,
    w,
    h,
    art: art[i % art.length],
  }));
}

function Sheet({ spec, ref }: { spec: Spec; ref?: React.Ref<HTMLDivElement> }) {
  const all = cells(spec.product);
  const { cols } = PRODUCTS[spec.product];
  const first = all[0];
  const last = all[all.length - 1];
  const xs = all.slice(0, cols).flatMap((c) => [c.x + BLEED, c.x + c.w - BLEED]);
  const ys = all.filter((_, i) => i % cols === 0).flatMap((c) => [c.y + BLEED, c.y + c.h - BLEED]);
  const marks =
    xs.map((x) => `M${x} ${first.y - 5}v4M${x} ${last.y + last.h + 1}v4`).join("") +
    ys.map((y) => `M${first.x - 5} ${y}h4M${last.x + last.w + 1} ${y}h4`).join("");
  const fold = spec.finish === "Folded once" || spec.product === "booklets";

  return (
    <div ref={ref} className={s.sheet} style={{ "--tone": spec.tone } as CSSProperties}>
      {INKS.map((ink, i) => (
        <svg key={ink} data-ink={ink} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          {all.map((c) => (
            <use
              key={c.id}
              href={`#print-${c.art}-${ink}`}
              x={c.x}
              y={c.y}
              width={c.w}
              height={c.h}
            />
          ))}
          {/* Every plate prints the same target; when they agree it turns into one sharp cross. */}
          <path
            d="M443 160h6M446 157v6M444 160a2 2 0 1 0 4 0a2 2 0 1 0-4 0M1 160h0"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.6"
          />
          <path d={`M1.5 ${20 + i * 5}h4v5h-4Z`} />
          {ink === "k" && <path d={marks} fill="none" stroke="currentColor" strokeWidth="0.5" />}
        </svg>
      ))}
      <svg className={s.cuts} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {all.map((c) => (
          <rect
            key={c.id}
            x={c.x + BLEED}
            y={c.y + BLEED}
            width={c.w - BLEED * 2}
            height={c.h - BLEED * 2}
            rx={spec.finish === "Round corners" ? 6 : 0}
          />
        ))}
        {fold &&
          all.map((c) => (
            <path
              key={c.id}
              d={`M${c.x + c.w / 2} ${c.y + BLEED}v${c.h - 6}`}
              strokeDasharray="4 3"
            />
          ))}
      </svg>
    </div>
  );
}

export function PressSheet() {
  const { order, q } = useOrder();
  const spec: Spec = { product: order.product, tone: q.paper.tone, finish: q.finish.name };
  const key = [order.product, order.paper, order.finish, order.step, order.side].join();

  // The sheet on top and the one it lands on.
  const [pile, setPile] = useState({ key, top: spec, under: spec });
  if (pile.key !== key) setPile({ key, top: spec, under: pile.top });

  const top = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const turn = useRef(0);
  const shown = useRef(key);

  const run = useCallback(async (sheets: number) => {
    const sheet = top.current;
    const below = under.current;
    if (!sheet || !below || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    turn.current += 1;
    const mine = turn.current;
    const plates = (el: HTMLElement) => [...el.querySelectorAll<SVGElement>("[data-ink]")];
    const settle = (el: HTMLElement, amount: number) => {
      for (const p of plates(el)) {
        p.style.transform = amount ? off(p.dataset.ink as Ink, amount) : "";
      }
    };
    for (const a of sheet.getAnimations({ subtree: true })) a.cancel();
    settle(below, 0);

    const travel = `translateX(${-(sheet.getBoundingClientRect().right + 24)}px)`;
    for (let i = 0; i < sheets; i++) {
      const final = i === sheets - 1;
      const error = final ? 1 : 1.5 - i * 0.7;
      settle(sheet, final ? 0 : error);
      const slide = sheet.animate([{ transform: travel }, { transform: "none" }], {
        duration: final ? 620 : 440,
        easing: "cubic-bezier(0.2, 0.75, 0.25, 1)",
      });
      const parts = [slide];
      if (final) {
        plates(sheet).forEach((p, n) => {
          const ink = p.dataset.ink as Ink;
          parts.push(
            p.animate(
              [
                { transform: off(ink, error), easing: "cubic-bezier(0.5, 0, 0.15, 1)" },
                { transform: off(ink, -0.07), offset: 0.72, easing: "ease-in-out" },
                { transform: "none" },
              ],
              { duration: 620, delay: 380 + n * 130, fill: "backwards" },
            ),
          );
        });
      }
      try {
        await Promise.all(parts.map((a) => a.finished));
      } catch {
        return;
      }
      if (turn.current !== mine) return;
      settle(below, final ? 0 : error);
    }
    setPile((p) => ({ ...p, under: p.top }));
  }, []);

  // A choice prints one new sheet.
  useIsoEffect(() => {
    if (shown.current === key) return;
    shown.current = key;
    run(1);
  }, [key, run]);

  // The page opens on a finished sheet, then the press runs three more.
  useEffect(() => {
    const t = setTimeout(() => {
      if (scrollY < 300 && turn.current === 0) run(3);
    }, 900);
    return () => clearTimeout(t);
  }, [run]);

  const { p, up, sheets, spare, step } = q;
  const booklet = order.product === "booklets";
  return (
    <figure className={s.press}>
      <div
        className={s.pile}
        role="img"
        aria-label={`Press sheet, 450 by 320 millimetres, with ${booklet ? "four booklet pages" : `${up} ${up === 1 ? p.one : p.many}`} laid out on it`}
      >
        <Sheet ref={under} spec={pile.under} />
        <Sheet ref={top} spec={pile.top} />
      </div>
      <figcaption>
        <p>
          <b>{booklet ? "4 pages a side" : `${up} to a sheet`}</b>, {sheets}{" "}
          {sheets === 1 ? "sheet" : "sheets"} for {step.amount}.{" "}
          {spare > 0 && `${spare} spare ${spare === 1 ? p.one : p.many} in the box.`}
        </p>
        <button type="button" onClick={() => run(3)}>
          Run the press
        </button>
      </figcaption>
    </figure>
  );
}
