"use client";

import { ArrowDown, ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./job-ad-trade.module.css";
import { Loaf } from "./loaf";
import { clock, colours, minuteAt, onDial } from "./sky";
import { bakery, END, FIRST_VIEW, month, START, stops } from "./terms";

const RING = 262;
const HOURS = [3, 4, 5, 6, 7, 8, 9, 10, 11];
const FREE = [12, 1, 2];

function arc(from: number, to: number) {
  const a = onDial(from, RING);
  const b = onDial(to, RING);
  return `M${a.x} ${a.y}A${RING} ${RING} 0 ${to - from > 360 ? 1 : 0} 1 ${b.x} ${b.y}`;
}

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Shift() {
  const [time, setTime] = useState(FIRST_VIEW);
  const [playing, setPlaying] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dial = useRef<SVGSVGElement>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const stop = () => {
    cancelAnimationFrame(frame.current);
    setPlaying(false);
  };

  const travel = (to: number, ms: number, ease: (k: number) => number, from = time) => {
    stop();
    if (calm()) {
      setTime(to);
      return;
    }
    let begin = 0;
    const step = (now: number) => {
      begin ||= now;
      const k = Math.min(1, (now - begin) / ms);
      setTime(from + (to - from) * ease(k));
      if (k < 1) frame.current = requestAnimationFrame(step);
      else setPlaying(false);
    };
    frame.current = requestAnimationFrame(step);
  };

  const glide = (to: number) =>
    travel(to, 450 + Math.abs(to - time) * 3, (k) =>
      k < 0.5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2,
    );

  const play = () => {
    if (playing) {
      stop();
      return;
    }
    const from = time > END - 5 ? START : time;
    travel(END, (END - from) * 26, (k) => k, from);
    setPlaying(true);
  };

  const pick = (e: PointerEvent) => {
    const box = dial.current?.getBoundingClientRect();
    if (!box) return time;
    return minuteAt(e.clientX - box.left - box.width / 2, e.clientY - box.top - box.height / 2);
  };

  const hold = (e: PointerEvent<SVGCircleElement>) => {
    if (e.button !== 0) return;
    stop();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const move = (e: PointerEvent<SVGCircleElement>) => {
    if (!dragging) return;
    const next = pick(e);
    /* Never jump over the free quarter from one end of the shift to the other. */
    if (Math.abs(next - time) < 300) setTime(next);
  };

  const key = (e: KeyboardEvent) => {
    const by = {
      ArrowRight: 5,
      ArrowUp: 5,
      ArrowLeft: -5,
      ArrowDown: -5,
      PageUp: 60,
      PageDown: -60,
    }[e.key];
    if (!by) return;
    e.preventDefault();
    stop();
    setTime(Math.min(END, Math.max(START, Math.round(time / 5) * 5 + by)));
  };

  const shown = time + 0.01;
  const now = stops.findLast((stop) => stop.at <= shown) ?? stops[0];
  const before = stops.findLast((stop) => stop.at < time - 0.01);
  const after = stops.find((stop) => stop.at > shown);
  const orb = onDial(time, RING);

  return (
    <div className={s.shift} style={colours(time) as CSSProperties}>
      <h2 className={s.headline} id="job-ad-title">
        We need a <span>second baker</span>
      </h2>

      <div className={s.offer}>
        <p className={s.name}>{bakery.name}</p>
        <p className={s.terms}>
          Tuesday to Saturday, 3:00 to 11:00. £
          {Math.round(month(5, 1).total).toLocaleString("en-GB")} a month before tax.
        </p>
        <a className={s.cta} href="#job-ad-apply">
          Apply in a minute <ArrowDown aria-hidden="true" size={20} />
        </a>
      </div>

      <div className={s.clock}>
        <input
          aria-label="Time in the shift"
          aria-valuetext={`${clock(shown)}, ${now.title}`}
          className={s.range}
          max={END}
          min={START}
          onChange={(e) => {
            stop();
            setTime(Number(e.target.value));
          }}
          onKeyDown={key}
          step={5}
          type="range"
          value={Math.round(time / 5) * 5}
        />
        <svg
          aria-hidden="true"
          className={s.dial}
          data-dragging={dragging || undefined}
          ref={dial}
          viewBox="-330 -330 660 660"
        >
          <circle className={s.room} r="212" />
          <Loaf time={time} />
          {FREE.map((hour) => {
            const p = onDial(hour * 60, RING);
            return <circle className={s.free} cx={p.x} cy={p.y} key={hour} r="4" />;
          })}
          <path className={s.track} d={arc(START, END)} />
          {time > START + 0.5 && <path className={s.done} d={arc(START, time)} />}
          {HOURS.map((hour) => {
            const p = onDial(hour * 60, 317);
            return (
              <text className={s.hour} key={hour} x={p.x} y={p.y + 7}>
                {hour}
              </text>
            );
          })}
          {/* biome-ignore lint/a11y/noStaticElementInteractions: the range input is the control for keys and screen readers */}
          <path
            className={s.touch}
            d={arc(START, END)}
            onClick={(e) => glide(pick(e as unknown as PointerEvent))}
          />
          <circle className={s.orb} cx={orb.x} cy={orb.y} r="30" />
          <circle
            className={s.grip}
            cx={orb.x}
            cy={orb.y}
            onLostPointerCapture={() => setDragging(false)}
            onPointerDown={hold}
            onPointerMove={move}
            r="46"
          />
        </svg>
      </div>

      <div className={s.now}>
        <p className={s.time}>{clock(shown)}</p>
        <h3 className={s.what}>{now.title}</h3>
        <p className={s.text}>{now.text}</p>
        <div className={s.steps}>
          <button
            aria-label={before ? `Back to ${clock(before.at)}, ${before.title}` : "Start of shift"}
            disabled={!before}
            onClick={() => before && glide(before.at)}
            type="button"
          >
            <ArrowLeft aria-hidden="true" size={22} />
          </button>
          <button
            aria-label={after ? `On to ${clock(after.at)}, ${after.title}` : "End of shift"}
            disabled={!after}
            onClick={() => after && glide(after.at)}
            type="button"
          >
            <ArrowRight aria-hidden="true" size={22} />
          </button>
          <button className={s.play} onClick={play} type="button">
            {playing ? (
              <Pause aria-hidden="true" size={20} />
            ) : (
              <Play aria-hidden="true" size={20} />
            )}
            {playing ? "Pause" : "Play the shift"}
          </button>
        </div>
      </div>
    </div>
  );
}
