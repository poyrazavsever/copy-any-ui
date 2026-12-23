"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import s from "./founder-letter.module.css";
import { light, type Piece, pour } from "./wax";

const SIZE = 380;
const pieces: Piece[] = ["whole", "top", "bottom"];

/** Where the crumbs fly when the wax breaks: x, y, turn, size. */
const crumbs = [
  [-96, 34, 200, 7],
  [-58, 62, -140, 5],
  [-22, 48, 260, 9],
  [18, 70, -220, 6],
  [52, 40, 180, 8],
  [92, 58, -260, 5],
  [74, -26, 150, 4],
];

/** The nib goes up and down as it moves along, so the ink appears stroke by stroke. */
const nib = `M-6 70${Array.from({ length: 30 }, (_, i) => `L${i * 10 + 6} ${i % 2 ? 84 : 6}`).join("")}`;

type Props = {
  monogram: string;
  signature: string;
  post: string;
  top: ReactNode;
  middle: ReactNode;
  bottom: ReactNode;
};

export function Letter({ monogram, signature, post, top, middle, bottom }: Props) {
  const [open, setOpen] = useState(false);
  const [poured, setPoured] = useState(false);
  const seal = useRef<HTMLButtonElement>(null);
  const isOpen = useRef(false);
  isOpen.current = open;

  useEffect(() => {
    const el = seal.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(el);
    const ctxs = [...el.querySelectorAll("canvas")].map((c) => c.getContext("2d"));
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!probe) return;
    probe.fillStyle = css.getPropertyValue("--sec-accent").trim();
    probe.fillRect(0, 0, 1, 1);
    const wax = [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3);

    let gone = false;
    let raf = 0;
    let fields: ReturnType<typeof pour>[] = [];
    const at = { x: -0.62, y: -0.78 };
    const to = { ...at };
    const paint = (all: boolean) => {
      fields.forEach((f, i) => {
        const ctx = ctxs[i];
        if (ctx && (all || i > 0 === isOpen.current)) light(ctx, f, at.x, at.y, wax);
      });
    };
    const frame = () => {
      at.x += (to.x - at.x) * 0.12;
      at.y += (to.y - at.y) * 0.12;
      const near = Math.abs(to.x - at.x) + Math.abs(to.y - at.y) < 0.004;
      paint(near);
      raf = near ? 0 : requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !fields.length) return;
      const b = el.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight) return;
      // The light stays up and to the left, and leans towards the cursor.
      to.x = -0.45 + 0.75 * Math.tanh((e.clientX - b.left - b.width / 2) / 420);
      to.y = -0.62 + 0.5 * Math.tanh((e.clientY - b.top - b.height / 2) / 420);
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const family = css.fontFamily;
    document.fonts.load(`500 100px ${family}`, monogram).finally(() => {
      if (gone) return;
      fields = pieces.map((p) => pour(SIZE, p, monogram, family));
      paint(true);
      setPoured(true);
    });
    if (!still) window.addEventListener("pointermove", move, { passive: true });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, [monogram]);

  const toggle = () => {
    if (!open && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const bits = seal.current?.querySelectorAll("i") ?? [];
      bits.forEach((bit, i) => {
        const [x, y, turn] = crumbs[i];
        bit.animate(
          [
            { opacity: 1, transform: `translate(${x * 0.35}px, 0)` },
            {
              opacity: 1,
              transform: `translate(${x * 0.8}px, ${y * 0.2 - 26}px) rotate(${turn * 0.6}deg)`,
              offset: 0.4,
              easing: "cubic-bezier(0.5, 0, 0.9, 0.6)",
            },
            { opacity: 1, transform: `translate(${x}px, ${y}px) rotate(${turn}deg)`, offset: 0.8 },
            { opacity: 0, transform: `translate(${x}px, ${y}px) rotate(${turn}deg)` },
          ],
          { duration: 900, easing: "cubic-bezier(0.1, 0.7, 0.4, 1)" },
        );
      });
    }
    setOpen(!open);
  };

  return (
    <div className={s.packet} data-open={open || undefined}>
      <article className={s.letter}>
        <div className={`${s.panel} ${s.top}`}>{top}</div>
        <div className={`${s.panel} ${s.middle}`}>{middle}</div>
        <div className={s.flap}>
          <div className={`${s.panel} ${s.front}`}>
            {bottom}
            <p className={s.thanks}>With thanks,</p>
            <svg className={s.signature} viewBox="0 0 260 92" role="img" aria-label={signature}>
              <mask
                id="letter-ink"
                maskUnits="userSpaceOnUse"
                x="-20"
                y="-20"
                width="320"
                height="140"
              >
                <path d={nib} pathLength={1} />
              </mask>
              <text x="8" y="66" mask="url(#letter-ink)">
                {signature}
              </text>
            </svg>
            <p className={s.role}>{post}</p>
          </div>
          <div className={s.back} aria-hidden="true">
            <span>To be opened by hand</span>
          </div>
        </div>
      </article>

      <button
        ref={seal}
        type="button"
        className={s.seal}
        data-poured={poured || undefined}
        aria-expanded={open}
        aria-label={
          open ? "Fold the letter and seal it again" : "Break the seal and open the letter"
        }
        onClick={toggle}
      >
        {pieces.map((p) => (
          <canvas key={p} className={s[`${p}Wax`]} width={SIZE} height={SIZE} />
        ))}
        {crumbs.map(([x, , , size]) => (
          <i key={x} style={{ width: size, height: size }} />
        ))}
      </button>
    </div>
  );
}
