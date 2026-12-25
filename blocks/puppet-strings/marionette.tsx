"use client";

import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { HANG, Heron, type Pose, TRICKS, type Trick } from "./body";
import { type Carved, carve, drawHeron } from "./carve";
import s from "./puppet-strings.module.css";

const STEP = 1 / 120;
const STRIDE = 128; // how far the bar travels while one leg swings
const LIFT = 92;
const NAMES: [Trick, string][] = [
  ["bow", "Bow"],
  ["wave", "Wave"],
  ["dance", "Dance"],
];

type Hand = { nudge: (dx: number, dy: number) => void; play: (t: Trick) => void };

/** A stage with a heron on strings. The crossbar follows the pointer, the rest is gravity. */
export function Marionette({
  first,
  second,
  children,
}: {
  first: string;
  second: string;
  children: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const wall = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const buttons = useRef<HTMLDivElement>(null);
  const hand = useRef<Hand>({ nudge: () => {}, play: () => {} });
  const [trick, setTrick] = useState<Trick | null>(null);
  const [place, setPlace] = useState(60);

  useEffect(() => {
    const box = stage.current;
    const line = word.current;
    const main = front.current;
    const shade = wall.current;
    const grip = bar.current;
    const tricks = buttons.current;
    const c = main?.getContext("2d");
    const w = shade?.getContext("2d");
    if (!box || !line || !main || !shade || !grip || !tricks || !c || !w) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const css = getComputedStyle(box);
    const stringColor = css.getPropertyValue("--sec-string").trim();
    const shadowColor = css.getPropertyValue("--sec-shadow").trim();

    const heron = new Heron();
    let parts: Carved | null = null;
    let width = 1;
    let height = 1;
    let floor = 1;
    let k = 1; // screen pixels per puppet unit
    let dpr = 1;
    let home = 0; // where the bar rests, in units
    let min = 0;
    let max = 0;

    const goal = { x: 0, y: 0 }; // where the hand wants the bar; y is how far it is lifted
    const at = { x: 0, y: 0, v: 0 };
    let face = 1; // 1 looks left, -1 looks right
    let turn = 1; // eased towards `face`
    let own = 0; // the bar in the puppet's own space, where forward is always left
    const shuffle: { leg: "A" | "B"; t: number } = { leg: "A", t: 0 };
    let phase = 0;
    let stride = 0;
    let act: { name: Trick; t: number; turned: number } | null = null;
    let placed = false;
    let touched = false;
    let raf = 0;
    let last = 0;
    let rest = 0; // seconds without any movement
    let spare = 0;
    let visible = true;
    let timer = 0;

    const measure = () => {
      const b = box.getBoundingClientRect();
      if (!b.width) return;
      const base = line.getBoundingClientRect();
      width = b.width;
      height = b.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      main.width = Math.round(width * dpr);
      main.height = Math.round(height * dpr);
      shade.width = Math.round(width / 4);
      shade.height = Math.round(height / 4);
      // The feet stand a little in front of the letters.
      floor = base.bottom - b.top - base.height * 0.035;
      const roof = width / height > 1 ? 96 : 150;
      k = Math.min((floor - roof) / (HANG + 14), width / 480);
      parts = carve(k * dpr);
      home = (width * (width / height > 1 ? 0.655 : width < 600 ? 0.6 : 0.57)) / k;
      min = Math.min(262, (width / k) * 0.4);
      max = width / k - min;
      // On wide screens the tricks stand left of the title, so the puppet stops before them.
      if (width / height > 1)
        min = Math.max(min, (tricks.offsetLeft + tricks.offsetWidth) / k + 145);
      if (!placed || !touched) {
        at.x = goal.x = home;
        if (!placed) {
          placed = true;
          if (still.matches) settle(3);
          else {
            // The puppet is lowered onto the stage and finds its feet.
            at.y = 190;
            heron.bar.y = -HANG - at.y;
            for (const p of Object.values(heron.joints)) {
              p.y -= at.y;
              p.py -= at.y;
            }
          }
        }
      }
      goal.x = Math.min(max, Math.max(min, goal.x));
    };

    const flip = () => {
      face *= -1;
      turn = -turn;
    };

    /** One fixed step of the hand and the puppet. */
    const advance = (dt: number) => {
      let pose: Pose = { tilt: 0, x: 0, y: 0, pull: {} };
      if (act) {
        act.t += dt;
        const now = TRICKS[act.name];
        if (act.t >= now.time) {
          act = null;
          setTrick(null);
        } else {
          pose = now.pose(act.t);
          if (act.name === "dance" && act.turned < 2 && act.t > 1.8 * (act.turned + 1)) {
            act.turned++;
            flip();
          }
        }
      }
      // The hand is heavy: it speeds up and slows down, and never runs.
      const gap = goal.x - at.x;
      const wish = Math.max(-390, Math.min(390, gap * 3.6));
      at.v += (wish - at.v) * (1 - Math.exp(-dt * 6));
      at.x += at.v * dt;
      at.y += (goal.y - at.y) * (1 - Math.exp(-dt * 5.5));
      if (!act && Math.abs(gap) > 46 && Math.sign(gap) === face) flip();

      // Walking: the crosspiece rocks and pulls the knees up in turn.
      const pace = Math.min(1, Math.abs(at.v) / 130);
      stride += (pace - stride) * (1 - Math.exp(-dt * 10));
      phase += (Math.abs(at.v) * dt * Math.PI) / STRIDE;
      if (Math.abs(at.v) < 6 && stride < 0.05) phase = 0;
      const pull = { ...pose.pull };
      const lift = 92 * stride;
      pull.kneeA = (pull.kneeA ?? 0) + Math.max(0, Math.sin(phase)) * lift;
      pull.kneeB = (pull.kneeB ?? 0) + Math.max(0, -Math.sin(phase)) * lift;
      pull.head = (pull.head ?? 0) + Math.sin(phase * 2) * 13 * stride;

      // Standing with a foot too far off: shuffle until both are under the body again.
      if (shuffle.t > 0) shuffle.t -= dt;
      else if (!act && pace < 0.1 && goal.y < 4) {
        const off = {
          A: Math.abs(heron.joints.heelA.x - heron.bar.x - 20),
          B: Math.abs(heron.joints.heelB.x - heron.bar.x + 32),
        };
        const worst = off.A > off.B ? "A" : "B";
        if (off[worst] > 30) {
          shuffle.leg = worst;
          shuffle.t = 0.34;
        }
      }
      if (shuffle.t > 0) {
        const knee = `knee${shuffle.leg}` as const;
        pull[knee] = (pull[knee] ?? 0) + 70 * Math.sin((shuffle.t / 0.34) * Math.PI);
      }

      own += at.v * dt * face;
      heron.bar.x = own + pose.x;
      heron.bar.y = -HANG - at.y + pose.y - 7 * stride * Math.abs(Math.sin(phase));
      const lean = pose.tilt - 0.05 * stride + Math.sin(phase) * 0.035 * stride;
      heron.bar.tilt += (lean - heron.bar.tilt) * (1 - Math.exp(-dt * 16));
      turn += (1 - turn) * (1 - Math.exp(-dt * 13));
      return heron.step(dt, pull) + Math.abs(at.v) + Math.abs(1 - turn) * 50 + (act ? 99 : 0);
    };
    const settle = (seconds: number) => {
      for (let t = 0; t < seconds; t += STEP) advance(STEP);
      turn = 1;
    };

    const paint = () => {
      if (!parts) return;
      const cx = heron.bar.x;
      const mid = at.x + (cx - own) * face;
      // While it turns, the puppet is seen from its narrow side for a moment.
      const side = face * (Math.abs(turn) < 0.08 ? 0.08 * (Math.sign(turn) || 1) : turn);
      const enter = (g: CanvasRenderingContext2D, scale: number) => {
        g.scale(scale, scale);
        g.translate(mid, 0);
        g.scale(side, 1);
        g.translate(-cx, 0);
      };

      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, width, height);
      c.translate(0, floor);
      // Soft contact under each foot, tighter as it comes down.
      for (const f of ["A", "B"] as const) {
        const heel = heron.joints[`heel${f}`];
        const toe = heron.joints[`toe${f}`];
        const up = Math.max(0, -9 - heel.y);
        const x = (mid + ((heel.x + toe.x) / 2 - cx) * side) * k;
        const r = (58 + up * 0.3) * k;
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
        const dark = 0.62 * Math.max(0, 1 - up / 150);
        g.addColorStop(0, `rgba(6, 3, 4, ${dark})`);
        g.addColorStop(1, "rgba(6, 3, 4, 0)");
        c.save();
        c.translate(x, 2 * k);
        c.scale(1, 0.2);
        c.fillStyle = g;
        c.fillRect(-r, -r, r * 2, r * 2);
        c.restore();
      }
      c.save();
      enter(c, k);
      drawHeron(c, heron, parts, stringColor, 1.15 / Math.max(k, 0.55));
      c.restore();

      // The lamp stands low in front of the stage: the higher the puppet is lifted, the nearer it is to the lamp.
      const grow = 1.2 + Math.max(0, at.y) * 0.0036;
      const lampX = width * 0.42;
      const lampY = height * 0.62;
      const q = shade.width / width;
      w.setTransform(1, 0, 0, 1, 0, 0);
      w.globalCompositeOperation = "source-over";
      w.clearRect(0, 0, shade.width, shade.height);
      w.setTransform(q, 0, 0, q, 0, 0);
      w.translate(lampX, lampY);
      w.scale(grow, grow);
      w.translate(-lampX, -lampY + floor);
      enter(w, k);
      drawHeron(w, heron, parts, shadowColor, 3.4);
      w.setTransform(1, 0, 0, 1, 0, 0);
      w.globalCompositeOperation = "source-in";
      w.fillStyle = shadowColor;
      w.fillRect(0, 0, shade.width, shade.height);

      grip.style.transform = `translate(${mid * k}px, ${floor + heron.bar.y * k}px)`;
    };

    const tick = (t: number) => {
      raf = 0;
      spare += Math.min(0.05, Math.max(0, t / 1000 - last));
      last = t / 1000;
      let speed = 0;
      while (spare >= STEP) {
        speed = Math.max(speed, advance(STEP));
        spare -= STEP;
        rest = speed > 7 ? 0 : rest + STEP;
      }
      paint();
      // Everything hangs still: nothing to draw until the hand moves again.
      if (rest < 0.7 && visible && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      rest = 0;
      if (still.matches) {
        at.x = goal.x;
        at.y = goal.y;
        settle(1.2);
        paint();
        return;
      }
      if (raf || !visible || document.hidden || !placed) return;
      last = performance.now() / 1000;
      spare = 0;
      raf = requestAnimationFrame(tick);
    };

    const tell = () => setPlace(Math.round(((goal.x - min) / Math.max(1, max - min)) * 100));
    const reach = (x: number, lift: number) => {
      touched = true;
      goal.x = Math.min(max, Math.max(min, x));
      goal.y = Math.min(LIFT, Math.max(0, lift));
      tell();
      wake();
    };
    hand.current = {
      nudge: (dx, dy) => reach(goal.x + dx, goal.y + dy),
      play: (name) => {
        window.clearTimeout(timer);
        setTrick(name);
        goal.y = 0;
        if (!still.matches) {
          act = { name, t: 0, turned: 0 };
          wake();
          return;
        }
        // Without motion: show the pose itself for a moment, then stand again.
        const { peak, pose } = TRICKS[name];
        const { tilt, pull, x, y } = pose(peak);
        heron.bar = { x: own + x, y: -HANG + y, tilt };
        for (let i = 0; i < 300; i++) heron.step(STEP, pull);
        paint();
        timer = window.setTimeout(() => {
          setTrick(null);
          heron.bar.tilt = 0;
          wake();
        }, 1800);
      },
    };

    const point = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !box.hasAttribute("data-held")) return;
      if ((e.target as Element).closest("a, button")) return;
      const b = box.getBoundingClientRect();
      const y = e.clientY - b.top;
      // Above the resting height the pointer lifts the puppet off the floor.
      reach((e.clientX - b.left) / k, (floor - HANG * k + 60 * k - y) / k);
    };
    const press = (e: PointerEvent) => {
      if (e.button || (e.target as Element).closest("a, button")) return;
      box.dataset.held = "";
      point(e);
    };
    const release = () => {
      delete box.dataset.held;
    };
    const leave = () => {
      release();
      goal.y = 0;
      wake();
    };
    const resize = new ResizeObserver(() => {
      measure();
      wake();
    });
    const watch = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    });
    const back = () => {
      if (!document.hidden) wake();
    };
    let gone = false;
    document.fonts.ready.then(() => {
      if (gone) return;
      resize.observe(box);
      watch.observe(box);
    });
    box.addEventListener("pointermove", point);
    box.addEventListener("pointerdown", press);
    box.addEventListener("pointerup", release);
    box.addEventListener("pointercancel", leave);
    box.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", back);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      resize.disconnect();
      watch.disconnect();
      box.removeEventListener("pointermove", point);
      box.removeEventListener("pointerdown", press);
      box.removeEventListener("pointerup", release);
      box.removeEventListener("pointercancel", leave);
      box.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", back);
    };
  }, []);

  const keys = (e: KeyboardEvent) => {
    const to = {
      ArrowLeft: [-110, 0],
      ArrowRight: [110, 0],
      ArrowUp: [0, 60],
      ArrowDown: [0, -60],
      Home: [-9999, 0],
      End: [9999, 0],
    }[e.key];
    if (!to) return;
    e.preventDefault();
    hand.current.nudge(to[0], to[1]);
  };

  return (
    <div ref={stage} className={s.stage}>
      <div className={s.top}>{children}</div>
      <h1 className={s.title}>
        <span className={s.srOnly}>{first + second}</span>
        <span className={s.first} aria-hidden="true">
          {first}
        </span>
        <span ref={word} className={s.second} aria-hidden="true">
          {second}
        </span>
      </h1>
      <div aria-hidden="true">
        <canvas ref={wall} className={s.shadow} />
        <canvas ref={front} className={s.puppet} />
      </div>
      <div
        ref={bar}
        role="slider"
        tabIndex={0}
        aria-label="Crossbar of the puppet, left and right to walk, up to lift"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={place}
        className={s.bar}
        onKeyDown={keys}
      />
      <div ref={buttons} className={s.tricks}>
        {NAMES.map(([name, label]) => (
          <button
            key={name}
            type="button"
            data-on={trick === name || undefined}
            onClick={() => hand.current.play(name)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
