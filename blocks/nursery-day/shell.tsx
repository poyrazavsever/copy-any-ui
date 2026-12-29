"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CoatShape } from "./coat";
import { type RoomId, STOPS } from "./data";
import s from "./nursery-day.module.css";

type Plan = {
  active: number;
  room: RoomId;
  days: readonly number[];
  setRoom: (id: RoomId) => void;
  toggleDay: (day: number) => void;
};

const PlanContext = createContext<Plan | null>(null);

export function usePlan() {
  const plan = useContext(PlanContext);
  if (!plan) throw new Error("usePlan needs a Shell around it");
  return plan;
}

/** Knows which stop of the day is on screen, and which room and days the family has picked. */
export function Shell({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [room, setRoom] = useState<RoomId>("low");
  const [days, setDays] = useState<readonly number[]>([0, 1, 3]);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      let now = 0;
      STOPS.forEach((stop, i) => {
        const top = document.getElementById(stop.id)?.getBoundingClientRect().top;
        if (top !== undefined && top < window.innerHeight * 0.5) now = i;
      });
      setActive(now);
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  const toggleDay = useCallback((day: number) => {
    setDays((d) => (d.includes(day) ? d.filter((x) => x !== day) : [...d, day].sort()));
  }, []);

  const plan = useMemo(
    () => ({ active, room, days, setRoom, toggleDay }),
    [active, room, days, toggleDay],
  );
  return <PlanContext.Provider value={plan}>{children}</PlanContext.Provider>;
}

export function Header() {
  const { active } = usePlan();
  const now = STOPS[active] ?? STOPS[0];
  return (
    <header className={s.header} style={{ backgroundColor: now.light }}>
      <a className={s.brand} href="#coats">
        The Low Door
      </a>
      <nav className={s.times} aria-label="The day">
        {STOPS.map((stop, i) => (
          <a key={stop.id} href={`#${stop.id}`} aria-current={i === active ? "step" : undefined}>
            <span className={s.srOnly}>{stop.name}, </span>
            {stop.time}
          </a>
        ))}
      </nav>
      <p className={s.nowTime} aria-hidden="true">
        {now.time}
      </p>
      <a className={s.headLink} href="#fees">
        Fees
      </a>
      <a className={s.button} href="#visit">
        Visit us
      </a>
    </header>
  );
}

/**
 * The coat lives on the first peg and travels from there. Its position is a spring towards the peg
 * of the current stop, the swing is a pendulum pushed by that movement. It stops when at rest.
 */
export function TravellingCoat() {
  const { active } = usePlan();
  const coat = useRef<HTMLSpanElement>(null);
  const at = useRef({ x: 0, y: 0, k: 1, a: 0, vx: 0, vy: 0, vk: 0, va: 0 });

  useEffect(() => {
    const el = coat.current;
    const pegs = document.querySelectorAll<HTMLElement>("[data-peg]");
    const home = pegs[0];
    const goal = pegs[active];
    if (!el || !home || !goal) return;
    const p = at.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const size = (e: Element) => Number(getComputedStyle(e).getPropertyValue("--coat")) || 1;
    let to = { x: 0, y: 0, k: 1 };
    let frame = 0;
    let last = 0;

    const measure = () => {
      const a = home.getBoundingClientRect();
      const b = goal.getBoundingClientRect();
      to = {
        x: b.left + b.width / 2 - a.left - a.width / 2,
        y: b.top + b.height / 2 - a.top - a.height / 2,
        k: size(goal) / size(home),
      };
    };
    const paint = () => {
      el.style.transform = `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px) rotate(${p.a.toFixed(3)}deg) scale(${p.k.toFixed(4)})`;
      const lag = Math.max(-16, Math.min(16, p.va * -0.07));
      el.style.setProperty("--lag", `${lag.toFixed(2)}deg`);
    };
    const land = () => {
      Object.assign(p, to, { a: 0, vx: 0, vy: 0, vk: 0, va: 0 });
      paint();
    };
    const step = (t: number) => {
      let left = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      while (left > 0) {
        const h = Math.min(left, 0.008);
        left -= h;
        const ax = (to.x - p.x) * 52 - p.vx * 12.6;
        p.vx += ax * h;
        p.vy += ((to.y - p.y) * 52 - p.vy * 12.6) * h;
        p.vk += ((to.k - p.k) * 52 - p.vk * 14) * h;
        p.va += (ax * -0.032 - p.vy * 0.05 - p.a * 62 - p.va * 3.4) * h;
        p.x += p.vx * h;
        p.y += p.vy * h;
        p.k += p.vk * h;
        p.a = Math.max(-38, Math.min(38, p.a + p.va * h));
      }
      const quiet =
        Math.abs(to.x - p.x) + Math.abs(to.y - p.y) < 0.4 &&
        Math.abs(p.vx) + Math.abs(p.vy) < 4 &&
        Math.abs(p.a) < 0.1 &&
        Math.abs(p.va) < 0.6;
      if (quiet) return land();
      paint();
      frame = requestAnimationFrame(step);
    };

    measure();
    if (still.matches) land();
    else frame = requestAnimationFrame(step);

    let first = true;
    const watch = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      cancelAnimationFrame(frame);
      measure();
      land();
    });
    watch.observe(document.getElementById("day") ?? el);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [active]);

  return (
    <span className={s.coat} ref={coat} aria-hidden="true">
      <svg viewBox="0 0 200 244" aria-hidden="true">
        <CoatShape />
      </svg>
    </span>
  );
}
