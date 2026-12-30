"use client";

import { Maximize2, Minimize2 } from "lucide-react";
import { type CSSProperties, type PointerEvent, useEffect, useRef } from "react";
import { City } from "./city";
import s from "./find-branch.module.css";
import { districts, opening, PLAN, type Point, type Shop, shops } from "./shops";

/** Where the camera should go. A new object starts a new journey, even to the same place. */
export type Goal = { to: "city" | "shop"; wait?: number };
type Camera = { x: number; y: number; zoom: number };

const CITY: Camera = { x: 0.5, y: 0.5, zoom: 1 };
const ZOOM = 1.75;
/** Speed of the glide: higher arrives sooner. */
const PACE = 6.2;

const place = (p: Point) =>
  ({ left: `${(p.x / PLAN.width) * 100}%`, top: `${(p.y / PLAN.height) * 100}%` }) as CSSProperties;

type Props = {
  now: number;
  matches: Shop[];
  selected?: Shop;
  district: Point & { id: string };
  goal: Goal;
  onPick: (id: string) => void;
  onGoal: (goal: Goal) => void;
};

export function CityMap({ now, matches, selected, district, goal, onPick, onGoal }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const size = useRef({ w: 1, h: 1, W: 1, H: 1 });
  const camera = useRef<Camera>({ ...CITY });
  const speed = useRef<Camera>({ x: 0, y: 0, zoom: 0 });
  const target = useRef<Camera>({ ...CITY });
  const raf = useRef(0);
  const press = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  /** Keeps the frame inside the drawing. */
  const inside = (c: Camera): Camera => {
    const { w, h, W, H } = size.current;
    const keep = (v: number, room: number) => Math.min(0.5 + room, Math.max(0.5 - room, v));
    return {
      x: keep(c.x, Math.max(0, 0.5 - w / (2 * W * c.zoom))),
      y: keep(c.y, Math.max(0, 0.5 - h / (2 * H * c.zoom))),
      zoom: c.zoom,
    };
  };

  const paint = () => {
    const el = world.current;
    if (!el) return;
    const { x, y, zoom } = camera.current;
    const { W, H } = size.current;
    el.style.transform = `translate(${(0.5 - x) * W * zoom}px, ${(0.5 - y) * H * zoom}px) scale(${zoom})`;
    el.style.setProperty("--unzoom", String(1 / zoom));
  };

  const travel = () => {
    cancelAnimationFrame(raf.current);
    let last = performance.now();
    const step = (time: number) => {
      const dt = Math.min(0.05, Math.max(0, time - last) / 1000);
      last = time;
      const fade = Math.exp(-PACE * dt);
      let resting = true;
      for (const key of ["x", "y", "zoom"] as const) {
        const gap = camera.current[key] - target.current[key];
        const push = (speed.current[key] + PACE * gap) * dt;
        const next = (gap + push) * fade;
        speed.current[key] = (speed.current[key] - PACE * push) * fade;
        camera.current[key] = target.current[key] + next;
        if (Math.abs(next) > 0.0003 || Math.abs(speed.current[key]) > 0.002) resting = false;
      }
      if (resting) camera.current = { ...target.current };
      paint();
      if (!resting) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const jump = () => {
    cancelAnimationFrame(raf.current);
    speed.current = { x: 0, y: 0, zoom: 0 };
    camera.current = { ...target.current };
    paint();
  };

  const aim = (): Camera =>
    inside(
      goal.to === "shop" && selected
        ? { x: selected.x / PLAN.width, y: (selected.y - 14) / PLAN.height, zoom: ZOOM }
        : CITY,
    );

  // biome-ignore lint/correctness/useExhaustiveDependencies: a journey starts only when the goal changes
  useEffect(() => {
    target.current = aim();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      jump();
      return;
    }
    const wait = setTimeout(travel, goal.wait ?? 0);
    return () => clearTimeout(wait);
  }, [goal, selected?.id]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: measured again only when the frame is resized
  useEffect(() => {
    const box = frame.current;
    const el = world.current;
    if (!box || !el) return;
    const watch = new ResizeObserver(() => {
      const sameWidth = size.current.w === box.clientWidth;
      size.current = {
        w: box.clientWidth,
        h: box.clientHeight,
        W: el.offsetWidth,
        H: el.offsetHeight,
      };
      target.current = inside(target.current);
      // A taller card below only trims the frame: a glide under way goes on.
      if (sameWidth) {
        camera.current = inside(camera.current);
        paint();
      } else jump();
    });
    watch.observe(box);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const down = (e: PointerEvent) => {
    if (e.button === 0) press.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      p.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.drag = "";
      target.current = { ...camera.current };
    }
    p.x = e.clientX;
    p.y = e.clientY;
    const { W, H } = size.current;
    const { x, y, zoom } = camera.current;
    target.current = inside({ x: x - dx / (W * zoom), y: y - dy / (H * zoom), zoom });
    jump();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    press.current = null;
    delete e.currentTarget.dataset.drag;
  };

  const near = goal.to === "shop";
  return (
    <section className={s.map} aria-label="Map of the shops">
      {/* biome-ignore lint/a11y/noStaticElementInteractions: dragging is an extra, the buttons do the same */}
      <div
        ref={frame}
        className={s.frame}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <div ref={world} className={s.world}>
          <City lines={selected?.lines ?? []} from={district} to={selected} />
          {districts.map((d) => (
            <span
              key={d.id}
              className={s.district}
              data-here={d.id === district.id || undefined}
              style={place(d)}
              aria-hidden="true"
            >
              {d.name}
            </span>
          ))}
          {shops.map((shop) => {
            const state = opening(shop, now);
            const fits = matches.includes(shop);
            return (
              <button
                key={shop.id}
                type="button"
                className={s.pin}
                style={place(shop)}
                data-side={shop.side}
                data-open={state.open || undefined}
                data-up={shop.id === selected?.id || undefined}
                disabled={!fits}
                aria-pressed={shop.id === selected?.id}
                aria-label={`${shop.name}, ${state.text}`}
                onClick={() => onPick(shop.id)}
              >
                <span className={s.shadow} />
                <span className={s.shaft} />
                <span className={s.head} />
                <span className={s.label}>{shop.name}</span>
              </button>
            );
          })}
        </div>
      </div>
      {selected && (
        <button
          type="button"
          className={s.zoom}
          onClick={() => onGoal({ to: near ? "city" : "shop" })}
        >
          {near ? (
            <Minimize2 size={17} aria-hidden="true" />
          ) : (
            <Maximize2 size={17} aria-hidden="true" />
          )}
          {near ? "Whole city" : "Closer"}
        </button>
      )}
      <p className={s.key} aria-hidden="true">
        <span data-open="">Open</span>
        <span>Closed</span>
      </p>
    </section>
  );
}
