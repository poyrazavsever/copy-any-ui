"use client";

import { type PointerEvent, useEffect, useRef } from "react";
import s from "./game-colours.module.css";
import { calm } from "./gl";
import { islandScene, type View } from "./island-gl";
import { build } from "./land";
import { blend, css, type Level } from "./pigments";
import { Still } from "./still";

/** The sea laps for this long (seconds) after the last touch, then the page goes quiet. */
const PATIENCE = 14;
/** The bowl arrives, tips, the paint falls, runs down, the bowl leaves (seconds). */
const FALLS = 0.92;
const LANDS = 1.16;
const ENDS = 2.7;
const FILLED = 4.3;

/** Milliseconds the drawing needs to be painted. */
const FLOWS = 1900;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - (1 - clamp(v)) ** 3;
const both = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

export type Pour = { id: number; paint: [number, number, number] };

type Props = { level: Level; pour: Pour | null; onPoured: () => void; label: string };

export function Island({ level, pour, onPoured, label }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const dish = useRef<SVGSVGElement>(null);
  /** Empty as long as there is only the drawing. */
  const show = useRef<((_: Level) => void) | null>(null);
  const tip = useRef<((_: Pour | null) => void) | null>(null);
  const latest = useRef({ level, pour });
  latest.current = { level, pour };
  const hand = useRef({ held: false, x: 0, speed: 0, yaw: 0 });
  const wake = useRef(() => {});
  const poured = useRef(onPoured);
  poured.current = onPoured;

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    let end = () => {};
    const run = (scene: NonNullable<Awaited<ReturnType<typeof islandScene>>>) => {
      const still = calm();
      const h = hand.current;
      const v: View = {
        yaw: 0,
        rise: 1,
        flood: 0,
        shore: [1, 1, 1],
        paint: [1, 1, 1],
        time: 0,
      };
      let next: Level | null = null;
      let has = false;
      let speed = 0;
      let since = -1;
      let told = true;
      let alone = 0;
      let last = 0;
      let frame = 0;
      let seen = true;

      const take = (l: Level) => {
        scene.load(build(l));
        v.shore = blend(l.recipe);
        v.flood = 0;
        h.yaw = 0;
        h.speed = 0;
        has = true;
        next = null;
      };
      const paint = () => {
        const bowl = dish.current;
        const wide = el.clientWidth;
        const tall = el.clientHeight;
        const on = since >= 0 && since < ENDS + 1;
        // The lip hangs over the crater; the bowl turns around that point.
        const size = Math.min(wide, tall) * 0.24;
        const lip = [aim[0], Math.min(0.9, aim[1] + 0.4)] as [number, number];
        const flow = on && since > FALLS;
        const hit = scene.draw(
          v,
          flow && since < ENDS + 0.25
            ? {
                lip,
                ends: [
                  clamp((since - ENDS) / 0.22) ** 2,
                  clamp((since - FALLS) / (LANDS - FALLS)) ** 1.6,
                ],
              }
            : null,
        );
        aim = hit;
        if (!bowl) return;
        bowl.style.visibility = on ? "visible" : "hidden";
        if (!on) return;
        const come = ease(since / 0.75);
        const go = both((since - ENDS - 0.1) / 0.8);
        const lean = both((since - 0.5) / 0.6) * 58 + both((since - 1.2) / 1.5) * 18;
        const x = ((lip[0] + 1) / 2) * wide + (1 - come + go) * wide * 0.7;
        const y = ((1 - lip[1]) / 2) * tall - (1 - come) * 60 - go * 90;
        bowl.style.width = `${size}px`;
        bowl.style.transform = `translate(${x}px, ${y}px) translate(-4%, -24%) rotate(${-lean * (1 - go)}deg)`;
        bowl.style.setProperty("--left", `${1 - both((since - FALLS) / (ENDS - FALLS)) * 0.9}`);
      };
      let aim: number[] = [0, 0.2];

      const step = (now: number) => {
        const dt = Math.min(0.04, (now - (last || now - 16)) / 1000);
        last = now;
        alone += dt;
        v.time += dt * clamp((PATIENCE - alone) / 3);
        if (next && v.rise < 0.02) take(next);
        const up = next ? 0 : 1;
        speed += ((up - v.rise) * (next ? 160 : 58) - speed * (next ? 26 : 11)) * dt;
        v.rise = Math.max(0, v.rise + speed * dt);
        if (since >= 0) {
          since += dt;
          alone = 0;
          // Fast down the steep part, slower over the wide foot.
          v.flood =
            since < LANDS ? 0 : 1.08 * (1 - (1 - clamp((since - LANDS) / (FILLED - LANDS))) ** 1.9);
          if (since > FILLED - 0.5 && !told) {
            told = true;
            poured.current();
          }
          if (since > FILLED) since = -1;
        }
        if (!h.held) h.speed *= Math.exp(-dt * 2.6);
        h.yaw += h.speed * dt;
        v.yaw = h.yaw;
        paint();
        const busy =
          h.held || Math.abs(h.speed) > 0.002 || since >= 0 || next || Math.abs(1 - v.rise) > 0.001;
        frame = busy || (alone < PATIENCE && !still) ? requestAnimationFrame(step) : 0;
      };
      const start = () => {
        alone = 0;
        if (frame || !seen || document.hidden || !has) return;
        last = 0;
        frame = requestAnimationFrame(step);
      };
      const stop = () => {
        cancelAnimationFrame(frame);
        frame = 0;
      };
      wake.current = start;
      show.current = (l) => {
        since = -1;
        told = true;
        if (has && !still) next = l;
        else take(l);
        start();
      };
      tip.current = (p) => {
        if (!p) {
          since = -1;
          told = true;
          v.flood = 0;
          start();
          return;
        }
        v.paint = p.paint;
        told = false;
        if (still) {
          v.flood = 1.08;
          told = true;
          poured.current();
        } else since = 0;
        start();
      };

      // Takes over from the drawing as it is, painted or not.
      take(latest.current.level);
      if (latest.current.pour) {
        v.paint = latest.current.pour.paint;
        v.flood = 1.08;
      }

      const fit = new ResizeObserver(() => {
        const sharp = Math.min(2, devicePixelRatio || 1);
        el.width = Math.round(el.clientWidth * sharp);
        el.height = Math.round(el.clientHeight * sharp);
        if (has) paint();
        start();
      });
      fit.observe(el);
      const eye = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        if (seen) start();
        else stop();
      });
      eye.observe(el);
      const hide = () => (document.hidden ? stop() : start());
      document.addEventListener("visibilitychange", hide);
      const sharp = Math.min(2, devicePixelRatio || 1);
      el.width = Math.round(el.clientWidth * sharp);
      el.height = Math.round(el.clientHeight * sharp);
      paint();
      scene.drawn().then((ok) => {
        if (ok && !gone) el.dataset.live = "";
      });
      // If the graphics card gives up, the drawing comes back and the game goes on.
      const lost = () => {
        if (latest.current.pour && !told) poured.current();
        end();
        end = () => {};
      };
      el.addEventListener("webglcontextlost", lost);
      end = () => {
        el.removeEventListener("webglcontextlost", lost);
        delete el.dataset.live;
        if (dish.current) dish.current.style.visibility = "hidden";
        stop();
        wake.current = () => {};
        show.current = null;
        tip.current = null;
        fit.disconnect();
        eye.disconnect();
        document.removeEventListener("visibilitychange", hide);
      };
    };
    islandScene(el).then((scene) => {
      if (scene && !gone) run(scene);
    });
    return () => {
      gone = true;
      end();
    };
  }, []);

  useEffect(() => show.current?.(level), [level]);
  useEffect(() => {
    if (tip.current) return tip.current(pour);
    if (!pour) return;
    const wait = setTimeout(() => poured.current(), calm() ? 0 : FLOWS);
    return () => clearTimeout(wait);
  }, [pour]);

  const grab = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(hand.current, { held: true, x: e.clientX, speed: 0 });
    wake.current();
  };
  const turn = (e: PointerEvent) => {
    const h = hand.current;
    if (!h.held) return;
    const by = (e.clientX - h.x) * -0.007;
    h.x = e.clientX;
    h.yaw += by;
    h.speed = by * 45;
  };
  const free = () => {
    hand.current.held = false;
    wake.current();
  };

  return (
    <div className={s.sea}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        onPointerDown={grab}
        onPointerMove={turn}
        onPointerUp={free}
        onPointerCancel={free}
      />
      <Still level={level} paint={pour?.paint} />
      <svg ref={dish} className={s.dish} viewBox="0 0 200 122" aria-hidden="true">
        <path className={s.china} d="M4 28C6 84 48 116 100 116S194 84 196 28Z" />
        <path
          className={s.shade}
          d="M4 28C6 84 48 116 100 116S194 84 196 28C180 70 146 92 100 92S20 70 4 28Z"
        />
        <ellipse className={s.china} cx="100" cy="28" rx="96" ry="24" />
        <ellipse className={s.shade} cx="100" cy="29" rx="88" ry="19" />
        <ellipse
          className={s.rest}
          cx="100"
          cy="32"
          rx="82"
          ry="15"
          style={{ fill: pour ? css(pour.paint) : undefined }}
        />
      </svg>
    </div>
  );
}
