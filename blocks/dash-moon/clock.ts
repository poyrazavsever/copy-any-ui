import { useEffect, useRef } from "react";

export type Paint = (day: number, speed: number) => void;

/** The date as a number that moves; everything that has to move with it listens here. */
export type Clock = { day: number; speed: number; ears: Set<Paint> };

export function useClock(clock: Clock, paint: Paint) {
  const latest = useRef(paint);
  latest.current = paint;
  useEffect(() => {
    const ear: Paint = (day, speed) => latest.current(day, speed);
    clock.ears.add(ear);
    ear(clock.day, clock.speed);
    return () => {
      clock.ears.delete(ear);
    };
  }, [clock]);
}
