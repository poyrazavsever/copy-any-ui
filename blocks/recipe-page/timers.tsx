"use client";

import { Bell, BellOff, Pause, Play, Plus, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { STEPS } from "./recipe";
import s from "./recipe-page.module.css";

export type Timer = {
  id: string;
  label: string;
  /** Clock time it ends, while it runs. */
  endsAt: number | null;
  /** Seconds left, while it is paused. */
  left: number;
};

export type Timers = ReturnType<typeof useTimers>;

/** Timers hold an end time, so they stay right in a sleeping tab. */
export function useTimers() {
  const [list, setList] = useState<Timer[]>([]);
  const [now, setNow] = useState(0);
  const [sound, setSound] = useState(false);
  const rung = useRef(new Set<string>());
  const audio = useRef<AudioContext | null>(null);
  const running = list.some((timer) => timer.endsAt !== null && timer.endsAt > now);

  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running]);

  const secondsLeft = useCallback(
    (timer: Timer) =>
      timer.endsAt === null ? timer.left : Math.max(0, Math.ceil((timer.endsAt - now) / 1000)),
    [now],
  );

  useEffect(() => {
    for (const timer of list) {
      if (timer.endsAt === null || timer.endsAt > now || rung.current.has(timer.id)) continue;
      rung.current.add(timer.id);
      const context = audio.current;
      if (!sound || !context) continue;
      for (const beat of [0, 0.35, 0.7]) {
        const tone = context.createOscillator();
        const level = context.createGain();
        tone.frequency.value = 880;
        level.gain.setValueAtTime(0.18, context.currentTime + beat);
        level.gain.exponentialRampToValueAtTime(0.001, context.currentTime + beat + 0.3);
        tone.connect(level).connect(context.destination);
        tone.start(context.currentTime + beat);
        tone.stop(context.currentTime + beat + 0.3);
      }
    }
  }, [list, now, sound]);

  const change = (id: string, next: (timer: Timer) => Timer) =>
    setList((all) => all.map((timer) => (timer.id === id ? next(timer) : timer)));

  return {
    list,
    secondsLeft,
    sound,
    toggleSound: () => {
      audio.current ??= new AudioContext();
      setSound(!sound);
    },
    start: (stepId: string) => {
      const timer = STEPS.find((step) => step.id === stepId)?.timer;
      if (!timer) return;
      const at = Date.now();
      rung.current.delete(stepId);
      setNow(at);
      setList((all) => [
        ...all.filter((item) => item.id !== stepId),
        { id: stepId, label: timer.label, left: 0, endsAt: at + timer.minutes * 60_000 },
      ]);
    },
    pause: (id: string) => {
      const at = Date.now();
      change(id, (timer) =>
        timer.endsAt === null
          ? { ...timer, endsAt: at + timer.left * 1000 }
          : { ...timer, left: Math.max(0, Math.ceil((timer.endsAt - at) / 1000)), endsAt: null },
      );
      setNow(at);
    },
    addMinute: (id: string) => {
      const at = Date.now();
      rung.current.delete(id);
      change(id, (timer) =>
        timer.endsAt === null
          ? { ...timer, left: timer.left + 60 }
          : { ...timer, endsAt: Math.max(timer.endsAt, at) + 60_000 },
      );
      setNow(at);
    },
    stop: (id: string) => setList((all) => all.filter((timer) => timer.id !== id)),
  };
}

export function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** All timers that are on, always in reach. */
export function TimerBar({ timers }: { timers: Timers }) {
  const finished = timers.list.filter((timer) => timers.secondsLeft(timer) === 0);
  return (
    <section className={s.timers} aria-label="Timers" data-empty={timers.list.length === 0}>
      <p className={s.srOnly} role="status">
        {finished.map((timer) => `${timer.label}: time is up.`).join(" ")}
      </p>
      {timers.list.length > 0 && (
        <ul>
          {timers.list.map((timer) => {
            const left = timers.secondsLeft(timer);
            return (
              <li key={timer.id} data-up={left === 0}>
                <span className={s.timerText}>
                  <span>{timer.label}</span>
                  <b>{left === 0 ? "Ready" : clock(left)}</b>
                </span>
                {left > 0 && (
                  <button
                    type="button"
                    aria-label={`${timer.endsAt === null ? "Go on with" : "Pause"} ${timer.label}`}
                    onClick={() => timers.pause(timer.id)}
                  >
                    {timer.endsAt === null ? <Play size={18} /> : <Pause size={18} />}
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`One more minute for ${timer.label}`}
                  onClick={() => timers.addMinute(timer.id)}
                >
                  <Plus size={18} />
                </button>
                <button
                  type="button"
                  aria-label={`Take ${timer.label} away`}
                  onClick={() => timers.stop(timer.id)}
                >
                  <X size={18} />
                </button>
              </li>
            );
          })}
          <li className={s.timerSound}>
            <button
              type="button"
              aria-pressed={timers.sound}
              aria-label="Ring when a timer is up"
              onClick={timers.toggleSound}
            >
              {timers.sound ? <Bell size={18} /> : <BellOff size={18} />}
            </button>
          </li>
        </ul>
      )}
    </section>
  );
}
