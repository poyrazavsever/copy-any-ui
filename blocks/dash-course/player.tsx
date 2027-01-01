import { Check, Pause, Play, RotateCcw } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./dash-course.module.css";
import { clock, type Lesson } from "./data";
import { Scene } from "./scene";

const SPEEDS = [1, 1.25, 1.5, 2];

export function Player({
  number,
  lesson,
  time,
  playing,
  state,
  last,
  moving,
  onPlaying,
  onTime,
  onSeek,
  onFinish,
}: {
  number: number;
  lesson: Lesson;
  time: number;
  playing: boolean;
  state: "done" | "open";
  /** The latest lesson that was ticked off: this tick can be taken back. */
  last: boolean;
  /** The path is on its way to the next lesson. */
  moving: boolean;
  onPlaying: (playing: boolean) => void;
  onTime: (seconds: number) => void;
  onSeek: (to: number) => void;
  onFinish: () => void;
}) {
  const [speed, setSpeed] = useState(1);
  const length = lesson.minutes * 60;
  const call = useRef(onTime);
  useEffect(() => {
    call.current = onTime;
  });

  // The clock of the lesson. It stands still while the tab is hidden.
  useEffect(() => {
    if (!playing) return;
    let before = performance.now();
    const tick = setInterval(() => {
      const now = performance.now();
      if (!document.hidden) call.current(((now - before) / 1000) * speed);
      before = now;
    }, 50);
    return () => clearInterval(tick);
  }, [playing, speed]);

  const chapters = lesson.chapters.map((c, i, all) => ({
    ...c,
    from: c.at * length,
    to: (all[i + 1]?.at ?? 1) * length,
  }));
  const ended = time >= length;
  const toggle = () => {
    if (ended) onSeek(0);
    onPlaying(!playing);
  };

  return (
    <section className={s.player} aria-label="Lesson">
      <div className={s.screen}>
        <Scene name={lesson.scene} at={time / length} />
        <button
          type="button"
          className={s.play}
          data-playing={playing}
          aria-label={playing ? "Pause" : ended ? "Play again" : "Play"}
          onClick={toggle}
        >
          <span>
            {playing ? (
              <Pause aria-hidden />
            ) : ended ? (
              <RotateCcw aria-hidden />
            ) : (
              <Play aria-hidden />
            )}
          </span>
        </button>
        {moving && (
          <p className={s.well} role="status">
            <Check aria-hidden />
            Lesson {number} done
          </p>
        )}
      </div>

      <div className={s.controls}>
        <div className={s.seek}>
          <div aria-hidden="true">
            {chapters.map((c) => (
              <i
                key={c.name}
                style={
                  {
                    "--long": c.to - c.from,
                    "--part": Math.min(1, Math.max(0, (time - c.from) / (c.to - c.from))),
                  } as CSSProperties
                }
              />
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={length}
            step={5}
            value={time}
            aria-label="Place in the lesson"
            aria-valuetext={`${clock(time)} of ${clock(length)}`}
            onChange={(e) => onSeek(Number(e.target.value))}
          />
        </div>
        <ol className={s.chapters}>
          {chapters.map((c) => (
            <li key={c.name} style={{ "--long": c.to - c.from } as CSSProperties}>
              <button
                type="button"
                aria-current={
                  time >= c.from && (time < c.to || c.to === length) ? "true" : undefined
                }
                onClick={() => onSeek(c.from)}
              >
                <b>{c.name}</b>
                <span>{clock(c.from)}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className={s.about}>
          <div>
            <h2>
              {number}. {lesson.title}
            </h2>
            <p>
              <span>{clock(time)}</span> of {clock(length)}
            </p>
          </div>
          <label className={s.speed}>
            <span className={s.hidden}>Speed</span>
            <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
              {SPEEDS.map((v) => (
                <option key={v} value={v}>
                  {v}× speed
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className={s.finish}
            data-done={state === "done"}
            disabled={moving || (state === "done" && !last)}
            onClick={onFinish}
          >
            <Check aria-hidden />
            {state === "open" ? "Tick it off" : last ? "Done, take back" : "Done"}
          </button>
        </div>
      </div>
    </section>
  );
}
