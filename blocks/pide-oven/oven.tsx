"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Swatch } from "./art";
import { useBasket } from "./basket";
import s from "./pide-oven.module.css";
import {
  BAKE,
  FIRST_OUT,
  type Filling,
  HOURS,
  LINE,
  LINE_GAP,
  PIDES,
  pideOf,
  pounds,
} from "./shop";
import { Turkish } from "./turkish";

/**
 * The trip of one boat. Every phase is a resting place in CSS, so a new choice can
 * cut in at any moment and the transitions carry on from where things are.
 */
type Phase = "drop" | "clear" | "set" | "raw" | "in" | "bake" | "fetch" | "out" | "done";
const NEXT: Record<Phase, [Phase, number] | null> = {
  drop: ["set", 380],
  clear: ["set", 380],
  set: ["raw", 50],
  raw: ["in", 760],
  in: ["bake", 800],
  bake: ["fetch", 2400],
  fetch: ["out", 620],
  out: ["done", 900],
  done: null,
};
/** The boat is in the oven, so it cannot leave on the peel. */
const INSIDE: Phase[] = ["in", "bake", "fetch", "drop"];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function Flames() {
  return (
    <g className={s.flames}>
      <path
        d="M226 226C206 190 240 176 232 138C262 158 262 178 268 192C276 162 300 150 296 106C338 136 336 168 344 190C352 172 366 164 364 140C396 168 400 198 384 226Z"
        fill="#f2611c"
      />
      <path
        d="M248 226C240 204 258 196 256 178C274 190 276 200 280 208C290 190 306 180 306 152C328 172 328 194 332 206C340 196 348 192 350 178C368 196 370 212 362 226Z"
        fill="#ffb71b"
      />
      <path d="M288 226C284 208 302 202 306 186C320 200 324 214 318 226Z" fill="#fff0c2" />
    </g>
  );
}

function FloorBoat({ filling, className }: { filling: Filling; className: string }) {
  return (
    <svg className={className} viewBox="0 0 130 640" aria-hidden="true">
      <g transform="rotate(-90) translate(-640 0)">
        <use href="#po-raw" width="640" height="130" />
        <use className={s.gold} href="#po-baked" width="640" height="130" />
        <use href={`#po-${filling}`} width="640" height="130" />
        <use className={s.paste} href="#po-flour" width="640" height="130" />
      </g>
    </svg>
  );
}

function OvenLine() {
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(true);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (calm()) setPaused(true);
    if (!box.current) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !seen) return;
    const id = setInterval(() => {
      if (!document.hidden) setSeconds((n) => n + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [paused, seen]);

  // A finished pide stays on the board for five seconds.
  const first = Math.max(0, Math.ceil((seconds - FIRST_OUT - 5) / LINE_GAP));
  return (
    <div className={s.line} ref={box}>
      <div className={s.lineHead}>
        <h2>Leaving the oven next</h2>
        <button
          type="button"
          aria-label={paused ? "Run the oven line" : "Pause the oven line"}
          onClick={() => setPaused(!paused)}
        >
          {paused ? (
            <Play size={18} fill="currentColor" aria-hidden="true" />
          ) : (
            <Pause size={18} fill="currentColor" aria-hidden="true" />
          )}
        </button>
      </div>
      <ol>
        {[0, 1, 2, 3].map((step) => {
          const n = first + step;
          const left = FIRST_OUT + n * LINE_GAP - seconds;
          const { name, who } = LINE[n % LINE.length];
          return (
            <li key={n} data-out={left <= 0 || undefined}>
              <time>
                {left > 0
                  ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`
                  : "Out"}
              </time>
              <b>
                <Turkish>{name}</Turkish>
              </b>
              <span>{who}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function Oven() {
  const { change } = useBasket();
  const [chosen, setChosen] = useState<Filling>("kiymali");
  const [shown, setShown] = useState<Filling>("kiymali");
  const [phase, setPhase] = useState<Phase>("done");
  const [minute, setMinute] = useState(BAKE);
  const scene = useRef<HTMLDivElement>(null);
  const pide = pideOf(chosen);

  useEffect(() => {
    const step = NEXT[phase];
    if (!step) return;
    const id = setTimeout(() => {
      if (step[0] === "set") setShown(chosen);
      setPhase(step[0]);
    }, step[1]);
    return () => clearTimeout(id);
  }, [phase, chosen]);

  useEffect(() => {
    if (phase !== "bake") {
      setMinute(phase === "fetch" || phase === "out" ? 0 : BAKE);
      return;
    }
    const id = setInterval(() => setMinute((m) => Math.max(0, m - 1)), 400);
    return () => clearInterval(id);
  }, [phase]);

  const choose = (id: Filling) => {
    setChosen(id);
    const top = scene.current?.getBoundingClientRect().top ?? 0;
    if (top < -40) {
      scene.current?.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
    }
    if (calm()) {
      setShown(id);
      setPhase("done");
      return;
    }
    setPhase(INSIDE.includes(phase) ? "drop" : "clear");
  };

  return (
    <section className={s.hero} aria-labelledby="top-title">
      <div className={s.intro}>
        <h1 id="top-title">Out in six minutes</h1>
        <p>
          Boat-shaped pide and thin lahmacun from a wood oven, at two counters in Brackwater. Open
          every day, {HOURS}.
        </p>
      </div>

      <OvenLine />

      <div className={s.scene} ref={scene} data-phase={phase}>
        <div className={s.stage}>
          <svg className={s.inside} viewBox="0 0 640 400" aria-hidden="true">
            <defs>
              <radialGradient id="po-glow" cx=".5" cy=".5" r=".62">
                <stop stopColor="#ff9a2e" />
                <stop offset=".45" stopColor="#c6431a" />
                <stop offset="1" stopColor="#3a130c" />
              </radialGradient>
              <linearGradient id="po-hearth" x2="0" y2="1">
                <stop stopColor="#e2702a" />
                <stop offset="1" stopColor="#7a2c16" />
              </linearGradient>
            </defs>
            <path d="M96 402V300A224 224 0 0 1 544 300V402Z" fill="url(#po-glow)" />
            <path d="M96 402V300L170 222H470L544 300V402Z" fill="url(#po-hearth)" />
            <Flames />
            <path
              d="M216 222L396 234M232 236L388 218"
              stroke="#4a1a0c"
              strokeWidth="15"
              strokeLinecap="round"
            />
          </svg>

          <div className={s.floor}>
            <span className={s.spill} />
            <FloorBoat filling="kasarli" className={`${s.floorBoat} ${s.guestLeft}`} />
            <FloorBoat filling="ispanakli" className={`${s.floorBoat} ${s.guestRight}`} />
            <svg className={s.peel} viewBox="0 0 150 1010" aria-hidden="true">
              <path
                d="M75 4C114 4 140 22 139 62L127 368C125 402 91 398 89 432V1010H61V432C59 398 25 402 23 368L11 62C10 22 36 4 75 4Z"
                fill="#dfab6b"
              />
            </svg>
            <FloorBoat filling={shown} className={`${s.floorBoat} ${s.traveller}`} />
          </div>

          <svg className={s.arch} viewBox="0 0 640 400" aria-hidden="true">
            <path
              d="M66 400V300A254 254 0 0 1 574 300V400"
              fill="none"
              stroke="#fff9ec"
              strokeWidth="60"
            />
            <path
              d="M66 400V300A254 254 0 0 1 574 300V400"
              fill="none"
              stroke="#0a6570"
              strokeWidth="60"
              pathLength={986}
              strokeDasharray="4 54"
              strokeDashoffset="-56"
            />
            <path
              d="M96 400V300A224 224 0 0 1 544 300V400"
              fill="none"
              stroke="#0b3a42"
              strokeWidth="5"
            />
          </svg>
          <p className={s.clock} aria-hidden="true">
            <b>{minute}</b>
            min
          </p>
        </div>
      </div>

      <fieldset className={s.choose}>
        <legend>What goes in your boat?</legend>
        <div>
          {PIDES.map((p) => (
            <button
              type="button"
              key={p.id}
              aria-pressed={p.id === chosen}
              onClick={() => choose(p.id)}
            >
              <Swatch filling={p.id} className={s.swatch} />
              {p.plain}
            </button>
          ))}
        </div>
      </fieldset>

      <div className={s.picked}>
        <p className={s.pickedName}>
          <Turkish>{pide.name}</Turkish>
        </p>
        <p>{pide.inside}</p>
        <p className={s.stateLine} role="status">
          {phase === "done" ? "Out, golden and ready to cut." : "On its way through the fire."}
        </p>
        <button
          type="button"
          className={s.button}
          onClick={() => change({ id: pide.id, name: pide.name, pence: pide.pence, places: 1 }, 1)}
        >
          Add to pickup <b>{pounds(pide.pence)}</b>
        </button>
      </div>
    </section>
  );
}
