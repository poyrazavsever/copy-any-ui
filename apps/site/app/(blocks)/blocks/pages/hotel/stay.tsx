"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { isWeekend, ROOMS, type RoomId, THIRD_GUEST, WEEKEND_EXTRA } from "./data";

type Stay = {
  from: number;
  to: number | null;
  guests: number;
  room: RoomId;
  nights: number;
  weekend: number;
  total: number;
  pick: (day: number) => void;
  setGuests: (n: number) => void;
  setRoom: (r: RoomId) => void;
};

const StayContext = createContext<Stay | null>(null);

/** One stay, shared by the bar in the hero, the rooms and the booking desk. */
export function StayProvider({ children }: { children: ReactNode }) {
  const [[from, to], setDates] = useState<[number, number | null]>([4, 7]);
  const [guests, setGuestsRaw] = useState(2);
  const [room, setRoomRaw] = useState<RoomId>("shore");

  const stay = useMemo<Stay>(() => {
    const r = ROOMS.find((x) => x.id === room) ?? ROOMS[0];
    const nights = to === null ? 0 : to - from;
    const weekend = Array.from({ length: nights }, (_, i) => from + i).filter(isWeekend).length;
    return {
      from,
      to,
      guests,
      room,
      nights,
      weekend,
      total: nights * (r.price + Math.max(0, guests - 2) * THIRD_GUEST) + weekend * WEEKEND_EXTRA,
      // First pick sets the arrival, the second the departure; picking earlier starts again.
      pick: (day) =>
        setDates(
          ([f, t]) =>
            (t === null && day > f ? [f, day] : ([day, null] as const)) as [number, number | null],
        ),
      setGuests: (n) => {
        setGuestsRaw(n);
        if (n > 2) setRoomRaw("corner");
      },
      setRoom: (next) => {
        setRoomRaw(next);
        const sleeps = ROOMS.find((x) => x.id === next)?.sleeps ?? 2;
        setGuestsRaw((g) => Math.min(g, sleeps));
      },
    };
  }, [from, to, guests, room]);

  return <StayContext value={stay}>{children}</StayContext>;
}

export function useStay() {
  const stay = useContext(StayContext);
  if (!stay) throw new Error("useStay needs a StayProvider");
  return stay;
}
