"use client";

import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { Display, type Screen } from "./display";
import { createEngine, type Settings } from "./engine";
import { Knob } from "./knob";
import { LOOPS, PADS } from "./sounds";
import s from "./synth-deck.module.css";

const STEPS = Array.from({ length: 16 }, (_, i) => i);
const KICK = 13;

const filterText = (v: number) => (v === 0 ? "Off" : v < 0 ? `Low ${-v}` : `High ${v}`);

/** How many sounds sit on each step: what the display shows while nothing plays. */
const density = (pattern: number[]) => STEPS.map((i) => pattern.filter((m) => m & (1 << i)).length);

export function Deck() {
  const [pattern, setPattern] = useState(LOOPS[0].steps);
  const [set, setSet] = useState<Settings>({
    volume: 70,
    tempo: LOOPS[0].tempo,
    filter: 0,
    swing: LOOPS[0].swing,
  });
  const [chosen, setChosen] = useState(KICK);
  const [playing, setPlaying] = useState(false);
  const [armed, setArmed] = useState(false);
  const [loop, setLoop] = useState(0);

  const screen = useRef<Screen>(null);
  const deck = useRef<HTMLDivElement>(null);
  const cone = useRef<HTMLSpanElement>(null);
  const live = useRef({ pattern, set, playing, armed });
  live.current = { pattern, set, playing, armed };
  const engine = useRef<ReturnType<typeof createEngine>>(null);
  const paint = useRef(() => {});
  const note = useRef(0);

  const getEngine = useCallback(() => {
    engine.current ??= createEngine(() => live.current);
    return engine.current;
  }, []);

  /** Shows a word for a moment, then goes back to the tempo. */
  const say = useCallback((text: string) => {
    screen.current?.write(text);
    window.clearTimeout(note.current);
    note.current = window.setTimeout(() => {
      screen.current?.write(`BPM${String(live.current.set.tempo).padStart(3)}`);
    }, 1400);
  }, []);

  // The picture follows the sound: bars from the spectrum, limbs from the beats.
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const data = new Uint8Array(512);
    const heights = new Array<number>(16).fill(0);
    const caps = [...(deck.current?.querySelectorAll<HTMLElement>("[data-pad]") ?? [])];
    const steps = [...(deck.current?.querySelectorAll<HTMLElement>("[data-step]") ?? [])];
    let frame = 0;
    let quiet = 0;
    let push = 0;
    const tick = () => {
      const e = engine.current;
      if (!e) return;
      for (const beat of e.due()) {
        screen.current?.step(beat.step);
        steps.forEach((el, i) => {
          el.toggleAttribute("data-now", i === beat.step);
        });
        if (!still.matches) screen.current?.dance(beat.pads);
        for (const i of beat.pads) {
          const cap = caps[i].firstElementChild as HTMLElement;
          cap.lastElementChild?.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 260,
            easing: "ease-out",
          });
          if (!still.matches && !caps[i].hasAttribute("data-down"))
            cap.animate([{ translate: "0 5%", offset: 0.25 }], {
              duration: 170,
              easing: "ease-out",
            });
        }
      }
      e.listen(data);
      let sum = 0;
      for (let i = 0; i < 16; i++) {
        const from = Math.floor(1.5 * 1.36 ** i);
        const to = Math.max(from + 1, Math.floor(1.5 * 1.36 ** (i + 1)));
        let top = 0;
        for (let k = from; k < to && k < 512; k++) top = Math.max(top, data[k]);
        const h = Math.round(Math.max(0, (top / 255) * (0.9 + i * 0.02) - 0.18) * 10.4);
        heights[i] = Math.min(8, Math.max(h, heights[i] - (still.matches ? 0.12 : 0.5)));
        sum += top;
      }
      if (!still.matches || live.current.playing) screen.current?.bars(heights.map(Math.ceil));
      push += (Math.max(0, data[2] / 255 - 0.35) - push) * 0.5;
      if (cone.current && !still.matches) cone.current.style.scale = (1 + push * 0.16).toFixed(3);
      quiet = sum || live.current.playing ? 0 : quiet + 1;
      if (quiet > 40) {
        screen.current?.rest();
        screen.current?.bars(density(live.current.pattern));
      }
      frame = quiet > 40 ? 0 : requestAnimationFrame(tick);
    };
    paint.current = () => {
      quiet = 0;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(note.current);
      engine.current?.close();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    if (!live.current.playing) screen.current?.bars(density(pattern));
  }, [pattern]);

  const hit = useCallback(
    (pad: number) => {
      const e = getEngine();
      e.hit(pad);
      paint.current();
      setChosen(pad);
      say(PADS[pad].name);
      screen.current?.dance([pad]);
      const { playing: on, armed: rec } = live.current;
      const at = e.now();
      if (on && rec && at >= 0) setPattern((p) => p.map((m, i) => (i === pad ? m | (1 << at) : m)));
    },
    [getEngine, say],
  );

  const play = useCallback(
    (on: boolean) => {
      const e = getEngine();
      if (on) e.play();
      else {
        e.stop();
        setArmed(false);
        screen.current?.step(-1);
        for (const el of deck.current?.querySelectorAll("[data-now]") ?? [])
          el.removeAttribute("data-now");
      }
      say(on ? "PLAY" : "STOP");
      setPlaying(on);
      paint.current();
    },
    [getEngine, say],
  );

  const turn = (k: keyof Settings, word: (v: number) => string) => (v: number) => {
    live.current.set = { ...live.current.set, [k]: v };
    setSet(live.current.set);
    engine.current?.tune();
    say(word(v));
  };

  // The computer keyboard is the same four by four.
  useEffect(() => {
    const cap = (i: number) => deck.current?.querySelectorAll("[data-pad]")[i];
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const i = PADS.findIndex((p) => p.code === e.code);
      if (i >= 0) {
        cap(i)?.setAttribute("data-down", "");
        hit(i);
      } else if (
        e.code === "Space" &&
        !document.querySelector("button:focus-visible, a:focus-visible")
      ) {
        e.preventDefault();
        play(!live.current.playing);
      }
    };
    const up = (e: KeyboardEvent) => {
      const i = PADS.findIndex((p) => p.code === e.code);
      if (i >= 0) cap(i)?.removeAttribute("data-down");
      // Space also releases a button that was clicked before.
      if (e.code === "Space" && !document.querySelector("button:focus-visible, a:focus-visible"))
        e.preventDefault();
    };
    const blur = () => {
      for (const el of deck.current?.querySelectorAll("[data-down]") ?? [])
        el.removeAttribute("data-down");
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [hit, play]);

  const lift = (e: PointerEvent<HTMLElement>) => e.currentTarget.removeAttribute("data-down");
  const press = (e: PointerEvent<HTMLElement>) => {
    if (e.button === 0) e.currentTarget.setAttribute("data-down", "");
  };
  const travel = {
    onPointerDown: press,
    onPointerUp: lift,
    onPointerCancel: lift,
    onPointerLeave: lift,
  };

  const nextLoop = () => {
    const n = pattern.some(Boolean) ? (loop + 1) % LOOPS.length : loop;
    const { steps, tempo, swing } = LOOPS[n];
    setLoop(n);
    setPattern(steps);
    live.current.set = { ...live.current.set, tempo, swing };
    setSet(live.current.set);
    engine.current?.tune();
    say(`LOOP ${n + 1}`);
  };

  return (
    <div ref={deck} className={s.deck}>
      <header className={s.plate}>
        <h1>Crumb 16</h1>
        <p>
          A pocket beat box.<span> Hit a pad, or play it from your keyboard.</span>
        </p>
      </header>
      <div className={s.speaker} aria-hidden="true">
        <span ref={cone} />
      </div>

      <Display ref={screen} playing={playing} armed={armed} full={density(LOOPS[0].steps)} />

      <div className={s.knobs}>
        <Knob
          label="Volume"
          look="white"
          value={set.volume}
          min={0}
          max={100}
          start={70}
          text={`${set.volume}`}
          onTurn={turn("volume", (v) => `VOL${String(v).padStart(3)}`)}
        />
        <Knob
          label="Tempo"
          look="hot"
          value={set.tempo}
          min={60}
          max={180}
          start={104}
          text={`${set.tempo}`}
          onTurn={turn("tempo", (v) => `BPM${String(v).padStart(3)}`)}
        />
        <Knob
          label="Filter"
          look="black"
          value={set.filter}
          min={-50}
          max={50}
          start={0}
          text={filterText(set.filter)}
          onTurn={turn("filter", (v) =>
            v ? `${v < 0 ? "LOW " : "HIGH"}${String(Math.abs(v)).padStart(2)}` : "OPEN",
          )}
        />
        <Knob
          label="Swing"
          look="grey"
          value={set.swing}
          min={0}
          max={100}
          start={0}
          text={`${set.swing}`}
          onTurn={turn("swing", (v) => `SWG${String(v).padStart(3)}`)}
        />
      </div>

      <fieldset className={s.steps} aria-label={`Steps for ${PADS[chosen].name}`}>
        {STEPS.map((i) => {
          const on = !!(pattern[chosen] & (1 << i));
          return (
            <button
              key={i}
              type="button"
              data-step
              className={s.key}
              data-look={i % 4 ? "white" : "light"}
              aria-pressed={on}
              aria-label={`Step ${i + 1}`}
              {...travel}
              onClick={() => setPattern((p) => p.map((m, k) => (k === chosen ? m ^ (1 << i) : m)))}
            >
              <span className={s.cap}>
                <i className={s.lamp} />
                {i + 1}
              </span>
            </button>
          );
        })}
      </fieldset>

      <div className={s.run}>
        <button type="button" className={s.key} data-look="white" {...travel} onClick={nextLoop}>
          <span className={s.cap}>Loop {loop + 1}</span>
        </button>
        <button
          type="button"
          className={s.key}
          data-look="white"
          {...travel}
          onClick={() => {
            setPattern(PADS.map(() => 0));
            say("CLEAR");
          }}
        >
          <span className={s.cap}>Clear</span>
        </button>
        <button
          type="button"
          className={s.key}
          data-look="hot"
          aria-pressed={armed}
          {...travel}
          onClick={() => {
            const on = !armed;
            if (on && !playing) play(true);
            setArmed(on);
            say(on ? "REC" : "KEPT");
          }}
        >
          <span className={s.cap}>
            Record
            <i className={s.dot} />
          </span>
        </button>
        <button
          type="button"
          className={s.key}
          data-look="grey"
          aria-pressed={playing}
          aria-label="Play"
          {...travel}
          onClick={() => play(!playing)}
        >
          <span className={s.cap}>
            {playing ? "Stop" : "Play"}
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d={playing ? "M2 2h8v8H2Z" : "M2.500 1 11 6 2.500 11Z"} />
            </svg>
          </span>
        </button>
      </div>

      <fieldset className={s.pads} aria-label="Pads">
        {PADS.map((p, i) => (
          <button
            key={p.name}
            type="button"
            data-pad
            className={s.key}
            data-look={p.note ? "light" : "black"}
            data-chosen={i === chosen ? "" : undefined}
            data-used={pattern[i] ? "" : undefined}
            aria-label={`${p.name}, key ${p.key}`}
            aria-current={i === chosen}
            {...travel}
            onPointerDown={(e) => {
              press(e);
              if (e.button === 0) hit(i);
            }}
            onClick={(e) => {
              // Enter, space and screen readers click without a pointer.
              if (e.detail === 0) hit(i);
            }}
          >
            <span className={s.cap}>
              <b>{p.key}</b>
              <em>{p.name}</em>
              <i className={s.lamp} />
              <i className={s.flash} />
            </span>
          </button>
        ))}
      </fieldset>
    </div>
  );
}
