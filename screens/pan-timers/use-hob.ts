import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { byStart, type Food, isDone, RINGS, type Ring, type Spot, TURN } from "./data";

const step = (ring: Ring, seconds: number): Ring => {
  if (!ring.running || ring.minutes === 0) return ring;
  const over = seconds - ring.wait;
  if (over <= 0) return { ...ring, wait: ring.wait - seconds };
  const left = Math.max(0, ring.left - over);
  return { ...ring, wait: 0, left, running: left > 0 };
};

/** All four clocks. It lives above the pages, so they go on while you read the list. */
export function useHob() {
  const [rings, setRings] = useState(RINGS);
  const busy = rings.some((ring) => ring.running && ring.minutes > 0);
  const done = rings.filter(isDone).length;

  useEffect(() => {
    if (!busy) return;
    // Takes off the time that really went by, so a phone that slept wakes up right.
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const seconds = (now - last) / 1000;
      last = now;
      setRings((all) => all.map((ring) => step(ring, seconds)));
    }, 250);
    return () => clearInterval(timer);
  }, [busy]);

  useEffect(() => {
    if (done > 0 && Platform.OS !== "web")
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [done]);

  const change = (id: Spot, next: (ring: Ring) => Partial<Ring>) =>
    setRings((all) => all.map((ring) => (ring.id === id ? { ...ring, ...next(ring) } : ring)));

  return {
    rings,
    /** Like a kitchen clock: turned is running, turned back to nothing is off. */
    turn: (id: Spot, minutes: number) => {
      const safe = Math.max(0, Math.min(TURN, minutes));
      change(id, (ring) => ({
        food: safe === 0 ? "" : ring.food || "Pan",
        minutes: safe,
        left: safe * 60,
        wait: 0,
        running: safe > 0,
      }));
    },
    pause: (id: Spot) => change(id, (ring) => ({ running: !ring.running })),
    clear: (id: Spot) =>
      change(id, () => ({ food: "", minutes: 0, left: 0, wait: 0, running: false })),
    put: (id: Spot, food: Food) =>
      change(id, () => ({
        food: food.name,
        minutes: food.minutes,
        left: food.minutes * 60,
        wait: 0,
        running: true,
      })),
    /** Starts the longest now and lets the others wait, so all of it is ready together. */
    together: () =>
      setRings((all) => {
        const longest = byStart(all)[0]?.minutes ?? 0;
        return all.map((ring) => ({
          ...ring,
          left: ring.minutes * 60,
          wait: ring.minutes > 0 ? (longest - ring.minutes) * 60 : 0,
          running: ring.minutes > 0,
        }));
      }),
  };
}
export type HobState = ReturnType<typeof useHob>;
