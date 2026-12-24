"use client";

import { ArrowRight } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { LETTERS, VOICES } from "./voices";
import s from "./voices-fan.module.css";

const COUNT = VOICES.length;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const around = (n: number) => ((n % COUNT) + COUNT) % COUNT;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Where a card stands on the wheel: steps from the top, and how much it is the chosen one. */
function stand(i: number, turn: number) {
  const off = around(i - turn + COUNT / 2) - COUNT / 2;
  const near = clamp(1 - Math.abs(off), 0, 1);
  return { off: off.toFixed(4), near: (near * near * (3 - 2 * near)).toFixed(4) };
}

const place = (i: number, turn: number) => {
  const { off, near } = stand(i, turn);
  return {
    "--off": off,
    "--push": clamp(+off, -1, 1).toFixed(4),
    "--near": near,
    zIndex: 9 - Math.round(Math.abs(+off)),
  } as CSSProperties;
};

function Monogram({ name, tone }: { name: string; tone: string }) {
  const [a, b] = name.split(" ").map((word) => word[0]);
  return (
    <svg className={s.monogram} data-tone={tone} viewBox="0 0 72 72" aria-hidden="true">
      <circle cx="36" cy="36" r="36" />
      <path className={s.behind} d={LETTERS[b]} transform="translate(36.5 28) scale(.84)" />
      <path className={s.halo} d={LETTERS[a]} transform="translate(15.5 16.5) scale(.84)" />
      <path d={LETTERS[a]} transform="translate(15.5 16.5) scale(.84)" />
    </svg>
  );
}

const Mark = () => (
  <svg className={s.mark} viewBox="0 0 20 20" aria-hidden="true">
    <path d="M8.5 1 3 19H7.5L11.5 1ZM17 1 11.5 19H16L20 1Z" />
  </svg>
);

export function Fan({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const k = useRef({ turn: 0, speed: 0, to: 0, held: false, frame: 0, last: 0 });
  const g = useRef({ id: -1, x: 0, y: 0, from: 0, was: 0, at: 0, moved: false });

  const show = useCallback(() => {
    const { turn, speed } = k.current;
    const el = stage.current;
    if (!el) return;
    el.style.setProperty("--sway", `${clamp(speed * 1.1, -5, 5).toFixed(2)}deg`);
    el.querySelectorAll<HTMLElement>("li").forEach((card, i) => {
      const { zIndex, ...all } = place(i, turn);
      for (const [name, value] of Object.entries(all)) card.style.setProperty(name, String(value));
      card.style.zIndex = String(zIndex);
    });
    line.current?.style.setProperty("--turn", around(turn).toFixed(4));
    setChosen(around(Math.round(turn)));
  }, []);

  const wake = useCallback(() => {
    const m = k.current;
    if (m.frame) return;
    m.last = 0;
    const step = (now: number) => {
      const dt = m.last ? Math.min(0.034, (now - m.last) / 1000) : 1 / 60;
      m.last = now;
      if (m.held) m.speed *= Math.exp(-dt * 8);
      else
        for (let i = 0; i < 3; i++) {
          // Heavy, with a little left over when it arrives.
          m.speed += ((m.to - m.turn) * 44 - m.speed * 10.2) * (dt / 3);
          m.turn += m.speed * (dt / 3);
        }
      const still = Math.abs(m.speed) < 0.004 && (m.held || Math.abs(m.to - m.turn) < 0.0008);
      if (still) {
        m.speed = 0;
        if (!m.held) m.turn = m.to;
      }
      show();
      m.frame = still ? 0 : requestAnimationFrame(step);
    };
    m.frame = requestAnimationFrame(step);
  }, [show]);

  const go = useCallback(
    (to: number) => {
      k.current.to = to;
      if (calm()) {
        k.current.turn = to;
        k.current.speed = 0;
        show();
      } else wake();
    },
    [show, wake],
  );

  // A sideways swipe on a trackpad turns the wheel; scrolling down stays with the page.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let rest = 0;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const m = k.current;
      m.held = true;
      m.turn += e.deltaX / 420;
      m.speed = clamp(e.deltaX / 14, -6, 6);
      wake();
      clearTimeout(rest);
      rest = window.setTimeout(() => {
        m.held = false;
        go(Math.round(m.turn + m.speed * 0.1));
      }, 110);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    const m = k.current;
    return () => {
      el.removeEventListener("wheel", wheel);
      clearTimeout(rest);
      cancelAnimationFrame(m.frame);
      m.frame = 0;
    };
  }, [go, wake]);

  const down = (e: ReactPointerEvent) => {
    if (e.button) return;
    Object.assign(g.current, { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false });
  };

  const move = (e: ReactPointerEvent<HTMLElement>) => {
    const d = g.current;
    const m = k.current;
    if (d.id !== e.pointerId) return;
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x) < 6) return;
      // Caught where it is, also while it is still turning.
      Object.assign(d, { moved: true, x: e.clientX, from: m.turn, was: m.turn, at: e.timeStamp });
      m.held = true;
      m.speed = 0;
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    const card = stage.current?.querySelector("li")?.offsetWidth ?? 440;
    m.turn = d.from - (e.clientX - d.x) / (card * 0.98);
    const dt = Math.max(1, e.timeStamp - d.at) / 1000;
    m.speed += ((m.turn - d.was) / dt - m.speed) * Math.min(1, dt * 24);
    d.was = m.turn;
    d.at = e.timeStamp;
    if (calm()) show();
    else wake();
  };

  const up = (e: ReactPointerEvent) => {
    const d = g.current;
    const m = k.current;
    if (d.id !== e.pointerId) return;
    d.id = -1;
    if (d.moved) {
      m.held = false;
      if (e.timeStamp - d.at > 90) m.speed = 0;
      go(Math.round(m.turn + m.speed * 0.32));
      return;
    }
    const card = (e.target as Element).closest("li");
    if (!card || e.type === "pointercancel") return;
    go(
      Math.round(
        m.turn + +stand([...(card.parentElement?.children ?? [])].indexOf(card), m.turn).off,
      ),
    );
  };

  const keys = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    go(k.current.to + step);
  };

  return (
    <section className={s.section} aria-roledescription="carousel" aria-label="What members say">
      {children}
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would be wrong here */}
      <div
        ref={stage}
        className={s.stage}
        role="group"
        aria-label="Nine cards on a wheel. Use the left and right arrow keys to turn it."
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the arrow keys need somewhere to land
        tabIndex={0}
        onKeyDown={keys}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <ul className={s.wheel}>
          {VOICES.map(({ name, does, since, says, coldest, tone }, i) => (
            <li
              key={name}
              className={s.card}
              style={place(i, 0)}
              data-chosen={i === chosen || undefined}
            >
              <figure>
                <figcaption>
                  <Monogram name={name} tone={tone} />
                  <span>
                    <strong>{name}</strong>
                    {does}
                    <br />
                    {since}
                  </span>
                </figcaption>
                <blockquote>
                  <Mark />
                  {says}
                  <Mark />
                </blockquote>
                <p>Coldest swim: {coldest} °C</p>
              </figure>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.controls}>
        <span ref={line} className={s.line} aria-hidden="true">
          <i />
          <i />
        </span>
        <button type="button" aria-label="Next voice" onClick={() => go(k.current.to + 1)}>
          <ArrowRight aria-hidden="true" />
        </button>
        <p className={s.srOnly} aria-live="polite">
          {`${chosen + 1} of ${COUNT}: ${VOICES[chosen].name}`}
        </p>
      </div>
    </section>
  );
}
