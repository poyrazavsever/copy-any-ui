import { type RefObject, useEffect, useMemo } from "react";

type Belt = {
  x: number;
  v: number;
  drift: number;
  rest: boolean;
  held: boolean;
  goal: number | null;
};
type Grown = {
  row: number;
  i: number;
  p: number;
  v: number;
  to: 0 | 1;
  /** Where its middle ends up, and how far every other card steps aside. */
  mid: number;
  shift: number[][];
};
type Size = { vw: number; h: number; gap: number; w: number[][]; at: number[][]; span: number[] };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const mod = (a: number, n: number) => ((a % n) + n) % n;

/**
 * Two endless rows of cards. Each row has a speed of its own that a push adds to and time takes
 * away; a picked card grows on a spring and the others get out of the way by what it needs.
 */
export function useBelt(root: RefObject<HTMLElement | null>) {
  const api = useMemo(() => make(root), [root]);
  useEffect(() => api.start(), [api]);
  return api;
}

function make(root: RefObject<HTMLElement | null>) {
  const belts: Belt[] = [-1, 1].map((d, i) => ({
    x: i ? -190 : -40,
    v: d * 26,
    drift: d * 26,
    rest: false,
    held: false,
    goal: null,
  }));
  let grown: Grown[] = [];
  let size: Size = { vw: 0, h: 0, gap: 0, w: [], at: [], span: [] };
  let cards: HTMLElement[][] = [];
  let frame = 0;
  let last = 0;
  let seen = true;
  let idle = false;
  let timer = 0;
  let pushed = 0;

  const measure = () => {
    const el = root.current;
    if (!el) return;
    cards = [...el.querySelectorAll<HTMLElement>("[data-row]")].map((r) => [
      ...r.querySelectorAll<HTMLElement>("li"),
    ]);
    const probe = (name: string) => {
      const d = document.createElement("i");
      d.style.cssText = `position:absolute;visibility:hidden;width:var(${name})`;
      el.append(d);
      const n = d.getBoundingClientRect().width;
      d.remove();
      return n;
    };
    const h = probe("--h");
    const gap = probe("--gap");
    const u = probe("--unit");
    const w = cards.map((r) => r.map((c) => Number(c.style.getPropertyValue("--w")) * u));
    size = {
      vw: el.clientWidth,
      h,
      gap,
      w,
      at: w.map((r) => r.map((_, i) => r.slice(0, i).reduce((a, b) => a + b + gap, 0))),
      span: w.map((r) => r.reduce((a, b) => a + b + gap, 0)),
    };
    for (const g of grown) aim(g);
    wake();
  };

  /** Left edge of a card, wrapped so the row runs over both sides of the window. */
  const base = (r: number, i: number) => {
    const { at, span, vw, w, gap } = size;
    const low = -Math.max(Math.max(...w[r]) + gap, (span[r] - vw) / 2);
    return low + mod(at[r][i] + belts[r].x - low, span[r]);
  };

  const big = () => {
    const h = size.h * 2 + size.gap;
    const edge = size.vw < 600 ? 16 : 32;
    return { h, w: Math.min(size.vw - edge * 2, h * 1.5), edge };
  };

  const aim = (g: Grown) => {
    const { w, edge } = big();
    const { vw, gap } = size;
    const own = base(g.row, g.i);
    const mid = own + size.w[g.row][g.i] / 2;
    g.mid = Math.max(edge + w / 2, Math.min(vw - edge - w / 2, mid));
    g.shift = size.w.map((row, r) => {
      const left = row.map((cw, i) => ({ i, a: base(r, i), b: base(r, i) + cw }));
      const before = left.filter((c) => (r === g.row ? c.a < own : (c.a + c.b) / 2 < g.mid));
      const after = left.filter((c) => !before.includes(c) && !(r === g.row && c.i === g.i));
      const dl = g.mid - w / 2 - gap - Math.max(...before.map((c) => c.b));
      const dr = g.mid + w / 2 + gap - Math.min(...after.map((c) => c.a));
      return left.map((c) => (before.includes(c) ? dl : after.includes(c) ? dr : 0));
    });
  };

  const draw = () => {
    const full = big();
    cards.forEach((row, r) => {
      const lean = Math.max(-5, Math.min(5, (belts[r].v - belts[r].drift) * -0.0028));
      row.forEach((el, i) => {
        const w = size.w[r][i];
        const a = base(r, i);
        const me = grown.find((g) => g.row === r && g.i === i);
        let x = a;
        for (const g of grown) if (g !== me) x += g.p * g.shift[r][i];
        if (!me) {
          el.style.transform = `translate3d(${x.toFixed(2)}px,0,0) skewX(${lean.toFixed(2)}deg)`;
          if ("big" in el.dataset) {
            delete el.dataset.big;
            el.style.width = el.style.height = "";
            el.style.removeProperty("--p");
          }
          return;
        }
        const p = me.p;
        const cw = w + (full.w - w) * p;
        const ch = size.h + (full.h - size.h) * p;
        const mid = x + w / 2 + (me.mid - (a + w / 2)) * p;
        el.dataset.big = "";
        el.style.width = `${cw.toFixed(2)}px`;
        el.style.height = `${ch.toFixed(2)}px`;
        el.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(4));
        // The lower row grows upwards.
        const y = r ? size.h - ch : 0;
        el.style.transform = `translate3d(${(mid - cw / 2).toFixed(2)}px,${y.toFixed(2)}px,0)`;
      });
    });
  };

  const tick = (now: number) => {
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    const open = grown.some((g) => g.to);
    const still = calm();
    let busy = false;
    for (const b of belts) {
      if (b.held) busy = true;
      else if (b.goal !== null) {
        const d = b.goal - b.x;
        b.v = d * 7;
        b.x += Math.abs(d) < 0.5 || still ? d : b.v * dt;
        if (b.goal === b.x) {
          b.goal = null;
          b.v = 0;
        } else busy = true;
      } else {
        const want = open || b.rest || idle || still ? 0 : b.drift;
        b.v += (want - b.v) * (1 - Math.exp(-(open ? 9 : 1.9) * dt));
        if (!want && Math.abs(b.v) < 0.6) b.v = 0;
        // An open card stays put: its neighbours were placed for this very spot.
        if (!open) b.x += b.v * dt;
        if (b.v) busy = true;
      }
    }
    for (const g of grown) {
      if (still) {
        g.p = g.to;
        g.v = 0;
        continue;
      }
      const [k, c] = g.to ? [150, 20] : [230, 29];
      for (let n = 0; n < 2; n++) {
        g.v += ((g.to - g.p) * k - g.v * c) * (dt / 2);
        g.p += g.v * (dt / 2);
      }
      if (Math.abs(g.to - g.p) > 0.0004 || Math.abs(g.v) > 0.004) busy = true;
      else g.p = g.to;
    }
    grown = grown.filter((g) => g.to || g.p !== 0);
    draw();
    frame = busy && seen ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (frame || !seen) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  /** After half a minute without a hand on it the page comes to rest. */
  const poke = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      idle = true;
    }, 30000);
    if (idle) {
      idle = false;
      wake();
    }
  };

  const end = () => {
    for (const g of grown) g.to = 0;
    wake();
  };

  return {
    card: (r: number, i: number) => cards[r]?.[i],
    moved: () => pushed > 6,
    rest: (r: number, on: boolean) => {
      belts[r].rest = on;
      wake();
    },
    show: (r: number, i: number) => {
      const edge = size.vw < 600 ? 16 : 48;
      const a = base(r, i);
      const b = a + size.w[r][i];
      belts[r].rest = true;
      belts[r].goal =
        belts[r].x + (a < edge ? edge - a : b > size.vw - edge ? size.vw - edge - b : 0);
      wake();
    },
    grow: (row: number, i: number) => {
      for (const b of belts) {
        b.goal = null;
        b.v = 0;
      }
      for (const g of grown) g.to = 0;
      let g = grown.find((o) => o.row === row && o.i === i);
      if (!g) {
        g = { row, i, p: 0, v: 0, to: 1, mid: 0, shift: [] };
        grown.push(g);
      }
      g.to = 1;
      aim(g);
      wake();
      const box = cards[row][i].getBoundingClientRect();
      const home = root.current?.getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 - (home?.top ?? 0) };
    },
    shrink: () => {
      const g = grown.find((o) => o.to);
      const box = g && cards[g.row][g.i].getBoundingClientRect();
      const home = root.current?.getBoundingClientRect();
      end();
      return box
        ? { x: box.left + box.width / 2, y: box.top + box.height / 2 - (home?.top ?? 0) }
        : { x: 0, y: 0 };
    },
    /** A hand on a row: it follows, and keeps the speed it is let go with. */
    hold: (r: number, e: globalThis.PointerEvent, onPush: () => void) => {
      const b = belts[r];
      const id = e.pointerId;
      let px = e.clientX;
      let t = e.timeStamp;
      let speed = 0;
      let on = false;
      pushed = 0;
      b.goal = null;
      b.held = true;
      b.v = 0;
      wake();
      const move = (m: globalThis.PointerEvent) => {
        if (m.pointerId !== id) return;
        const dx = m.clientX - px;
        pushed += Math.abs(dx);
        if (!on && pushed <= 6) return;
        if (!on) {
          on = true;
          onPush();
          root.current?.toggleAttribute("data-held", true);
        }
        b.x += dx;
        const dt = Math.max(1, m.timeStamp - t);
        speed += ((dx / dt) * 1000 - speed) * Math.min(1, dt / 45);
        b.v = speed;
        px = m.clientX;
        t = m.timeStamp;
      };
      const up = (m: globalThis.PointerEvent) => {
        if (m.pointerId !== id) return;
        b.held = false;
        b.v = on && m.timeStamp - t < 90 && !calm() ? Math.max(-4200, Math.min(4200, speed)) : 0;
        root.current?.toggleAttribute("data-held", false);
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", up);
        removeEventListener("pointercancel", up);
        wake();
      };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", up);
    },
    start: () => {
      const el = root.current;
      if (!el) return;
      measure();
      const eye = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        wake();
      });
      eye.observe(el);
      const fit = new ResizeObserver(measure);
      fit.observe(el);
      // Two fingers or a tilted wheel push the row under them.
      const wheel = (e: WheelEvent) => {
        const r = (e.target as Element).closest<HTMLElement>("[data-row]")?.dataset.row;
        if (!r || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || grown.some((g) => g.to)) return;
        e.preventDefault();
        belts[Number(r)].x -= e.deltaX;
        belts[Number(r)].v = -e.deltaX * 12;
        wake();
      };
      el.addEventListener("wheel", wheel, { passive: false });
      addEventListener("pointermove", poke, { passive: true });
      addEventListener("pointerdown", poke, { passive: true });
      addEventListener("keydown", poke);
      poke();
      return () => {
        cancelAnimationFrame(frame);
        frame = 0;
        clearTimeout(timer);
        eye.disconnect();
        fit.disconnect();
        el.removeEventListener("wheel", wheel);
        removeEventListener("pointermove", poke);
        removeEventListener("pointerdown", poke);
        removeEventListener("keydown", poke);
      };
    },
  };
}
