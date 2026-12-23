"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import s from "./logo-wall.module.css";
import { clients, Mark } from "./marks";

type Disc = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  w: number;
  rest: number;
  /** Has come in past the top edge (or the heading on phones) once, so that edge is now a ceiling. */
  inside: boolean;
};
type Contact = { i: number; j: number; nx: number; ny: number; vn: number };

const STEP = 1 / 120;
const BOUNCE = 0.34;
const FRICTION = 0.035;

/**
 * Small position-based circle solver: predict, push overlaps apart a few times, read velocity back from the moved
 * distance, then add bounce and friction. Each disc is bottom-heavy, so logos wobble but always end up readable.
 */
export function DiscPile({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const root = stage.current;
    const head = heading.current;
    const ul = list.current;
    if (!root || !head || !ul) return;
    const els = [...ul.children] as HTMLElement[];
    const still = matchMedia("(prefers-reduced-motion: reduce)");

    let W = 0;
    let H = 0;
    let base = 0;
    /** Air between the pile and the section edges. */
    let side = 0;
    let floor = 0;
    let narrow = false;
    let ob = { x: 0, y: 0, rx: 1, ry: 1, bottom: 0 };
    let discs: Disc[] = [];
    const contacts: Contact[] = [];

    const measure = () => {
      W = root.clientWidth;
      H = root.clientHeight;
      base = Math.min(104, Math.max(49, W * 0.0665));
      side = W * 0.022;
      floor = H - 56;
      const box = root.getBoundingClientRect();
      const h = head.getBoundingClientRect();
      ob = {
        x: h.left - box.left + h.width / 2,
        y: h.top - box.top + h.height / 2,
        // An ellipse around the text box: nothing can come to rest on top of it.
        rx: h.width * 0.66 + 18,
        ry: h.height * 0.6 + 14,
        bottom: h.bottom - box.top + 18,
      };
      narrow = W / 2 - ob.rx < base * 2.4;
      for (const [i, el] of els.entries()) {
        const r = base * clients[i].r;
        el.style.width = `${r * 2}px`;
        el.style.height = `${r * 2}px`;
        el.style.fontSize = `${r}px`;
        if (discs[i]) discs[i].r = r;
      }
    };

    const spawn = () => {
      discs = [];
      let y = 0;
      for (const c of clients) {
        const r = base * c.r;
        const x = Math.min(W - side - r, Math.max(side + r, c.x * W));
        const rest = (c.tilt * Math.PI) / 180;
        y -= r * 0.7;
        // Start clear of everything already queued: an overlap here would fire discs off like springs.
        for (const o of discs) {
          const gap = r + o.r + base * 0.12;
          const dx = Math.abs(x - o.x);
          if (dx < gap) y = Math.min(y, o.y - Math.sqrt(gap * gap - dx * dx));
        }
        discs.push({ x, y, px: x, py: y, vx: 0, vy: 0, r, a: rest * 5, w: 0, rest, inside: false });
      }
    };

    const draw = () => {
      for (const [i, d] of discs.entries()) {
        els[i].style.transform = `translate3d(${d.x - d.r}px, ${d.y - d.r}px, 0) rotate(${d.a}rad)`;
      }
    };

    // ---- pointer ----
    const mouse = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };
    let held = -1;
    let holdId = -1;
    const hold = { x: 0, y: 0, dx: 0, dy: 0 };

    const contact = (i: number, j: number, nx: number, ny: number, first: boolean) => {
      if (!first) return;
      const a = discs[i];
      const b = j >= 0 ? discs[j] : { vx: 0, vy: 0 };
      contacts.push({ i, j, nx, ny, vn: (a.vx - b.vx) * nx + (a.vy - b.vy) * ny });
    };

    const step = () => {
      const g = base * 31;
      const speed = Math.min(1, Math.hypot(mouse.vx, mouse.vy) / 1100);
      contacts.length = 0;

      for (const [i, d] of discs.entries()) {
        if (i === held) {
          d.vx = (hold.x - d.x) * 26;
          d.vy = (hold.y - d.y) * 26;
        } else {
          d.vy += g * STEP;
          // The cursor stirs the pile in proportion to its own speed, so aiming at a disc does not chase it away.
          const mx = d.x - mouse.x;
          const my = d.y - mouse.y;
          const m = Math.hypot(mx, my) || 1;
          const reach = d.r + base * 0.55;
          if (held < 0 && speed > 0.03 && m < reach) {
            const push = g * 2.4 * speed * (1 - (m / reach) ** 2) * STEP;
            d.vx += (mx / m) * push;
            d.vy += (my / m) * push;
          }
        }
        d.vx *= 0.9985;
        d.vy *= 0.9985;
        d.px = d.x;
        d.py = d.y;
        d.x += d.vx * STEP;
        d.y += d.vy * STEP;
        if (!d.inside && d.y - d.r > (narrow ? ob.bottom : 0)) d.inside = true;
      }

      for (let k = 0; k < 8; k++) {
        const first = k === 0;
        for (let i = 0; i < discs.length; i++) {
          const a = discs[i];
          for (let j = i + 1; j < discs.length; j++) {
            const b = discs[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const gap = a.r + b.r + 1;
            const d2 = dx * dx + dy * dy;
            if (d2 >= gap * gap) continue;
            const d = Math.sqrt(d2) || 1;
            const nx = dx / d;
            const ny = dy / d;
            const shareA = i === held ? 0.12 : j === held ? 0.88 : 0.5;
            const fix = gap - d;
            a.x += nx * fix * shareA;
            a.y += ny * fix * shareA;
            b.x -= nx * fix * (1 - shareA);
            b.y -= ny * fix * (1 - shareA);
            contact(i, j, nx, ny, first);
          }
        }
        for (const [i, d] of discs.entries()) {
          if (!narrow) {
            const ex = (d.x - ob.x) / (ob.rx + d.r);
            const ey = (d.y - ob.y) / (ob.ry + d.r);
            const e = Math.hypot(ex, ey) || 0.001;
            if (e < 1) {
              const n = Math.hypot(ex / (ob.rx + d.r), ey / (ob.ry + d.r)) || 1;
              const nx = ex / (ob.rx + d.r) / n;
              const ny = ey / (ob.ry + d.r) / n;
              // First-order distance to the ellipse, along its normal.
              const fix = Math.min((1 - e) * (e / n), d.r * 0.2);
              d.x += nx * fix;
              d.y += ny * fix;
              contact(i, -1, nx, ny, first);
            }
          }
          const top = narrow ? ob.bottom : 0;
          if (d.inside && d.y < top + d.r) {
            d.y = top + d.r;
            contact(i, -1, 0, 1, first);
          }
          if (d.x < side + d.r) {
            d.x = side + d.r;
            contact(i, -1, 1, 0, first);
          } else if (d.x > W - side - d.r) {
            d.x = W - side - d.r;
            contact(i, -1, -1, 0, first);
          }
          if (d.y > floor - d.r) {
            d.y = floor - d.r;
            contact(i, -1, 0, -1, first);
          }
        }
      }

      for (const d of discs) {
        d.vx = (d.x - d.px) / STEP;
        d.vy = (d.y - d.py) / STEP;
        // Being squeezed out of a tight spot must not turn into a launch.
        const v = Math.hypot(d.vx, d.vy);
        const cap = base * 34;
        if (v > cap) {
          d.vx *= cap / v;
          d.vy *= cap / v;
        }
      }

      for (const c of contacts) {
        const a = discs[c.i];
        const b = c.j >= 0 ? discs[c.j] : null;
        const rvx = a.vx - (b?.vx ?? 0);
        const rvy = a.vy - (b?.vy ?? 0);
        const share = b ? 0.5 : 1;
        if (c.vn < -base * 1.6) {
          const dv = -c.vn * BOUNCE - (rvx * c.nx + rvy * c.ny);
          if (dv > 0) {
            a.vx += c.nx * dv * share;
            a.vy += c.ny * dv * share;
            if (b) {
              b.vx -= c.nx * dv * share;
              b.vy -= c.ny * dv * share;
            }
          }
        }
        const tx = -c.ny;
        const ty = c.nx;
        const vt = rvx * tx + rvy * ty;
        a.vx -= tx * vt * FRICTION * share;
        a.vy -= ty * vt * FRICTION * share;
        a.w += (vt / a.r - a.w) * 0.05;
        if (b) {
          b.vx += tx * vt * FRICTION * share;
          b.vy += ty * vt * FRICTION * share;
          b.w += (vt / b.r - b.w) * 0.05;
        }
      }

      let motion = 0;
      for (const d of discs) {
        d.w += (-Math.sin(d.a - d.rest) * 34 - d.w * 2.6) * STEP;
        d.a += d.w * STEP;
        motion = Math.max(motion, Math.hypot(d.vx, d.vy), Math.abs(d.w) * d.r);
      }
      mouse.vx *= 0.94;
      mouse.vy *= 0.94;
      return motion;
    };

    // ---- loop: sleeps when the pile is calm, wakes on any touch ----
    let raf = 0;
    let last = 0;
    let bank = 0;
    let calm = 0;
    let seen = false;
    const tick = (t: number) => {
      raf = 0;
      bank = Math.min(bank + (t - last) / 1000, 0.05);
      last = t;
      let motion = 0;
      while (bank >= STEP) {
        motion = Math.max(motion, step());
        bank -= STEP;
      }
      draw();
      calm = motion < 5 && held < 0 ? calm + 1 : 0;
      if (calm < 40) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      calm = 0;
      if (raf || !seen || still.matches) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const settle = () => {
      for (let i = 0; i < 1400; i++) step();
      draw();
    };

    const local = (e: { clientX: number; clientY: number }) => {
      const box = root.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const onMove = (e: globalThis.PointerEvent) => {
      const p = local(e);
      if (held >= 0 && e.pointerId === holdId) {
        hold.x = p.x + hold.dx;
        hold.y = p.y + hold.dy;
      } else if (e.pointerType === "mouse") {
        const dt = Math.max(0.004, (e.timeStamp - mouse.t) / 1000);
        if (dt < 0.12) {
          mouse.vx += ((p.x - mouse.x) / dt - mouse.vx) * 0.5;
          mouse.vy += ((p.y - mouse.y) / dt - mouse.vy) * 0.5;
        }
        mouse.x = p.x;
        mouse.y = p.y;
        mouse.t = e.timeStamp;
      }
      wake();
    };
    const onLeave = () => {
      mouse.x = -999;
      mouse.y = -999;
    };
    const onUp = (e: globalThis.PointerEvent) => {
      if (held < 0 || e.pointerId !== holdId) return;
      els[held].removeAttribute("data-held");
      held = -1;
      mouse.vx = 0;
      mouse.vy = 0;
      wake();
    };
    const onDown = (e: globalThis.PointerEvent) => {
      if (still.matches || held >= 0 || e.button !== 0) return;
      const p = local(e);
      // A mouse may miss a disc it just nudged away, so it gets a little reach.
      const slack = e.pointerType === "mouse" ? base * 0.4 : 0;
      let i = -1;
      let best = slack;
      for (const [n, d] of discs.entries()) {
        const gap = Math.hypot(d.x - p.x, d.y - p.y) - d.r;
        if (gap < best) {
          best = gap;
          i = n;
        }
      }
      if (i < 0) return;
      held = i;
      holdId = e.pointerId;
      hold.dx = discs[i].x - p.x;
      hold.dy = discs[i].y - p.y;
      hold.x = discs[i].x;
      hold.y = discs[i].y;
      els[i].dataset.held = "";
      els[i].setPointerCapture(e.pointerId);
      wake();
    };

    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    const ro = new ResizeObserver(() => {
      measure();
      if (still.matches) settle();
      else wake();
    });

    let live = true;
    // The heading is an obstacle, so wait for its real font before dropping anything.
    document.fonts.ready.then(() => {
      if (!live) return;
      measure();
      spawn();
      if (still.matches) settle();
      else draw();
      ul.dataset.ready = "";
      io.observe(root);
      ro.observe(root);
    });

    return () => {
      live = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div ref={stage} className={s.stage}>
      <div ref={heading} className={s.heading}>
        {children}
      </div>
      <ul ref={list} className={s.discs} aria-label="Clients">
        {clients.map((c) => (
          <li key={c.name} className={s.disc} data-light={c.light || undefined}>
            <span
              className={s.mark}
              data-face={c.face}
              data-stack={c.stack || undefined}
              style={{ "--size": `${c.size}em` } as CSSProperties}
            >
              <Mark c={c} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
