"use client";

import { DoorClosed, DoorOpen, Minus, Plus } from "lucide-react";
import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./carpenter-kitchen.module.css";
import { Elevation, ROOM, type Units } from "./elevation";
import {
  canSwap,
  divide,
  FRONTS,
  HANDLES,
  isTall,
  type Keep,
  type Kitchen,
  MAX,
  MIN,
  pounds,
  price,
  ROLES,
  type Role,
  START,
  type Widths,
} from "./kitchen";

type Plan = {
  kitchen: Kitchen;
  set: (change: Partial<Kitchen>) => void;
  keep: Keep[];
  setKeep: (keep: Keep[]) => void;
};
const PlanContext = createContext<Plan | null>(null);

export function usePlan() {
  const plan = useContext(PlanContext);
  if (!plan) throw new Error("usePlan needs a PlanProvider");
  return plan;
}

export function PlanProvider({ children }: { children: ReactNode }) {
  const [kitchen, setKitchen] = useState(START);
  const [keep, setKeep] = useState<Keep[]>([]);
  const plan = useMemo(
    () => ({
      kitchen,
      set: (change: Partial<Kitchen>) => setKitchen((k) => ({ ...k, ...change })),
      keep,
      setKeep,
    }),
    [kitchen, keep],
  );
  return <PlanContext value={plan}>{children}</PlanContext>;
}

/* ---------- motion ---------- */

export const still = (widths: Widths, open = 0): Units =>
  Object.fromEntries(ROLES.map((role) => [role, { w: widths[role], open }])) as Units;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const STAGGER = 65;

/**
 * Every width runs on the same spring, so at each moment the units still add up to the wall.
 * Doors follow one after the other from the left. New goals can arrive at any time.
 */
function useUnits(widths: Widths, open: boolean) {
  const [units, setUnits] = useState(() => still(widths));
  const live = useRef({
    now: still(widths),
    speed: still({ ...widths, ...zero }),
    widths,
    open,
    since: 0,
    frame: 0,
  });

  useEffect(() => {
    const l = live.current;
    l.widths = widths;
    if (l.open !== open) {
      l.open = open;
      l.since = performance.now();
    }
    if (calm()) {
      l.now = still(widths, open ? 1 : 0);
      setUnits(l.now);
      return;
    }
    let last = performance.now();
    const tick = (time: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (time - last) / 1000));
      last = time;
      let busy = false;
      let place = 0;
      const next = {} as Units;
      for (const role of ROLES) {
        const at = l.now[role];
        const v = l.speed[role];
        const due = time - l.since > place * STAGGER;
        if (at.w > 1) place += 1;
        const goal = due === l.open ? 1 : 0;
        v.w += ((l.widths[role] - at.w) * 190 - v.w * 27) * dt;
        v.open += ((goal - at.open) * 130 - v.open * 19) * dt;
        const w = at.w + v.w * dt;
        const o = at.open + v.open * dt;
        const settled =
          due &&
          Math.abs(l.widths[role] - w) < 0.05 &&
          Math.abs(v.w) < 0.5 &&
          Math.abs(goal - o) < 0.002 &&
          Math.abs(v.open) < 0.02;
        if (settled) {
          v.w = 0;
          v.open = 0;
          next[role] = { w: l.widths[role], open: goal };
        } else {
          busy = true;
          next[role] = { w: Math.max(0, w), open: o };
        }
      }
      l.now = next;
      setUnits(next);
      if (busy) l.frame = requestAnimationFrame(tick);
    };
    l.frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(l.frame);
  }, [widths, open]);

  return units;
}

const zero = Object.fromEntries(ROLES.map((role) => [role, 0])) as Widths;

/* ---------- the drawing ---------- */

const LEFT = 28;
const SPAN = LEFT + MAX + 6;
const across = (cm: number) => `${((cm + LEFT) / SPAN) * 100}%`;
const wide = (cm: number) => `${(Math.max(0, cm) / SPAN) * 100}%`;

const NAMES: Partial<Record<Role, string>> = {
  end: "at the left end",
  sink: "above the sink",
  dishwasher: "above the dishwasher",
  middle: "between sink and hob",
  side: "right of the hob",
  far: "at the right end",
};

const HEIGHTS = [
  { from: 0, to: 90 },
  { from: 90, to: 145 },
  { from: 145, to: 215 },
  { from: 215, to: 240 },
];

function Stage({ open }: { open: boolean }) {
  const { kitchen, set } = usePlan();
  const widths = useMemo(() => divide(kitchen.wall, kitchen.side), [kitchen.wall, kitchen.side]);
  const units = useUnits(widths, open);

  let sum = 0;
  const placed = ROLES.map((role) => {
    const x = sum;
    sum += units[role].w;
    return { role, x, w: units[role].w };
  });
  const wall = sum;

  const swap = (role: Role) =>
    set({
      shelves: kitchen.shelves.includes(role)
        ? kitchen.shelves.filter((r) => r !== role)
        : [...kitchen.shelves, role],
    });

  return (
    <div className={s.stage}>
      <div className={s.drawing}>
        <svg
          viewBox={`${-LEFT} -6 ${SPAN} ${ROOM + 12}`}
          role="img"
          aria-label={`Front view of a kitchen on a wall of ${kitchen.wall} centimetres`}
        >
          <rect x={-6} y={-6} width={wall + 12} height={ROOM + 12} className={s.cut} />
          <rect width={wall} height={ROOM} className={s.wall} />
          <Elevation
            id="plan"
            units={units}
            front={kitchen.front}
            handle={kitchen.handle}
            shelves={kitchen.shelves}
          />
        </svg>

        <div className={s.heights} aria-hidden="true">
          {HEIGHTS.map((h) => (
            <span
              key={h.from}
              style={{
                bottom: `${((h.from + 6) / (ROOM + 12)) * 100}%`,
                height: `${((h.to - h.from) / (ROOM + 12)) * 100}%`,
              }}
            >
              <b>{h.to - h.from}</b>
            </span>
          ))}
        </div>

        {placed
          .filter((u) => canSwap(u.role) && widths[u.role] > 0 && u.w > 20)
          .map((u) => (
            <button
              key={u.role}
              type="button"
              className={s.bay}
              style={{ left: across(u.x), width: wide(u.w) }}
              aria-pressed={kitchen.shelves.includes(u.role)}
              aria-label={`Open shelf ${NAMES[u.role]}`}
              onClick={() => swap(u.role)}
            />
          ))}
      </div>

      <div className={s.parts} aria-hidden="true">
        {placed
          .filter((u) => u.w > 1.5)
          .map((u) => (
            <span key={u.role} style={{ left: across(u.x), width: wide(u.w) }}>
              {u.w > 24 && <b>{Math.round(u.w)}</b>}
            </span>
          ))}
      </div>

      <div className={s.total}>
        <span className={s.measure} style={{ left: across(0), width: wide(wall) }}>
          <output htmlFor="wall">{Math.round(wall)} cm</output>
        </span>
        <span className={s.reach} style={{ left: across(wall), right: 0 }} aria-hidden="true" />
        <input
          id="wall"
          type="range"
          min={MIN}
          max={MAX}
          value={kitchen.wall}
          aria-label="Width of your wall"
          aria-valuetext={`${kitchen.wall} centimetres`}
          style={{ "--from": across(MIN), "--span": wide(MAX - MIN) } as CSSProperties}
          onChange={(e) => set({ wall: Number(e.target.value) })}
        />
      </div>
    </div>
  );
}

/* ---------- the hero ---------- */

export function Planner() {
  const { kitchen, set, keep } = usePlan();
  const [held, setHeld] = useState(false);
  const [moving, setMoving] = useState(false);
  const first = useRef(true);
  const shape = `${kitchen.wall}-${kitchen.side}`;

  // Doors swing open while the wall changes and close again once it rests.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new shape starts the round again
  useEffect(() => {
    if (calm()) return;
    const opening = first.current;
    const start = setTimeout(() => setMoving(true), opening ? 900 : 0);
    const stop = setTimeout(
      () => {
        first.current = false;
        setMoving(false);
      },
      opening ? 2300 : 1100,
    );
    return () => {
      clearTimeout(start);
      clearTimeout(stop);
    };
  }, [shape]);

  const { low, high } = price(kitchen, keep);
  const step = (by: number) => {
    first.current = false;
    set({ wall: Math.min(MAX, Math.max(MIN, kitchen.wall + by)) });
  };
  const front = FRONTS.find((f) => f.id === kitchen.front);

  return (
    <div className={s.planner}>
      <Stage open={held || moving} />

      <div className={s.panel}>
        <div className={s.price}>
          <p aria-live="polite">
            {pounds(low)} <span>to</span> {pounds(high)}
          </p>
          <small>
            {keep.length > 0 ? "With what you keep. " : ""}Worktop, fitting and VAT included.
            Appliances, sink and tap are not.
          </small>
        </div>

        <fieldset className={s.swatches}>
          <legend>
            Fronts <b>{front?.name}</b>
          </legend>
          {FRONTS.map((f) => (
            <label key={f.id} title={f.name}>
              <input
                type="radio"
                name="front"
                aria-label={f.name}
                checked={kitchen.front === f.id}
                onChange={() => set({ front: f.id })}
              />
              <span style={{ background: f.colour }} />
            </label>
          ))}
        </fieldset>

        <fieldset className={s.choice}>
          <legend>Handles</legend>
          {HANDLES.map((h) => (
            <label key={h.id}>
              <input
                type="radio"
                name="handle"
                checked={kitchen.handle === h.id}
                onChange={() => set({ handle: h.id })}
              />
              <span>{h.name}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className={s.choice}>
          <legend>Tall unit, fridge and oven</legend>
          {(["left", "right"] as const).map((side) => (
            <label key={side}>
              <input
                type="radio"
                name="side"
                checked={kitchen.side === side}
                onChange={() => set({ side })}
              />
              <span>{side === "left" ? "Left" : "Right"}</span>
            </label>
          ))}
        </fieldset>

        <div className={s.tools}>
          <button type="button" aria-label="One centimetre less" onClick={() => step(-1)}>
            <Minus size={18} aria-hidden="true" />
          </button>
          <button type="button" aria-label="One centimetre more" onClick={() => step(1)}>
            <Plus size={18} aria-hidden="true" />
          </button>
          <button type="button" aria-pressed={held} onClick={() => setHeld(!held)}>
            {held ? (
              <DoorOpen size={18} aria-hidden="true" />
            ) : (
              <DoorClosed size={18} aria-hidden="true" />
            )}
            Look inside
          </button>
        </div>

        <a className={s.main} href="#visit">
          Book a visit with this drawing
        </a>
      </div>
    </div>
  );
}

/** A drawing that stands still, for the finished kitchens. */
export function Portrait({ kitchen, id }: { kitchen: Kitchen; id: string }) {
  const widths = divide(kitchen.wall, kitchen.side);
  return (
    <svg
      viewBox={`0 0 ${kitchen.wall} ${ROOM}`}
      role="img"
      aria-label={`Kitchen on ${kitchen.wall} centimetres: ${ROLES.filter((r) => widths[r] > 0)
        .map((r) => (isTall(r) ? `tall ${widths[r]}` : widths[r]))
        .join(", ")}`}
    >
      <rect width={kitchen.wall} height={ROOM} className={s.wall} />
      <Elevation
        id={id}
        units={still(widths)}
        front={kitchen.front}
        handle={kitchen.handle}
        shelves={kitchen.shelves}
      />
    </svg>
  );
}
