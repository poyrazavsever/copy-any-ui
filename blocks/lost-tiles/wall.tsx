"use client";

import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./lost-tiles.module.css";
import { chosen, digit, letter, type Mode, missing, PLANS, reach, SIZE } from "./plan";

const CELLS = Array.from({ length: SIZE * SIZE }, (_, i) => ({
  c: i % SIZE,
  r: Math.floor(i / SIZE),
}));
const at = (c: number, r: number) => r * SIZE + c;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** One plate of the sign. It turns freely on two axles and always comes to rest flat. */
class Plate {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  /** Half turns it is on its way to. */
  tx = 0;
  ty = 0;
  kicks: { at: number; x: number; y: number; flip: boolean; first?: () => void }[] = [];
  last = 0;

  /** True while there is anything left to do. */
  tick(now: number, dt: number) {
    for (const k of this.kicks)
      if (now >= k.at) {
        k.first?.();
        if (k.flip) {
          this.tx += k.x;
          this.ty += k.y;
          this.last = now;
        } else {
          this.vx += k.x;
          this.vy += k.y;
        }
      }
    if (this.kicks.length) this.kicks = this.kicks.filter((k) => now < k.at);
    const ax = (this.tx * Math.PI - this.x) * 62 - this.vx * 9.5;
    const ay = (this.ty * Math.PI - this.y) * 62 - this.vy * 9.5;
    this.vx += ax * dt;
    this.vy += ay * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    const still =
      Math.abs(this.vx) + Math.abs(this.vy) < 0.02 &&
      Math.abs(this.tx * Math.PI - this.x) + Math.abs(this.ty * Math.PI - this.y) < 0.002;
    if (still) {
      this.x = this.tx * Math.PI;
      this.y = this.ty * Math.PI;
      this.vx = this.vy = 0;
    }
    return !still || this.kicks.length > 0;
  }
  get back() {
    return (this.tx + this.ty) % 2 !== 0;
  }
}

function Shapes() {
  return (
    <svg className={s.shapes} aria-hidden="true">
      <symbol id="lt-4" viewBox="0 0 100 100">
        <path fillRule="evenodd" d="M50 0H84V65H100V83H84V100H57V83H0V65ZM57 24L26 65H57Z" />
      </symbol>
      <symbol id="lt-0" viewBox="0 0 100 100">
        <path
          fillRule="evenodd"
          d="M50 0C80 0 100 19 100 50S80 100 50 100 0 81 0 50 20 0 50 0ZM50 17C35 17 27 29 27 50S35 83 50 83 73 71 73 50 65 17 50 17Z"
        />
      </symbol>
      <symbol id="lt-H" viewBox="0 0 100 100">
        <path d="M0 0H30V37H70V0H100V100H70V61H30V100H0Z" />
      </symbol>
      <symbol id="lt-O" viewBox="0 0 100 100">
        <path
          fillRule="evenodd"
          d="M50 0C80 0 100 19 100 50S80 100 50 100 0 81 0 50 20 0 50 0ZM50 25C37 25 30 34 30 50S37 75 50 75 70 66 70 50 63 25 50 25Z"
        />
      </symbol>
      <symbol id="lt-M" viewBox="0 0 100 100">
        <path d="M0 0H31L50 47L69 0H100V100H74V40L59 78H41L26 40V100H0Z" />
      </symbol>
      <symbol id="lt-E" viewBox="0 0 100 100">
        <path d="M0 0H98V24H30V39H90V61H30V76H100V100H0Z" />
      </symbol>
    </svg>
  );
}

const Line = ({ d, house }: { d: string; house?: boolean }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path d={d} />
    {house && <path className={s.house} d="M50 30L70 48V68H30V48Z" />}
  </svg>
);
const DRAWN = {
  straight: "M-6 50H106",
  bend: "M50 -6V0A50 50 0 0 0 100 50H106",
  house: "M-6 50H50",
};

export function Wall() {
  const [turns, setTurns] = useState<Record<Mode, number[]>>({
    wide: PLANS.wide.steps.map((p) => p.turn),
    tall: PLANS.tall.steps.map((p) => p.turn),
  });
  const [loose, setLoose] = useState<Record<number, number>>({});
  const [home, setHome] = useState(false);
  const [busy, setBusy] = useState(false);
  const wall = useRef<HTMLDivElement>(null);
  const act = useRef({
    move: (_: ReactPointerEvent) => {},
    ripple: (_: number) => {},
    reset: (_: boolean, __: number) => {},
    settle: () => {},
  });
  const later = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const box = wall.current;
    if (!box) return;
    const cells = [...box.querySelectorAll<HTMLElement>("[data-cell]")];
    const flips = cells.map((c) => c.querySelector("[data-flip]") as HTMLElement);
    const plates = cells.map(() => new Plate());
    const upright = matchMedia("(orientation: portrait)");
    const mode = (): Mode => (upright.matches ? "tall" : "wide");
    let isHome = false;
    let frame = 0;
    let then = 0;
    let before: { x: number; y: number; t: number; i: number } | null = null;
    let idle: ReturnType<typeof setTimeout> | undefined;

    /** Which side carries what: the digits, or the word. */
    const print = (i: number, back: boolean, word: boolean) => {
      const { c, r } = CELLS[i];
      const face = flips[i].children[back ? 1 : 0] as HTMLElement;
      const other = digit(c + (back ? 1 : 0), r);
      const sign = word ? letter(mode(), c, r) : other;
      face.querySelector("use")?.setAttribute("href", `#lt-${sign}`);
      face.toggleAttribute("data-red", word && chosen(mode(), c, r));
    };
    const show = (i: number) => {
      const p = plates[i];
      flips[i].style.transform =
        p.x || p.y
          ? `perspective(1100px) rotateX(${p.x.toFixed(4)}rad) rotateY(${p.y.toFixed(4)}rad)`
          : "";
    };
    const run = (t: number) => {
      const dt = Math.min(0.032, then ? (t - then) / 1000 : 0.008);
      then = t;
      let going = false;
      plates.forEach((p, i) => {
        const was = p.x + p.y * 7 + p.kicks.length;
        const more = p.tick(t, dt / 2) && p.tick(t, dt / 2);
        flips[i].toggleAttribute("data-turning", more);
        flips[i].toggleAttribute("data-back", p.back);
        if (more || was !== p.x + p.y * 7 + p.kicks.length) show(i);
        going ||= more;
      });
      frame = going ? requestAnimationFrame(run) : 0;
    };
    const wake = () => {
      if (frame) return;
      then = 0;
      frame = requestAnimationFrame(run);
    };
    const far = (i: number, j: number) =>
      Math.hypot(CELLS[i].c - CELLS[j].c, CELLS[i].r - CELLS[j].r);

    /** A shiver that runs outwards, getting weaker. */
    const ripple = (from: number, dx: number, dy: number, power: number) => {
      const now = performance.now();
      plates.forEach((p, i) => {
        const d = far(i, from);
        if (!d || d > 4.5) return;
        const out = {
          x: (CELLS[i].c - CELLS[from].c) / d + dx,
          y: (CELLS[i].r - CELLS[from].r) / d + dy,
        };
        const f = power * 0.62 ** (d - 1);
        p.kicks.push({ at: now + d * 75, x: -out.y * f, y: out.x * f, flip: false });
      });
      wake();
    };
    /** When nobody plays, everything goes back to its front, in one wave. */
    const tidy = (from: number) => {
      const now = performance.now();
      plates.forEach((p, i) => {
        const x = -(p.tx % 2);
        const y = -(p.ty % 2);
        if (x || y) p.kicks.push({ at: now + far(i, from) * 90, x, y, flip: true });
      });
      wake();
    };

    act.current = {
      move: (e) => {
        if (e.pointerType === "touch" && !e.isPrimary) return;
        if (calm()) return;
        const el = (e.target as HTMLElement).closest<HTMLElement>("[data-cell]");
        const i = el ? cells.indexOf(el) : -1;
        const now = performance.now();
        const was = before;
        before = { x: e.clientX, y: e.clientY, t: now, i };
        if (!was || i < 0 || i === was.i) return;
        const dx = e.clientX - was.x;
        const dy = e.clientY - was.y;
        const speed = Math.hypot(dx, dy) / Math.max(4, now - was.t);
        const p = plates[i];
        const side = Math.abs(dx) >= Math.abs(dy);
        const way = side ? Math.sign(dx) : -Math.sign(dy);
        if (speed > 0.35 && now - p.last > 380) {
          if (side) p.ty += way;
          else p.tx += way;
          p.last = now;
          ripple(
            i,
            (dx / (Math.hypot(dx, dy) || 1)) * 0.5,
            (dy / (Math.hypot(dx, dy) || 1)) * 0.5,
            3.4,
          );
        } else if (side) p.vy += way * 3;
        else p.vx += way * 3;
        clearTimeout(idle);
        idle = setTimeout(() => tidy(i), 1900);
        wake();
      },
      ripple: (i) => {
        if (!calm()) ripple(i, 0, 0, 3);
      },
      settle: () => {
        for (const c of cells) c.style.removeProperty("--wait");
      },
      reset: (word, from) => {
        isHome = word;
        clearTimeout(idle);
        const now = performance.now();
        plates.forEach((p, i) => {
          if (calm()) {
            print(i, false, word);
            print(i, true, word);
            return;
          }
          const d = far(i, from);
          cells[i].style.setProperty("--wait", `${Math.round(d * 130)}ms`);
          p.kicks = [];
          const row = CELLS[i].r % 2 ? 1 : -1;
          p.kicks.push({
            at: now + d * 130,
            x: -(p.tx % 2),
            // An odd number of half turns shows the other side.
            y: row - (p.ty % 2) * 2 + (p.tx % 2 ? row : 0),
            flip: true,
            first: () => {
              const to = !p.back;
              print(i, to, word);
              later.current.push(setTimeout(() => print(i, !to, word), 700));
            },
          });
        });
        wake();
      },
    };
    const swap = () => {
      if (!isHome) return;
      for (let i = 0; i < cells.length; i++) {
        print(i, false, true);
        print(i, true, true);
      }
    };
    upright.addEventListener("change", swap);
    const timers = later.current;
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      upright.removeEventListener("change", swap);
      for (const t of timers) clearTimeout(t);
    };
  }, []);

  const wait = (ms: number, f: () => void) => {
    later.current.push(setTimeout(f, calm() ? 0 : ms));
  };
  const arrive = (mode: Mode) => {
    const { c, r } = PLANS[mode].steps[PLANS[mode].steps.length - 1];
    setBusy(true);
    wait(720, () => {
      setHome(true);
      act.current.reset(true, at(c, r));
      wait(1500, () => {
        setBusy(false);
        act.current.settle();
      });
    });
  };
  const turn = (mode: Mode, i: number) => {
    if (busy || home) return;
    const next = turns[mode].map((t, j) => (j === i ? t + 1 : t));
    setTurns({ ...turns, [mode]: next });
    const { c, r } = PLANS[mode].steps[i];
    act.current.ripple(at(c, r));
    if (reach(mode, next) === next.length) arrive(mode);
  };
  /** The button does it for you, one tile after the other. */
  const solve = () => {
    if (busy || home) return;
    const mode: Mode = matchMedia("(orientation: portrait)").matches ? "tall" : "wide";
    const next = [...turns[mode]];
    let n = 0;
    setBusy(true);
    next.forEach((t, i) => {
      const more = missing(mode, i, t);
      if (!more) return;
      next[i] = t + more;
      const now = [...next];
      const { c, r } = PLANS[mode].steps[i];
      wait(n++ * 170, () => {
        setTurns((old) => ({ ...old, [mode]: now }));
        act.current.ripple(at(c, r));
      });
    });
    wait(n * 170, () => arrive(mode));
  };
  const lose = () => {
    if (busy) return;
    setBusy(true);
    setHome(false);
    act.current.reset(false, at(3, 3));
    wait(1300, () => {
      act.current.settle();
      setLoose({});
      const back = (mode: Mode) =>
        turns[mode].map((t, i) => {
          const want = PLANS[mode].steps[i].turn;
          return t + ((((want - t) % 4) + 4) % 4);
        });
      setTurns({ wide: back("wide"), tall: back("tall") });
      setBusy(false);
    });
  };

  const flow = { wide: reach("wide", turns.wide), tall: reach("tall", turns.tall) };

  return (
    <div className={s.page} data-home={home || undefined}>
      <Shapes />
      <header className={s.top}>
        <a href="#top" className={s.brand}>
          Ostrander
        </a>
        <a href="#contact" className={`${s.pill} ${s.contact}`}>
          Contact
        </a>
      </header>

      <div
        ref={wall}
        className={s.wall}
        onPointerMove={(e) => act.current.move(e)}
        onPointerDown={(e) => {
          const el = (e.target as HTMLElement).closest<HTMLElement>("[data-cell]");
          if (!el || e.button || (e.target as HTMLElement).closest("button")) return;
          const i = Number(el.dataset.cell);
          setLoose((old) => ({ ...old, [i]: (old[i] ?? 0) + 1 }));
          act.current.ripple(i);
        }}
      >
        <div className={s.grid}>
          {CELLS.map(({ c, r }, i) => {
            const on = (["wide", "tall"] as const).map((mode) => {
              const n = PLANS[mode].steps.findIndex((p) => p.c === c && p.r === r);
              const { start } = PLANS[mode];
              return { mode, n, start: start.c === c && start.r === r };
            });
            // At home the signs stand up again; the line keeps its turns while it fades.
            const [w, t] = on.map(({ mode, n }) => (n < 0 ? 0 : turns[mode][n]) + (loose[i] ?? 0));
            const up = (n: number) => (home ? Math.round(n / 4) * 4 : n);
            return (
              <div
                key={`${c} ${r}`}
                data-cell={i}
                className={s.cell}
                style={
                  {
                    "--wide": up(w),
                    "--tall": up(t),
                    "--wide-line": w,
                    "--tall-line": t,
                  } as CSSProperties
                }
              >
                <div className={s.flip} data-flip>
                  {[0, 1].map((back) => (
                    <div key={back} className={s.face}>
                      <svg viewBox="0 0 100 100" aria-hidden="true">
                        <use href={`#lt-${digit(c + back, r)}`} />
                      </svg>
                    </div>
                  ))}
                </div>
                {on.map(({ mode, n, start }) => {
                  if (start)
                    return (
                      <span key={mode} className={s.line} data-mode={mode} data-flow>
                        <Line d={mode === "wide" ? "M-120 50H106" : "M-6 50H220"} />
                      </span>
                    );
                  if (n < 0) return null;
                  const { piece } = PLANS[mode].steps[n];
                  const drawn = (
                    <Line
                      d={piece === "house" && mode === "tall" ? "M50 -6V50" : DRAWN[piece]}
                      house={piece === "house"}
                    />
                  );
                  const fed = flow[mode] > n || undefined;
                  if (piece === "house")
                    return (
                      <span key={mode} className={s.line} data-mode={mode} data-flow={fed}>
                        {drawn}
                      </span>
                    );
                  return (
                    <button
                      key={mode}
                      type="button"
                      className={s.line}
                      data-mode={mode}
                      data-flow={fed}
                      disabled={home}
                      aria-label={`Turn tile ${n + 1} of ${PLANS[mode].steps.length - 1}, ${missing(mode, n, turns[mode][n]) ? "does not fit yet" : "fits"}`}
                      onClick={() => turn(mode, n)}
                    >
                      {drawn}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <div className={s.note}>
        <h1>{home ? "There it is. You’re home." : "404. This page took a wrong turn."}</h1>
        <p aria-live="polite">
          {home
            ? "The wall says so on every floor."
            : "Turn the tiles until the line reaches the house."}
        </p>
        <div className={s.keys}>
          {home ? (
            <>
              <a href="#home" className={s.pill}>
                Open the homepage
              </a>
              <button type="button" className={`${s.pill} ${s.plain}`} onClick={lose}>
                Get lost again
              </button>
            </>
          ) : (
            <button type="button" className={s.pill} onClick={solve}>
              Take me home
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
