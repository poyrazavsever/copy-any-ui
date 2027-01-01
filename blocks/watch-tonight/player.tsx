import { ArrowLeft, Pause, Play } from "lucide-react";
import { type CSSProperties, useEffect, useRef } from "react";
import { nameOf } from "./films";
import type { LibraryState } from "./use-library";
import s from "./watch-tonight.module.css";

const clock = (t: number) => {
  const two = (n: number) => String(Math.floor(n)).padStart(2, "0");
  return `${Math.floor(t / 3600)}:${two((t % 3600) / 60)}:${two(t % 60)}`;
};

/** Connect your own video here: lib.seen is the place in seconds, lib.move jumps. */
export function Player({ lib }: { lib: LibraryState }) {
  const end = lib.film.minutes * 60;
  const main = useRef<HTMLButtonElement>(null);
  useEffect(() => main.current?.focus(), []);
  const over = lib.seen >= end;
  return (
    <section className={s.player} aria-label={`Playing ${nameOf(lib.film)}`}>
      <button type="button" className={s.leave} onClick={lib.stop}>
        <ArrowLeft aria-hidden="true" />
        {nameOf(lib.film)}
      </button>
      <div className={s.bar}>
        <button
          ref={main}
          type="button"
          className={s.pause}
          aria-label={lib.playing && !over ? "Pause" : "Play"}
          onClick={() => lib.setPlaying(!lib.playing)}
        >
          {lib.playing && !over ? (
            <Pause aria-hidden="true" fill="currentColor" />
          ) : (
            <Play aria-hidden="true" fill="currentColor" />
          )}
        </button>
        <span>{clock(lib.seen)}</span>
        <input
          type="range"
          aria-label="Place in the film"
          aria-valuetext={clock(lib.seen)}
          min={0}
          max={end}
          step={10}
          value={lib.seen}
          style={{ "--fill": lib.seen / end } as CSSProperties}
          onChange={(e) => lib.move(Number(e.target.value))}
        />
        <span>{clock(end)}</span>
      </div>
    </section>
  );
}
