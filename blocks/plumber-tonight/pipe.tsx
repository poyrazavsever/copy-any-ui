"use client";

import { useEffect, useRef, useState } from "react";
import s from "./plumber-tonight.module.css";
import { calm, useTonight } from "./tonight";

/*
 * One copper pipe for the whole page. Sections only leave marks: [data-valve] is where it starts,
 * every [data-run] is a vertical stretch, a [data-loop] is a full circle on the way down.
 * The pipe joins them, crossing over exactly on the seam between two sections.
 */

type Joint = { x: number; y: number; flat: boolean };
type Shape = { feed: string; main: string; joints: Joint[]; width: number };
/** A stretch of water, measured along the pipe. `fed` means it is still connected to the valve. */
type Slug = { a: number; b: number; fed: boolean };

function measure(root: HTMLElement): Shape | null {
  const box = root.getBoundingClientRect();
  const valve = root.querySelector("[data-valve]")?.getBoundingClientRect();
  const runs = [...root.querySelectorAll<HTMLElement>("[data-run]")];
  if (!valve || !runs.length) return null;
  const width = runs[0].getBoundingClientRect().width;
  const r = width * 1.5;
  const y0 = valve.top + valve.height / 2 - box.top;
  const x0 = valve.left + valve.width / 2 - box.left;
  const stretches = runs.map((el) => {
    const m = el.getBoundingClientRect();
    const loop = el.parentElement?.querySelector("[data-loop]")?.getBoundingClientRect();
    return {
      x: (loop ? loop.left : m.left + m.width / 2) - box.left,
      end: m.bottom - box.top,
      loop: loop && { r: loop.width / 2, y: loop.top + loop.height / 2 - box.top },
    };
  });

  const joints: Joint[] = [];
  let d = `M${x0} ${y0}`;
  let x = x0;
  let y = y0;
  for (const run of stretches) {
    if (Math.abs(run.x - x) > 1) {
      const way = Math.sign(run.x - x);
      if (y !== y0) {
        d += `V${y - r}Q${x} ${y} ${x + way * r} ${y}`;
        joints.push({ x, y: y - r, flat: false }, { x: x + way * r, y, flat: true });
      }
      d += `H${run.x - way * r}Q${run.x} ${y} ${run.x} ${y + r}`;
      joints.push({ x: run.x - way * r, y, flat: true }, { x: run.x, y: y + r, flat: false });
      x = run.x;
    }
    if (run.loop) {
      const { r: R, y: cy } = run.loop;
      d += `V${cy}A${R} ${R} 0 0 0 ${x + 2 * R} ${cy}A${R} ${R} 0 0 0 ${x} ${cy}`;
    }
    y = run.end;
  }
  d += `V${y}`;
  joints.push({ x, y: y - width * 0.3, flat: false });
  return { feed: `M-60 ${y0}H${x0}`, main: d, joints, width };
}

export function Pipe() {
  const { onValve, setEndWet } = useTonight();
  const svg = useRef<SVGSVGElement>(null);
  const water = useRef<SVGPathElement>(null);
  const [shape, setShape] = useState<Shape | null>(null);
  const sim = useRef({ slugs: [{ a: 0, b: 1, fed: true }] as Slug[], length: 1, open: true });

  useEffect(() => {
    const root = svg.current?.parentElement;
    if (!root) return;
    const update = () => {
      setShape((old) => {
        const next = measure(root);
        return next && old?.main === next.main ? old : next;
      });
      root.dataset.piped = "";
    };
    update();
    const watch = new ResizeObserver(update);
    watch.observe(root);
    for (const el of root.querySelectorAll("section")) watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const path = water.current;
    if (!path || !shape) return;
    const now = sim.current;
    const length = path.getTotalLength();
    // The page changed height: keep the water where it was, in proportion.
    for (const slug of now.slugs) {
      slug.a *= length / now.length;
      slug.b *= length / now.length;
    }
    now.length = length;

    let frame = 0;
    let last = 0;
    let speed = 0;

    const paint = () => {
      let at = 0;
      const dashes = [];
      for (const { a, b } of [...now.slugs].sort((p, q) => p.a - q.a)) {
        dashes.push(at === 0 ? 0 : null, a - at, b - a);
        at = b;
      }
      const list = dashes.filter((n) => n !== null);
      path.style.strokeDasharray = list.length
        ? `${list.join(" ")} ${length * 2}`
        : `0 ${length * 2}`;
    };

    const advance = (by: number) => {
      const top = now.slugs.find((slug) => slug.fed);
      if (now.open && !top) now.slugs.push({ a: 0, b: 0, fed: true });
      if (!now.open && top) top.fed = false;
      for (const slug of now.slugs) {
        slug.b = Math.min(length, slug.b + by);
        if (!slug.fed) slug.a = Math.min(length, slug.a + by);
      }
      now.slugs = now.slugs.filter((slug) => slug.fed || slug.b - slug.a > 0.5);
    };

    const settled = () =>
      now.open ? now.slugs.some((slug) => slug.fed && slug.b >= length) : !now.slugs.length;

    const step = (time: number) => {
      const dt = Math.min(0.05, last ? (time - last) / 1000 : 0.016);
      last = time;
      // Slow enough to follow on screen, then faster and faster down the page.
      speed = Math.min(8000, speed * (1 + 1.1 * dt));
      advance(speed * dt);
      const done = settled();
      if (done && now.open) now.slugs = [{ a: 0, b: length, fed: true }];
      paint();
      setEndWet(now.slugs.some((slug) => slug.b >= length - 1));
      frame = done ? 0 : requestAnimationFrame(step);
    };

    const go = () => {
      if (settled()) return;
      if (calm()) {
        now.slugs = now.open ? [{ a: 0, b: length, fed: true }] : [];
        paint();
        setEndWet(now.open);
        return;
      }
      if (frame) return;
      last = 0;
      speed = 380;
      frame = requestAnimationFrame(step);
    };

    paint();
    const stop = onValve((at) => {
      const open = at < 0.97;
      if (open !== now.open) {
        now.open = open;
        speed = 380;
      }
      go();
    });
    return () => {
      stop();
      cancelAnimationFrame(frame);
    };
  }, [shape, onValve, setEndWet]);

  const w = shape?.width ?? 0;
  return (
    <svg ref={svg} className={s.pipe} aria-hidden="true">
      {shape && (
        <>
          {[shape.feed, shape.main].map((d) => (
            <g key={d === shape.feed ? "feed" : "main"}>
              <path d={d} className={s.copperEdge} strokeWidth={w} />
              <path d={d} className={s.copper} strokeWidth={w * 0.8} />
              <path d={d} className={s.channel} strokeWidth={w * 0.4} />
            </g>
          ))}
          <path d={shape.feed} className={s.water} strokeWidth={w * 0.4} />
          <path ref={water} d={shape.main} className={s.water} strokeWidth={w * 0.4} />
          {shape.joints.map(({ x, y, flat }) => {
            const long = w * 1.32;
            const short = w * 0.6;
            return (
              <rect
                key={`${x} ${y}`}
                className={s.joint}
                x={x - (flat ? short : long) / 2}
                y={y - (flat ? long : short) / 2}
                width={flat ? short : long}
                height={flat ? long : short}
                rx={w * 0.09}
              />
            );
          })}
        </>
      )}
    </svg>
  );
}
