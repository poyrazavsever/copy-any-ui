"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { clock, end, start, stops } from "./journey";
import { Moth } from "./moth";
import { DAWN, DUSK } from "./night";
import s from "./night-train.module.css";
import { Still } from "./still";
import { makeWindow, type Window } from "./window";

const FIRST = 22.4;
const part = (h: number) => (h - DUSK) / (DAWN - DUSK);

/** Where the train is at this hour, in words. */
function where(h: number) {
  const here = stops.find((p) => Math.abs(p.at - h) < 0.02);
  if (here) return here === end ? `Arrived in ${here.name}` : `Standing in ${here.name}`;
  const next = stops.findIndex((p) => p.at > h);
  const [a, b] = [stops[next - 1], stops[next]];
  return `Between ${a.name} and ${b.name}`;
}

export function Hero() {
  const host = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cord = useRef<HTMLButtonElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const room = useRef<Window | null>(null);
  const [hour, setHour] = useState(FIRST);
  const [shown, setShown] = useState(FIRST);
  const [blind, setBlind] = useState(0);
  const [lamp, setLamp] = useState(true);
  const [flat, setFlat] = useState<boolean | null>(null);

  useEffect(() => {
    if (!host.current || !canvas.current) return;
    const made = makeWindow(
      host.current,
      canvas.current,
      { hour: FIRST, stations: stops },
      {
        live: () => setFlat(false),
        hour: (h) => setShown(Math.round(h * 60) / 60),
        blind: (v) => cord.current?.style.setProperty("--down", v.toFixed(4)),
      },
    );
    room.current = made;
    if (!made) setFlat(true);
    return () => {
      made?.stop();
      room.current = null;
    };
  }, []);

  const go = (h: number) => {
    /* The stops hold the handle for a moment. */
    const near = stops.find((p) => Math.abs(p.at - h) < 0.09);
    const to = near ? near.at : h;
    setHour(to);
    if (room.current) room.current.to(to);
    else setShown(to);
  };

  /* ---------- the blind ---------- */
  const grip = useRef<{
    y: number;
    from: number;
    at: number;
    time: number;
    v: number;
    far: number;
  } | null>(null);
  const rest = (v: number, tug = 0) => {
    setBlind(v);
    room.current?.release(v, tug);
  };
  const down = (e: PointerEvent<HTMLElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { y: e.clientY, from: blind, at: blind, time: e.timeStamp, v: 0, far: 0 };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const g = grip.current;
    const pane = host.current?.querySelector('[data-part="pane"]');
    if (!g || !pane) return;
    const at = Math.min(1, Math.max(0, g.from + (e.clientY - g.y) / pane.clientHeight));
    const dt = Math.max(4, e.timeStamp - g.time) / 1000;
    g.v = g.v * 0.5 + ((at - g.at) / dt) * 0.5;
    g.far = Math.max(g.far, Math.abs(e.clientY - g.y));
    g.at = at;
    g.time = e.timeStamp;
    if (room.current) room.current.hold(at);
    else setBlind(at);
  };
  const up = (e: PointerEvent<HTMLElement>) => {
    const g = grip.current;
    grip.current = null;
    if (!g) return;
    if (g.far < 5) return rest(blind > 0.02 ? 0 : 0.62);
    const v = e.timeStamp - g.time > 90 ? 0 : g.v;
    /* A tug up, or hardly pulled at all: the spring takes it. */
    if (v < -0.5 || g.at < 0.07) rest(0, v);
    else if (g.at > 0.94 || v > 2.5) rest(1, v);
    else rest(g.at, 0);
  };
  const keys = (e: KeyboardEvent) => {
    const v = {
      ArrowDown: blind + 0.1,
      ArrowUp: blind - 0.1,
      End: 1,
      Home: 0,
      Enter: blind > 0.02 ? 0 : 0.62,
      " ": blind > 0.02 ? 0 : 0.62,
    }[e.key];
    if (v === undefined) return;
    e.preventDefault();
    rest(Math.min(1, Math.max(0, Math.round(v * 100) / 100)));
  };

  return (
    <header ref={host} className={s.hero} data-live="false" data-flat={flat === true} id="top">
      <Still hour={flat ? shown : FIRST} all={flat === true} blind={flat ? blind : 0} lamp={lamp} />
      <canvas ref={canvas} />

      <nav className={s.nav} aria-label="Main">
        <a href="#top" className={s.brand}>
          <Moth />
          The Moth
        </a>
        <ul>
          <li>
            <a href="#line">The line</a>
          </li>
          <li>
            <a href="#berths">Berths</a>
          </li>
          <li>
            <a href="#dinner">Dinner</a>
          </li>
          <li>
            <a href="#book">Book</a>
          </li>
        </ul>
      </nav>

      <div className={s.words}>
        <h1>Fall asleep in {start.name}, wake up by the sea</h1>
        <p>
          The Moth leaves at {clock(start.at)} every evening but Saturday, and stops beside the
          beach at {clock(end.at)}.
        </p>
        <a href="#book" className={s.button}>
          Book a berth from €69
        </a>
      </div>

      <div data-part="pane" className={s.pane}>
        <button
          ref={cord}
          type="button"
          className={s.cord}
          role="slider"
          aria-orientation="vertical"
          aria-label="Window blind"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(blind * 100)}
          aria-valuetext={
            blind < 0.02 ? "Up" : blind > 0.98 ? "Down" : `${Math.round(blind * 100)} percent down`
          }
          style={flat ? ({ "--down": blind } as CSSProperties) : undefined}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={keys}
        >
          <svg viewBox="0 0 48 84" aria-hidden="true">
            <path d="M24 0v46" />
            <circle cx="24" cy="59" r="12" />
          </svg>
        </button>
      </div>
      <div data-part="shelf" className={s.shelf} />
      <button
        type="button"
        data-part="lamp"
        className={s.lamp}
        aria-label="Compartment lamp"
        aria-pressed={lamp}
        onClick={() => {
          setLamp(!lamp);
          room.current?.lamp(!lamp);
        }}
      />

      <div className={s.hours}>
        <p className={s.time}>
          <b>{clock(shown)}</b>
          <span>{where(shown)}</span>
        </p>
        <div className={s.track}>
          <input
            ref={range}
            type="range"
            min={DUSK}
            max={DAWN}
            step={1 / 60}
            value={hour}
            aria-label="Hour of the night"
            aria-valuetext={`${clock(hour)}, ${where(hour)}`}
            onChange={(e) => go(Number(e.target.value))}
            onKeyDown={(e) => {
              /* A minute is too small a step for a whole night. */
              const by = { ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25 }[
                e.key
              ];
              if (!by) return;
              e.preventDefault();
              const near = stops.find(
                (p) => (p.at - hour) * by > 0.001 && Math.abs(p.at - hour) < 0.34,
              );
              go(near ? near.at : Math.min(DAWN, Math.max(DUSK, hour + by)));
            }}
          />
          {stops.map((p) => (
            <button
              key={p.id}
              type="button"
              className={s.tick}
              style={{ left: `${part(p.at) * 100}%` }}
              data-here={Math.abs(p.at - hour) < 0.02}
              onClick={() => go(p.at)}
            >
              <span>{p.name}</span>
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
