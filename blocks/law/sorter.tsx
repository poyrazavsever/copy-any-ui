"use client";

import { useEffect, useRef } from "react";
import s from "./law.module.css";

const folders = [
  { name: "Home", lines: ["Leases and deposits", "Buying and selling", "Fences, walls, drains"] },
  { name: "Family", lines: ["Wills and probate", "Separation", "Power of attorney"] },
  { name: "Work", lines: ["Dismissal letters", "Contracts to sign", "Wages held back"] },
  { name: "Business", lines: ["Unpaid invoices", "Partners falling out", "Shop leases"] },
];

/** [title, folder, x, y, turn]: where each sheet lies in the messy pile, from the pile’s middle. */
const sheets: [string, number, number, number, number][] = [
  ["Notice to quit", 0, -3.1, 0.25, -17],
  ["Payslip", 2, 2.7, -0.25, 14],
  ["Last will", 1, -1.9, -0.35, 9],
  ["Invoice, third copy", 3, 1.5, 0.35, -11],
  ["Deposit slip", 0, 3.5, 0.3, 23],
  ["Partnership deed", 3, -0.9, 0.4, 19],
  ["Letter from the bank", 1, 0.5, -0.4, -7],
  ["Final warning", 2, -2.5, 0.05, 31],
  ["Party wall award", 0, 0.9, 0.15, 12],
  ["Shop lease", 3, 2.2, 0.1, -24],
  ["Power of attorney", 1, -1.2, 0, -13],
  ["New contract", 2, 0, 0.05, 4],
];

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function Sorter() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = track.current;
    const box = stage.current;
    if (!root || !box) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const cards = [...box.querySelectorAll<HTMLElement>("[data-sheet]")];
    const slots = [...box.querySelectorAll<HTMLElement>("[data-folder]")];
    let raf = 0;
    let home: { x: number; y: number; r: number }[] = [];
    let mess: { x: number; y: number }[] = [];

    const measure = () => {
      const w = cards[0].offsetWidth;
      const h = cards[0].offsetHeight;
      const base = box.querySelector("ul")?.offsetTop ?? 0;
      const spread = Math.min(w * 0.98, (box.clientWidth - w * 1.25) / 7);
      const count = [0, 0, 0, 0];
      home = sheets.map(([, f]) => {
        const n = count[f]++;
        const slot = slots[f];
        return {
          x: slot.offsetLeft + slot.offsetWidth / 2 - w / 2 + (n - 1) * slot.offsetWidth * 0.13,
          y: base + slot.offsetTop - h * (0.62 - n * 0.16),
          r: (n - 1) * 3.5,
        };
      });
      mess = sheets.map(([, , x, y]) => ({
        x: box.clientWidth / 2 - w / 2 + x * spread,
        y: Math.max(0, (base - h) / 2 - 12) + y * h * 0.55,
      }));
    };

    const paint = () => {
      raf = 0;
      const r = root.getBoundingClientRect();
      const p = calm.matches
        ? 1
        : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      cards.forEach((card, i) => {
        const t = ease(Math.min(1, Math.max(0, (p * 1.12 - (i / cards.length) * 0.62) / 0.36)));
        const a = mess[i];
        const b = home[i];
        const lift = Math.sin(t * Math.PI) * 46;
        const x = a.x + (b.x - a.x) * t;
        const y = a.y + (b.y - a.y) * t - lift;
        const turn = sheets[i][4] * (1 - t) + b.r * t;
        card.style.visibility = "visible";
        card.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(2)}deg)`;
      });
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const size = new ResizeObserver(() => {
      measure();
      queue();
    });
    size.observe(box);
    addEventListener("scroll", queue, { passive: true });
    calm.addEventListener("change", queue);
    return () => {
      size.disconnect();
      removeEventListener("scroll", queue);
      calm.removeEventListener("change", queue);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={track} className={s.sorter} id="handle" aria-labelledby="handle-title">
      <div className={s.pin}>
        <div className={s.sorterHead}>
          <h2 id="handle-title">Shoeboxes welcome</h2>
          <p>
            Carrier bags too, and blurry photographs of envelopes. Sorting is part of the job, and
            we start there.
          </p>
        </div>
        <div ref={stage} className={s.stage}>
          {sheets.map(([title]) => (
            <div key={title} data-sheet className={s.sheetCard} aria-hidden="true">
              {title}
            </div>
          ))}
          <ul>
            {folders.map((f) => (
              <li key={f.name} data-folder className={s.folder}>
                <div className={s.front}>
                  <h3>{f.name}</h3>
                  {f.lines.map((l) => (
                    <p key={l}>{l}</p>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
