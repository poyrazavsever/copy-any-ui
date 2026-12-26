"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { CookieArt } from "./cookie";
import s from "./cookie-drawers.module.css";
import { type Cookie, drawers } from "./drawers";
import { engine, type Slide } from "./motion";

/** Ajar means: have a look, nothing is decided. It counts as no. */
type State = "ajar" | "open" | "shut";
type Slip = { cookie: Cookie; left: number; top: number; below: boolean };

const AJAR = 0.44;
const first: State[] = drawers.map((d) => (d.fixed ? "open" : "ajar"));
const words: Record<State, string> = {
  ajar: "Not decided",
  open: "Open, allowed",
  shut: "Shut, not allowed",
};
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise((done) => setTimeout(done, still() ? 0 : ms));
const cookiesIn = (states: State[]) =>
  drawers.reduce((n, d, i) => n + (states[i] === "open" ? d.cookies.length : 0), 0);

export function Cabinet() {
  const [states, setStates] = useState(first);
  const [slip, setSlip] = useState<Slip | null>(null);
  const [away, setAway] = useState(false);
  const [saved, setSaved] = useState(0);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  const cabinet = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLButtonElement>(null);
  const slots = useRef<(HTMLLIElement | null)[]>([]);
  const slides = useRef<Slide[]>([]);
  const run = useRef<ReturnType<typeof engine>>(null);
  const drag = useRef<{ i: number; y: number; from: number; id: number; moved: boolean } | null>(
    null,
  );
  const now = useRef(states);
  now.current = states;

  /** Measures the drawers and puts every cookie where the page already shows it. */
  const measure = useCallback(() => {
    slides.current = slots.current.flatMap((slot, i) => {
      const tray = slot?.querySelector<HTMLElement>("[data-tray]");
      if (!slot || !tray) return [];
      const depth = tray.offsetHeight;
      const at = { open: depth, ajar: depth * AJAR, shut: 0 }[now.current[i]];
      const bodies = [...tray.querySelectorAll<HTMLElement>("[data-cookie]")].map((el) => {
        const r = el.offsetWidth / 2;
        const homeX = el.offsetLeft + r;
        const homeY = el.offsetTop + r;
        return { el, homeX, homeY, x: homeX, y: homeY, vx: 0, vy: 0, turn: 0, r };
      });
      return [
        {
          slot,
          at,
          speed: 0,
          goal: at,
          held: false,
          shake: 0,
          width: tray.offsetWidth,
          depth,
          bodies,
        },
      ];
    });
  }, []);

  useEffect(() => {
    const start = () => {
      run.current?.stop();
      measure();
      run.current = engine(slides.current, (i, force) => {
        /* A stop goes through the wood: the whole cabinet gives a little, the neighbours rattle. */
        const hard = Math.min(1, force / 900);
        cabinet.current?.animate(
          [
            { translate: "0 0" },
            { translate: `0 ${(-3.5 * hard).toFixed(1)}px` },
            { translate: `0 ${(1.5 * hard).toFixed(1)}px` },
            { translate: "0 0" },
          ],
          { duration: 220, easing: "ease-out" },
        );
        slides.current.forEach((d, k) => {
          const near = 1 / (1 + Math.abs(i - k) * 1.4);
          d.shake = 1.1 * hard * near;
          if (k !== i) for (const b of d.bodies) b.vy -= 90 * hard * near;
        });
      });
      run.current.draw();
    };
    start();
    let width = innerWidth;
    const resized = () => {
      if (innerWidth === width) return;
      width = innerWidth;
      setSlip(null);
      start();
    };
    addEventListener("resize", resized);
    return () => {
      removeEventListener("resize", resized);
      run.current?.stop();
    };
  }, [measure]);

  const move = useCallback((i: number, to: State) => {
    const d = slides.current[i];
    if (!d) return;
    d.goal = { open: d.depth, ajar: d.depth * AJAR, shut: 0 }[to];
    if (still()) {
      d.at = d.goal;
      d.speed = 0;
      run.current?.draw();
    } else {
      /* A real push, so that it arrives with weight. */
      d.speed += Math.sign(d.goal - d.at) * 240;
      run.current?.wake();
    }
    setStates((all) => all.map((x, k) => (k === i ? to : x)));
  }, []);

  const refuse = (i: number) => {
    const d = slides.current[i];
    if (d && !still()) {
      d.speed = -260;
      run.current?.wake();
    }
    setSaid("This one stays open. The shop needs it.");
  };

  const toggle = (i: number) => {
    setSlip(null);
    if (drawers[i].fixed) refuse(i);
    else move(i, states[i] === "open" ? "shut" : "open");
  };

  /** The cabinet goes into its knob, or comes out of it. */
  const shrink = useCallback((out: boolean) => {
    const box = cabinet.current;
    const to = knob.current;
    if (!box || !to || still()) return Promise.resolve();
    const a = box.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const x = b.left + b.width / 2 - (a.left + a.width / 2);
    const y = b.top + b.height / 2 - (a.top + a.height / 2);
    const small = {
      transform: `translate(${x}px, ${y}px) scale(${b.width / a.width}, ${b.height / a.height})`,
      opacity: 0.2,
    };
    const large = { transform: "none", opacity: 1 };
    return box.animate(out ? [small, large] : [large, small], {
      duration: out ? 620 : 520,
      /* Stays small until the cabinet is taken off the page, or it would flash back. */
      fill: out ? "none" : "forwards",
      easing: out ? "cubic-bezier(0.2, 1.15, 0.3, 1)" : "cubic-bezier(0.6, 0, 0.7, 0.2)",
    }).finished;
  }, []);

  const store = async (final: State[]) => {
    const count = cookiesIn(final);
    setSaved(count);
    await wait(520);
    await shrink(false);
    setAway(true);
    setBusy(false);
    setSaid(`Saved. ${count} cookies are set.`);
  };

  /** All the others, one after another, in an even beat. */
  const all = async (to: "open" | "shut") => {
    if (busy) return;
    setBusy(true);
    setSlip(null);
    const final = now.current.map((x, i): State => (drawers[i].fixed ? x : to));
    /* On a phone the drawers may be further down: go there first, it is worth seeing. */
    const last = slots.current.at(-1);
    if (last && last.getBoundingClientRect().bottom > innerHeight + 8) {
      last.scrollIntoView({ block: "end", behavior: still() ? "auto" : "smooth" });
      await wait(420);
    }
    for (const i of drawers.keys()) {
      if (drawers[i].fixed || now.current[i] === to) continue;
      move(i, to);
      await wait(190);
    }
    await store(final);
  };

  const mine = () => {
    if (busy) return;
    setBusy(true);
    setSlip(null);
    const final = now.current.map((x): State => (x === "ajar" ? "shut" : x));
    final.forEach((x, i) => {
      if (x !== now.current[i]) move(i, x);
    });
    store(final);
  };

  /* The keyboard follows the cabinet into the knob and back. */
  const wasAway = useRef(away);
  useLayoutEffect(() => {
    if (wasAway.current === away) return;
    wasAway.current = away;
    if (away) {
      for (const a of cabinet.current?.getAnimations() ?? []) a.cancel();
      knob.current?.focus({ preventScroll: true });
    } else {
      cabinet.current?.focus({ preventScroll: true });
      shrink(true);
    }
  }, [away, shrink]);

  const reopen = () => {
    setAway(false);
    setSaid("");
  };

  /* Pulled by hand: the front follows the finger and is let go with its own speed. */
  const press = (e: PointerEvent, i: number) => {
    if (e.button || busy) return;
    const d = slides.current[i];
    if (!d) return;
    drag.current = { i, y: e.clientY, from: d.at, id: e.pointerId, moved: false };
  };
  const pull = (e: PointerEvent<HTMLElement>) => {
    const g = drag.current;
    const d = g && slides.current[g.i];
    if (!g || !d || e.pointerId !== g.id) return;
    const by = e.clientY - g.y;
    if (!g.moved && Math.abs(by) < 5) return;
    if (!g.moved) {
      g.moved = true;
      setSlip(null);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const low = drawers[g.i].fixed ? d.depth * 0.86 : 0;
    const next = Math.max(low, Math.min(d.depth, g.from + by));
    d.held = true;
    const v = (next - d.at) * 60;
    for (const b of d.bodies) b.vy -= Math.max(-240, Math.min(240, (v - d.speed) * 0.35));
    d.speed = v;
    d.at = next;
    run.current?.wake();
  };
  const release = (e: PointerEvent) => {
    const g = drag.current;
    const d = g && slides.current[g.i];
    drag.current = null;
    if (!g || !d || !g.moved || e.pointerId !== g.id) return;
    d.held = false;
    swallow.current = true;
    setTimeout(() => {
      swallow.current = false;
    }, 60);
    if (drawers[g.i].fixed) {
      refuse(g.i);
      return;
    }
    const lands = d.at + d.speed * 0.12;
    move(g.i, lands > d.depth / 2 ? "open" : "shut");
  };
  const swallow = useRef(false);

  const show = (el: HTMLElement, cookie: Cookie) => {
    const box = cabinet.current?.getBoundingClientRect();
    if (!box) return;
    const r = el.getBoundingClientRect();
    const half = 8.5 * 16;
    const middle = r.left + r.width / 2 - box.left;
    const below = r.top < 190;
    setSlip({
      cookie,
      left: Math.max(half - 8, Math.min(box.width - half + 8, middle)),
      top: below ? r.bottom - box.top + 10 : r.top - box.top - 10,
      below,
    });
  };

  const onEscape = (e: KeyboardEvent) => {
    if (e.key === "Escape") setSlip(null);
  };

  return (
    <>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Escape puts the open slip away */}
      <div
        ref={cabinet}
        className={s.cabinet}
        role="dialog"
        aria-labelledby="cookie-title"
        aria-describedby="cookie-text"
        tabIndex={-1}
        hidden={away}
        inert={busy}
        onKeyDown={onEscape}
      >
        <div className={s.head}>
          <div>
            <h2 id="cookie-title">Look inside first</h2>
            <p id="cookie-text">
              Four drawers of cookies. An open drawer means yes, a shut one means no. Tap a cookie
              to see what it does.
            </p>
          </div>
          <div className={s.buttons}>
            <button type="button" onClick={() => all("shut")}>
              Only what’s needed
            </button>
            <button type="button" onClick={() => all("open")}>
              Allow everything
            </button>
            <button type="button" className={s.own} onClick={mine}>
              Keep it as it stands
            </button>
          </div>
        </div>

        <ul className={s.row}>
          {drawers.map((d, i) => (
            <li
              key={d.id}
              ref={(el) => {
                slots.current[i] = el;
              }}
              className={s.slot}
              data-state={states[i]}
              style={
                { "--p": `calc(var(--depth) * ${first[i] === "open" ? 1 : AJAR})` } as CSSProperties
              }
            >
              <div className={s.drawer}>
                <div className={s.tray} data-tray inert={states[i] === "shut"}>
                  {d.cookies.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      data-cookie
                      className={s.cookie}
                      style={{ "--x": c.x, "--y": `${c.y}rem` } as CSSProperties}
                      aria-label={`${c.name}. ${c.does} Lasts ${c.lasts}.`}
                      onClick={(e) =>
                        slip?.cookie === c ? setSlip(null) : show(e.currentTarget, c)
                      }
                      onPointerEnter={(e) => e.pointerType === "mouse" && show(e.currentTarget, c)}
                      onPointerLeave={(e) => e.pointerType === "mouse" && setSlip(null)}
                      onBlur={() => setSlip(null)}
                    >
                      <CookieArt bake={c.bake} />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={s.front}
                  role="switch"
                  aria-checked={states[i] === "open"}
                  aria-disabled={d.fixed}
                  aria-label={d.title}
                  aria-describedby={`why-${d.id}`}
                  onPointerDown={(e) => press(e, i)}
                  onPointerMove={pull}
                  onPointerUp={release}
                  onPointerCancel={release}
                  onClick={() => !swallow.current && toggle(i)}
                >
                  <span className={s.label}>
                    <b>{d.title}</b>
                    <span id={`why-${d.id}`}>{d.why}</span>
                  </span>
                  <i className={s.pull} aria-hidden="true" />
                  <span className={s.state}>{d.fixed ? "Always open" : words[states[i]]}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>

        {slip && (
          <div
            className={s.slip}
            data-below={slip.below}
            style={{ left: slip.left, top: slip.top }}
            aria-hidden="true"
          >
            <b>{slip.cookie.name}</b>
            <p>{slip.cookie.does}</p>
            <p>Lasts {slip.cookie.lasts}</p>
          </div>
        )}
      </div>

      <div className={s.corner} data-on={away}>
        <button
          ref={knob}
          type="button"
          className={s.knob}
          aria-label="Open the cookie cabinet again"
          onClick={reopen}
          tabIndex={away ? 0 : -1}
        >
          <i aria-hidden="true" />
        </button>
        <span aria-hidden={!away}>{saved} cookies set</span>
      </div>
      <p className={s.srOnly} role="status">
        {said}
      </p>
    </>
  );
}
