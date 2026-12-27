"use client";

import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { Drum } from "./drum";
import { PITCH } from "./drum-shape";
import { Figure } from "./figure";
import { type Animal, POSES } from "./rig";
import { Still } from "./still";
import s from "./zoetrope-hero.module.css";

const TOP = 40; // pictures a second
const STRIPS: { animal: Animal; name: string; pose: number; runs: string }[] = [
  { animal: "hare", name: "Hare", pose: 3, runs: "There. It runs." },
  { animal: "heron", name: "Heron", pose: 1, runs: "There. It flies." },
  { animal: "fish", name: "Fish", pose: 6, runs: "There. It jumps." },
];
type Phase = "still" | "slow" | "right" | "fast" | "back";
const phaseOf = (rate: number, before: Phase): Phase => {
  const slack = before === "right" || before === "back" ? 1 : 0;
  const speed = Math.abs(rate);
  if (speed < 0.5) return "still";
  if (speed < 8 - slack) return "slow";
  if (speed > 21 + slack) return "fast";
  return rate < 0 ? "back" : "right";
};

export function Spin() {
  const [animal, setAnimal] = useState<Animal>("hare");
  const [phase, setPhase] = useState<Phase>("still");
  const [calm, setCalm] = useState(false);
  const [live, setLive] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const number = useRef<HTMLOutputElement>(null);
  const drum = useRef<Drum | null>(null);
  const move = useRef({
    angle: 0,
    rate: 0, // pictures a second
    motor: null as null | { rate: number; until: number; slider?: boolean },
    hand: null as null | { x: number; time: number; pull: number; moved: number },
    pending: 0,
    frame: 0,
    last: 0,
    rest: 0,
    told: 0,
    seen: true,
    calm: false,
  });

  const radius = () => (stage.current?.clientHeight ?? 500) / 0.495;

  /** Without WebGL the drawing itself is turned: the row of poses steps on, one for each slot. */
  const turnStill = useCallback(() => {
    const m = move.current;
    const svg = stage.current?.querySelector("svg");
    if (!svg || (drum.current && !m.calm)) return;
    const speed = Math.abs(m.rate);
    const locked = m.calm ? 1 : Math.min(1, Math.max(0, (speed - 4) / 5));
    const step = Math.floor(m.angle / PITCH);
    svg.querySelector<SVGElement>("[data-row]")?.style.setProperty("opacity", String(locked));
    svg.querySelectorAll("[data-row] use").forEach((use, i) => {
      use.setAttribute("href", `#sixteens-pose-${(((i - 4 + step) % POSES) + POSES) % POSES}`);
      (use as SVGElement).style.opacity = speed > 22 ? "0.45" : "1";
    });
    const band = svg.querySelector<SVGElement>("[data-band]");
    if (band && !m.calm) band.style.opacity = String(Math.max(0.12, 1 - speed / 5));
  }, []);

  const tell = useCallback((force = false) => {
    const m = move.current;
    setPhase((before) => phaseOf(m.rate, before));
    if (!force && m.last - m.told < 90) return;
    m.told = m.last;
    const speed = Math.round(Math.abs(m.rate));
    if (number.current && number.current.textContent !== String(speed))
      number.current.textContent = String(speed);
    if (slider.current && !m.motor?.slider) slider.current.value = String(speed);
    slider.current?.style.setProperty("--at", String(Math.min(1, Math.abs(m.rate) / TOP)));
    slider.current?.setAttribute("aria-valuetext", `${speed} pictures a second`);
  }, []);

  const run = useCallback(() => {
    const m = move.current;
    if (m.frame || !m.seen || m.calm) return;
    m.last = performance.now();
    m.rest = 0;
    const tick = (now: number) => {
      const real = Math.max(0.001, (now - m.last) / 1000);
      const dt = Math.min(0.06, real);
      m.last = now;
      const from = m.angle;
      if (m.hand && Math.abs(m.pending) > 0) {
        // The hand is on the drum: it goes where the hand goes.
        m.angle += m.pending;
        m.rate = m.rate * 0.6 + (m.pending / PITCH / dt) * 0.4;
        m.pending = 0;
      } else {
        if (m.hand) m.rate *= Math.exp(-(now - m.hand.time > 140 ? 7 : 1) * dt);
        else if (m.motor) {
          m.rate += (m.motor.rate - m.rate) * (1 - Math.exp(-1.9 * dt));
          if (now > m.motor.until) m.motor = null;
        } else {
          const brake = (Math.abs(m.rate) * 0.028 + 0.3) * dt;
          m.rate = Math.abs(m.rate) <= brake ? 0 : m.rate - Math.sign(m.rate) * brake;
        }
        m.angle += m.rate * PITCH * dt;
      }
      const d = drum.current;
      if (d) {
        const swapping = d.swap < 1 && stage.current?.dataset.swap === "true";
        if (swapping) {
          d.swap = Math.min(1, d.swap + dt * 2.1);
          if (d.swap === 1) {
            d.settle();
            if (stage.current) stage.current.dataset.swap = "false";
          }
        }
        // Above twenty a second the eye has no time to let go of one picture for the next.
        const late = Math.min(1, Math.max(0, (Math.abs(m.rate) - 19) / 16));
        d.look(from, m.angle, dt, 500 * (1 - 0.68 * late));
        d.paint(m.angle, m.rate);
        d.pace(real);
      } else turnStill();
      tell();
      const quiet = !m.rate && !m.hand && !m.motor && stage.current?.dataset.swap !== "true";
      m.rest = quiet ? m.rest + dt : 0;
      if (quiet) m.angle %= Math.PI * 2;
      else if (Math.abs(m.angle) > 400) m.angle -= Math.sign(m.angle) * Math.PI * 2 * 60;
      if (m.rest > 0.7) {
        m.frame = 0;
        tell(true);
      } else m.frame = requestAnimationFrame(tick);
    };
    m.frame = requestAnimationFrame(tick);
  }, [tell, turnStill]);

  const redraw = useCallback(() => {
    const m = move.current;
    if (m.calm) {
      turnStill();
    } else if (!m.frame) {
      drum.current?.look(m.angle, m.angle, 0.1);
      drum.current?.paint(m.angle, 0);
      turnStill();
    }
  }, [turnStill]);

  useEffect(() => {
    const m = move.current;
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const node = stage.current;
    if (!node || !canvas.current) return;
    const glass = canvas.current;
    const lost = () => {
      drum.current = null;
      setLive(false);
      turnStill();
    };
    glass.addEventListener("webglcontextlost", lost);
    try {
      drum.current = new Drum(glass, "hare");
      setLive(true);
    } catch {
      drum.current = null;
    }
    const choose = () => {
      m.calm = query.matches;
      setCalm(query.matches);
      if (query.matches) {
        cancelAnimationFrame(m.frame);
        m.frame = 0;
        m.rate = 0;
        m.motor = null;
        m.angle = 0;
      }
      redraw();
    };
    choose();
    query.addEventListener("change", choose);
    const size = new ResizeObserver(() => {
      drum.current?.resize();
      redraw();
    });
    size.observe(node);
    const see = () => {
      if (m.seen && !document.hidden) run();
      else {
        cancelAnimationFrame(m.frame);
        m.frame = 0;
      }
    };
    const watch = new IntersectionObserver(([entry]) => {
      m.seen = entry.isIntersecting;
      see();
    });
    watch.observe(node);
    document.addEventListener("visibilitychange", see);
    // It starts by itself once, so that everybody sees the drawings come to life.
    const first = window.setTimeout(() => {
      if (m.calm || m.rate || m.hand) return;
      m.motor = { rate: 14, until: performance.now() + 9000 };
      run();
    }, 1100);
    return () => {
      clearTimeout(first);
      cancelAnimationFrame(m.frame);
      m.frame = 0;
      query.removeEventListener("change", choose);
      document.removeEventListener("visibilitychange", see);
      glass.removeEventListener("webglcontextlost", lost);
      size.disconnect();
      watch.disconnect();
      drum.current?.dispose();
      drum.current = null;
    };
  }, [redraw, run, turnStill]);

  const pick = (next: Animal) => {
    setAnimal(next);
    const d = drum.current;
    if (!d) return;
    d.change(next);
    if (move.current.calm) {
      d.settle();
      redraw();
      return;
    }
    if (stage.current) stage.current.dataset.swap = "true";
    run();
  };

  const flick = () => {
    const m = move.current;
    if (m.calm) {
      m.angle += PITCH;
      redraw();
      return;
    }
    m.motor = { rate: Math.min(TOP, Math.max(0, m.rate) + 7), until: performance.now() + 900 };
    run();
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (move.current.calm || e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    move.current.motor = null;
    move.current.hand = { x: e.clientX, time: performance.now(), pull: 0, moved: 0 };
    run();
  };
  const drag = (e: PointerEvent) => {
    const m = move.current;
    if (!m.hand) return;
    const now = performance.now();
    const angle = (e.clientX - m.hand.x) / radius();
    const time = Math.max(0.004, (now - m.hand.time) / 1000);
    m.hand.pull = m.hand.pull * 0.45 + (angle / PITCH / time) * 0.55;
    m.hand.moved += Math.abs(e.clientX - m.hand.x);
    m.hand.x = e.clientX;
    m.hand.time = now;
    m.pending += angle;
  };
  const up = () => {
    const m = move.current;
    if (!m.hand) return;
    const { pull, time, moved } = m.hand;
    m.hand = null;
    m.pending = 0;
    // A flick gives the drum more than the hand itself had, it is light and well oiled.
    if (moved > 6 && performance.now() - time < 90) {
      const kick = pull * 2.3;
      const same = Math.sign(kick) === Math.sign(m.rate);
      const most = Math.max(Math.abs(kick), same ? Math.abs(m.rate) + Math.abs(kick) * 0.25 : 0);
      m.rate = Math.sign(kick) * Math.min(TOP, most);
    }
    run();
  };

  const strip = STRIPS.find((item) => item.animal === animal) ?? STRIPS[0];
  const words = calm
    ? "One at a time."
    : {
        still: "Give it a flick.",
        slow: "Faster.",
        right: strip.runs,
        back: "And backwards.",
        fast: "Too fast. Soup.",
      }[phase];

  return (
    <>
      {/* The slider and the button below do the same on a keyboard. */}
      <div
        ref={stage}
        className={s.stage}
        data-live={live && !calm}
        data-calm={calm}
        onPointerDown={down}
        onPointerMove={drag}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <Still animal={animal} />
        <div className={s.glass} aria-hidden="true">
          <canvas ref={canvas} />
        </div>
      </div>
      <div className={s.desk}>
        <div className={s.speed}>
          <p role="status" className={s.words}>
            {words}
          </p>
          {calm ? null : (
            <label className={s.slider}>
              <input
                ref={slider}
                type="range"
                min={0}
                max={TOP}
                defaultValue={0}
                aria-label="Speed of the drum"
                onChange={(e) => {
                  move.current.motor = {
                    rate: Number(e.target.value),
                    until: performance.now() + 20000,
                    slider: true,
                  };
                  run();
                }}
              />
              <span>
                <output ref={number}>0</output> pictures a second
              </span>
            </label>
          )}
        </div>
        <button type="button" className={s.flick} onClick={flick}>
          {calm ? "Next drawing" : "Flick it"}
        </button>
        <fieldset className={s.strips}>
          <legend className={s.hidden}>Which strip is in the drum</legend>
          {STRIPS.map((item) => (
            <label key={item.animal}>
              <input
                type="radio"
                name="strip"
                checked={item.animal === animal}
                onChange={() => pick(item.animal)}
              />
              <svg viewBox="0 0 200 180" aria-hidden="true">
                <Figure animal={item.animal} pose={item.pose} />
              </svg>
              <span>{item.name}</span>
            </label>
          ))}
        </fieldset>
        <p className={s.lead}>
          Sixteen drawings and sixteen slots. We make films, titles and small loops the same way:
          one honest drawing after another.
        </p>
      </div>
    </>
  );
}
