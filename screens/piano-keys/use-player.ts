import * as Haptics from "expo-haptics";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Platform } from "react-native";
import { type Hand, onSound, type Part, stepsOf } from "./data";

type Now = { step: number; hit: number[]; slips: number; round: number };
const START: Now = { step: 0, hit: [], slips: 0, round: 1 };

/** Waits for the right keys, or plays the part itself. */
export function usePlayer(
  part: Part,
  pace: number,
  repeat: boolean,
  onDone: (slips: number) => void,
) {
  const steps = stepsOf(part);
  const [now, setNow] = useState(START);
  const [showing, setShowing] = useState(false);
  const [down, setDown] = useState<Record<number, boolean>>({});
  // Two fingers can land before the screen has drawn the first one.
  const live = useRef(START);
  const put = (next: Now) => {
    live.current = next;
    setNow(next);
  };

  const current = steps[now.step];
  const over = !current;
  const beat = current?.at ?? part.beats;
  const next = new Map<number, Hand>(
    current?.notes
      .filter((note) => !now.hit.includes(note.key))
      .map((note) => [note.key, note.hand]),
  );

  const forward = () => {
    const step = live.current.step + 1;
    put({ ...live.current, step, hit: [] });
    if (step === steps.length && !showing) onDone(live.current.slips);
  };

  const press = (key: number) => {
    onSound(key);
    const at = live.current;
    const wanted = steps[at.step]?.notes ?? [];
    const right = !showing && wanted.some((note) => note.key === key && !at.hit.includes(key));
    setDown((keys) => ({ ...keys, [key]: right || showing || wanted.length === 0 }));
    if (showing || wanted.length === 0) return;
    if (!right) {
      put({ ...at, slips: at.slips + 1 });
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      return;
    }
    const hit = [...at.hit, key];
    if (hit.length === wanted.length) forward();
    else put({ ...at, hit });
  };
  const release = (key: number) =>
    setDown((keys) => {
      const { [key]: _, ...rest } = keys;
      return rest;
    });

  const again = () => {
    setShowing(false);
    put({ ...START, round: live.current.round + 1 });
  };

  // Shown: every step lasts until the next one begins.
  const wait = ((steps[now.step + 1]?.at ?? part.beats) - beat) * pace;
  const go = useEffectEvent(forward);
  const restart = useEffectEvent(again);
  useEffect(() => {
    if (!showing || over) return;
    const timer = setTimeout(() => go(), wait + (now.step === 0 ? 400 : 0));
    return () => clearTimeout(timer);
  }, [showing, over, now.step, wait]);
  useEffect(() => {
    if (!over || (!repeat && !showing)) return;
    const timer = setTimeout(() => restart(), 1100);
    return () => clearTimeout(timer);
  }, [over, repeat, showing]);

  return {
    beat,
    next,
    down,
    over: over && !showing,
    slips: now.slips,
    round: now.round,
    showing,
    press,
    release,
    again,
    show: () => {
      if (showing) setShowing(false);
      else {
        put({ ...START, round: live.current.round });
        setShowing(true);
      }
    },
  };
}
