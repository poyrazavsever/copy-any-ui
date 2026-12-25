"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Art, StubArt } from "./art";
import { nights } from "./nights";
import { CUT, fibres, H, outline, W } from "./paper";
import s from "./ticket-stubs.module.css";

const count = nights.length;
const first = 2;
const wrap = (n: number) => ((n % count) + count) % count;
/** Signed distance on the endless row, from -4 to 4. */
const apart = (i: number, pos: number) => {
  const d = wrap(i - pos);
  return d > count / 2 ? d - count : d;
};
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const number = (i: number) => String(i + 1).padStart(3, "0");
const tilt = [-4, 3, -2, 5, -3, 2, -5, 4];

/** Where a ticket lies, in ticket widths from the middle. */
function lie(o: number, step: number, i: number, jitter: number) {
  const away = Math.min(1, Math.abs(o));
  return {
    x: o * step + Math.sign(o) * away * 0.13,
    y: away * (i % 2 ? 2.2 : -1.6) + jitter * 0.8,
    r: tilt[i] * away + jitter * 1.6,
    k: 1 - away * 0.29,
  };
}
const css = (p: ReturnType<typeof lie>, jitter = 0) =>
  `translate(${(p.x * 100).toFixed(2)}%, ${p.y.toFixed(2)}%) rotate(${p.r.toFixed(2)}deg) scale(${(p.k * (1 + jitter * 0.012)).toFixed(4)}, ${(p.k * (1 - jitter * 0.012)).toFixed(4)})`;

type Pull = {
  i: number;
  side: "left" | "right";
  /** where the hand took the stub, and where it is now, in ticket units */
  gx: number;
  gy: number;
  x: number;
  y: number;
  p: number;
  off: boolean;
  angle: number;
};

export function Season() {
  const [at, setAt] = useState(first);
  const [kept, setKept] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const pocket = useRef<HTMLDivElement>(null);
  const tickets = useRef<(HTMLDivElement | null)[]>([]);
  const keptNow = useRef<number[]>([]);
  const api = useRef<{ go: (by: number) => void; tear: () => void; back: () => void } | null>(null);

  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const parts = tickets.current.map((el) => {
      const q = <E extends Element>(name: string) => [
        ...(el?.querySelectorAll<E>(`[data-p="${name}"]`) ?? []),
      ];
      return {
        el: el as HTMLDivElement,
        main: q<SVGPathElement>("main"),
        mainInk: q<SVGPathElement>("main-ink"),
        stub: q<SVGPathElement>("stub"),
        stubInk: q<SVGPathElement>("stub-ink"),
        fibres: q<SVGPathElement>("fibres"),
        piece: q<SVGGElement>("piece")[0],
        holes: q<SVGPathElement>("holes")[0],
      };
    });

    // ---------- the row, in stop motion ----------
    let pos = first;
    let goal = first;
    let speed = 0;
    let step = 1.02;
    let width = 300;
    let raf = 0;
    let last = 0;
    let shown = 0;
    let tick = 0;
    let settled = true;
    const rough: number[] = nights.map((_, i) => (i === first ? 0 : 1));
    let hold: { x: number; from: number; moved: boolean } | null = null;

    const shape = (i: number, seed: number) => {
      const q = parts[i];
      const r = rough[i];
      for (const n of q.main) n.setAttribute("d", outline("main", seed, r, 0));
      for (const n of q.mainInk) n.setAttribute("d", outline("main", seed + 1, r, 5));
      for (const n of q.stub) n.setAttribute("d", outline("stub", seed, r, 0));
      for (const n of q.stubInk) n.setAttribute("d", outline("stub", seed + 1, r, 5));
      q.holes.style.opacity = keptNow.current.includes(i) ? "0" : "1";
    };
    const put = (i: number, wild: number) => {
      const o = apart(i, pos);
      const jitter = wild * (((tick * 7 + i * 3) % 5) / 2 - 1);
      const p = lie(o, step, i, jitter);
      const el = parts[i].el;
      el.style.transform = css(p, jitter);
      el.style.zIndex = String(20 - Math.round(Math.abs(o) * 2));
      el.style.visibility = Math.abs(o) > 3.7 ? "hidden" : "visible";
      el.dataset.front = String(settled && rough[i] === 0);
    };

    /** One exposure: everything moves at once, then stands still for a tenth of a second. */
    const expose = () => {
      tick++;
      const moving = hold?.moved || Math.abs(goal - pos) > 0.004 || Math.abs(speed) > 0.02;
      if (!moving && !settled) {
        settled = true;
        pos = goal = wrap(Math.round(goal));
      }
      let changing = moving;
      for (let i = 0; i < count; i++) {
        const middle = settled && Math.abs(apart(i, pos)) < 0.5;
        const to = middle ? 0 : 1;
        const was = rough[i];
        rough[i] = to > was ? Math.min(1, was + 0.5) : Math.max(0, was - 0.25);
        if (rough[i] < 0.01) rough[i] = 0;
        if (rough[i] !== to) changing = true;
        if (Math.abs(apart(i, pos)) < 3.7) {
          if (moving || rough[i] !== was) shape(i, i * 40 + (tick % 4) * 5);
          put(i, moving || rough[i] !== was ? (i === wrap(Math.round(pos)) ? rough[i] : 1) : 0);
        } else put(i, 0);
      }
      return changing;
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = clamp((now - last) / 1000, 0.004, 0.05);
      last = now;
      if (!hold) {
        for (let k = 0; k < 4; k++) {
          speed += ((goal - pos) * 90 - speed * 17) * (dt / 4);
          pos += speed * (dt / 4);
        }
      }
      if (now - shown >= 98) {
        shown = now;
        if (!expose()) return;
      }
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const travel = (to: number) => {
      goal = to;
      settled = false;
      setAt(wrap(Math.round(to)));
      if (quiet) {
        pos = goal = wrap(Math.round(to));
        speed = 0;
        settled = true;
        for (let i = 0; i < count; i++) {
          rough[i] = i === pos ? 0 : 1;
          shape(i, i * 40);
          put(i, 0);
        }
        return;
      }
      run();
    };

    // ---------- tearing ----------
    let pull: Pull | null = null;
    let drop = 0;

    const pose = (q: Pull) => {
      const { piece, fibres: bare, holes } = parts[q.i];
      const px = q.side === "left" ? q.p * W : W - q.p * W;
      if (q.off) {
        piece.setAttribute(
          "transform",
          `translate(${(q.x - q.gx).toFixed(1)} ${(q.y - q.gy).toFixed(1)}) rotate(${q.angle.toFixed(1)} ${q.gx} ${q.gy})`,
        );
      } else {
        const was = Math.atan2(q.gy - CUT, q.gx - px);
        const is = Math.atan2(q.y - CUT, q.x - px);
        let turn = ((is - was) * 180) / Math.PI;
        if (turn > 180) turn -= 360;
        if (turn < -180) turn += 360;
        // It hinges on the last paper that holds, and only opens downwards.
        const open = 6 + q.p * 34;
        q.angle = q.side === "left" ? -clamp(-turn, 0, open) : clamp(turn, 0, open);
        if (q.p < 0.02) q.angle = 0;
        piece.setAttribute("transform", `rotate(${q.angle.toFixed(2)} ${px.toFixed(1)} ${CUT})`);
      }
      const line = fibres(q.off ? 1 : q.p, q.side);
      for (const n of bare) n.setAttribute("d", line);
      holes.style.opacity = q.off ? "0" : "1";
      holes.setAttribute("d", q.side === "left" ? `M${px + 4} ${CUT}H${W}` : `M4 ${CUT}H${px}`);
    };
    const follow = (q: Pull, x: number, y: number) => {
      q.x = x;
      q.y = y;
      const far = Math.hypot(x - q.gx, y - q.gy);
      // Paper does not heal: the tear only ever gets longer.
      q.p = Math.max(q.p, clamp((far - 5) / 170));
      if (q.p >= 1 && !q.off) {
        q.off = true;
        parts[q.i].el.dataset.torn = "true";
      }
      if (q.off) q.angle += (clamp((q.gx - 150) * 0.09, -14, 14) - q.angle) * 0.2;
      pose(q);
    };
    const mend = (q: Pull) => {
      // Not torn through: the stub swings back and hangs on by what is left.
      const from = q.angle;
      const start = performance.now();
      const px = q.side === "left" ? q.p * W : W - q.p * W;
      const swing = (now: number) => {
        const t = (now - start) / 600;
        if (pull) return;
        const angle = t >= 1 || quiet ? 0 : from * Math.exp(-t * 5) * Math.cos(t * 15);
        parts[q.i].piece.setAttribute(
          "transform",
          `rotate(${angle.toFixed(2)} ${px.toFixed(1)} ${CUT})`,
        );
        if (angle !== 0 || (t < 1 && !quiet)) drop = requestAnimationFrame(swing);
      };
      drop = requestAnimationFrame(swing);
    };
    /** The loose stub goes up a little, turns on its side and falls into the pocket. */
    const pocketed = (q: Pull) => {
      const { el, piece } = parts[q.i];
      const land = () => {
        keptNow.current = [...keptNow.current.filter((n) => n !== q.i), q.i];
        setKept(keptNow.current);
        setBusy(false);
        el.dataset.torn = "true";
        piece.style.visibility = "hidden";
      };
      const box = el.getBoundingClientRect();
      const goalBox = pocket.current?.getBoundingClientRect();
      if (quiet || !goalBox) {
        land();
        return;
      }
      setBusy(true);
      const unit = box.width / W;
      const cx = q.x - q.gx + 150;
      const cy = q.y - q.gy + (CUT + H) / 2;
      const tx = (goalBox.left + goalBox.width / 2 - box.left) / unit;
      const ty = (goalBox.top + goalBox.height * 0.06 - box.top) / unit;
      const small = (goalBox.width * 0.62) / (W * unit);
      const up = Math.min(cy, ty) - 150;
      const a = q.angle;
      const start = performance.now();
      const long = 720;
      const fall = (now: number) => {
        const t = clamp((now - start) / long);
        const x = cx + (tx - cx) * (1 - (1 - t) ** 1.7);
        const rise = 0.36;
        const y =
          t < rise
            ? cy + (up - cy) * (1 - (1 - t / rise) ** 2)
            : up + (ty - up) * ((t - rise) / (1 - rise)) ** 2;
        const e = clamp(t / 0.8);
        const k = 1 + (small - 1) * e * e * (3 - 2 * e);
        const turn = a + (-90 - a) * e * e * (3 - 2 * e);
        piece.setAttribute(
          "transform",
          `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${k.toFixed(3)}) translate(-150 ${-(CUT + H) / 2})`,
        );
        if (t < 1) {
          drop = requestAnimationFrame(fall);
          return;
        }
        land();
        pocket.current?.animate(
          [
            { transform: "translateY(0) scale(1, 1)" },
            { transform: "translateY(7px) scale(1.03, 0.96)", offset: 0.25 },
            { transform: "translateY(-3px) scale(0.99, 1.015)", offset: 0.6 },
            { transform: "none" },
          ],
          { duration: 380, easing: "ease-out" },
        );
      };
      drop = requestAnimationFrame(fall);
    };
    const whole = (i: number) => {
      const q = parts[i];
      q.piece.style.visibility = "";
      q.piece.removeAttribute("transform");
      delete q.el.dataset.torn;
      for (const n of q.fibres) n.setAttribute("d", "");
      q.holes.style.opacity = "1";
      q.holes.setAttribute("d", `M4 ${CUT}H${W}`);
    };
    const free = (i: number) => settled && rough[i] === 0 && !keptNow.current.includes(i);
    const middle = () => wrap(Math.round(pos));

    const tear = () => {
      const i = middle();
      if (!free(i) || pull) return;
      cancelAnimationFrame(drop);
      const q: Pull = {
        i,
        side: "left",
        gx: 34,
        gy: 420,
        x: 34,
        y: 420,
        p: 0,
        off: false,
        angle: 0,
      };
      pull = q;
      if (quiet) {
        q.off = true;
        for (const n of parts[i].fibres) n.setAttribute("d", fibres(1, "left"));
        parts[i].holes.style.opacity = "0";
        pull = null;
        pocketed(q);
        return;
      }
      setBusy(true);
      const start = performance.now();
      const pulling = (now: number) => {
        const t = clamp((now - start) / 560);
        const e = t * t * (3 - 2 * t);
        follow(q, 34 + e * 60, 420 + e * 176);
        if (t < 1 && !q.off) {
          drop = requestAnimationFrame(pulling);
          return;
        }
        pull = null;
        pocketed(q);
      };
      drop = requestAnimationFrame(pulling);
    };
    const back = () => {
      const i = middle();
      if (!keptNow.current.includes(i)) return;
      keptNow.current = keptNow.current.filter((n) => n !== i);
      setKept(keptNow.current);
      whole(i);
      if (!quiet)
        parts[i].piece.animate(
          [
            { transform: "translateY(46px) rotate(5deg)" },
            { transform: "translateY(-5px)", offset: 0.6 },
            { transform: "none" },
          ],
          { duration: 420, easing: "cubic-bezier(0.3, 0.8, 0.4, 1)" },
        );
    };
    const go = (by: number) => {
      if (pull) return;
      travel(Math.round(goal) + by);
    };
    api.current = { go, tear, back };

    // ---------- pointer ----------
    const local = (e: PointerEvent, i: number) => {
      const box = parts[i].el.getBoundingClientRect();
      const unit = box.width / W;
      return { x: (e.clientX - box.left) / unit, y: (e.clientY - box.top) / unit };
    };
    let trail: { t: number; pos: number }[] = [];
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || pull) return;
      const i = middle();
      const onStub = e.target instanceof Element && e.target.closest('[data-p="piece"]');
      if (onStub && parts[i].el.contains(onStub) && free(i)) {
        cancelAnimationFrame(drop);
        const { x, y } = local(e, i);
        // A stub that already hangs keeps the side it was torn from.
        const hung = Number(parts[i].el.dataset.p ?? 0);
        const side = hung
          ? (parts[i].el.dataset.side as "left" | "right")
          : x < 150
            ? "left"
            : "right";
        pull = { i, side, gx: x, gy: y, x, y, p: hung, off: false, angle: 0 };
      } else {
        hold = { x: e.clientX, from: pos, moved: false };
        trail = [];
      }
      root.setPointerCapture(e.pointerId);
      root.dataset.held = pull ? "stub" : "row";
    };
    // A finger on the stub tears, it does not scroll the page.
    const touch = (e: TouchEvent) => {
      const onStub = e.target instanceof Element && e.target.closest('[data-p="piece"]');
      if (onStub && parts[middle()].el.contains(onStub) && free(middle())) e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (pull) {
        const { x, y } = local(e, pull.i);
        follow(pull, x, y);
        return;
      }
      if (!hold) return;
      const dx = e.clientX - hold.x;
      if (!hold.moved && Math.abs(dx) < 5) return;
      if (!hold.moved) {
        hold.moved = true;
        settled = false;
      }
      pos = hold.from - dx / (step * width);
      goal = pos;
      speed = 0;
      trail.push({ t: e.timeStamp, pos });
      if (trail.length > 6) trail.shift();
      setAt(wrap(Math.round(pos)));
      if (!quiet) run();
      else for (let i = 0; i < count; i++) put(i, 0);
    };
    const up = (e: PointerEvent) => {
      delete root.dataset.held;
      if (pull) {
        const q = pull;
        pull = null;
        parts[q.i].el.dataset.p = q.off ? "0" : String(q.p);
        parts[q.i].el.dataset.side = q.side;
        if (q.off) pocketed(q);
        else mend(q);
        return;
      }
      if (!hold) return;
      const { moved } = hold;
      hold = null;
      if (moved) {
        const a = trail[0];
        const b = trail[trail.length - 1];
        const v = a && b && b.t > a.t && e.timeStamp - b.t < 90 ? (b.pos - a.pos) / (b.t - a.t) : 0;
        speed = clamp(v * 1000, -9, 9);
        travel(Math.round(pos + clamp(v * 190, -2.4, 2.4)));
      } else if (e.type === "pointerup") {
        // A tap on a neighbour brings it to the middle.
        const box = root.getBoundingClientRect();
        const o = Math.round((e.clientX - box.left - box.width / 2) / (step * width));
        if (o) travel(Math.round(pos) + o);
      }
    };

    const size = () => {
      width = parts[0].el.offsetWidth;
      // Eight tickets have to reach past both edges of a very wide window.
      step = Math.max(1.02, root.clientWidth / 2 / 3.1 / width);
      for (let i = 0; i < count; i++) put(i, 0);
    };
    size();
    const sizes = new ResizeObserver(size);
    sizes.observe(root);
    root.addEventListener("touchstart", touch, { passive: false });
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerup", up);
    root.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(drop);
      sizes.disconnect();
      root.removeEventListener("touchstart", touch);
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", up);
    };
  }, []);

  const night = nights[at];
  const mine = kept.includes(at);
  const total = kept.reduce((sum, i) => sum + nights[i].price, 0);

  return (
    <section
      className={s.season}
      aria-labelledby="season-title"
      onKeyDown={(e) => {
        const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        api.current?.go(by);
      }}
    >
      <header className={s.head}>
        <h1 id="season-title" className={s.title}>
          Candle Depot, spring 2027
        </h1>
        <p className={s.lead}>
          Eight nights. Drag through them, and tear off a stub to keep your seat.
        </p>
      </header>

      <div ref={stage} className={s.stage}>
        {nights.map((n, i) => {
          const o = apart(i, first);
          const r = i === first ? 0 : 1;
          const seed = i * 40;
          const cast = (part: "main" | "stub") => (
            <path
              data-p={part}
              d={outline(part, seed, r, 0)}
              className={s.cast}
              transform="translate(5 9)"
            />
          );
          const half = (part: "main" | "stub") => (
            <>
              <path data-p={part} d={outline(part, seed, r, 0)} className={s.core} />
              <clipPath id={`ts-${part}-${n.key}`}>
                <path data-p={`${part}-ink`} d={outline(part, seed + 1, r, 5)} />
              </clipPath>
            </>
          );
          return (
            <div
              key={n.key}
              ref={(el) => {
                tickets.current[i] = el;
              }}
              className={s.ticket}
              data-front={i === first}
              style={
                {
                  zIndex: 20 - Math.abs(o) * 2,
                  visibility: Math.abs(o) > 3.7 ? "hidden" : "visible",
                  transform: css(lie(o, 1.02, i, 0)),
                } as CSSProperties
              }
              aria-hidden="true"
            >
              <svg viewBox={`0 0 ${W} ${H}`} className={s.paper} aria-hidden="true">
                {cast("main")}
                <g data-p="piece" className={s.piece}>
                  {cast("stub")}
                  {half("stub")}
                  <g clipPath={`url(#ts-stub-${n.key})`}>
                    <rect
                      x="-20"
                      y={CUT - 10}
                      width={W + 40}
                      height={H - CUT + 30}
                      fill={n.paper}
                    />
                    <StubArt night={n} number={number(i)} />
                  </g>
                  <path data-p="fibres" d="" className={s.fibres} />
                </g>
                {half("main")}
                <g clipPath={`url(#ts-main-${n.key})`}>
                  <rect x="-20" y="-20" width={W + 40} height={CUT + 40} fill={n.paper} />
                  <Art night={n} />
                </g>
                <path data-p="fibres" d="" className={s.fibres} />
                <path data-p="holes" d={`M4 ${CUT}H${W}`} className={s.holes} />
              </svg>
            </div>
          );
        })}
      </div>

      <div className={s.caption}>
        <div aria-live="polite">
          <h2 className={s.name}>
            {night.name} <span>{number(at)}</span>
          </h2>
          <p className={s.what}>{night.what}</p>
          <p className={s.when}>
            {night.day}, {night.time}. Seat {night.row}
            {night.seat}, €{night.price}
          </p>
        </div>
        <div className={s.actions}>
          <button
            type="button"
            className={s.arrow}
            aria-label="Previous night"
            onClick={() => api.current?.go(-1)}
          >
            <ArrowLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            className={s.tear}
            data-mine={mine || undefined}
            aria-disabled={busy || undefined}
            onClick={() => (mine ? api.current?.back() : api.current?.tear())}
          >
            {mine ? "Put it back" : "Tear off my seat"}
          </button>
          <button
            type="button"
            className={s.arrow}
            aria-label="Next night"
            onClick={() => api.current?.go(1)}
          >
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={s.pocketBack} aria-hidden="true">
        {kept.map((i, k) => (
          <svg
            key={nights[i].key}
            viewBox={`0 ${CUT} ${W} ${H - CUT}`}
            className={s.keep}
            aria-hidden="true"
            style={
              {
                "--turn": `${(k - (kept.length - 1) / 2) * 11}deg`,
                "--shift": `${(k - (kept.length - 1) / 2) * 13}%`,
              } as CSSProperties
            }
          >
            <path d={outline("stub", 0, 0, 0)} fill={nights[i].paper} />
            <StubArt night={nights[i]} number={number(i)} />
          </svg>
        ))}
      </div>
      <div ref={pocket} className={s.pocket}>
        <p role="status">
          {kept.length ? (
            <>
              <strong>{kept.length === 1 ? "1 seat" : `${kept.length} seats`}</strong>
              <br />€{total} to pay
            </>
          ) : (
            <>
              Your pocket,
              <br />
              still empty
            </>
          )}
        </p>
      </div>
    </section>
  );
}
