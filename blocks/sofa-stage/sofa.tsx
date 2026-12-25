"use client";

import { Check } from "lucide-react";
import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { type Fabric, fabrics } from "./fabrics";
import s from "./sofa-stage.module.css";
import { type Press, type Scene, stage } from "./stage";

const REST = -0.42;
const START = 1.8;
const deg = (yaw: number) => ((Math.round((yaw * 180) / Math.PI) % 360) + 360) % 360;
const euro = (n: number) => `€${n.toLocaleString("en")}`;

type Live = Press & { speed: number; goal: number; tap: number };

export function Sofa() {
  const root = useRef<HTMLElement>(null);
  const pane = useRef<HTMLCanvasElement>(null);
  const act = useRef({ turn: (_: number) => {}, sit: () => {}, cover: (_: Fabric) => {} });
  const [on, setOn] = useState(false);
  const [chosen, setChosen] = useState(0);
  const [bag, setBag] = useState<number[]>([]);
  const [angle, setAngle] = useState(deg(REST));
  const fabric = fabrics[chosen];

  useEffect(() => {
    const el = root.current;
    const canvas = pane.current;
    if (!el || !canvas) return;
    const shade = getComputedStyle(el).getPropertyValue("--sec-shadow").trim();
    const show = stage(canvas, shade, [fabrics[2], fabrics[1]]);
    if (!show) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene: Scene = {
      w: 1,
      h: 1,
      unit: 1,
      x: 0,
      y: 0,
      sharp: Math.min(2, devicePixelRatio || 1),
      yaw: REST,
      presses: [],
      from: fabrics[0],
      to: fabrics[0],
      roll: START,
      chair: [0, 0],
      pouf: [0, 0],
    };
    // It is swung round once and comes back, so you see that it turns.
    let speed = still ? 0 : -3.8;
    let goal: number | null = REST;
    let held: { id: number; x: number; at: number; turning: boolean } | null = null;
    let next: Fabric | null = null;
    let frame = 0;
    let last = 0;
    let seen = true;
    let slow = 0;
    let gone = false;
    let sat = still;

    const step = (now: number) => {
      const real = now - (last || now - 16);
      last = now;
      const dt = Math.min(0.034, real / 1000);
      // A slow machine gets fewer dots, not fewer pictures.
      slow = real > 28 && real < 250 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 24 && scene.sharp > 1) {
        slow = 0;
        scene.sharp = Math.max(1, scene.sharp - 0.5);
      }
      let busy = !!held;
      if (held?.turning) {
        const by = (held.at - held.x) / (scene.unit * 1.05);
        held.x = held.at;
        scene.yaw += by;
        speed += (by / Math.max(dt, 0.008) - speed) * 0.35;
      } else if (goal !== null) {
        speed += ((goal - scene.yaw) * 30 - speed * 9.5) * dt;
        scene.yaw += speed * dt;
        if (Math.abs(goal - scene.yaw) < 0.001 && Math.abs(speed) < 0.004) goal = null;
        busy = true;
      } else if (Math.abs(speed) > 0.004) {
        speed *= Math.exp(-dt * 1.9);
        scene.yaw += speed * dt;
        busy = true;
      }
      if (still && goal !== null) {
        scene.yaw = goal;
        speed = 0;
        goal = null;
      }
      for (const p of scene.presses as Live[]) {
        if (p.tap > 0) {
          p.tap -= dt;
          if (p.tap <= 0) p.goal = 0;
        }
        // Slow to give way, quick and springy to come back.
        const [k, c] = p.goal ? [90, 17] : [210, 9.5];
        p.speed += ((p.goal - p.deep) * k - p.speed * c) * dt;
        p.deep += p.speed * dt;
        if (still) p.deep = p.goal;
      }
      scene.presses = (scene.presses as Live[]).filter(
        (p) => p.goal || Math.abs(p.deep) > 0.0006 || Math.abs(p.speed) > 0.006,
      );
      if (scene.presses.length) busy = true;
      if (scene.roll < START) {
        scene.roll = still ? START : Math.min(START, scene.roll + dt * (next ? 5 : 2.5));
        busy = true;
      }
      if (scene.roll >= START && next) {
        scene.from = scene.to;
        scene.to = next;
        scene.roll = still ? START : -1.4;
        next = null;
        busy = true;
      }
      if (!sat && goal === null) {
        sat = true;
        sit(0.32, 0.5);
        busy = true;
      }
      show.draw(scene);
      if (busy) frame = requestAnimationFrame(step);
      else {
        frame = 0;
        setAngle(deg(scene.yaw));
      }
    };
    const wake = () => {
      if (gone || frame || !seen || document.hidden || show.lost()) return;
      last = 0;
      frame = requestAnimationFrame(step);
    };
    const rest = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const press = (x: number, y: number, tap = 0) => {
      const at = show.pick(scene, x, y);
      // Feet are wood and do not give.
      if (!at || at.part > 8) return null;
      const soft = at.part > 3 ? 0.115 : 0.05;
      const one: Live = { ...at, deep: 0, speed: 0, goal: soft, tap };
      scene.presses = [...scene.presses.slice(-2), one];
      wake();
      return one;
    };
    /** Presses the seat that faces the room, in the middle of the picture. */
    const sit = (dx = 0.3, hold = 0.32) => {
      press(scene.x + dx * scene.unit, scene.y + 0.02 * scene.unit, hold);
    };

    act.current = {
      turn: (by) => {
        goal = (goal ?? scene.yaw) + by;
        setAngle(deg(goal));
        wake();
      },
      sit: () => sit(),
      cover: (f) => {
        next = f;
        wake();
      },
    };

    const spot = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return [e.clientX - box.left, e.clientY - box.top];
    };
    const down = (e: PointerEvent) => {
      if (e.button || held) return;
      const [x, y] = spot(e);
      if (!show.pick(scene, x, y)) return;
      canvas.setPointerCapture(e.pointerId);
      goal = null;
      speed = 0;
      sat = true;
      held = { id: e.pointerId, x, at: x, turning: false };
      canvas.dataset.held = "";
      press(x, y);
      wake();
    };
    const let_go = () => {
      for (const p of scene.presses as Live[]) if (p.goal && p.tap <= 0) p.tap = 0.09;
    };
    const move = (e: PointerEvent) => {
      const [x, y] = spot(e);
      if (!held) {
        if (e.pointerType === "mouse")
          canvas.toggleAttribute("data-over", !!show.pick(scene, x, y));
        return;
      }
      if (e.pointerId !== held.id) return;
      held.at = x;
      if (!held.turning && Math.abs(x - held.x) > 7) {
        held.turning = true;
        held.x = x;
        let_go();
      }
    };
    const up = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return;
      held = null;
      delete canvas.dataset.held;
      if (still) speed = 0;
      speed = Math.max(-9, Math.min(9, speed));
      let_go();
      wake();
    };

    const measure = () => {
      if (gone) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const unit = Math.max(Math.min(w * 0.236, h * 0.4), Math.min(w * 0.385, h * 0.27));
      const wide = w >= 1000;
      const room = w / 2 / unit;
      Object.assign(scene, {
        w,
        h,
        unit,
        x: w / 2,
        y: h * Number(getComputedStyle(el).getPropertyValue("--stand")),
        chair: wide ? [-Math.max(2.3, room + 0.2), -0.1] : [-room - 0.1, -1.7],
        pouf: wide ? [Math.max(1.95, room - 0.16), 0.25] : [room - 0.12, 1.15],
      });
      if (!frame) show.draw(scene);
    };
    measure();
    setOn(true);
    wake();
    const fit = new ResizeObserver(measure);
    fit.observe(canvas);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
      else rest();
    });
    eye.observe(el);
    const hide = () => (document.hidden ? rest() : wake());
    const lost = () => {
      rest();
      setOn(false);
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", hide);
    return () => {
      gone = true;
      rest();
      fit.disconnect();
      eye.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  const keys = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -0.35, ArrowDown: -0.35, ArrowRight: 0.35, ArrowUp: 0.35 }[e.key];
    if (by) act.current.turn(by);
    else if (e.key === "Enter" || e.key === " ") act.current.sit();
    else return;
    e.preventDefault();
  };
  const pick = (i: number) => {
    setChosen(i);
    act.current.cover(fabrics[i]);
  };
  const inBag = bag.includes(chosen);

  return (
    <section className={s.hero} ref={root}>
      <header className={s.head}>
        <nav aria-label="Main">
          <a href="#sofas">Sofas</a>
          <a href="#fabrics">Fabrics</a>
          <a href="#showroom">Showroom</a>
        </nav>
        <p aria-live="polite">
          Bag <span>{bag.length}</span>
        </p>
      </header>
      <h1>dollop</h1>
      <div
        className={s.stage}
        role="slider"
        tabIndex={on ? 0 : -1}
        aria-label="Turn the sofa. Enter presses a cushion."
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={angle}
        aria-valuetext={`${angle} degrees, ${fabric.name}`}
        aria-disabled={!on || undefined}
        onKeyDown={keys}
      >
        {!on && (
          // biome-ignore lint/performance/noImgElement: a plain picture until the drawing starts
          <img src={fabric.still} alt="" draggable={false} />
        )}
        <canvas ref={pane} data-on={on || undefined} />
      </div>
      <div className={s.foot}>
        <p className={s.about}>A big soft two-seater. Turn it, sit on it, it comes back up.</p>
        <div className={s.covers}>
          <div role="radiogroup" aria-label="Fabric">
            {fabrics.map((f, i) => (
              <label key={f.id} style={{ "--a": f.colour, "--b": f.second } as CSSProperties}>
                <input
                  type="radio"
                  name="fabric"
                  checked={i === chosen}
                  onChange={() => pick(i)}
                  aria-label={f.name}
                />
                <span data-kind={f.id} />
              </label>
            ))}
          </div>
          <p aria-live="polite">{fabric.name}</p>
        </div>
        <button
          type="button"
          className={s.buy}
          onClick={() => setBag((b) => (inBag ? b.filter((i) => i !== chosen) : [...b, chosen]))}
          aria-pressed={inBag}
        >
          {inBag ? (
            <>
              <Check size={18} strokeWidth={2.4} aria-hidden="true" /> In your bag
            </>
          ) : (
            <>Add to bag, {euro(fabric.price)}</>
          )}
        </button>
      </div>
    </section>
  );
}
