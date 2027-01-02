"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { type Flat, flatById } from "./flats";
import { FIRST_HOUR, LAST_HOUR } from "./sun";

type FlatState = { flat: Flat; pick: (id: number) => void };
type HourState = {
  /** What the slider says. */
  hour: number;
  /** What the drawings show: it glides after the slider. */
  shown: number;
  playing: boolean;
  setHour: (hour: number) => void;
  toggle: () => void;
};

const FlatContext = createContext<FlatState | null>(null);
const HourContext = createContext<HourState | null>(null);

const OPENING = 10.5;
const RESTING = 15.5;
const HOURS_PER_SECOND = 1.5;

export function HomeProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState(12);
  const [hour, setTarget] = useState(OPENING);
  const [shown, setShown] = useState(OPENING);
  const [playing, setPlaying] = useState(false);
  const goal = useRef(OPENING);
  const now = useRef(OPENING);
  const frame = useRef(0);
  const mode = useRef<"follow" | "intro" | "play">("follow");

  const run = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const from = goal.current;
    let start = 0;
    let before = 0;
    const step = (time: number) => {
      if (!start) {
        start = time;
        before = time;
      }
      const dt = Math.min(0.05, (time - before) / 1000);
      before = time;
      if (mode.current === "intro") {
        const t = Math.min(1, (time - start) / 3200);
        goal.current = from + (RESTING - from) * (1 - (1 - t) ** 3);
        if (t === 1) mode.current = "follow";
      } else if (mode.current === "play") {
        goal.current = Math.min(LAST_HOUR, goal.current + dt * HOURS_PER_SECOND);
        if (goal.current === LAST_HOUR) {
          mode.current = "follow";
          setPlaying(false);
        }
      }
      const rest = goal.current - now.current;
      now.current =
        Math.abs(rest) < 0.004 ? goal.current : now.current + rest * (1 - Math.exp(-dt * 11));
      setTarget(goal.current);
      setShown(now.current);
      if (mode.current !== "follow" || now.current !== goal.current)
        frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      goal.current = RESTING;
      now.current = RESTING;
      setTarget(RESTING);
      setShown(RESTING);
      return;
    }
    mode.current = "intro";
    run();
    const hide = () => {
      if (!document.hidden || mode.current !== "play") return;
      mode.current = "follow";
      setPlaying(false);
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      cancelAnimationFrame(frame.current);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [run]);

  const setHour = useCallback(
    (next: number) => {
      mode.current = "follow";
      setPlaying(false);
      goal.current = next;
      setTarget(next);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        now.current = next;
        setShown(next);
      } else run();
    },
    [run],
  );

  const toggle = useCallback(() => {
    if (mode.current === "play") {
      mode.current = "follow";
      setPlaying(false);
      return;
    }
    if (goal.current > LAST_HOUR - 0.5) goal.current = FIRST_HOUR;
    mode.current = "play";
    setPlaying(true);
    run();
  }, [run]);

  const flatState = useMemo(() => ({ flat: flatById(id), pick: setId }), [id]);
  const hourState = useMemo(
    () => ({ hour, shown, playing, setHour, toggle }),
    [hour, shown, playing, setHour, toggle],
  );

  return (
    <FlatContext value={flatState}>
      <HourContext value={hourState}>{children}</HourContext>
    </FlatContext>
  );
}

export function useFlat() {
  const state = useContext(FlatContext);
  if (!state) throw new Error("useFlat needs HomeProvider");
  return state;
}

export function useHour() {
  const state = useContext(HourContext);
  if (!state) throw new Error("useHour needs HomeProvider");
  return state;
}
