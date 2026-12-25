"use client";

import { Bike, Footprints, Map as MapIcon, TramFront } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { flatShot, type Shot } from "./camera";
import { door, middle, raise } from "./city";
import s from "./contact-map.module.css";
import { along, type Colors, LOW, makePainter, type Scene, scene } from "./paint";
import type { Mode, Way } from "./plan";

const modes = [
  { id: "foot", name: "On foot", Icon: Footprints },
  { id: "bike", name: "By bike", Icon: Bike },
  { id: "tram", name: "By tram", Icon: TramFront },
] as const;
const TURN = 0.82;
const LASTS = { foot: 4200, bike: 3500, tram: 3800 };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => {
  const k = clamp(t);
  return k * k * (3 - 2 * k);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const distance = (m: number) => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`);

export function Town({ ways, children }: { ways: Record<Mode, Way>; children: ReactNode }) {
  const [mode, setMode] = useState<Mode | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const go = useRef<(m: Mode | null) => void>(() => {});

  useEffect(() => {
    const [el, paper] = [box.current, canvas.current];
    if (!el || !paper) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const style = getComputedStyle(el);
    // The canvas turns any way of writing a colour into #rrggbb.
    const pot = document.createElement("canvas").getContext("2d");
    const read = (name: string) => {
      if (!pot) return "#808080";
      pot.fillStyle = style.getPropertyValue(`--sec-${name}`).trim();
      return pot.fillStyle;
    };
    const colors = Object.fromEntries(
      [
        "road",
        "land",
        "park",
        "water",
        "wall",
        "shade",
        "roof",
        "shadow",
        "tree",
        "fg",
        "muted",
        "accent",
        "light",
        "bg",
        "house",
        "house-shade",
      ].map((n) => [n, read(n)]),
    ) as Colors;
    const paint = makePainter(paper, colors, style.fontFamily, ways.foot.line[0]);
    if (!paint) return;

    let [w, h] = [el.clientWidth, el.clientHeight];
    let stage: Scene | null = null;
    let way: Way | null = null;
    let id: Mode = "foot";
    let trip = false;
    let time = 0;
    let part = 0;
    let shot = flatShot(w, h);
    /** How far the visitor has turned the view by hand, and how fast it still turns. */
    let [yaw, push] = [0, 0];
    let grip: { x: number; from: number } | null = null;
    let frame = 0;
    let last = 0;
    let seen = true;
    const [hx, hy] = middle(door);

    /** Where the camera wants to be at this moment of the trip. */
    const want = (): Shot => {
      const flat = flatShot(w, h);
      if (!way || time <= 0) return flat;
      const small = w < 700;
      const end = clamp(h / 500, 0.7, 1.5) * (small ? 2.1 : 2.75);
      const { head } = along(way.line, part);
      const [follow, sink, close] = [
        smooth(time / 0.45),
        smooth((time - 0.12) / 0.8),
        smooth((time - 0.05) / 0.9),
      ];
      const arrive = smooth((time - 0.6) / 0.4);
      return {
        x: mix(mix(flat.x, head[0], follow * 0.8), hx + 6, arrive),
        y: mix(mix(flat.y, head[1], follow * 0.8), hy + 4, arrive),
        zoom: flat.zoom * (end / flat.zoom) ** close,
        pitch: LOW * sink,
        turn: TURN * sink + yaw * sink,
      };
    };
    const show = () => paint(shot, way, part, stage, w, h);
    const step = (now: number) => {
      const ms = Math.min(40, now - (last || now));
      last = now;
      if (trip && time < 1) {
        // A new trip starts from above, so first the map has to come back up.
        if (time > 0 || shot.pitch < 0.5) time = Math.min(1, time + ms / LASTS[id]);
        part =
          clamp(time / 0.86) < 0.5
            ? 2 * clamp(time / 0.86) ** 2
            : 1 - (2 - 2 * clamp(time / 0.86)) ** 2 / 2;
      }
      if (!grip && push) {
        yaw += push * ms;
        push *= Math.exp(-ms / 240);
        if (Math.abs(push) < 0.00002) push = 0;
      }
      const goal = want();
      const k = 1 - Math.exp(-ms / 210);
      let off = 0;
      for (const n of ["x", "y", "pitch", "turn"] as const) {
        const gap = goal[n] - shot[n];
        shot[n] += gap * k;
        off = Math.max(off, Math.abs(gap) * (n === "pitch" || n === "turn" ? 300 : 1));
      }
      shot.zoom *= (goal.zoom / shot.zoom) ** k;
      off = Math.max(off, Math.abs(goal.zoom - shot.zoom) * 100);
      const busy = off > 0.08 || (trip && time < 1) || push || grip;
      if (!busy) shot = goal;
      show();
      frame = busy && seen && !document.hidden ? requestAnimationFrame(step) : 0;
      if (!frame) last = 0;
    };
    const wake = () => {
      if (!frame && seen && !document.hidden) frame = requestAnimationFrame(step);
    };
    const build = () => {
      if (stage) return;
      const { houses, trees } = raise();
      stage = scene(houses, trees);
    };

    go.current = (next) => {
      build();
      // "Whole map" keeps the way on the paper and only brings the camera back up.
      if (next) {
        way = ways[next];
        id = next;
      }
      time = 0;
      part = next ? 0 : 1;
      trip = Boolean(next);
      yaw = push = 0;
      if (calm.matches) {
        time = next ? 1 : 0;
        part = 1;
        shot = want();
        show();
      } else wake();
    };
    const down = (e: PointerEvent) => {
      if (!trip || calm.matches) return;
      grip = { x: e.clientX, from: yaw };
      paper.setPointerCapture(e.pointerId);
      push = 0;
      wake();
    };
    const move = (e: PointerEvent) => {
      if (!grip) return;
      const next = clamp(grip.from + (e.clientX - grip.x) / 260, -1.1, 1.1);
      push = clamp((next - yaw) / 16, -0.004, 0.004);
      yaw = next;
    };
    const up = () => {
      grip = null;
    };
    paper.addEventListener("pointerdown", down);
    paper.addEventListener("pointermove", move);
    paper.addEventListener("pointerup", up);
    paper.addEventListener("pointercancel", up);

    const size = new ResizeObserver(() => {
      [w, h] = [el.clientWidth, el.clientHeight];
      if (!frame) {
        shot = want();
        show();
      }
    });
    size.observe(el);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake();
    });
    eye.observe(el);
    const back = () => wake();
    document.addEventListener("visibilitychange", back);
    document.fonts.ready.then(() => !frame && show());
    el.dataset.live = "";
    const soon = setTimeout(build, 1500);
    return () => {
      clearTimeout(soon);
      cancelAnimationFrame(frame);
      size.disconnect();
      eye.disconnect();
      document.removeEventListener("visibilitychange", back);
      paper.removeEventListener("pointerdown", down);
      paper.removeEventListener("pointermove", move);
      paper.removeEventListener("pointerup", up);
      paper.removeEventListener("pointercancel", up);
    };
  }, [ways]);

  const pick = (next: Mode | null) => {
    setMode(next);
    go.current(next);
    if (next) box.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  return (
    <section className={s.town} ref={box} aria-label="The way from Central Station to our door">
      {children}
      <canvas ref={canvas} data-low={mode ? "" : undefined} />
      <fieldset className={s.modes}>
        <legend>How do you get here from Central Station?</legend>
        {modes.map(({ id, name, Icon }) => (
          <button key={id} type="button" aria-pressed={mode === id} onClick={() => pick(id)}>
            <Icon aria-hidden="true" />
            <span>
              {name}
              <b>{ways[id].minutes} min</b>
            </span>
          </button>
        ))}
      </fieldset>
      <p className={s.told} role="status">
        {mode ? (
          <>
            {
              {
                foot: "Straight down Rope Lane, then left at the water.",
                bike: "Follow South Road to the bridge, then ride up the quay.",
                tram: "Line 4, three stops to North Bridge. The last steps are along the quay.",
              }[mode]
            }{" "}
            <span>{distance(ways[mode].metres)}</span>
          </>
        ) : null}
      </p>
      {mode ? (
        <button type="button" className={s.whole} onClick={() => pick(null)}>
          <MapIcon aria-hidden="true" />
          Whole map
        </button>
      ) : null}
    </section>
  );
}
