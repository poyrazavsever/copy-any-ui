"use client";

import { Check, ShoppingBag, X } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  memo,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./print-editions.module.css";
import { EDITION, PRINTS } from "./prints";

const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const euro = (v: number) => `€${v}`;
const SWEEP = 300;
const angleOf = (n: number) => -SWEEP / 2 + ((n - 1) / (EDITION - 1)) * SWEEP;

const Sheet = memo(function Sheet({
  print,
  n,
  signed,
}: {
  print: number;
  n: number;
  signed?: boolean;
}) {
  const p = PRINTS[print];
  return (
    <svg viewBox="0 0 500 700" className={s.sheet} aria-hidden="true">
      <path fill={p.paper} d="M0 0h500v700H0z" />
      <g transform="translate(50 54)" className={p.dark ? undefined : s.inks}>
        {p.draw(n).map((d, i) => (
          <path key={p.inks[i]} fill={p.inks[i]} fillRule="evenodd" d={d} />
        ))}
      </g>
      {signed && (
        <text
          x="50"
          y="664"
          className={s.pencil}
          fill={p.dark && p.paper === "#1c2352" ? "#f6f1e6" : "#1c2352"}
        >
          {n}/{EDITION}
        </text>
      )}
    </svg>
  );
});

/** The late sun through a window with a plant in it. Everything outside the panes is shade. */
function Sun() {
  return (
    <div className={s.sun} aria-hidden="true">
      <svg aria-hidden="true" viewBox="0 0 1000 640" preserveAspectRatio="none">
        <defs>
          <filter id="print-editions-soft" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id="print-editions-leaf" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.4" />
          </filter>
          <path id="print-editions-l" d="M0 0C16-26 56-34 92-8C60 14 22 20 0 0Z" />
          <mask
            id="print-editions-sun"
            maskUnits="userSpaceOnUse"
            x="-3000"
            y="-3000"
            width="7000"
            height="7000"
          >
            <path fill="#fff" d="M-3000-3000h7000v7000h-7000z" />
            <g
              fill="#000"
              filter="url(#print-editions-soft)"
              transform="matrix(1 .13 -.3 1 190 -60)"
            >
              <path d="M70 40h178v262H70zM268 40h178v262H268zM466 40h178v262H466zM70 324h178v300H70zM268 324h178v300H268zM466 324h178v300H466z" />
            </g>
            <g fill="#fff" stroke="#fff" filter="url(#print-editions-leaf)" opacity=".86">
              <path
                d="M760 700C740 560 700 430 610 330M720 520C690 440 700 360 740 290"
                fill="none"
                strokeWidth="6"
              />
              {[
                [612, 332, 200],
                [630, 356, 255],
                [650, 385, 170],
                [668, 414, 300],
                [684, 446, 185],
                [704, 482, 320],
                [716, 520, 195],
                [734, 566, 335],
                [738, 300, 250],
                [722, 340, 325],
                [708, 380, 215],
                [702, 420, 350],
              ].map(([x, y, a]) => (
                <use
                  key={y}
                  href="#print-editions-l"
                  transform={`translate(${x} ${y}) rotate(${a})`}
                />
              ))}
            </g>
          </mask>
        </defs>
        <path
          className={s.shade}
          mask="url(#print-editions-sun)"
          d="M-3000-3000h7000v7000h-7000z"
        />
      </svg>
    </div>
  );
}

function Dial({ n, onTurn }: { n: number; onTurn: (n: number) => void }) {
  const turning = useRef<{ last: number; at: number } | null>(null);
  const angle = (e: PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    return (
      (Math.atan2(e.clientX - b.left - b.width / 2, b.top + b.height / 2 - e.clientY) * 180) /
      Math.PI
    );
  };
  const set = (at: number) => {
    const next = Math.round(1 + ((at + SWEEP / 2) / SWEEP) * (EDITION - 1));
    onTurn(Math.min(EDITION, Math.max(1, next)));
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const b = e.currentTarget.getBoundingClientRect();
    const far =
      Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) /
      (b.width / 2);
    const a = angle(e);
    // On the ticks: jump there. On the knob: hold it and turn.
    const jump = far > 0.76 && Math.abs(a) <= SWEEP / 2 + 6;
    const at = jump ? Math.max(-SWEEP / 2, Math.min(SWEEP / 2, a)) : angleOf(n);
    if (jump) set(at);
    turning.current = { last: a, at };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const t = turning.current;
    if (!t) return;
    const a = angle(e);
    const by = ((a - t.last + 540) % 360) - 180;
    t.last = a;
    t.at = Math.max(-SWEEP / 2, Math.min(SWEEP / 2, t.at + by));
    set(t.at);
  };
  const up = () => {
    turning.current = null;
  };
  const key = (e: KeyboardEvent) => {
    const to = {
      ArrowUp: n + 1,
      ArrowRight: n + 1,
      ArrowDown: n - 1,
      ArrowLeft: n - 1,
      PageUp: n + 10,
      PageDown: n - 10,
      Home: 1,
      End: EDITION,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onTurn(Math.min(EDITION, Math.max(1, to)));
  };
  return (
    <div
      className={s.dial}
      role="slider"
      tabIndex={0}
      aria-label="Edition number"
      aria-valuemin={1}
      aria-valuemax={EDITION}
      aria-valuenow={n}
      aria-valuetext={`Number ${n} of ${EDITION}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
    >
      <svg viewBox="-100 -100 200 200" aria-hidden="true">
        {Array.from({ length: EDITION }, (_, i) => (
          <path
            key={angleOf(i + 1)}
            className={i + 1 === n ? s.tickNow : i + 1 < n ? s.tickPast : s.tick}
            d={i % 10 === 9 || i === 0 ? "M0-96V-84" : "M0-94V-86"}
            transform={`rotate(${angleOf(i + 1).toFixed(2)})`}
          />
        ))}
      </svg>
      <span className={s.knob} style={{ transform: `rotate(${angleOf(n)}deg)` }} />
      <span className={s.number}>{n}</span>
    </div>
  );
}

type Flight = { print: number; n: number; from: DOMRect };

export function Shop() {
  const [open, setOpen] = useState(1);
  const [numbers, setNumbers] = useState(PRINTS.map((p) => p.start));
  /** The number that is really on the paper; the roller catches up with the dial. */
  const [printed, setPrinted] = useState(PRINTS[1].start);
  const [rolling, setRolling] = useState<{ n: number; up: boolean; quick: boolean } | null>(null);
  const [leaving, setLeaving] = useState<Flight | null>(null);
  const [bag, setBag] = useState<{ print: number; n: number }[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [said, setSaid] = useState("");

  const wall = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const wet = useRef<HTMLDivElement>(null);
  const roller = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLSpanElement | null)[]>([]);
  const lift = useRef(false);
  const last = useRef({ up: true, when: 0 });
  const bagBox = useRef<HTMLDivElement>(null);
  const bagButton = useRef<HTMLButtonElement>(null);

  const n = numbers[open];
  const print = PRINTS[open];
  const mine = bag.some((b) => b.print === open && b.n === n);
  const total = bag.reduce((sum, b) => sum + PRINTS[b.print].price, 0);

  const turn = (next: number) => {
    if (next === n) return;
    setNumbers((now) => now.map((v, i) => (i === open ? next : v)));
    if (isCalm()) setPrinted(next);
  };

  // The press: as long as the paper and the dial disagree, the roller makes another pass.
  useEffect(() => {
    if (rolling || printed === n) return;
    const quick = performance.now() - last.current.when < 260;
    setRolling({ n, up: quick ? !last.current.up : false, quick });
  }, [rolling, printed, n]);

  useLayoutEffect(() => {
    const sheet = wet.current;
    const bar = roller.current;
    if (!rolling || !sheet || !bar) return;
    const { up, quick } = rolling;
    const height = sheet.offsetHeight;
    const time = {
      duration: quick ? 460 : 900,
      easing: quick ? "ease-in-out" : "cubic-bezier(.5,.05,.3,1)",
      fill: "both",
    } as const;
    const away = 0.09;
    const share = away / (1 + away * 2);
    // The edge of the new ink sits under the middle of the roller all the way.
    const clip = up
      ? [`inset(${(1 + away) * 100}% 0 0 0)`, `inset(${-away * 100}% 0 0 0)`]
      : [`inset(0 0 ${(1 + away) * 100}% 0)`, `inset(0 0 ${-away * 100}% 0)`];
    const from = height * (up ? 1 + away : -away);
    const to = height * (up ? -away : 1 + away);
    const a = sheet.animate({ clipPath: clip }, time);
    const b = bar.animate({ transform: [`translateY(${from}px)`, `translateY(${to}px)`] }, time);
    const c = bar.animate(
      [
        { opacity: quick ? 1 : 0 },
        { opacity: 1, offset: share },
        { opacity: 1, offset: 1 - share },
        { opacity: 0 },
      ],
      { duration: time.duration, fill: "both" },
    );
    let live = true;
    a.finished
      .then(() => {
        if (!live) return;
        last.current = { up, when: performance.now() };
        setPrinted(rolling.n);
        setRolling(null);
      })
      .catch(() => {});
    return () => {
      live = false;
      for (const x of [a, b, c]) x.cancel();
    };
  }, [rolling]);

  const show = (i: number) => {
    if (i === open) {
      wall.current?.scrollIntoView({ behavior: isCalm() ? "auto" : "smooth" });
      return;
    }
    const from = poster.current?.getBoundingClientRect();
    if (from) setLeaving({ print: open, n: numbers[open], from: shift(from) });
    lift.current = true;
    setRolling(null);
    setPrinted(numbers[i]);
    setOpen(i);
    setSaid(`${PRINTS[i].name} is on the wall`);
    wall.current?.scrollIntoView({ behavior: isCalm() ? "auto" : "smooth" });
  };

  // Lifting a print: it starts where its card is and travels up into the light.
  useLayoutEffect(() => {
    const el = poster.current;
    const card = cards.current[open];
    if (!lift.current || !el || !card) return;
    lift.current = false;
    if (isCalm()) return;
    for (const a of el.getAnimations()) a.cancel();
    fly(el, card.getBoundingClientRect(), el.getBoundingClientRect(), -2.5, true);
  }, [open]);

  useLayoutEffect(() => {
    const el = ghost.current;
    if (!leaving || !el) return;
    const card = cards.current[leaving.print];
    if (isCalm() || !card) {
      setLeaving(null);
      return;
    }
    const own = el.getBoundingClientRect();
    const at = leaving.from;
    const a = fly(
      el,
      own,
      card.getBoundingClientRect(),
      3,
      false,
      new DOMRect(at.x - scrollX, at.y - scrollY, at.width, at.height),
    );
    let live = true;
    a.finished.then(() => live && setLeaving(null)).catch(() => {});
    return () => {
      live = false;
      a.cancel();
    };
  }, [leaving]);

  useEffect(() => {
    if (!bagOpen) return;
    const away = (e: Event) => {
      if (e instanceof globalThis.KeyboardEvent) {
        if (e.key !== "Escape") return;
        bagButton.current?.focus();
      } else if (bagBox.current?.contains(e.target as Node)) return;
      setBagOpen(false);
    };
    document.addEventListener("keydown", away);
    document.addEventListener("pointerdown", away);
    return () => {
      document.removeEventListener("keydown", away);
      document.removeEventListener("pointerdown", away);
    };
  }, [bagOpen]);

  return (
    <>
      <section ref={wall} className={s.wall} aria-label="On the wall">
        <div className={s.plaster} aria-hidden="true" />
        <div className={s.hang}>
          {leaving && (
            <div ref={ghost} className={s.ghost}>
              <Sheet print={leaving.print} n={leaving.n} signed />
            </div>
          )}
          <div
            ref={poster}
            className={s.poster}
            role="img"
            aria-label={`${print.name}, number ${n} of ${EDITION}`}
            style={{ "--ink": print.inks[0] } as CSSProperties}
          >
            <Sheet print={open} n={printed} signed />
            {rolling && (
              <>
                <div ref={wet} className={s.wet}>
                  <Sheet print={open} n={rolling.n} signed />
                </div>
                <div ref={roller} className={s.roller}>
                  <span />
                </div>
              </>
            )}
          </div>
        </div>
        <Sun />

        <header className={s.nav}>
          <a href="#top" className={s.brand}>
            Nightpress
          </a>
          <div ref={bagBox} className={s.bagBox}>
            <button
              ref={bagButton}
              type="button"
              className={s.bag}
              aria-expanded={bagOpen}
              aria-label={`Bag, ${bag.length} ${bag.length === 1 ? "print" : "prints"}`}
              onClick={() => setBagOpen(!bagOpen)}
            >
              <ShoppingBag aria-hidden="true" />
              <span key={bag.length} className={s.count}>
                {bag.length}
              </span>
            </button>
            {bagOpen && (
              <div className={s.panel}>
                {bag.length ? (
                  <>
                    <ul>
                      {bag.map((b) => (
                        <li key={`${b.print}-${b.n}`}>
                          <span className={s.mini}>
                            <Sheet print={b.print} n={b.n} />
                          </span>
                          <span>
                            {PRINTS[b.print].name}
                            <small>
                              {b.n}/{EDITION}
                            </small>
                          </span>
                          <span className={s.sum}>{euro(PRINTS[b.print].price)}</span>
                          <button
                            type="button"
                            aria-label={`Remove ${PRINTS[b.print].name}, number ${b.n}`}
                            onClick={() => {
                              setBag(bag.filter((x) => x !== b));
                              bagButton.current?.focus();
                            }}
                          >
                            <X aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                    <p className={s.total}>
                      Total <span className={s.sum}>{euro(total)}</span>
                    </p>
                  </>
                ) : (
                  <p>Nothing in here yet.</p>
                )}
              </div>
            )}
          </div>
        </header>

        <h1 className={s.title}>One rule, fifty prints</h1>

        <div className={s.side}>
          <div>
            <h2>{print.name}</h2>
            <p>{print.rule}</p>
          </div>
          <Dial n={n} onTurn={turn} />
          <button
            type="button"
            className={s.add}
            aria-disabled={mine}
            onClick={() => {
              if (mine) return;
              setBag([...bag, { print: open, n }]);
              setSaid(`${print.name}, number ${n}, is in your bag`);
            }}
          >
            {mine ? (
              <>
                <Check aria-hidden="true" />
                No. {n} is yours
              </>
            ) : (
              <>
                Take no. {n} <span className={s.sum}>{euro(print.price)}</span>
              </>
            )}
          </button>
        </div>
      </section>

      <section className={s.shelf} aria-label="All prints">
        <ul>
          {PRINTS.map((p, i) => (
            <li key={p.name}>
              <button type="button" aria-pressed={i === open} onClick={() => show(i)}>
                <span className={s.tile}>
                  {i === open && <span className={s.away}>On the wall</span>}
                  <span
                    ref={(el) => {
                      cards.current[i] = el;
                    }}
                    className={s.card}
                    data-gone={i === open || leaving?.print === i}
                  >
                    <Sheet print={i} n={numbers[i]} />
                  </span>
                </span>
                <span className={s.label}>
                  {p.name}
                  <span className={s.sum}>{euro(p.price)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className={s.end}>
          Screen printed on 300 g cotton paper, 50 × 70 cm. When fifty are gone, the screens are
          washed.
        </p>
      </section>
      <p className={s.hidden} role="status">
        {said}
      </p>
    </>
  );
}

/** A place on the page instead of on the screen, so scrolling does not move it. */
const shift = (r: DOMRect) => new DOMRect(r.x + scrollX, r.y + scrollY, r.width, r.height);

/** Moves an element between two places with a slight tilt half way. */
function fly(el: HTMLElement, a: DOMRect, b: DOMRect, tilt: number, up: boolean, start?: DOMRect) {
  // `own` is where the element lies without a transform.
  const own = up ? b : a;
  const from = start ?? a;
  const put = (r: { x: number; y: number; width: number }, turn: number) =>
    `translate(${r.x - own.x}px, ${r.y - own.y}px) scale(${r.width / own.width}) rotate(${turn}deg)`;
  const mid = {
    x: from.x + (b.x - from.x) * 0.45,
    y: from.y + (b.y - from.y) * 0.55 - 20,
    width: from.width + (b.width - from.width) * 0.5,
  };
  return el.animate(
    [
      { transform: put(from, 0), easing: "cubic-bezier(.5,0,.8,.6)" },
      { transform: put(mid, tilt), offset: 0.42, easing: "cubic-bezier(.15,.5,.25,1)" },
      { transform: put(b, 0) },
    ],
    { duration: up ? 950 : 700, fill: up ? "none" : "both" },
  );
}
