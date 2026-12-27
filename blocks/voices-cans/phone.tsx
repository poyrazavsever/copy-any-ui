"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { type PointerEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Can, Tin } from "./can";
import { type Line, makeLine } from "./string";
import type { Voice } from "./voices";
import s from "./voices-cans.module.css";

/** Each voice stays this long before the next one speaks. */
const turn = 7500;

/** Words of letters, each with its place in the sentence. */
const spell = (line: string) => {
  let id = 0;
  return line.split(" ").map((word) => [...word].map((char) => ({ id: id++, char })));
};

export function Phone({ voices }: { voices: Voice[] }) {
  /** Who was asked for, and whose words are on the string. */
  const [picked, setPicked] = useState(0);
  const [shown, setShown] = useState(0);
  const [taut, setTaut] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [rest, setRest] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const line = useRef<Line | null>(null);
  const spoken = useRef(0);
  const turns = useRef(0);

  useEffect(() => {
    if (!stage.current) return;
    const made = makeLine(
      stage.current,
      (k) =>
        setShown((was) => {
          // The same person again: no new letters will come, so say so at once.
          if (was === k) queueMicrotask(() => made.words());
          return k;
        }),
      setTaut,
    );
    line.current = made;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    return made.stop;
  }, []);

  useLayoutEffect(() => {
    if (spoken.current === shown) return;
    spoken.current = shown;
    line.current?.words();
  }, [shown]);

  const ask = (k: number) => {
    const to = (k + voices.length) % voices.length;
    if (to === picked) return;
    setPicked(to);
    line.current?.say(to);
  };

  const byHand = (k: number) => {
    setPlaying(false);
    ask(k);
  };

  // Goes round once and then stays: nobody left alone needs a page that keeps talking.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new timer for every voice
  useEffect(() => {
    if (!playing || rest || !taut) return;
    const id = setTimeout(() => {
      if (document.hidden) return;
      turns.current += 1;
      if (turns.current >= voices.length) {
        turns.current = 0;
        setPlaying(false);
      }
      ask(picked + 1);
    }, turn);
    return () => clearTimeout(id);
  }, [playing, rest, taut, picked]);

  const voice = voices[shown];

  const hand = (side: 0 | 1) => ({
    onPointerDown: (e: PointerEvent) => {
      if (e.button) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      line.current?.grab(side, e.clientX);
    },
    onPointerMove: (e: PointerEvent) => line.current?.move(e.clientX),
    onPointerUp: () => line.current?.drop(),
    onPointerCancel: () => line.current?.drop(),
  });

  return (
    <div
      className={s.layout}
      onPointerEnter={(e) => e.pointerType === "mouse" && setRest(true)}
      onPointerLeave={() => setRest(false)}
    >
      <header className={s.intro}>
        <h2 id="cans-title">Straight from the playroom</h2>
        <p>Knee High makes furniture for people under 120 cm. These are their parents.</p>
      </header>

      <ul className={s.hidden}>
        {voices.map((v) => (
          <li key={v.id}>
            <blockquote>
              {v.line} {v.rest}
            </blockquote>
            {v.name}, {v.bought}
          </li>
        ))}
      </ul>

      <div ref={stage} className={s.stage} aria-hidden="true">
        <svg className={s.string} aria-hidden="true">
          <path data-string />
        </svg>
        <div className={s.can} data-can="0" {...hand(0)}>
          <Can tin={voice.tin === "sky" ? "tomato" : "sky"} flip label={["Knee", "High"]} />
        </div>
        <div className={s.can} data-can="1" {...hand(1)}>
          <Can tin={voice.tin} label={[voice.initials]} />
        </div>
        <p className={s.line} key={voice.id}>
          <span>
            {spell(voice.line).map((word) => (
              <span key={word[0].id} className={s.word}>
                {word.map((l) => (
                  <span key={l.id} data-letter>
                    {l.char}
                  </span>
                ))}
              </span>
            ))}
          </span>
        </p>
        <div className={s.rest} data-on={taut}>
          <p>{voice.rest}</p>
          <p className={s.who}>
            <b>{voice.name}</b> {voice.bought}
          </p>
        </div>
      </div>

      <fieldset className={s.desk}>
        <legend className={s.hidden}>Whose review is on the string</legend>
        <div className={s.people}>
          {voices.map((v, i) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={i === picked}
              aria-label={v.name}
              onClick={() => byHand(i)}
            >
              <Tin tin={v.tin} label={v.initials} />
            </button>
          ))}
        </div>
        <div className={s.keys}>
          <button type="button" aria-label="Previous review" onClick={() => byHand(picked - 1)}>
            <ChevronLeft aria-hidden />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause the reviews" : "Play the reviews"}
            onClick={() => {
              turns.current = 0;
              setPlaying(!playing);
              if (!playing) ask(picked + 1);
            }}
          >
            {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
          </button>
          <button type="button" aria-label="Next review" onClick={() => byHand(picked + 1)}>
            <ChevronRight aria-hidden />
          </button>
        </div>
      </fieldset>
    </div>
  );
}
