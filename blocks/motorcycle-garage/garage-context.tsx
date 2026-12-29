"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { dueAt, type Job, type JobId, MILES_MAX } from "./garage";

export type Van = { village: string; miles: number; price: number; back: boolean };

type Garage = {
  miles: number;
  setMiles: (miles: number) => void;
  /** Jobs due at this reading. */
  due: Job[];
  ticked: JobId[];
  toggle: (id: JobId) => void;
  tickAll: (on: boolean) => void;
  /** What goes on the booking: the ticked jobs, or everything due when none is ticked. */
  jobs: Job[];
  van: Van | null;
  setVan: (van: Van | null) => void;
  /** False until somebody touches the dial or a tick: the opening move only plays before that. */
  touched: boolean;
};

const Context = createContext<Garage | null>(null);

export function useGarage() {
  const garage = useContext(Context);
  if (!garage) throw new Error("useGarage needs a GarageProvider above it");
  return garage;
}

export function GarageProvider({ children }: { children: ReactNode }) {
  const [miles, setReading] = useState(12000);
  const [ticked, setTicked] = useState<JobId[]>([]);
  const [van, setVan] = useState<Van | null>(null);
  const [touched, setTouched] = useState(false);

  const due = dueAt(miles);
  const picked = due.filter((job) => ticked.includes(job.id));

  const setMiles = (next: number) => {
    const reading = Math.min(MILES_MAX, Math.max(0, Math.round(next)));
    const still = dueAt(reading).map((job) => job.id);
    setTouched(true);
    setReading(reading);
    setTicked((list) => list.filter((id) => still.includes(id)));
  };
  const toggle = (id: JobId) => {
    setTouched(true);
    setTicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  };
  const tickAll = (on: boolean) => {
    setTouched(true);
    setTicked(on ? due.map((job) => job.id) : []);
  };

  return (
    <Context
      value={{
        miles,
        setMiles,
        due,
        ticked,
        toggle,
        tickAll,
        jobs: picked.length ? picked : due,
        van,
        setVan,
        touched,
      }}
    >
      {children}
    </Context>
  );
}
