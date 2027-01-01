"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { type Film, nameOf } from "./films";
import { Picture } from "./picture";
import s from "./watch-tonight.module.css";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The big picture. A change runs like two frames of film through the gate. */
export function Stage({ film, way }: { film: Film; way: 1 | -1 }) {
  const [frames, setFrames] = useState<{ old?: Film; now: Film }>({ now: film });
  const reel = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);

  if (frames.now.id !== film.id) setFrames({ old: frames.now, now: film });

  const { old, now } = frames;
  useEffect(() => {
    const el = reel.current;
    if (!old || old.id === now.id || !el || calm()) return;
    // The new frame sits in place. The reel starts one frame (and the dark bar) away.
    const far = `translateY(calc(${way * 100}% + ${way * 28}px))`;
    const run = el.animate(
      [
        { transform: far },
        { transform: `translateY(${way * -1.1}%)`, offset: 0.78 },
        { transform: "translateY(0.35%)", offset: 0.9 },
        { transform: "none" },
      ],
      { duration: 640, easing: "cubic-bezier(.62,.02,.2,1)" },
    );
    const blink = flash.current?.animate(
      [{ opacity: 0 }, { opacity: 0.2, offset: 0.5 }, { opacity: 0 }],
      { duration: 640 },
    );
    run.onfinish = () => setFrames((f) => (f.now.id === now.id ? { now } : f));
    return () => {
      run.cancel();
      blink?.cancel();
    };
  }, [old, now, way]);

  return (
    <div className={s.stage} aria-hidden="true">
      <div ref={reel} className={s.reel}>
        {old ? (
          <div className={s.frame} data-place={way > 0 ? "above" : "below"}>
            <Picture film={old} />
          </div>
        ) : null}
        <div className={s.frame}>
          <Picture film={now} />
        </div>
      </div>
      <div ref={flash} className={s.flash} />
    </div>
  );
}

/** The title in the lettering of its film. Letters come up one after the other. */
export function Title({ film }: { film: Film }) {
  const t = film.type;
  let count = 0;
  return (
    <h1
      key={film.id}
      className={s.title}
      aria-label={nameOf(film)}
      style={
        {
          "--wdth": t.width,
          "--wght": t.weight,
          "--size": t.size,
          "--space": t.space ?? "-.02em",
          textTransform: t.caps ? "uppercase" : undefined,
        } as CSSProperties
      }
    >
      {film.title.map((line) => (
        <span key={line} aria-hidden="true">
          {[...line].map((letter) => {
            const i = count++;
            return (
              <i key={`${line}${i}`} style={{ "--i": i } as CSSProperties}>
                {letter === " " ? "\u00a0" : letter}
              </i>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
