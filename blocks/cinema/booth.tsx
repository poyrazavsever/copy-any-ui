"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { type BarId, type FareId, type FilmId, films, MAX_SEATS, showings } from "./data";

/*
 * The booth holds what the whole page shares: the slide in the lantern, the showing, the seats
 * and the tray from the bar. It also runs the lantern itself. `p` is the position of the slide
 * strip in slides, `focus` is how far the lens is out: 0 is sharp, 1 is a soft blur.
 */

export type Lantern = { p: number; focus: number; moving: boolean };
type Listener = (l: Lantern) => void;

const N = films.length;
const rgb = films.map((f) => [1, 3, 5].map((i) => Number.parseInt(f.light.slice(i, i + 2), 16)));
const mod = (n: number, m: number) => ((n % m) + m) % m;

type Booth = {
  film: number;
  pickFilm: (id: FilmId) => void;
  showing: string;
  pickShowing: (id: string) => void;
  seats: Record<string, FareId>;
  toggleSeat: (seat: string) => void;
  setFare: (seat: string, fare: FareId) => void;
  bar: Partial<Record<BarId, number>>;
  addBar: (id: BarId, by: number) => void;
  held: boolean;
  setHeld: (v: boolean) => void;
  onLantern: (fn: Listener) => () => void;
  dragTo: (p: number) => void;
  release: (speed: number) => void;
};

const Context = createContext<Booth | null>(null);
export const useBooth = () => useContext(Context) as Booth;

export function BoothRoot({
  className,
  style,
  children,
}: {
  className: string;
  style: CSSProperties;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [film, setFilm] = useState(0);
  const [showing, setShowing] = useState("Fri-20:00");
  const [seats, setSeats] = useState<Record<string, FareId>>({});
  const [bar, setBar] = useState<Partial<Record<BarId, number>>>({});
  const [held, setHeld] = useState(false);

  const s = useRef({ p: 0, v: 0, to: 0, f: 0, fv: 0, drag: false, raf: 0, last: 0 });
  const listeners = useRef(new Set<Listener>());

  const paint = useCallback(() => {
    const { p, f, raf } = s.current;
    const a = rgb[mod(Math.floor(p), N)];
    const b = rgb[mod(Math.floor(p) + 1, N)];
    const k = p - Math.floor(p);
    root.current?.style.setProperty(
      "--light",
      `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * k)).join(" ")})`,
    );
    for (const fn of listeners.current) fn({ p, focus: Math.abs(f), moving: raf !== 0 });
  }, []);

  const run = useCallback(() => {
    const step = (now: number) => {
      const c = s.current;
      let dt = Math.min(0.05, (now - c.last) / 1000);
      c.last = now;
      while (dt > 0) {
        const h = Math.min(dt, 1 / 120);
        dt -= h;
        if (!c.drag) {
          c.v += ((c.to - c.p) * 78 - c.v * 16.5) * h;
          c.p += c.v * h;
        }
        if (c.drag || Math.abs(c.to - c.p) > 0.05) {
          c.f += (1 - c.f) * (1 - Math.exp(-h * 16));
          c.fv = 0;
        } else {
          c.fv += (-c.f * 92 - c.fv * 8.4) * h;
          c.f += c.fv * h;
        }
      }
      const still =
        !c.drag &&
        Math.abs(c.to - c.p) < 0.0006 &&
        Math.abs(c.v) < 0.004 &&
        Math.abs(c.f) < 0.006 &&
        Math.abs(c.fv) < 0.05;
      if (still) {
        c.p = mod(c.to, N);
        c.to = c.p;
        c.v = 0;
        c.f = 0;
        c.fv = 0;
        c.raf = 0;
        paint();
        return;
      }
      c.raf = requestAnimationFrame(step);
      paint();
    };
    if (s.current.raf) return;
    s.current.last = performance.now();
    s.current.raf = requestAnimationFrame(step);
  }, [paint]);

  const slideTo = useCallback(
    (to: number) => {
      const c = s.current;
      c.to = to;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        cancelAnimationFrame(c.raf);
        Object.assign(c, { p: mod(to, N), to: mod(to, N), v: 0, f: 0, fv: 0, raf: 0 });
        paint();
      } else run();
    },
    [paint, run],
  );

  useEffect(() => {
    const c = s.current;
    return () => {
      cancelAnimationFrame(c.raf);
      c.raf = 0;
    };
  }, []);

  const pickFilm = useCallback(
    (id: FilmId) => {
      const i = films.findIndex((f) => f.id === id);
      setFilm(i);
      const from = Math.round(s.current.to);
      let by = mod(i - from, N);
      if (by > 2) by -= N;
      if (by || s.current.drag) slideTo(from + by);
    },
    [slideTo],
  );

  const pickShowing = useCallback(
    (id: string) => {
      const next = showings.find((x) => x.id === id);
      if (!next) return;
      setShowing((old) => {
        if (old !== id) {
          setSeats({});
          setHeld(false);
        }
        return id;
      });
      pickFilm(next.film);
    },
    [pickFilm],
  );

  const value = useMemo<Booth>(
    () => ({
      film,
      pickFilm,
      showing,
      pickShowing,
      seats,
      toggleSeat: (seat) => {
        setHeld(false);
        setSeats((old) => {
          const next = { ...old };
          if (next[seat]) delete next[seat];
          else if (Object.keys(old).length < MAX_SEATS) next[seat] = "full";
          return next;
        });
      },
      setFare: (seat, fare) => {
        setHeld(false);
        setSeats((old) => ({ ...old, [seat]: fare }));
      },
      bar,
      addBar: (id, by) => {
        setHeld(false);
        setBar((old) => ({ ...old, [id]: Math.max(0, Math.min(9, (old[id] ?? 0) + by)) }));
      },
      held,
      setHeld,
      onLantern: (fn) => {
        listeners.current.add(fn);
        return () => listeners.current.delete(fn);
      },
      dragTo: (p) => {
        const c = s.current;
        c.drag = true;
        c.p = p;
        c.v = 0;
        run();
      },
      release: (speed) => {
        const c = s.current;
        c.drag = false;
        const to = Math.round(c.p + Math.max(-0.8, Math.min(0.8, speed * 0.16)));
        c.v = speed;
        setFilm(mod(to, N));
        slideTo(to);
      },
    }),
    [film, pickFilm, showing, pickShowing, seats, bar, held, run, slideTo],
  );

  return (
    <Context value={value}>
      <div ref={root} className={className} style={style}>
        {children}
      </div>
    </Context>
  );
}

/** Scrolls to a section and moves the keyboard there too. */
export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  el.focus({ preventScroll: true });
}
