"use client";

import {
  type CSSProperties,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { type Plan, plans } from "./plans";
import s from "./pricing-folders.module.css";

/** Heights above the drawer edge, in pixels. */
const LOW = 292;
const OPEN = 322;
const TOP = 460;
/** How far the sheet's top edge sits under the top of the tab when the folder is closed. */
const TUCK = 48;

type Spring = { x: number; v: number; to: number };
const step = (p: Spring, dt: number, stiffness: number, damping: number) => {
  p.v += ((p.to - p.x) * stiffness - p.v * damping) * dt;
  p.x += p.v * dt;
};

export function Price({ plan, yearly }: { plan: Plan; yearly: boolean }) {
  return (
    <p className={s.price} data-yearly={yearly || undefined}>
      <span className={s.srOnly}>${yearly ? plan.yearly : plan.monthly} a month</span>
      <span className={s.clip} aria-hidden="true">
        <span className={s.amount}>${plan.monthly}</span>
        <span className={s.amount}>${plan.yearly}</span>
      </span>
      <span className={s.per} aria-hidden="true">
        a month
      </span>
    </p>
  );
}

export function Drawer({
  yearly,
  onYearly,
  onChoose,
}: {
  yearly: boolean;
  onYearly: (on: boolean) => void;
  onChoose: (id: Plan["id"]) => void;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const folders = useRef<(HTMLElement | null)[]>([]);
  const sheets = useRef<(HTMLDivElement | null)[]>([]);
  const sim = useRef(
    plans.map((p) => ({
      lift: { x: p.rest, v: 0, to: p.rest } as Spring,
      sheet: { x: 0, v: 0, to: 0 } as Spring,
    })),
  );
  const frame = useRef(0);
  const hover = useRef(-1);
  const opened = useRef<number | null>(null);
  const drag = useRef({ i: -1, y: 0, from: 0, last: 0, at: 0, speed: 0, moved: false });

  const run = useCallback(() => {
    if (frame.current) return;
    let before = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.032, before ? (now - before) / 1000 : 0.016) / 4;
      before = now;
      let busy = false;
      sim.current.forEach((f, i) => {
        const held = drag.current.i === i && drag.current.moved;
        for (let k = 0; k < 4; k++) {
          // Heavier folders to the right: a touch slower to get going.
          if (!held) step(f.lift, dt, 190 - i * 16, 19 - i * 0.6);
          step(f.sheet, dt, 130, 17);
        }
        for (const p of [f.lift, f.sheet]) {
          if (Math.abs(p.v) + Math.abs(p.to - p.x) > 0.15) busy = true;
          else if (!held) {
            p.x = p.to;
            p.v = 0;
          }
        }
        const folder = folders.current[i];
        const sheet = sheets.current[i];
        if (folder) folder.style.setProperty("--lift", `${f.lift.x.toFixed(2)}px`);
        if (sheet) sheet.style.transform = `translateY(${(-f.sheet.x).toFixed(2)}px)`;
      });
      frame.current = busy || drag.current.moved ? requestAnimationFrame(tick) : 0;
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  const aim = useCallback(() => {
    const room = area.current?.clientHeight ?? 700;
    const tall = Math.min(1.3, Math.max(1, room / 700));
    const flat = matchMedia("(max-width: 900px)").matches;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (flat) {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      for (const el of sheets.current) el?.style.removeProperty("transform");
      return;
    }
    sim.current.forEach((f, i) => {
      const content =
        (sheets.current[i]?.firstElementChild as HTMLElement | null)?.offsetHeight ?? 240;
      const on = opened.current === i;
      const up = hover.current === i && !on ? 14 : 0;
      if (on) f.lift.to = Math.max(OPEN, Math.min(TOP * tall, room - content));
      else f.lift.to = (opened.current === null ? plans[i].rest * tall : LOW) + up;
      f.sheet.to = on ? content + TUCK : up * 0.7;
      if (still) {
        f.lift.x = f.lift.to;
        f.sheet.x = f.sheet.to;
      }
    });
    run();
  }, [run]);

  const toggle = useCallback(
    (i: number) => {
      const next = opened.current === i ? null : i;
      opened.current = next;
      setOpen(next);
      // Friction: the neighbours come along a little before they drop back.
      if (next !== null && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        sim.current.forEach((f, k) => {
          if (Math.abs(k - i) === 1) f.lift.v += 420;
        });
      aim();
    },
    [aim],
  );

  useEffect(() => {
    if (!area.current) return;
    // On a slow page the entrance can be over before we get here.
    for (const el of folders.current)
      if (el && !el.getAnimations().length) el.style.animation = "none";
    const ro = new ResizeObserver(aim);
    ro.observe(area.current);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && opened.current !== null) toggle(opened.current);
    };
    addEventListener("keydown", key);
    return () => {
      ro.disconnect();
      removeEventListener("keydown", key);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [aim, toggle]);

  const begin = (id: Plan["id"]) => {
    onChoose(id);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const email = document.getElementById("folders-email");
    document.getElementById("start")?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
    email?.focus({ preventScroll: true });
  };

  // A folder can also be pulled up or pushed down by hand.
  const grab = (e: PointerEvent, i: number) => {
    if (e.pointerType === "touch" || e.button || (e.target as Element).closest("button, a")) return;
    if (matchMedia("(max-width: 900px)").matches) return;
    const x = sim.current[i].lift.x;
    drag.current = {
      i,
      y: e.clientY,
      from: x,
      last: e.clientY,
      at: e.timeStamp,
      speed: 0,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const pull = (e: PointerEvent, i: number) => {
    const d = drag.current;
    if (d.i !== i) return;
    const by = d.y - e.clientY;
    if (!d.moved && Math.abs(by) < 5) return;
    d.moved = true;
    const f = sim.current[i];
    const x = d.from + by;
    f.lift.x = x > TOP ? TOP + (x - TOP) * 0.25 : x < 240 ? 240 + (x - 240) * 0.25 : x;
    f.lift.v = 0;
    const gap = Math.max(1, e.timeStamp - d.at);
    d.speed = d.speed * 0.6 + ((d.last - e.clientY) / gap) * 400;
    d.last = e.clientY;
    d.at = e.timeStamp;
    run();
  };
  const drop = (i: number) => {
    const d = drag.current;
    if (d.i !== i) return;
    d.i = -1;
    if (!d.moved) {
      toggle(i);
      return;
    }
    d.moved = false;
    const by = sim.current[i].lift.x - d.from + d.speed * 0.12;
    const on = opened.current === i;
    sim.current[i].lift.v = d.speed;
    if ((!on && by > 50) || (on && by < -50)) toggle(i);
    else aim();
  };

  return (
    <header className={s.drawer}>
      <div className={s.bar}>
        <a href="#top" className={s.brand}>
          <svg viewBox="0 0 30 26" aria-hidden="true">
            <path d="M2 24V8.500a3 3 0 0 1 3-3h5.500l3 4H25a3 3 0 0 1 3 3V24M2 24h26M9 2h12.500l2.500 3" />
          </svg>
          Pennywick
        </a>
        <nav className={s.nav} aria-label="On this page">
          <a href="#compare">Compare</a>
          <a href="#questions">Questions</a>
          <a href="#start">Start</a>
        </nav>
      </div>

      <div ref={area} className={s.area} data-open={open !== null || undefined}>
        <h1 className={s.title}>Three ways to never open a shoebox of receipts again.</h1>
        <div className={s.folders}>
          {plans.map((p, i) => {
            const on = open === i;
            return (
              // biome-ignore lint/a11y/noStaticElementInteractions: pointer shortcut, the button inside does the same
              <article
                key={p.id}
                ref={(el) => {
                  folders.current[i] = el;
                }}
                className={s.folder}
                data-plan={p.id}
                data-open={on || undefined}
                style={{ "--lift": `${p.rest}px`, "--order": i } as CSSProperties}
                aria-labelledby={`folder-${p.id}`}
                // The entrance plays once; without this a change of layout would play it again.
                onAnimationEnd={(e) => {
                  if (e.target === e.currentTarget) e.currentTarget.style.animation = "none";
                }}
                onPointerDown={(e) => grab(e, i)}
                onPointerMove={(e) => pull(e, i)}
                onPointerUp={() => drop(i)}
                onPointerCancel={() => drop(i)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "touch") return;
                  hover.current = i;
                  aim();
                }}
                onPointerLeave={() => {
                  hover.current = -1;
                  aim();
                }}
              >
                <div className={s.front}>
                  <div className={s.tab}>
                    <Shoulder side="left" />
                    <h2 id={`folder-${p.id}`}>{p.name}</h2>
                    <Shoulder side="right" />
                  </div>
                  <div className={s.body}>
                    <p className={s.text}>{p.text}</p>
                    <div className={s.foot}>
                      <Price plan={p} yearly={yearly} />
                      <button
                        type="button"
                        className={s.look}
                        aria-expanded={on}
                        aria-controls={`sheet-${p.id}`}
                        onClick={() => toggle(i)}
                      >
                        {on ? "Close" : "Open"}
                        <span className={s.srOnly}> the {p.name} folder</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className={s.pocket} id={`sheet-${p.id}`} inert={!on}>
                  <div
                    ref={(el) => {
                      sheets.current[i] = el;
                    }}
                    className={s.sheet}
                  >
                    <div className={s.print}>
                      <ul>
                        {p.inside.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                      <button type="button" className={s.choose} onClick={() => begin(p.id)}>
                        Start with {p.name}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className={s.lip}>
        <button
          type="button"
          role="switch"
          aria-checked={yearly}
          className={s.switch}
          onClick={() => onYearly(!yearly)}
        >
          <span className={s.track} aria-hidden="true" />
          Pay yearly, save 10%
        </button>
        <p>No setup fee. Leave with a month’s notice.</p>
      </div>
    </header>
  );
}

/** The curve that leads from the tab down to the folder's edge. */
function Shoulder({ side }: { side: "left" | "right" }) {
  return (
    <svg className={s.shoulder} data-side={side} viewBox="0 0 44 58" aria-hidden="true">
      <path d="M0 0C14 0 18 8 22 26S32 58 44 58H0Z" />
    </svg>
  );
}
