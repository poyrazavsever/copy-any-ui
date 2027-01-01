import { useEffect, useMemo, useState } from "react";
import { FILMS, type Film, type Mood, nameOf } from "./films";

/** What you watch, how far you are and what the row shows, all in one place. */
export function useLibrary() {
  const [time, setTime] = useState(95);
  const [mood, setMood] = useState<Mood | null>("quiet");
  const [listOnly, setListOnly] = useState(false);
  const [search, setSearch] = useState<string | null>(null);
  const [id, setId] = useState(FILMS[0].id);
  const [way, setWay] = useState<1 | -1>(1);
  const [list, setList] = useState<string[]>(["keeper", "last-bus"]);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [watching, setWatching] = useState(false);
  /** Seconds seen of each film. */
  const [seen, setSeen] = useState<Record<string, number>>(() =>
    Object.fromEntries(FILMS.map((f) => [f.id, (f.at ?? 0) * 60])),
  );

  const left = (f: Film) => f.minutes - (seen[f.id] ?? 0) / 60;
  const words = search?.trim().toLowerCase() ?? "";
  const row = FILMS.filter((f) => {
    if (words) return `${nameOf(f)} ${f.story} ${f.spoken}`.toLowerCase().includes(words);
    if (listOnly) return list.includes(f.id);
    return (!mood || f.mood === mood) && left(f) <= time;
  });
  const film = useMemo(() => FILMS.find((f) => f.id === id) as Film, [id]);
  const shown = row.includes(film) ? film : (row[0] ?? film);

  const show = (f: Film) => {
    if (f.id === shown.id) return;
    setWay(FILMS.indexOf(f) > FILMS.indexOf(shown) ? 1 : -1);
    setId(f.id);
  };
  const turn = (by: 1 | -1) => {
    if (row.length < 2) return;
    const to = row[(row.indexOf(shown) + by + row.length) % row.length];
    setWay(by);
    setId(to.id);
  };

  const now = shown.id;
  const end = shown.minutes * 60;
  const move = (seconds: number) =>
    setSeen((all) => ({ ...all, [now]: Math.min(end, Math.max(0, seconds)) }));

  useEffect(() => {
    if (!playing) return;
    const tick = setInterval(() => {
      if (document.hidden) return;
      setSeen((all) => ({ ...all, [now]: Math.min(end, (all[now] ?? 0) + 1) }));
    }, 1000);
    return () => clearInterval(tick);
  }, [playing, now, end]);

  return {
    time,
    mood,
    listOnly,
    search,
    words,
    row,
    film: shown,
    way,
    list,
    open,
    playing,
    watching,
    seen: seen[now] ?? 0,
    seenOf: (f: Film) => seen[f.id] ?? 0,
    left,
    inList: list.includes(now),
    setTime: (t: number) => {
      setListOnly(false);
      setTime(t);
    },
    setMood: (m: Mood | null) => {
      setListOnly(false);
      setMood(m);
    },
    setListOnly,
    setSearch,
    setOpen,
    setPlaying,
    show,
    turn,
    move,
    keep: () => setList((l) => (l.includes(now) ? l.filter((x) => x !== now) : [...l, now])),
    watch: () => {
      if ((seen[now] ?? 0) >= end) move(0);
      // The film stays on the stage even when its time no longer fits the row.
      setId(now);
      setOpen(false);
      setWatching(true);
      setPlaying(true);
    },
    stop: () => {
      setPlaying(false);
      setWatching(false);
    },
  };
}

export type LibraryState = ReturnType<typeof useLibrary>;
