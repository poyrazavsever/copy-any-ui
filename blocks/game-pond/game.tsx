"use client";

import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import s from "./game-pond.module.css";
import { type Catch, kinds, land, newRound, type Round, SECONDS, worth } from "./rules";
import { makeStage, type Stage } from "./stage";

const STORE = "game-pond-best";
const names = { buoy: "Buoy", boat: "Boat", fish: "Fish" };
const colours = { lemon: "yellow", cobalt: "blue", raspberry: "pink" };
const keep = {
  read() {
    try {
      return Number(localStorage.getItem(STORE)) || 0;
    } catch {
      return 0;
    }
  },
  write(v: number) {
    try {
      localStorage.setItem(STORE, `${v}`);
    } catch {}
  },
};

function tell(round: Round, best: number) {
  const { phase, caught, score, dips } = round;
  if (phase === "ready")
    return {
      lead: "One minute, one rod",
      more: "",
    };
  if (phase === "pause") return { lead: "Paused", more: "The water waits for you." };
  if (phase === "over")
    return {
      lead: score > 0 && score >= best ? "Your best yet" : "Time is up",
      more: caught.length
        ? `${caught.length} out of the water with ${dips} ${dips === 1 ? "dip" : "dips"}. Everyone is back in the pond.`
        : "Nothing caught. Aim a little ahead of them.",
    };
  const last: Catch | undefined = caught[caught.length - 1];
  if (!last) return { lead: "Off they go", more: "Aim a little ahead, the hook needs a moment." };
  return {
    lead: `${colours[last.hue][0].toUpperCase()}${colours[last.hue].slice(1)} ${last.kind}, ${last.points}`,
    more:
      round.run >= 4
        ? `Another ${colours[last.hue]} one still counts four times.`
        : `Another ${colours[last.hue]} one counts ${["", "double", "three times", "four times"][round.run]}.`,
  };
}

export function Game() {
  const [round, setRound] = useState(newRound);
  const [best, setBest] = useState(0);
  const [loud, setLoud] = useState(false);
  const pad = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLSpanElement>(null);
  const stage = useRef<Stage | null>(null);
  const now = useRef(round);
  const held = useRef(new Set<string>());

  const go = (next: Round) => {
    const phase = now.current.phase;
    now.current = next;
    setRound(next);
    if (phase !== next.phase) stage.current?.set(next.phase, next.score);
  };
  const act = useRef({ go });
  act.current = { go };

  useEffect(() => {
    const root = pad.current?.parentElement;
    if (!root || !pad.current || !pop.current) return;
    let top = keep.read();
    setBest(top);
    const set = (r: Round) => act.current.go(r);
    const made = makeStage(root, pad.current, pop.current, {
      tick(left) {
        const r = { ...now.current, left };
        if (left) return set(r);
        if (r.score > top) {
          top = r.score;
          keep.write(top);
          setBest(top);
        }
        set({ ...r, phase: "over" });
      },
      caught(kind, hue) {
        const r = land(now.current, kind, hue);
        set(r);
        return r.caught[r.caught.length - 1];
      },
      dipped() {
        if (now.current.phase === "play") set({ ...now.current, dips: now.current.dips + 1 });
      },
      begin: () => set({ ...newRound(), phase: "play" }),
    });
    stage.current = made;
    const away = () => {
      if (document.hidden && now.current.phase === "play") set({ ...now.current, phase: "pause" });
    };
    document.addEventListener("visibilitychange", away);
    return () => {
      document.removeEventListener("visibilitychange", away);
      made.end();
    };
  }, []);

  const { phase } = round;
  const pause = () => {
    if (phase === "play") go({ ...round, phase: "pause" });
    else if (phase === "pause") go({ ...round, phase: "play" });
  };
  const start = () => {
    if (phase === "play" || phase === "pause") return pause();
    if (phase === "over") stage.current?.refill();
    go({ ...newRound(), phase: "play" });
    pad.current?.focus({ preventScroll: true });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    pad.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  };

  const steer = () => {
    const k = held.current;
    stage.current?.steer(
      Number(k.has("ArrowRight")) - Number(k.has("ArrowLeft")),
      Number(k.has("ArrowDown")) - Number(k.has("ArrowUp")),
    );
  };
  const key = (e: KeyboardEvent, down: boolean) => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      if (phase === "pause" || phase === "over") held.current.clear();
      else if (down) held.current.add(e.key);
      else held.current.delete(e.key);
      steer();
    } else if (down && !e.repeat && (e.key === " " || e.key === "Enter")) {
      e.preventDefault();
      if (phase === "play") stage.current?.drop();
      else start();
    } else if (down && !e.repeat && (e.key === "p" || e.key === "Escape")) pause();
  };

  const { lead, more } = tell(round, best);
  const main = { ready: "Start", play: "Pause", pause: "Carry on", over: "Play again" }[phase];

  return (
    <>
      <div className={s.still} aria-hidden="true" />
      <h1 className={s.title}>
        Pond <span>life</span>
      </h1>

      <div
        ref={pad}
        className={s.pad}
        role="application"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the pond is played with the keyboard
        tabIndex={0}
        aria-label="The pond. Arrow keys move the hook, space lets it down, P pauses."
        data-phase={phase}
        onKeyDown={(e) => key(e, true)}
        onKeyUp={(e) => key(e, false)}
        onBlur={() => {
          held.current.clear();
          steer();
        }}
      />
      <span className={s.pop} ref={pop} aria-hidden="true" />

      <dl className={s.score}>
        <div>
          <dt>Points</dt>
          <dd key={round.score}>{round.score}</dd>
        </div>
        <div className={s.best}>
          <dt>Best</dt>
          <dd>{best}</dd>
        </div>
      </dl>

      <div className={s.words}>
        <div role="status">
          <p className={s.lead}>{lead}</p>
          <p className={s.more}>
            {phase === "ready" ? (
              <>
                Point where a hoop is about to be, <span className={s.mouse}>then click.</span>
                <span className={s.touch}>then lift your finger.</span> The hook goes down and comes
                back by itself.
              </>
            ) : (
              more
            )}
          </p>
        </div>
        <div className={s.tools}>
          <button type="button" className={s.main} onClick={start}>
            {phase === "play" ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {main}
          </button>
          <button
            type="button"
            className={s.icon}
            aria-label="Start again"
            onClick={() => {
              stage.current?.refill();
              go(newRound());
            }}
          >
            <RotateCcw aria-hidden="true" />
          </button>
          <button
            type="button"
            className={s.icon}
            aria-label="Sound"
            aria-pressed={loud}
            onClick={() => {
              stage.current?.sound.set(!loud);
              setLoud(!loud);
            }}
          >
            {loud ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div className={s.key}>
        <ul>
          {kinds.map((k) => (
            <li key={k} data-kind={k}>
              <span className={s.shape} aria-hidden="true" />
              <span>{names[k]}</span>
              <b>{worth[k].points}</b>
            </li>
          ))}
        </ul>
        <p>The same colour again counts double, then three and four times.</p>
      </div>
      <p className={s.hidden}>
        A round lasts {SECONDS} seconds. {round.left} left.
      </p>
    </>
  );
}
