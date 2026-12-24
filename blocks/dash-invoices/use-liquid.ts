"use client";

import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef } from "react";

type Spring = { x: number; v: number; to: number };
type Edges = { a: Spring; b: Spring };

const spring = (): Spring => ({ x: 0, v: 0, to: 0 });
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The front edge is pulled hard and the back edge follows, so a moving shape stretches. */
function pull(e: Edges, dt: number) {
  const down = e.a.to + e.b.to > e.a.x + e.b.x;
  for (const s of [e.a, e.b]) {
    const front = (s === e.b) === down;
    const k = front ? 330 : 150;
    const damp = front ? 27 : 21;
    s.v += ((s.to - s.x) * k - s.v * damp) * dt;
    s.x += s.v * dt;
  }
}
const moving = (e: Edges) =>
  [e.a, e.b].some((s) => Math.abs(s.to - s.x) > 0.1 || Math.abs(s.v) > 2);
const settle = (e: Edges) => {
  for (const s of [e.a, e.b]) {
    s.x = s.to;
    s.v = 0;
  }
};
const aim = (e: Edges, a: number, b: number) => {
  e.a.to = a;
  e.b.to = b;
};

/** White sheet with a bay in its top edge that holds the open filter. */
function sheetPath(w: number, h: number, a: number, b: number, depth: number) {
  const r = 30;
  const c = 24;
  // Close to an edge the outer corner and the lip of the bay share the room that is left.
  const [left, right] = [clamp(a, 0, 50), clamp(w - b, 0, 50)];
  const [r1, l1, r2, l2] = [left * 0.6, left * 0.4, right * 0.6, right * 0.4];
  return [
    `M${r1} 0H${a - l1}C${a - l1 * 0.35} 0 ${a} ${l1 * 0.35} ${a} ${l1}`,
    `V${depth - c}Q${a} ${depth} ${a + c} ${depth}H${b - c}Q${b} ${depth} ${b} ${depth - c}`,
    `V${l2}C${b} ${l2 * 0.35} ${b + l2 * 0.35} 0 ${b + l2} 0H${w - r2}Q${w} 0 ${w} ${r2}`,
    `V${h - r}Q${w} ${h} ${w - r} ${h}H${r}Q0 ${h} 0 ${h - r}V${r1}Q0 0 ${r1} 0Z`,
  ].join("");
}

/**
 * Dark panel from (left, top) to (right, bottom) with a tab reaching out of one side to the
 * chosen row, from a to b. The joints shrink to nothing when the tab meets a corner.
 */
function panelPath(
  p: { l: number; t: number; r: number; b: number },
  a: number,
  b: number,
  reach: number,
  up: boolean,
) {
  const R = 26;
  const F = 20;
  // Worked out for a tab on the left, then turned for one on top.
  const [near, start, far, end] = up ? [p.t, p.l, p.b, p.r] : [p.l, p.t, p.r, p.b];
  const lo = Math.max(a, start);
  const hi = Math.min(b, end);
  const pt = (x: number, y: number) =>
    up ? `${y.toFixed(2)} ${x.toFixed(2)}` : `${x.toFixed(2)} ${y.toFixed(2)}`;
  const g1 = clamp((lo - start) / 2, 0, 1e4);
  const g2 = clamp((end - hi) / 2, 0, 1e4);
  const r1 = Math.min(R, g1);
  const f1 = Math.min(F, g1);
  const r2 = Math.min(R, g2);
  const f2 = Math.min(F, g2);
  const tip = clamp((hi - lo) / 2, 0, 22);
  const x = near - reach;
  return [
    `M${pt(near + r1, start)}`,
    `L${pt(far - R, start)}Q${pt(far, start)} ${pt(far, start + R)}`,
    `L${pt(far, end - R)}Q${pt(far, end)} ${pt(far - R, end)}`,
    `L${pt(near + r2, end)}Q${pt(near, end)} ${pt(near, end - r2)}`,
    `L${pt(near, hi + f2)}Q${pt(near, hi)} ${pt(near - f2, hi)}`,
    `L${pt(x + tip, hi)}Q${pt(x, hi)} ${pt(x, hi - tip)}`,
    `L${pt(x, lo + tip)}Q${pt(x, lo)} ${pt(x + tip, lo)}`,
    `L${pt(near - f1, lo)}Q${pt(near, lo)} ${pt(near, lo - f1)}`,
    `L${pt(near, start + r1)}Q${pt(near, start)} ${pt(near + r1, start)}Z`,
  ].join("");
}

export type LiquidParts = {
  box: RefObject<HTMLDivElement | null>;
  svg: RefObject<SVGSVGElement | null>;
  sheet: RefObject<SVGPathElement | null>;
  pill: RefObject<SVGRectElement | null>;
  panel: RefObject<SVGPathElement | null>;
  rows: RefObject<HTMLDivElement | null>;
  copy: RefObject<HTMLDivElement | null>;
  detail: RefObject<HTMLDivElement | null>;
  scroller: RefObject<HTMLDivElement | null>;
};

/** Draws both liquid shapes and moves them to the chosen row and the open filter. */
export function useLiquid(parts: LiquidParts, row: string, filter: string, count: number) {
  const tab = useRef<Edges>({ a: spring(), b: spring() });
  const bay = useRef<Edges>({ a: spring(), b: spring() });
  const frame = useRef(0);
  const ready = useRef(false);
  const refs = useRef(parts);

  const draw = useCallback(() => {
    const { box, svg, sheet, pill, panel, rows, copy, detail, scroller } = refs.current;
    if (!box.current || !rows.current || !detail.current || !scroller.current) return;
    const o = box.current.getBoundingClientRect();
    const d = detail.current.getBoundingClientRect();
    const list = rows.current.getBoundingClientRect();
    const up = getComputedStyle(box.current).getPropertyValue("--stacked").trim() === "1";
    svg.current?.setAttribute("viewBox", `0 0 ${o.width} ${o.height}`);

    const n = bay.current;
    const rush = Math.abs(n.a.v + n.b.v) / 2;
    const depth = 60 - Math.min(12, rush / 90);
    sheet.current?.setAttribute("d", sheetPath(o.width, o.height, n.a.x, n.b.x, depth));
    const tall = 44 - Math.min(10, rush / 110);
    pill.current?.setAttribute("x", `${n.a.x + 8}`);
    pill.current?.setAttribute("y", `${(depth - 8 - tall).toFixed(2)}`);
    pill.current?.setAttribute("width", `${Math.max(0, n.b.x - n.a.x - 16)}`);
    pill.current?.setAttribute("height", `${tall}`);
    pill.current?.setAttribute("rx", `${tall / 2}`);

    const t = tab.current;
    // In a hurry the tab pulls back a little, like a drop dragged over glass.
    const speed = Math.abs(t.a.v + t.b.v) / 2;
    const at = up ? list.left - o.left : list.top - o.top;
    const p = { l: d.left - o.left, t: d.top - o.top, r: d.right - o.left, b: d.bottom - o.top };
    const full = up ? p.t - (list.top - o.top) : p.l - (list.left - o.left);
    const reach = full - Math.min(full * 0.3, speed / 22);
    const path = (dx: number, dy: number) =>
      panelPath(
        { l: p.l - dx, t: p.t - dy, r: p.r - dx, b: p.b - dy },
        t.a.x + at - (up ? dx : dy),
        t.b.x + at - (up ? dx : dy),
        reach,
        up,
      );
    panel.current?.setAttribute("d", path(0, 0));
    // The light copy of the list only shows where the dark shape is.
    if (copy.current)
      copy.current.style.clipPath = `path("${path(list.left - o.left, list.top - o.top)}")`;
  }, []);

  const measure = useCallback(
    (jump: boolean) => {
      const { box, rows } = refs.current;
      const o = box.current?.getBoundingClientRect();
      const list = rows.current?.getBoundingClientRect();
      const open = box.current?.querySelector<HTMLElement>("[data-filter][aria-pressed=true]");
      const chosen = rows.current?.querySelector<HTMLElement>("[data-row][aria-current=true]");
      if (!o || !list || !open || !box.current) return;
      const f = open.getBoundingClientRect();
      aim(bay.current, f.left - o.left - 8, f.right - o.left + 8);
      if (chosen) {
        const up = getComputedStyle(box.current).getPropertyValue("--stacked").trim() === "1";
        // Offsets, not rects: rows may be sliding to their place. A sliding row is its own parent.
        const { offsetWidth: w, offsetHeight: h } = chosen;
        let l = 0;
        let y = 0;
        let el: HTMLElement | null = chosen;
        while (el && el !== rows.current) {
          l += el.offsetLeft;
          y += el.offsetTop;
          el = el.offsetParent as HTMLElement | null;
        }
        aim(tab.current, up ? l : y, up ? l + w : y + h);
      }
      if (jump || still()) {
        settle(tab.current);
        settle(bay.current);
        draw();
        return;
      }
      if (frame.current) return;
      let last = performance.now();
      const step = (now: number) => {
        let dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        for (; dt > 0; dt -= 1 / 240) {
          pull(tab.current, Math.min(dt, 1 / 240));
          pull(bay.current, Math.min(dt, 1 / 240));
        }
        const go = moving(tab.current) || moving(bay.current);
        if (!go) {
          settle(tab.current);
          settle(bay.current);
        }
        draw();
        frame.current = go ? requestAnimationFrame(step) : 0;
      };
      frame.current = requestAnimationFrame(step);
    },
    [draw],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new row, filter or list length moves the shapes
  useLayoutEffect(() => {
    measure(!ready.current);
    ready.current = true;
  }, [measure, row, filter, count]);

  useEffect(() => {
    const { box, scroller } = refs.current;
    const strip = scroller.current;
    if (!box.current || !strip) return;
    const ro = new ResizeObserver(() => {
      if (!frame.current) measure(true);
      else draw();
    });
    ro.observe(box.current);
    // Where the list is a strip, it opens with the chosen invoice in the middle.
    const first = strip.querySelector<HTMLElement>("[data-row][aria-current=true]");
    if (first) {
      const [f, v] = [first.getBoundingClientRect(), strip.getBoundingClientRect()];
      strip.scrollLeft += f.left + f.width / 2 - v.left - v.width / 2;
    }
    const scroll = () => {
      if (!frame.current) draw();
    };
    strip.addEventListener("scroll", scroll, { passive: true });
    document.fonts.ready.then(() => measure(true));
    return () => {
      ro.disconnect();
      strip.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [measure, draw]);
}
