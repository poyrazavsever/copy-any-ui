"use client";

import {
  type CSSProperties,
  memo,
  type Ref,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { CAST } from "./cast";
import s from "./login-parade.module.css";
import { CALM, type Mood, mix } from "./rig";

export type State = "walk" | "look" | "hide" | "cheer";
export type Crowd = {
  set: (s: State) => void;
  stumble: () => void;
  follow: (share: number) => void;
};

const PACE = 74;
const HURRY = 270;
/** Nobody is wider than this, so whoever is this deep behind the card cannot be seen. */
const DEEP = 100;
const TRIP = 0.95;
const count = CAST.length;
const RING = CAST.reduce((sum, a) => sum + a.gap, 0);

/** Where everybody is before the first frame, measured from the middle of the card. */
const START = CAST.map((_, i) => {
  const from = CAST.slice(0, i).reduce((sum, a) => sum + a.gap, 0);
  const x = 480 - from;
  return x > 100 ? x : x - 210;
});
const OPENING: Mood[] = CAST.map((a, i) => ({ ...CALM, far: (i * 37) / a.size, time: i }));

const toward = (now: number, to: number, rate: number, dt: number) =>
  now + (to - now) * (1 - Math.exp(-rate * dt));

function Row({ ref, card }: { ref: Ref<Crowd>; card: RefObject<HTMLElement | null> }) {
  const row = useRef<HTMLDivElement>(null);
  const want = useRef<State>("walk");
  const lean = useRef(0);
  const tripAt = useRef(-9);
  const wake = useRef(() => {});

  useImperativeHandle(
    ref,
    () => ({
      set(next) {
        want.current = next;
        wake.current();
      },
      stumble() {
        tripAt.current = performance.now() / 1000;
        wake.current();
      },
      follow(share) {
        lean.current = share;
      },
    }),
    [],
  );

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const people = [...el.children].map((node, i) => {
      const parts = [...node.querySelectorAll("[data-p]")].map((e) => ({
        e,
        key: e.getAttribute("data-p") as string,
        attr: e.tagName === "path" ? "d" : "transform",
      }));
      return {
        node: node as HTMLElement,
        parts,
        actor: CAST[i],
        x: START[i],
        v: PACE,
        goal: START[i],
        mood: { ...OPENING[i] },
        peek: 1.6 + i * 0.7,
      };
    });

    let k = 1;
    let left = -200;
    let right = 200;
    let beside = true;
    let edge = 700;
    let roomy = 1;
    let state: State = "walk";
    let since = 0;
    let last = 0;
    let frame = 0;
    let shown = true;

    const measure = () => {
      const box = el.getBoundingClientRect();
      const c = card.current?.getBoundingClientRect();
      k = Number.parseFloat(getComputedStyle(el).getPropertyValue("--k")) || 1;
      edge = innerWidth / 2 / k + 130;
      beside = !!c && c.bottom > box.bottom - 60 * k;
      const half = beside && c ? c.width / 2 / k : 0;
      left = -half;
      right = half;
      roomy = Math.max(1, (edge * 2 - skip()) / RING);
      wake.current();
    };
    // The stretch behind the card that nobody sees is jumped over.
    const skip = () => (beside ? Math.max(0, right - left - DEEP * 2) : 0);
    const flat = (x: number) => (beside && x > 0 ? x - skip() : x);
    const wrap = (p: (typeof people)[number]) => {
      if (beside && p.x > left + DEEP && p.x < right - DEEP) p.x += skip();
      if (p.x > edge) p.x -= skip() + RING * roomy;
    };

    /** Whoever is behind the card hurries out on the right, everybody else stops where they are. */
    const halt = () => {
      const line = [...people].sort((a, b) => b.x - a.x);
      let floor = right + 16;
      for (const p of [...line].reverse()) {
        const a = p.actor;
        if (beside && p.x + 24 > left - a.front * a.size - 10) {
          p.goal = Math.max(p.x + 14, floor + a.back * a.size);
          floor = p.goal + a.front * a.size + 14;
        } else p.goal = p.x + 24;
      }
    };

    const draw = (p: (typeof people)[number]) => {
      const size = p.actor.size;
      const pose = p.actor.pose({ ...p.mood, far: p.mood.far / size });
      for (const { e, key, attr } of p.parts) e.setAttribute(attr, pose[key]);
      p.node.style.transform = `translate3d(${p.x.toFixed(2)}px,0,0)`;
    };

    const tick = (ms: number) => {
      const now = ms / 1000;
      const dt = Math.min(0.05, now - (last || now));
      last = now;
      if (want.current !== state) {
        const wasWalking = state === "walk";
        state = want.current;
        since = now;
        if (wasWalking) halt();
      }
      const calm = still.matches;
      const age = now - since;
      let busy = !calm;

      people.forEach((p, i) => {
        const m = p.mood;
        if (calm) p.v = 0;
        else if (state === "walk") {
          // Keep a friendly distance to the one ahead.
          const ahead = people[(i + count - 1) % count];
          let room = flat(ahead.x) - flat(p.x);
          const ring = RING * roomy;
          room = ((room % ring) + ring) % ring;
          const wish = ahead.actor.gap * roomy;
          const pace = PACE * Math.min(1.9, Math.max(0.35, 1 + (1.5 * (room - wish)) / wish));
          p.v = toward(p.v, pace, 3, dt);
        } else {
          const rest = p.goal - p.x;
          const hidden = beside && p.x < 0 && p.goal > 0 ? skip() : 0;
          p.v = toward(p.v, Math.max(0, Math.min(HURRY, (rest - hidden) * 3.4)), 9, dt);
          if (rest < 0.6) p.v = 0;
        }
        const moved = p.v * dt;
        p.x += moved;
        m.far += moved;
        wrap(p);

        // Moods arrive one after another, nearest to the card first.
        const far = Math.abs(p.x) / 900;
        const on = state !== "walk" && (calm || age > far * 0.35);
        const toCard = p.x < 0 ? 1 : -1;
        let turn = 1;
        let tilt = 0;
        if (on && state !== "hide") {
          turn = toCard;
          tilt = (beside ? 3 : -13) + lean.current * 7;
        }
        let hide = 0;
        if (on && state === "hide") {
          turn = -toCard;
          hide = 1;
          // Somebody always peeks.
          const beat = (age - p.peek) % 5.6;
          if (!calm && age > p.peek && beat < 0.75) {
            turn = toCard;
            hide = 0.35;
          }
        }
        const rate = calm ? 1e9 : 1;
        const cheering = on && state === "cheer" && age < 3.4;
        m.time += calm ? 0 : dt;
        if (!calm) m.go = toward(m.go, Math.min(1, p.v / 38), 9, dt);
        m.turn = toward(m.turn, turn, 16 * rate, dt || 1);
        m.tilt = toward(m.tilt, tilt, 8 * rate, dt || 1);
        m.hide = toward(m.hide, hide, 13 * rate, dt || 1);
        m.cheer = toward(m.cheer, cheering ? 1 : 0, 12 * rate, dt || 1);
        const hop = cheering && !calm ? Math.sin((((age - far * 0.35) / 0.46) % 1) * Math.PI) : 0;
        m.hop = Math.max(0, hop) * (26 + (i % 3) * 7) * (age > 2.9 ? 0.4 : 1);
        const u = (now - tripAt.current - far * 0.45) / TRIP;
        m.trip =
          calm || u <= 0 || u >= 1
            ? 0
            : Math.sin(Math.PI * Math.min(1, mix(u * 1.9, u + 0.1, u))) ** 0.8 || 0;
        draw(p);
      });

      busy = busy && shown && !document.hidden;
      frame = busy ? requestAnimationFrame(tick) : 0;
      if (!busy) last = 0;
    };

    wake.current = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([e]) => {
      shown = e.isIntersecting;
      if (shown) wake.current();
    });
    const again = () => wake.current();
    const size = new ResizeObserver(measure);
    measure();
    seen.observe(el);
    size.observe(document.documentElement);
    if (card.current) size.observe(card.current);
    document.addEventListener("visibilitychange", again);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", again);
      wake.current = () => {};
    };
  }, [card]);

  return (
    <div ref={row} className={s.row} aria-hidden="true">
      {CAST.map((a, i) => (
        <div
          key={a.name}
          className={s.walker}
          style={{ transform: `translate3d(${START[i]}px,0,0)` } as CSSProperties}
        >
          <svg aria-hidden="true" viewBox="0 0 10 10" width="10" height="10">
            <g transform={`scale(${a.size})`}>{a.draw(a.pose(OPENING[i]))}</g>
          </svg>
        </div>
      ))}
    </div>
  );
}

export const Parade = memo(Row);
