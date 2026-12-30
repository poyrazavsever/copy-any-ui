import { useEffect, useRef, useState } from "react";

export type Now = { track: number; at: number; playing: boolean };

/** Which song is on and how far it is, in whole seconds. */
export function useSong(songs: { seconds: number }[], first: Now) {
  const [now, setNow] = useState(first);
  const held = useRef(false);

  useEffect(() => {
    if (!now.playing) return;
    // There is no sound here: a timer moves the song along.
    // Start your audio player in this place and pass its position to setNow.
    const timer = setInterval(() => {
      if (held.current) return;
      setNow((last) => {
        if (last.at + 1 < (songs[last.track]?.seconds ?? 0)) return { ...last, at: last.at + 1 };
        return { ...last, track: (last.track + 1) % songs.length, at: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [now.playing, songs]);

  const seconds = songs[now.track]?.seconds ?? 1;
  return {
    ...now,
    toggle: () => setNow((last) => ({ ...last, playing: !last.playing })),
    /** The song waits while a finger is on it. */
    hold: (on: boolean) => {
      held.current = on;
    },
    seek: (at: number) =>
      setNow((last) => ({ ...last, at: Math.min(seconds - 1, Math.max(0, Math.round(at))) })),
    open: (track: number, at = 0) => setNow({ track, at, playing: true }),
    next: () => setNow((last) => ({ ...last, track: (last.track + 1) % songs.length, at: 0 })),
    /** Goes to the start of the song first, then to the one before. */
    back: () =>
      setNow((last) => ({
        ...last,
        track: last.at > 3 ? last.track : (last.track + songs.length - 1) % songs.length,
        at: 0,
      })),
  };
}

export type Song = ReturnType<typeof useSong>;

/** 84 is "1:24". */
export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** What a screen reader says for the same time. */
export const spoken = (at: number, seconds: number) =>
  `${Math.floor(at / 60)} minutes ${at % 60} seconds of ${Math.floor(seconds / 60)} minutes ${seconds % 60} seconds`;
