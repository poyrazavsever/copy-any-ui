"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./plumber.module.css";

type Piece = {
  key: string;
  kind: "pV" | "pH" | "cV" | "vH" | "eTL" | "eBR" | "eTR" | "glass";
  x: number;
  y: number;
  w: number;
  h: number;
  /** The page height at which this piece gets laid. */
  at: number;
};

/**
 * One copper pipe down the page. It is measured from the marks in the page (data-pipe) and put together
 * from rendered pieces: straights, elbows, collars, valves and two sight glasses where you see the water.
 */
export function Pipe() {
  const ref = useRef<HTMLDivElement>(null);
  const [pieces, setPieces] = useState<Piece[]>([]);

  useEffect(() => {
    const root = ref.current?.parentElement;
    if (!root) return;
    const build = () => {
      const box = root.getBoundingClientRect();
      const mark = (n: string) =>
        [...root.querySelectorAll(`[data-pipe="${n}"]`)].map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left - box.left + r.width / 2, y: r.top - box.top, h: r.height };
        });
      const [start] = mark("start");
      const [jobs] = mark("jobs");
      const [line] = mark("line");
      const [about] = mark("about");
      const [valve] = mark("valve");
      if (!start || !jobs || !line || !about || !valve) return;

      const wide = box.width > 900;
      const d = wide ? 27 : 13;
      const u = d / 0.6;
      const tile = 2.4 * u;
      const right = wide ? Math.min(box.width - 40, box.width / 2 + 668) : box.width - 13;
      const left = box.width - right;
      const yv = valve.y + valve.h / 2;
      const list: Piece[] = [];
      const at = (kind: Piece["kind"], x: number, y: number, w: number, h: number, when = y) => {
        // Whole pixels, so that neighbours meet without a hairline or a double shadow.
        const [l, t] = [Math.round(x - w / 2), Math.round(y - h / 2)];
        const [r, b] = [Math.round(x + w / 2), Math.round(y + h / 2)];
        list.push({ key: `${kind}${list.length}`, kind, x: l, y: t, w: r - l, h: b - t, at: when });
      };

      const down = (x: number, from: number, to: number, glassAt?: number) => {
        const glass = wide ? 190 : 120;
        const cuts = glassAt ? [glassAt - glass / 2, glassAt + glass / 2] : [];
        let y = from;
        const straight = (end: number) => {
          const n = Math.max(1, Math.round((end - y) / 420));
          const len = (end - y) / n;
          for (let i = 0; i < n; i++) {
            at("pV", x, y + len / 2, tile, len, y);
            if (i) at("cV", x, y, tile, tile / 2);
            y += len;
          }
        };
        if (cuts.length) {
          straight(cuts[0]);
          at("glass", x, (cuts[0] + cuts[1]) / 2, d * 1.12, glass, cuts[0]);
          at("cV", x, cuts[0], tile, tile / 2);
          y = cuts[1];
        }
        straight(to);
        if (cuts.length) at("cV", x, cuts[1], tile, tile / 2);
      };
      const across = (y: number, from: number, to: number, stops: number[]) => {
        const dir = Math.sign(to - from);
        const when = (x: number) => y - 130 + (Math.abs(x - from) / Math.abs(to - from)) * 260;
        // A valve brings its own short length of pipe, so the straights stop at its edges.
        const half = 1.7 * u;
        let a = from;
        for (const x of [...stops].sort((p, q) => dir * (p - q))) {
          at("pH", (a + x - dir * half) / 2, y, Math.abs(x - dir * half - a), tile, when(a));
          at("vH", x, y, 3.4 * u, 3.4 * u, when(x));
          a = x + dir * half;
        }
        at("pH", (a + to) / 2, y, Math.abs(to - a), tile, when(a));
      };

      down(right, start.y, line.y - tile / 2, jobs.y + jobs.h / 2);
      at("cV", right, start.y + tile / 4, tile, tile / 2);
      at("eTL", right, line.y, tile, tile, line.y - 150);
      across(
        line.y,
        right - tile / 2,
        left + tile / 2,
        wide ? mark("step").map((m) => m.x) : [box.width / 2],
      );
      at("eBR", left, line.y, tile, tile, line.y + 140);
      down(left, line.y + tile / 2, yv - tile / 2, about.y + about.h / 2);
      at("eTR", left, yv, tile, tile);
      if (valve.x - left > tile) across(yv, left + tile / 2, valve.x, []);
      setPieces(list);
    };
    const size = new ResizeObserver(build);
    size.observe(root);
    return () => size.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !pieces.length) return;
    // Everything is in place until the first scroll. Only then is the part below the screen taken up,
    // to be laid piece by piece. With reduced motion it simply stays.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let started = false;
    const lay = () => {
      raf = 0;
      const y = innerHeight * 0.8 - el.getBoundingClientRect().top;
      pieces.forEach((p, i) => {
        const node = el.children[i];
        if (p.at < y) node?.setAttribute("data-laid", "");
        else if (!started && p.at > y + innerHeight * 0.2) node?.removeAttribute("data-laid");
      });
      started = true;
    };
    const kick = () => {
      raf ||= requestAnimationFrame(lay);
    };
    if (scrollY > 0) kick();
    addEventListener("scroll", kick, { passive: true });
    return () => {
      removeEventListener("scroll", kick);
      cancelAnimationFrame(raf);
    };
  }, [pieces]);

  return (
    <div ref={ref} className={s.pipe} aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.key}
          className={p.kind === "glass" ? s.glass : s.piece}
          data-kind={p.kind}
          data-laid=""
          style={
            {
              left: p.x,
              top: p.y,
              width: p.w,
              height: p.h,
              backgroundImage:
                p.kind === "glass" ? undefined : `url(/blocks/plumber/${p.kind}.webp)`,
            } as CSSProperties
          }
        >
          {p.kind === "glass" ? <i className={s.water} /> : null}
        </span>
      ))}
    </div>
  );
}
