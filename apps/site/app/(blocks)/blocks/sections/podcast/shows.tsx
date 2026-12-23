"use client";

import { Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { shows } from "./data";
import { Host, type HostId, pose } from "./hosts";
import s from "./podcast.module.css";
import { level, Mumble } from "./voice";

type Flood = { key: number; id: HostId; x: string };

const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

export function Shows({ titleId }: { titleId: string }) {
  const [now, setNow] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [floods, setFloods] = useState<Flood[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const elapsed = useRef<HTMLSpanElement>(null);
  const mumble = useRef<Mumble | null>(null);
  const live = useRef({
    now: 1,
    playing: false,
    sound: false,
    calm: false,
    seen: true,
    at: shows.map((x) => x.at),
    // One mood per host, so the last speaker can wind down while the next one starts.
    mood: shows.map(() => ({ v: 0, e: 0, t: 0, on: 0 })),
    raf: 0,
    last: 0,
    key: 0,
  });

  const show = shows[now];

  const dial = useCallback(() => {
    const l = live.current;
    const t = l.at[l.now];
    if (range.current) {
      range.current.value = String(Math.round(t));
      range.current.style.setProperty("--done", String(t / shows[l.now].length));
      range.current.setAttribute("aria-valuetext", clock(t));
    }
    if (elapsed.current) elapsed.current.textContent = clock(t);
  }, []);

  const run = useCallback(() => {
    const l = live.current;
    if (l.raf || !l.seen) return;
    l.last = performance.now();
    const frame = (time: number) => {
      const dt = Math.min((time - l.last) / 1000, 0.1);
      l.last = time;
      if (l.playing) {
        l.at[l.now] += dt;
        if (l.at[l.now] >= shows[l.now].length) {
          l.at[l.now] = 0;
          l.playing = false;
          setPlaying(false);
        }
        dial();
      }
      let awake = l.playing;
      shows.forEach((x, i) => {
        const m = l.mood[i];
        const talks = l.playing && i === l.now;
        if (!talks && m.on === 0) return;
        const v = talks ? level(x.id, l.at[i]) : 0;
        m.v += (v - m.v) * (1 - Math.exp(-dt * 26));
        m.e += (v - m.e) * (1 - Math.exp(-dt * (v > m.e ? 7 : 3)));
        m.on += ((talks ? 1 : 0) - m.on) * (1 - Math.exp(-dt * 5));
        m.t += dt;
        if (!talks && m.on < 0.004) {
          m.v = 0;
          m.e = 0;
          m.on = 0;
        } else awake = true;
        if (l.calm) return;
        for (const svg of root.current?.querySelectorAll(`[data-host="${x.id}"]`) ?? [])
          pose(svg, x.id, m);
      });
      if (l.playing && l.sound) {
        const x = shows[l.now];
        mumble.current?.say(x.id, l.at[l.now], level(x.id, l.at[l.now]));
      } else mumble.current?.hush();
      l.raf = awake && l.seen ? requestAnimationFrame(frame) : 0;
    };
    l.raf = requestAnimationFrame(frame);
  }, [dial]);

  useEffect(() => {
    const l = live.current;
    l.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    dial();
    const io = new IntersectionObserver(([e]) => {
      l.seen = e.isIntersecting;
      if (l.seen) run();
      else mumble.current?.hush();
    });
    if (root.current) io.observe(root.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(l.raf);
      l.raf = 0;
      mumble.current?.close();
      mumble.current = null;
    };
  }, [dial, run]);

  /** Start or stop a show. The colour pours in from wherever it was pressed. */
  const press = (i: number, from: HTMLElement) => {
    const l = live.current;
    const start = i !== l.now || !l.playing;
    l.now = i;
    l.playing = start;
    setNow(i);
    setPlaying(start);
    if (start) {
      const a = from.getBoundingClientRect();
      const b = player.current?.getBoundingClientRect();
      const x = b ? Math.max(0, Math.min(b.width, a.left + a.width / 2 - b.left)) : 0;
      l.key += 1;
      const next = { key: l.key, id: shows[i].id, x: `${x.toFixed(0)}px` };
      setFloods((f) => [...f.slice(-1), next]);
    }
    dial();
    run();
  };

  const seek = (t: number) => {
    const l = live.current;
    l.at[l.now] = Math.max(0, Math.min(shows[l.now].length - 1, t));
    dial();
  };

  const toggleSound = () => {
    const l = live.current;
    l.sound = !l.sound;
    if (l.sound && !mumble.current) mumble.current = new Mumble();
    setSound(l.sound);
  };

  return (
    <div ref={root} className={s.wrap}>
      <h2 id={titleId}>Four hosts. No people.</h2>

      <ul className={s.tiles}>
        {shows.map((x, i) => {
          const on = playing && i === now;
          return (
            <li key={x.id} className={s.tile} data-tone={x.id} data-on={on ? "" : undefined}>
              <Host id={x.id} className={s.host} />
              <div className={s.words}>
                <h3>{x.title}</h3>
                <p>{x.line}</p>
              </div>
              <button
                type="button"
                className={s.play}
                aria-label={`${on ? "Pause" : "Play"} ${x.title}`}
                onClick={(e) => press(i, e.currentTarget.closest("li") ?? e.currentTarget)}
              >
                {on ? <Pause aria-hidden /> : <Play aria-hidden />}
                {on ? "Playing" : `${Math.round(x.length / 60)} min`}
              </button>
            </li>
          );
        })}
      </ul>

      {/* biome-ignore lint/a11y/useSemanticElements: a labelled group of player controls, not a form */}
      <div
        ref={player}
        className={s.player}
        role="group"
        aria-label="Player"
        data-tone={show.id}
        data-on={playing ? "" : undefined}
      >
        {floods.map((f) => (
          <span
            key={f.key}
            className={s.flood}
            data-tone={f.id}
            data-off={playing ? undefined : ""}
            style={{ "--x": f.x } as CSSProperties}
          />
        ))}
        <span key={show.id} className={s.thumb}>
          <Host id={show.id} />
        </span>
        <div className={s.now}>
          <strong>{show.title}</strong>
          <span>{show.host}</span>
        </div>
        <div className={s.controls}>
          <button
            type="button"
            className={s.skip}
            aria-label="Back 15 seconds"
            onClick={() => seek(live.current.at[now] - 15)}
          >
            <RotateCcw aria-hidden />
          </button>
          <button
            type="button"
            className={s.main}
            aria-label={playing ? "Pause" : "Play"}
            onClick={(e) => press(now, e.currentTarget)}
          >
            {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
          </button>
          <button
            type="button"
            className={s.skip}
            aria-label="Forward 15 seconds"
            onClick={() => seek(live.current.at[now] + 15)}
          >
            <RotateCw aria-hidden />
          </button>
        </div>
        <div className={s.time}>
          <span ref={elapsed}>{clock(show.at)}</span>
          <input
            ref={range}
            type="range"
            aria-label="Position in the episode"
            min={0}
            max={show.length}
            defaultValue={show.at}
            style={{ "--done": show.at / show.length } as CSSProperties}
            onChange={(e) => seek(Number(e.target.value))}
          />
          <span>{clock(show.length)}</span>
        </div>
        <button
          type="button"
          className={s.sound}
          aria-pressed={sound}
          aria-label="Mumbling sound"
          onClick={toggleSound}
        >
          {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
        </button>
      </div>
    </div>
  );
}
