"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { addTap, MARK, rateOf, type Tap } from "./rate";
import s from "./watch-repair.module.css";

const MINUTE = 60;
/** The tape is a minute wide and shows a third of a second above and below the line. */
const TAPE = { width: 720, height: 240, reach: 0.34 };

const verdict = (perDay: number, doubt: number, took: number) => {
  const far = Math.abs(perDay);
  if (far <= doubt)
    return took < 100
      ? "Too close to call after a minute. Keep tapping, each further minute makes it surer."
      : "That is as good as it can be measured by hand. Your watch keeps time.";
  if (far < 30) return "Fine for a mechanical watch. Leave it alone and wear it.";
  if (far < 120) return "Worth regulating. That takes us a week.";
  return perDay > 0
    ? "Gaining this much is often a magnetised hairspring. A quick job for us."
    : "Losing this much usually means old oil. It is time for a service.";
};

export function Timing() {
  const [taps, setTaps] = useState<Tap[]>([]);
  const [missed, setMissed] = useState(false);
  const [now, setNow] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const start = taps[0]?.at;
  const last = taps[taps.length - 1];
  const passed = start === undefined ? 0 : Math.max(0, now - start);
  const took = last ? last.at - taps[0].at : 0;
  const idle = last && now - last.at > 22;
  const running = last !== undefined && !idle;
  const result = took >= MINUTE - 3 ? rateOf(taps) : undefined;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => !document.hidden && setNow(performance.now() / 1000), 250);
    return () => clearInterval(timer);
  }, [running]);

  const tap = (at: number) => {
    setNow(at);
    const list = idle ? [] : taps;
    const next = addTap(list, at);
    setMissed(!next);
    if (next) setTaps(next);
    button.current?.animate?.([{ transform: "scale(0.965)" }, { transform: "scale(1)" }], {
      duration: 260,
      easing: "cubic-bezier(.2,.9,.3,1)",
    });
  };

  // the tape shows the last minute; a watch that gains climbs
  const from = Math.max(0, Math.ceil((took - MINUTE) / MARK) * MARK);
  const dots = taps
    .map((t) => ({ mark: t.mark, x: t.mark * MARK - from, y: t.mark * MARK - (t.at - taps[0].at) }))
    .filter((d) => d.x >= 0);
  const middle = dots.length ? dots.reduce((sum, d) => sum + d.y, 0) / dots.length : 0;
  const px = (d: { x: number; y: number }) => ({
    x: 30 + (d.x / MINUTE) * (TAPE.width - 60),
    y:
      TAPE.height / 2 -
      Math.max(-1, Math.min(1, (d.y - middle) / TAPE.reach)) * (TAPE.height / 2 - 14),
  });
  const slope = result ? result.perDay / 86400 : 0;
  const centre = dots.length ? dots.reduce((sum, d) => sum + d.x, 0) / dots.length : 0;
  const ends = [0, MINUTE].map((x) => px({ x, y: middle + (x - centre) * slope }));

  let say = "Tap the moment the seconds hand passes a five second mark. Then at every next one.";
  if (missed) say = "That one fell between two marks, so we left it out. Take the next.";
  else if (result && last) say = verdict(result.perDay, result.doubt, took);
  else if (idle) say = "That was a long gap. Tap to start again.";
  else if (last) say = `${taps.length} taps. Skip a mark if you miss it.`;

  return (
    <section className={s.timing} id="test" aria-labelledby="test-title">
      <div className={s.timingHead}>
        <h2 id="test-title">Time your watch in one minute</h2>
        <p>
          Lay it in front of you. You need a seconds hand and a finger, or the space bar. Nothing is
          recorded.
        </p>
      </div>
      <button
        ref={button}
        type="button"
        className={s.tapper}
        style={{ "--turn": `${Math.min(1, passed / MINUTE)}` } as CSSProperties}
        onPointerDown={(e) => e.button === 0 && tap(e.timeStamp / 1000)}
        onKeyDown={(e) => {
          if (e.key !== " " && e.key !== "Enter") return;
          e.preventDefault();
          if (!e.repeat) tap(e.timeStamp / 1000);
        }}
        onClick={(e) => e.detail === 0 && tap(e.timeStamp / 1000)}
      >
        <strong>{running ? Math.floor(passed) : "Tap"}</strong>
        <span>{running ? "seconds" : "at a mark"}</span>
      </button>
      <div className={s.tape}>
        <svg viewBox={`0 0 ${TAPE.width} ${TAPE.height}`} aria-hidden="true">
          {Array.from({ length: 13 }, (_, i) => i * MARK).map((sec) => {
            const x = 30 + (sec / MINUTE) * (TAPE.width - 60);
            return <path key={sec} className={s.tapeLine} d={`M${x} 14V${TAPE.height - 14}`} />;
          })}
          <path className={s.tapeMiddle} d={`M30 ${TAPE.height / 2}H${TAPE.width - 30}`} />
          {result && (
            <path
              className={s.tapeRate}
              d={`M${ends[0].x} ${ends[0].y}L${ends[1].x} ${ends[1].y}`}
            />
          )}
          {dots.map((d) => {
            const { x, y } = px(d);
            return <circle key={d.mark} cx={x} cy={y} r="6" />;
          })}
        </svg>
        <p className={s.tapeWords} aria-hidden="true">
          <span>gains</span>
          <span>loses</span>
        </p>
      </div>
      <div className={s.reading} aria-live="polite">
        <p className={s.rate} data-empty={!result || undefined}>
          <strong>
            {result
              ? `${result.perDay < 0 ? "−" : "+"}${Math.abs(Math.round(result.perDay))}`
              : "–"}
          </strong>
          <span>
            seconds a day
            {result && <small>give or take {Math.round(result.doubt)}</small>}
          </span>
        </p>
        <p className={s.say}>{say}</p>
        {taps.length > 0 && (
          <button
            type="button"
            className={s.textLink}
            onClick={() => {
              setTaps([]);
              setMissed(false);
            }}
          >
            Start over
          </button>
        )}
      </div>
    </section>
  );
}
