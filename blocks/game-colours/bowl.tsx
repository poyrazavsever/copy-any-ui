"use client";

import { type PointerEvent, useEffect, useRef } from "react";
import { bowlScene, type Drop, type Swirl } from "./bowl-gl";
import s from "./game-colours.module.css";
import { calm } from "./gl";
import { blend, count, css, type Mix, shares } from "./pigments";

/** What happened last. `id` grows with every move, so the same move twice still counts. */
export type Move = { id: number; kind: "drop" | "back" | "empty"; paint: number };

/** How far the paint reaches in the bowl, 0 to 1. */
const fill = (n: number) => (n ? Math.min(0.96, 0.66 + 0.065 * Math.sqrt(n - 1) * 1.7) : 0);
const pure = (paint: number) => [0, 1, 2, 3, 4].map((i) => (i === paint ? 1 : 0));

/** A china bowl seen from above. Drops land, are stirred into ribbons and become one colour. */
export function Bowl({ mix, move, label }: { mix: Mix; move: Move; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const act = useRef((_: Mix, __: Move) => {});
  const push = useRef([0, 0, 0, 0]);
  const wake = useRef(() => {});
  const latest = useRef({ mix, move });
  latest.current = { mix, move };
  // The drawing keeps the last colour while the bowl empties.
  const inside = move.kind === "empty" ? 0 : count(mix);
  const colour = useRef("#fff");
  if (inside) colour.current = css(blend(mix));

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    let end = () => {};
    const run = (bowl: NonNullable<Awaited<ReturnType<typeof bowlScene>>>) => {
      let frame = 0;
      let last = 0;
      let seen = true;
      /** Seconds since the last drop, and since the last push of the spoon. */
      let since = 99;
      let idle = 99;
      let mean = [0, 0, 0, 1, 0];
      let full = 0;
      let reach = 0;
      let speed = 0;
      let swirls: Swirl[] = [];
      let drop: (Drop & { seed: number; goal: number }) | null = null;

      const tick = (dt: number, even: number) => {
        const age = Math.exp(-since * 0.7) * Math.min(1, 0.1 + since * 2);
        const landing =
          drop && since < 0.34
            ? { ...drop, wide: drop.goal * Math.sin((since / 0.34) * 1.57) }
            : null;
        bowl.step({
          dt,
          swirls: swirls.map((w) => ({ ...w, turn: w.turn * age })),
          push: push.current,
          drop: landing,
          mean,
          even,
          reach: Math.max(reach, 0.2),
        });
      };
      const step = (now: number) => {
        const dt = Math.min(0.033, (now - (last || now - 16)) / 1000);
        last = now;
        since += dt;
        idle += dt;
        speed += ((full - reach) * 90 - speed * 13) * dt;
        reach = Math.max(0, reach + speed * dt);
        // First ribbons, then truly one colour.
        const calmDown = Math.max(0, Math.min(1, (since - 1.6) / 1.9));
        tick(dt, 1 - Math.exp(-dt * (calmDown * calmDown * 2.6 + (idle < 1.5 ? 0.5 : 0))));
        push.current[2] *= 0.86;
        push.current[3] *= 0.86;
        bowl.draw(reach);
        const busy = since < 5.2 || idle < 2.5 || Math.abs(full - reach) > 0.001;
        frame = busy ? requestAnimationFrame(step) : 0;
      };
      const start = () => {
        if (frame || !seen || document.hidden) return;
        last = 0;
        frame = requestAnimationFrame(step);
      };
      const stop = () => {
        cancelAnimationFrame(frame);
        frame = 0;
      };
      wake.current = () => {
        idle = 0;
        if (!calm()) start();
      };
      act.current = (now, what) => {
        const n = what.kind === "empty" ? 0 : count(now);
        full = fill(n);
        if (n) mean = shares(now);
        const angle = what.id * 2.4 + 0.6;
        const spin = what.id % 2 ? 1 : -1;
        since = what.kind === "empty" ? 99 : 0;
        drop = null;
        if (what.kind === "drop" && n > 1) {
          const wide = Math.min(0.42, (full * 0.95) / Math.sqrt(n));
          const off = full - wide - 0.08;
          drop = {
            x: Math.cos(angle) * off,
            y: Math.sin(angle) * off,
            wide,
            goal: wide,
            paint: pure(what.paint),
            seed: angle,
          };
        }
        swirls = [
          { x: 0, y: 0, turn: 10 * spin, wide: 0.6 },
          ...[0, 1, 2, 3].map((i) => {
            const a = angle + 0.7 + i * 1.62;
            return {
              x: Math.cos(a) * 0.46,
              y: Math.sin(a) * 0.46,
              turn: (i % 2 ? -11 : 9) * spin,
              wide: 0.24,
            };
          }),
        ];
        if (n === 1 && what.kind === "drop") {
          since = 0;
          tick(0, 1);
        }
        if (calm()) {
          since = 99;
          reach = full;
          speed = 0;
          drop = null;
          tick(0, 1);
          bowl.draw(reach);
        } else start();
      };

      // Takes over from the drawing with the same paint in it, already mixed.
      const { mix: had, move: said } = latest.current;
      const n = said.kind === "empty" ? 0 : count(had);
      if (n) mean = shares(had);
      full = fill(n);
      reach = full;
      tick(0, 1);

      const fit = new ResizeObserver(() => {
        const wide = Math.round(el.clientWidth * Math.min(2, devicePixelRatio || 1));
        if (wide && wide !== el.width) {
          el.width = wide;
          el.height = wide;
          bowl.draw(reach);
        }
      });
      fit.observe(el);
      const eye = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        if (!seen) stop();
        else if (since < 5.2) start();
      });
      eye.observe(el);
      const hide = () => (document.hidden ? stop() : since < 5.2 && start());
      document.addEventListener("visibilitychange", hide);
      const wide = Math.round(el.clientWidth * Math.min(2, devicePixelRatio || 1));
      el.width = wide;
      el.height = wide;
      bowl.draw(reach);
      bowl.drawn().then((ok) => {
        if (ok && !gone) el.dataset.live = "";
      });
      const lost = () => {
        delete el.dataset.live;
      };
      el.addEventListener("webglcontextlost", lost);
      end = () => {
        el.removeEventListener("webglcontextlost", lost);
        delete el.dataset.live;
        act.current = () => {};
        wake.current = () => {};
        stop();
        fit.disconnect();
        eye.disconnect();
        document.removeEventListener("visibilitychange", hide);
      };
    };
    bowlScene(el).then((bowl) => {
      if (bowl && !gone) run(bowl);
    });
    return () => {
      gone = true;
      end();
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: one move, one reaction
  useEffect(() => {
    if (move.id) act.current(mix, move);
  }, [move.id]);

  const stir = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType !== "mouse" && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = e.currentTarget.getBoundingClientRect();
    const k = 2 / box.width;
    push.current = [
      (e.clientX - box.left) * k - 1,
      1 - (e.clientY - box.top) * k,
      Math.max(-4, Math.min(4, e.movementX * k * 28)),
      Math.max(-4, Math.min(4, -e.movementY * k * 28)),
    ];
    wake.current();
  };

  return (
    <div className={s.bowl} role="img" aria-label={label}>
      <canvas
        ref={canvas}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={stir}
      />
      <span
        className={s.paint}
        style={{ background: colour.current, transform: `scale(${fill(inside)})` }}
      />
    </div>
  );
}
