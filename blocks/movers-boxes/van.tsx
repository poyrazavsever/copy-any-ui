"use client";

import { type CSSProperties, useEffect, useLayoutEffect, useRef } from "react";
import { PieceArt } from "./art";
import { inWords, KIND_IDS, type Load, type Van as VanType } from "./load";
import s from "./movers-boxes.module.css";

const VIEW = { w: 866, h: 388 };
const FLOOR = 78;
const BAY = 184;
/** Smaller vans are shown a little closer, so the picture stays full. */
const ZOOM: Record<VanType["id"], number> = { short: 1.32, long: 1.14, lorry: 1 };

const GRAVITY = 2700;

type Body = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  vr: number;
  wait: number;
  falling: boolean;
  tx: number;
  ty: number;
  w: number;
  h: number;
};

type Sim = { bodies: Map<string, Body>; dip: number; vdip: number; frame: number; last: number };

const place = (b: { x: number; y: number; w: number; r?: number }) =>
  `translate(${(b.x + b.w / 2).toFixed(2)} ${(-b.y).toFixed(2)}) rotate(${(b.r ?? 0).toFixed(2)})`;

/** A landing pushes its neighbours: up a little, and away from the spot. */
function knock(sim: Sim, from: Body, speed: number) {
  const weight = Math.min(1, (from.w * from.h) / 6000);
  const push = Math.min(1, speed / 900) * (0.35 + 0.65 * weight);
  sim.vdip += 95 * push;
  for (const b of sim.bodies.values()) {
    if (b === from || b.falling || b.wait > 0) continue;
    const dx = b.x + b.w / 2 - (from.x + from.w / 2);
    const near = push * Math.exp(-Math.abs(dx) / 95);
    if (near < 0.03) continue;
    b.vy += 135 * near;
    b.vr += Math.sign(dx || 1) * 95 * near;
    b.vx += Math.sign(dx || 1) * 60 * near;
  }
}

/** One step. Returns true while anything still moves. */
function step(sim: Sim, dt: number) {
  let busy = false;
  for (const b of sim.bodies.values()) {
    if (b.wait > 0) {
      b.wait -= dt;
      busy = true;
      continue;
    }
    if (b.y >= b.ty - 0.5) {
      b.vy -= GRAVITY * dt;
      b.y += b.vy * dt;
      if (b.y <= b.ty) {
        const speed = -b.vy;
        b.y = b.ty;
        b.vy = speed > 90 ? speed * 0.2 : 0;
        if (b.falling) {
          b.falling = false;
          b.vr += (b.w > b.h ? 26 : 40) * (b.tx % 2 > 1 ? 1 : -1);
          knock(sim, b, speed);
        }
      }
    } else {
      // The new place is higher up: the crew lifts it.
      b.vy += (150 * (b.ty - b.y) - 24 * b.vy) * dt;
      b.y += b.vy * dt;
      if (b.y > b.ty - 0.6) {
        b.y = b.ty;
        b.vy = 0;
      }
    }
    b.vx += (130 * (b.tx - b.x) - 20 * b.vx) * dt;
    b.x += b.vx * dt;
    b.vr += (-420 * b.r - 17 * b.vr) * dt;
    b.r += b.vr * dt;
    const still =
      Math.abs(b.tx - b.x) < 0.05 &&
      Math.abs(b.vx) < 0.6 &&
      b.y === b.ty &&
      Math.abs(b.vy) < 1 &&
      Math.abs(b.r) < 0.03 &&
      Math.abs(b.vr) < 0.6;
    if (still) {
      b.x = b.tx;
      b.r = 0;
      b.vx = 0;
      b.vr = 0;
    } else busy = true;
  }
  sim.vdip += (-260 * sim.dip - 15 * sim.vdip) * dt;
  sim.dip += sim.vdip * dt;
  if (Math.abs(sim.dip) > 0.03 || Math.abs(sim.vdip) > 0.6) busy = true;
  else {
    sim.dip = 0;
    sim.vdip = 0;
  }
  return busy;
}

export function Van({ load, onTake }: { load: Load; onTake: (entry: string) => void }) {
  const { van, pieces } = load;
  const svg = useRef<SVGSVGElement>(null);
  const hull = useRef<SVGGElement>(null);
  const layer = useRef<SVGGElement>(null);
  const ghosts = useRef<SVGGElement>(null);
  const nodes = useRef(new Map<string, SVGGElement>());
  const sim = useRef<Sim>({ bodies: new Map(), dip: 0, vdip: 0, frame: 0, last: 0 });
  const height = useRef(van.height);

  useLayoutEffect(() => {
    const world = sim.current;
    const first = world.bodies.size === 0 && nodes.current.size === 0;
    const still = first || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const known = nodes.current;
    const next = new Map<string, SVGGElement>();
    for (const el of layer.current?.children ?? []) {
      next.set((el as SVGGElement).dataset.piece ?? "", el as SVGGElement);
    }

    // What has gone is lifted out: a copy rises and fades while the rest slides.
    let gone = 0;
    for (const [id, el] of known) {
      if (next.has(id)) continue;
      const body = world.bodies.get(id);
      world.bodies.delete(id);
      gone++;
      if (still || !body || !ghosts.current) continue;
      const ghost = document.createElementNS("http://www.w3.org/2000/svg", "g");
      ghost.append(el.cloneNode(true));
      (ghost.firstChild as Element).setAttribute("transform", place(body));
      ghosts.current.append(ghost);
      ghost.animate(
        [
          { transform: "translateY(0)", opacity: 1 },
          { transform: "translateY(-46px)", opacity: 0 },
        ],
        { duration: 260, easing: "cubic-bezier(.3,0,.7,.4)", fill: "forwards" },
      ).onfinish = () => ghost.remove();
    }
    nodes.current = next;

    // Drops follow each other. A long list gets shorter gaps so it never drags.
    const fresh = pieces.filter((p) => !world.bodies.has(p.id)).length;
    const gap = Math.min(0.075, 1.1 / Math.max(1, fresh));
    let queue = 0;
    pieces.forEach((p, i) => {
      const old = world.bodies.get(p.id);
      if (old) {
        const moves = Math.abs(old.tx - p.x) > 0.1 || Math.abs(old.ty - p.y) > 0.1;
        old.tx = p.x;
        old.ty = p.y;
        if (moves && gone) old.wait = Math.max(old.wait, 0.06 + (i / pieces.length) * 0.16);
        return;
      }
      world.bodies.set(p.id, {
        x: p.x,
        y: still ? p.y : van.height + 12,
        r: 0,
        vx: 0,
        vy: -120,
        vr: 0,
        wait: still ? 0 : (gone ? 0.24 : 0) + queue++ * gap,
        falling: !still,
        tx: p.x,
        ty: p.y,
        w: p.w,
        h: p.h,
      });
    });
    height.current = van.height;

    const write = () => {
      for (const [id, el] of nodes.current) {
        const b = world.bodies.get(id);
        if (b) el.setAttribute("transform", place(b));
      }
      hull.current?.setAttribute("transform", `translate(0 ${world.dip.toFixed(2)})`);
    };

    if (still) {
      for (const b of world.bodies.values()) {
        Object.assign(b, { x: b.tx, y: b.ty, r: 0, vx: 0, vy: 0, vr: 0, wait: 0, falling: false });
      }
      world.dip = 0;
      write();
      return;
    }

    write();
    if (world.frame) return;
    world.last = performance.now();
    const tick = (now: number) => {
      let left = Math.min(0.05, Math.max(0, (now - world.last) / 1000));
      world.last = now;
      let busy = true;
      while (left > 0) {
        const dt = Math.min(left, 1 / 120);
        busy = step(world, dt);
        left -= dt;
      }
      write();
      world.frame = busy ? requestAnimationFrame(tick) : 0;
    };
    world.frame = requestAnimationFrame(tick);
  }, [pieces, van]);

  useEffect(() => {
    const world = sim.current;
    return () => {
      cancelAnimationFrame(world.frame);
      world.frame = 0;
    };
  }, []);

  // A shortcut for the hand: tap a piece to take it out. The list does the same for keyboards.
  useEffect(() => {
    const el = svg.current;
    const take = (event: MouseEvent) => {
      const piece = (event.target as Element).closest<SVGGElement>("[data-entry]");
      if (piece?.dataset.entry) onTake(piece.dataset.entry);
    };
    el?.addEventListener("click", take);
    return () => el?.removeEventListener("click", take);
  }, [onTake]);

  const list = KIND_IDS.map((id) => {
    const n = new Set(pieces.filter((p) => p.kind === id).map((p) => p.entry)).size;
    return id !== "box" && n ? inWords(id, n) : "";
  }).filter(Boolean);
  const label = pieces.length
    ? `${van.name} seen from the side, loaded with ${list.concat(`${load.boxes} boxes`).join(", ")}.`
    : `${van.name} seen from the side, empty.`;

  const rear = BAY + van.length;
  const bay = { width: van.length, height: van.height } as CSSProperties;

  return (
    <svg
      ref={svg}
      className={s.van}
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="xMinYMax meet"
    >
      <defs>
        <clipPath id="movers-bay">
          <rect x={0} y={0} style={bay} className={s.grow} transform="scale(1 -1)" />
        </clipPath>
      </defs>
      <g transform={`translate(0 ${VIEW.h})`}>
        <g className={s.zoom} style={{ transform: `scale(${ZOOM[van.id]})` }}>
          <rect x={120} y={-60} height={18} width={van.length + 40} fill="var(--ill-deep)" />
          <g ref={hull}>
            {/* cab */}
            <path
              d="M170 -36H14Q3 -36 3 -47V-112Q3 -121 6 -129L35 -206Q43 -227 65 -227H170Z"
              fill="var(--ill-white)"
            />
            <path d="M3 -62H170V-36H14Q3 -36 3 -47Z" fill="var(--ill-pale)" />
            <path d="M58 -207H124V-134H31Z" fill="var(--ill-deep)" />
            <path d="M58 -207H78L51 -134H31Z" fill="var(--ill-blue)" />
            <path d="M124 -207V-62" stroke="var(--ill-sky)" strokeWidth={2} fill="none" />
            <rect x={100} y={-122} width={17} height={5} rx={2.5} fill="var(--ill-blue)" />
            <rect x={3} y={-104} width={13} height={20} rx={3} fill="var(--ill-peach)" />
            <rect x={14} y={-182} width={11} height={36} rx={4} fill="var(--ill-deep)" />

            {/* body, drawn upwards from the floor */}
            <g transform={`translate(${BAY} ${-FLOOR}) scale(1 -1)`}>
              <rect
                x={-9}
                y={-13}
                style={{ width: van.length + 18, height: van.height + 45 }}
                className={s.grow}
                fill="var(--ill-white)"
              />
              <rect x={0} y={0} style={bay} className={s.grow} fill="var(--ill-bay)" />
              <rect
                x={0}
                y={78}
                height={3}
                style={{ width: van.length }}
                className={s.grow}
                fill="var(--ill-rail)"
              />
              <rect
                x={0}
                y={152}
                height={3}
                style={{ width: van.length }}
                className={s.grow}
                fill="var(--ill-rail)"
              />
            </g>
            <text
              x={BAY + 1}
              className={s.lettering}
              style={{ transform: `translateY(${-(FLOOR + van.height + 9)}px)` }}
            >
              Both Ends
            </text>

            <g transform={`translate(${BAY} ${-FLOOR})`}>
              <g clipPath="url(#movers-bay)">
                <g ref={ghosts} />
                <g ref={layer}>
                  {pieces.map((p) => (
                    <g
                      key={p.id}
                      data-piece={p.id}
                      data-entry={p.entry}
                      transform={place(p)}
                      className={s.piece}
                    >
                      <g transform={`translate(${(-p.w / 2).toFixed(2)} ${(-p.h).toFixed(2)})`}>
                        <rect width={p.w} height={p.h} fill="transparent" />
                        <PieceArt kind={p.kind} />
                      </g>
                    </g>
                  ))}
                </g>
              </g>
            </g>
          </g>

          {/* wheels stay on the road while the body dips */}
          <Wheel x={64} />
          <Wheel x={rear - van.length * 0.24} />
          <g className={s.third} style={{ opacity: van.id === "lorry" ? 1 : 0 }}>
            <Wheel x={rear - van.length * 0.24 - 82} />
          </g>
        </g>
      </g>
    </svg>
  );
}

function Wheel({ x }: { x: number }) {
  return (
    <g className={s.wheel} style={{ transform: `translate(${x}px, -36px)` }}>
      <path d="M-41 0A41 41 0 0 1 41 0Z" fill="var(--sec-bg)" />
      <circle r={36} fill="var(--ill-tyre)" />
      <circle r={19} fill="var(--ill-white)" />
      <circle r={7} fill="var(--ill-sky)" />
    </g>
  );
}
