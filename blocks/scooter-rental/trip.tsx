"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import {
  DAY_HOURS,
  DAY_START,
  type ExtraId,
  type FamilySet,
  fit,
  type Kind,
  LAST_BACK,
  type Rider,
  SET_HOURS,
} from "./shop";

type TripState = {
  hours: number;
  setHours: (h: number) => void;
  /** Minutes after midnight, always early enough to be back in time. */
  start: number;
  setStart: (m: number) => void;
  riders: Rider[];
  /** The first rider is the one you choose for in the hero. */
  kind: Kind;
  setKind: (k: Kind) => void;
  change: (id: number, patch: Partial<Omit<Rider, "id">>) => void;
  add: () => void;
  remove: (id: number) => void;
  extras: ExtraId[];
  toggle: (e: ExtraId) => void;
  takeSet: (set: FamilySet) => void;
  takeDay: () => void;
};

const Trip = createContext<TripState | null>(null);

export const MOST_RIDERS = 6;
export const BOOKING_TITLE = "book-title";

/** Down to the form once it holds the new choice, for the eye and for the keyboard. */
function showBooking() {
  requestAnimationFrame(() => {
    const title = document.getElementById(BOOKING_TITLE);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    title?.focus({ preventScroll: true });
    title?.closest("section")?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  });
}

export function TripProvider({ children }: { children: ReactNode }) {
  const [hours, setHours] = useState(4);
  const [wanted, setStart] = useState(10 * 60);
  const [riders, setRiders] = useState<Rider[]>([{ id: 1, kind: "ebike", height: 172 }]);
  const [extras, setExtras] = useState<ExtraId[]>([]);

  const value = useMemo<TripState>(() => {
    const change: TripState["change"] = (id, patch) =>
      setRiders((all) => all.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    return {
      hours,
      setHours,
      start: Math.min(wanted, LAST_BACK - hours * 60),
      setStart,
      riders,
      kind: riders[0].kind,
      setKind: (kind) => change(riders[0].id, { kind }),
      change,
      add: () =>
        setRiders((all) =>
          all.length < MOST_RIDERS
            ? [
                ...all,
                {
                  id: Math.max(...all.map((r) => r.id)) + 1,
                  kind: all[all.length - 1].kind,
                  height: 168,
                },
              ]
            : all,
        ),
      remove: (id) => setRiders((all) => (all.length > 1 ? all.filter((r) => r.id !== id) : all)),
      extras,
      toggle: (e) =>
        setExtras((all) => (all.includes(e) ? all.filter((x) => x !== e) : [...all, e])),
      takeSet: (set) => {
        setRiders(set.heights.map((height, i) => ({ id: i + 1, kind: "bike", height })));
        setExtras(set.extras);
        setHours((h) => Math.max(h, SET_HOURS));
        showBooking();
      },
      takeDay: () => {
        // Children stay on their own bikes: our e-bikes are for riders of 14 and up.
        setRiders((all) =>
          all.map((r) => ({ ...r, kind: fit("ebike", r.height).ok ? "ebike" : "bike" })),
        );
        setExtras([]);
        setHours(DAY_HOURS);
        setStart(DAY_START);
        showBooking();
      },
    };
  }, [hours, wanted, riders, extras]);

  return <Trip.Provider value={value}>{children}</Trip.Provider>;
}

export function useTrip() {
  const value = useContext(Trip);
  if (!value) throw new Error("useTrip needs a TripProvider around it");
  return value;
}
