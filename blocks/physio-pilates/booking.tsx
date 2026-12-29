"use client";

import { createContext, type ReactNode, use, useState } from "react";
import { CLASSES, FIRST_OPEN, type Hour, type Level, type Teacher } from "./studio";

type Booking = {
  classes: Hour[];
  level: Level | null;
  teacher: Teacher | null;
  setLevel: (level: Level | null) => void;
  setTeacher: (teacher: Teacher | null) => void;
  day: number;
  setDay: (day: number) => void;
  chosen: Hour;
  choose: (id: string) => void;
  /** Reformers you booked, per class. */
  mine: Record<string, number[]>;
  /** Classes you wait for, with your place in the line. */
  line: Record<string, number>;
  credits: number;
  book: (seats: number[], credits: number) => void;
  wait: () => void;
};

const Context = createContext<Booking | null>(null);

export function useBooking() {
  const value = use(Context);
  if (!value) throw new Error("useBooking needs a BookingProvider");
  return value;
}

/** Scrolls to a part of the page and takes the keyboard there. */
export function goTo(id: string) {
  requestAnimationFrame(() => {
    const el = document.getElementById(id);
    if (!el) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "instant" : "smooth", block: "start" });
    el.focus({ preventScroll: true });
  });
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [classes, setClasses] = useState(CLASSES);
  const [level, setLevel] = useState<Level | null>(null);
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [id, setId] = useState(FIRST_OPEN);
  const [mine, setMine] = useState<Record<string, number[]>>({});
  const [line, setLine] = useState<Record<string, number>>({});
  const [credits, setCredits] = useState(0);
  const chosen = classes.find((c) => c.id === id) ?? classes[0];
  const [day, setDay] = useState(chosen.day);

  const change = (next: Partial<Hour>) =>
    setClasses(classes.map((c) => (c.id === id ? { ...c, ...next } : c)));

  return (
    <Context
      value={{
        classes,
        level,
        teacher,
        setLevel,
        setTeacher,
        day,
        setDay,
        chosen,
        choose: (next) => {
          setId(next);
          goTo("room");
        },
        mine,
        line,
        credits,
        book: (seats, left) => {
          change({ taken: [...chosen.taken, ...seats] });
          setMine({ ...mine, [id]: [...(mine[id] ?? []), ...seats] });
          setCredits(left);
        },
        wait: () => {
          change({ waiting: chosen.waiting + 1 });
          setLine({ ...line, [id]: chosen.waiting + 1 });
        },
      }}
    >
      {children}
    </Context>
  );
}
