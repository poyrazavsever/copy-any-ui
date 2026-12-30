import { useEffect, useRef, useState } from "react";

export type Phase = "ready" | "running" | "paused";

/** Counts down in seconds. It lives above the pages, so it goes on while you look at the list. */
export function useTimer(minutes: number, onOver: (minutes: number) => void) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [length, setLength] = useState(minutes * 60);
  const [left, setLeft] = useState(minutes * 60);
  const end = useRef(0);

  useEffect(() => {
    if (phase !== "running") return;
    // Counts to a moment, not in steps, so a phone that slept wakes up with the right time.
    const tick = setInterval(() => {
      setLeft(Math.max(0, Math.ceil((end.current - Date.now()) / 1000)));
    }, 250);
    return () => clearInterval(tick);
  }, [phase]);

  useEffect(() => {
    if (phase !== "running" || left > 0) return;
    setPhase("ready");
    setLeft(length);
    onOver(length / 60);
  }, [phase, left, length, onOver]);

  const run = () => {
    end.current = Date.now() + left * 1000;
    setPhase("running");
  };
  const set = (next: number) => {
    setPhase("ready");
    setLength(next * 60);
    setLeft(next * 60);
  };
  /** Stops early. Less than half a minute is no session. */
  const stop = () => {
    const worked = Math.round((length - left) / 60);
    if (worked) {
      setPhase("ready");
      setLeft(length);
      onOver(worked);
    } else set(length / 60);
  };
  return { phase, left, length, set, run, pause: () => setPhase("paused"), stop };
}

export type Timer = ReturnType<typeof useTimer>;
