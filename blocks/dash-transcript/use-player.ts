"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { type Cuts, timing, words } from "./data";

/**
 * Moves the play head through the edited talk. There is no recording in this
 * sample: put your audio element here and set its time from `time`.
 * With tones on, every word is a soft note, lower for the first speaker.
 */
export function usePlayer(cuts: Cuts) {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [tones, setTones] = useState(false);
  const now = useRef(0);
  const sound = useRef<AudioContext | null>(null);
  const live = useRef({ cuts, tones });
  useEffect(() => {
    live.current = { cuts, tones };
  });

  const seek = useCallback((t: number) => {
    now.current = Math.max(0, t);
    setTime(now.current);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let before = performance.now();
    let heard = -1;
    const note = (id: number) => {
      const c = sound.current;
      const w = words[id];
      if (!c || !live.current.tones) return;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "triangle";
      o.frequency.value = (w.speaker ? 220 : 147) * (1 + ((id * 37) % 9) / 40);
      g.gain.setValueAtTime(0, c.currentTime);
      g.gain.linearRampToValueAtTime(0.07, c.currentTime + 0.03);
      g.gain.linearRampToValueAtTime(0, c.currentTime + w.length);
      o.connect(g).connect(c.destination);
      o.start();
      o.stop(c.currentTime + w.length);
    };
    const step = (at: number) => {
      now.current += Math.min(0.1, (at - before) / 1000);
      before = at;
      const { start, total } = timing(live.current.cuts);
      if (now.current >= total) {
        now.current = 0;
        setTime(0);
        setPlaying(false);
        return;
      }
      const id = wordAt(now.current, start, live.current.cuts);
      if (id !== heard) {
        heard = id;
        note(id);
      }
      setTime(now.current);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    const hide = () => document.hidden && setPlaying(false);
    document.addEventListener("visibilitychange", hide);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [playing]);

  useEffect(() => () => void sound.current?.close(), []);

  const switchTones = () => {
    sound.current ??= new AudioContext();
    void sound.current.resume();
    setTones(!tones);
  };
  return { playing, setPlaying, time, seek, tones, switchTones };
}

/** The word being said at a time of the edited talk. */
export function wordAt(t: number, start: number[], { cut }: Cuts) {
  let found = 0;
  for (const w of words) {
    if (cut.has(w.id)) continue;
    if (start[w.id] > t + 0.001) break;
    found = w.id;
  }
  return found;
}
