"use client";

import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from "react";
import {
  days,
  downFor,
  incidents,
  lasted,
  longDate,
  now,
  services,
  shortDate,
  uptime,
} from "./data";
import { Drum, type Moment } from "./drum";
import s from "./status-seismo.module.css";
import { Subscribe } from "./subscribe";

const latest = incidents[0];

export function Seismo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const drum = useRef<Drum | null>(null);
  const [at, setAt] = useState<Moment>({ day: now, live: true });
  const hand = useRef<{ x: number; t: number; v: number; far: number } | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const made = new Drum(
      canvas.current,
      matchMedia("(prefers-reduced-motion: reduce)").matches,
      setAt,
    );
    drum.current = made;
    // A knock anywhere on the page reaches the needles.
    const knock = (e: PointerEvent) => {
      if (e.target === canvas.current || !canvas.current) return;
      made.knock(e.clientY - canvas.current.getBoundingClientRect().top, 0.45);
    };
    addEventListener("pointerdown", knock);
    addEventListener("pointermove", made.wake);
    return () => {
      made.close();
      removeEventListener("pointerdown", knock);
      removeEventListener("pointermove", made.wake);
    };
  }, []);

  const open = incidents.find((i) => i.id === at.incident);
  const title = open ? open.title : at.live ? "All calm" : "Calm that day";
  const line = open
    ? `${longDate(open.at)}, ${lasted(open.minutes)} of trouble.`
    : at.live
      ? `Five services, one straight line each since ${longDate(latest.at)}.`
      : `${longDate(at.day)}, nothing to report.`;

  const fly = (day: number) => {
    drum.current?.toDay(day);
    top.current?.scrollIntoView({ block: "nearest" });
  };
  const keys = (e: KeyboardEvent) => {
    const older = incidents.find((i) => i.at < at.day - 0.5);
    const newer = incidents.findLast((i) => i.at > at.day + 0.5);
    const to = {
      ArrowLeft: at.day - 1,
      ArrowDown: at.day - 1,
      ArrowRight: at.day + 1,
      ArrowUp: at.day + 1,
      PageDown: older?.at ?? 0,
      PageUp: newer?.at ?? now,
      Home: 0,
      End: now,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const exact = e.key.startsWith("Arrow");
    drum.current?.toDay(Math.min(now, Math.max(0, to)), exact);
  };

  return (
    <>
      <header className={s.head}>
        <a className={s.brand} href="#status">
          Nettle
        </a>
        <a className={s.headLink} href="#updates">
          Get updates
        </a>
      </header>

      <div className={s.say} ref={top} aria-live="polite">
        <h2 id="status-title">{title}</h2>
        <p>{line}</p>
      </div>

      <div className={s.stage} data-open={open ? "" : undefined}>
        <canvas
          ref={canvas}
          className={s.drum}
          onPointerDown={(e) => {
            if (e.button) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            hand.current = { x: e.clientX, t: e.timeStamp, v: 0, far: 0 };
            drum.current?.grab();
          }}
          onPointerMove={(e) => {
            const h = hand.current;
            if (!h) return;
            const dx = e.clientX - h.x;
            const dt = Math.max(1, e.timeStamp - h.t) / 1000;
            const far = h.far + Math.abs(dx);
            hand.current = {
              x: e.clientX,
              t: e.timeStamp,
              v: h.v + (dx / dt - h.v) * Math.min(1, dt * 20),
              far,
            };
            if (far > 4) drum.current?.drag(dx);
          }}
          onPointerUp={(e) => {
            const h = hand.current;
            hand.current = null;
            if (!h) return;
            if (h.far <= 4)
              drum.current?.knock(e.clientY - e.currentTarget.getBoundingClientRect().top);
            drum.current?.release(e.timeStamp - h.t > 90 ? 0 : h.v);
          }}
          onPointerCancel={() => {
            hand.current = null;
            drum.current?.release(0);
          }}
        />
        <ul className={s.names} aria-hidden="true">
          {services.map((name) => (
            <li key={name} data-hot={open?.service === name || undefined}>
              <span>{name}</span>
            </li>
          ))}
        </ul>
        {open && (
          <article key={open.id} className={s.report} aria-label={`Report: ${open.title}`}>
            <p className={s.reportHead}>
              <span>{open.service}</span>
              <span>{lasted(open.minutes)}</span>
            </p>
            <ol>
              {open.log.map(([time, text]) => (
                <li key={time}>
                  <time>{time}</time>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </article>
        )}
      </div>

      <div className={s.scrub} style={{ "--at": at.day / now } as CSSProperties}>
        <span aria-hidden="true">{shortDate(0)}</span>
        <div>
          <span className={s.track} aria-hidden="true">
            {incidents.map((i) => (
              <i
                key={i.id}
                data-on={i === open || undefined}
                style={
                  {
                    "--x": i.at / now,
                    height: `${10 + Math.sqrt(i.minutes) * 2.2}px`,
                  } as CSSProperties
                }
              />
            ))}
            <b />
          </span>
          <input
            type="range"
            min={0}
            max={now}
            step="any"
            value={at.live ? now : at.day}
            aria-label={`The last ${days} days`}
            aria-valuetext={`${at.live ? "Now" : longDate(at.day)}, ${title}`}
            onChange={(e) => drum.current?.toDay(Number(e.target.value), true)}
            onPointerUp={(e) => drum.current?.toDay(Number(e.currentTarget.value))}
            onKeyDown={keys}
          />
        </div>
        <button type="button" disabled={at.live} onClick={() => drum.current?.toNow()}>
          Now
        </button>
      </div>

      <div className={s.below}>
        <div className={s.uptime}>
          <h3>Ninety days in figures</h3>
          <table>
            <thead>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">Down</th>
                <th scope="col">Up</th>
              </tr>
            </thead>
            <tbody>
              {services.map((name) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{lasted(downFor(name))}</td>
                  <td>{uptime(name)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>We count slow as down.</p>
        </div>

        <div className={s.history}>
          <h3>When the needle moved</h3>
          <ul>
            {incidents.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  aria-pressed={i === open}
                  onClick={() => fly(i.at)}
                  aria-label={`${i.title}, ${longDate(i.at)}, ${lasted(i.minutes)}. Show the report.`}
                >
                  <span>{shortDate(i.at)}</span>
                  <span>{i.title}</span>
                  <span>{lasted(i.minutes)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Subscribe />
    </>
  );
}
