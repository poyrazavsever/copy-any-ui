import { useEffect, useState } from "react";
import { PACE, type RouteId } from "./data";
import { routeOf, speedAt, trackOf } from "./track";

/** Milliseconds between two readings. */
export const TICK = 200;
/** How long the sample light stays red, in milliseconds. */
const RED = 4500;

export type Ride = { km: number; speed: number; waited: number; passed: number[] };
export const rideAt = (id: RouteId, km: number): Ride => ({
  km,
  speed: km > 0 ? speedAt(id, km) : 0,
  waited: 0,
  passed: routeOf(id).stops.filter((stop) => stop <= km),
});

/** One reading further. Brakes before a stop, waits there, and rolls on. */
function step(id: RouteId, ride: Ride): Ride {
  const end = trackOf(id).km;
  const stop = routeOf(id).stops.find((one) => !ride.passed.includes(one));
  const left = stop === undefined ? Number.POSITIVE_INFINITY : (stop - ride.km) * 1000;
  if (stop !== undefined && left < 4) {
    const waited = ride.waited + TICK;
    return waited < RED
      ? { ...ride, km: stop, speed: 0, waited }
      : { ...ride, waited: 0, passed: [...ride.passed, stop] };
  }
  // Speeds up by a few km/h a reading; brakes as hard as the way to the stop asks for.
  const braking = Math.sqrt(2 * 0.9 * Math.max(0, left)) * 3.6;
  const speed = Math.max(3, Math.min(speedAt(id, ride.km), ride.speed + 2.4, braking));
  const km = Math.min(end, ride.km + Math.min(left / 1000, (speed * TICK * PACE) / 3_600_000));
  return { ...ride, km, speed: km >= end ? 0 : speed };
}

/** Stands in for the phone's location: a sample ride along the route. Swap it for real readings. */
export function useRide(id: RouteId, first: number, running: boolean) {
  const [ride, setRide] = useState(() => rideAt(id, first));
  const done = ride.km >= trackOf(id).km;

  useEffect(() => {
    if (!running || done) return;
    const timer = setInterval(() => setRide((now) => step(id, now)), TICK);
    return () => clearInterval(timer);
  }, [id, running, done]);

  return { ride, setRide, done };
}
