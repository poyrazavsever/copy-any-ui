"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { BREAKS, clock, heightAt, length, RIDGE, VIEWS } from "./data";
import s from "./guided-hikes.module.css";
import { toPath, trace } from "./profile";
import { Walker } from "./walker";

const SCALE = { km: length(RIDGE), low: 1560, high: 2420 };
const POINTS = trace(RIDGE.line, SCALE);
const PHOTOS = [
  {
    id: "lake",
    src: "/blocks/guided-hikes/lake.webp",
    alt: "A turquoise lake with canoes under snow-streaked peaks",
  },
  {
    id: "trees",
    src: "/blocks/guided-hikes/trees.webp",
    alt: "Fir trees on a green slope, mist along the rock behind",
  },
  {
    id: "hut",
    src: "/blocks/guided-hikes/hut.webp",
    alt: "A small hut on a green slope above the lake",
  },
  {
    id: "rock",
    src: "/blocks/guided-hikes/rock.webp",
    alt: "A long wall of grey rock against the sky",
  },
] as const;

/** The ridge day hour by hour. Scrolling walks the walker, a drag or a key takes over. */
export function Day() {
  const [km, setKm] = useState(5.5);
  const touched = useRef(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const follow = () => {
      frame = 0;
      const el = box.current;
      if (!el || touched.current) return;
      const r = el.getBoundingClientRect();
      const gone = (innerHeight * 0.92 - r.top) / (r.height + innerHeight * 0.35);
      const next = Math.min(1, Math.max(0, gone)) * SCALE.km;
      setKm(Math.round(next * 20) / 20);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(follow);
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const metres = heightAt(RIDGE.line, km);
  const view = VIEWS.find((v) => km <= v.to) ?? VIEWS[VIEWS.length - 1];
  const at = {
    "--x": km / SCALE.km,
    "--y": 1 - (metres - SCALE.low) / (SCALE.high - SCALE.low),
  } as CSSProperties;

  return (
    <section className={s.day} id="day" aria-labelledby="day-title">
      <div className={s.view}>
        {PHOTOS.map((p) => (
          // biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand
          <img
            key={p.id}
            src={p.src}
            alt={p.id === view.id ? p.alt : ""}
            data-on={p.id === view.id}
            width={1100}
            height={688}
            loading="lazy"
          />
        ))}
      </div>
      <div className={s.now}>
        <h2 id="day-title">Serenna Ridge, hour by hour</h2>
        <dl>
          <div>
            <dt>Time</dt>
            <dd>{clock(km)}</dd>
          </div>
          <div>
            <dt>Height</dt>
            <dd>{(Math.round(metres / 10) * 10).toLocaleString("en-GB")} m</dd>
          </div>
          <div>
            <dt>Walked</dt>
            <dd>{km.toFixed(1)} km</dd>
          </div>
        </dl>
        <p className={s.see}>
          <b>{view.title}</b>
          {view.text}
        </p>
      </div>

      <div ref={box} className={s.profile} style={at}>
        <div className={s.track}>
          <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
            <path d={`${toPath(POINTS)}L1000 1000L0 1000Z`} className={s.hill} />
            <path d={toPath(POINTS)} className={s.line} />
          </svg>
          <div className={s.stand}>
            <Walker km={km} />
          </div>
          <input
            type="range"
            min={0}
            max={SCALE.km}
            step={0.1}
            value={km}
            aria-label="Walk through the day"
            aria-valuetext={`${clock(km)}, kilometre ${km.toFixed(1)}, ${Math.round(metres)} metres. ${view.title}`}
            onChange={(e) => {
              touched.current = true;
              setKm(Number(e.target.value));
            }}
          />
        </div>
        <ol className={s.stops}>
          {[{ km: 0, name: "Set off" }, ...BREAKS, { km: SCALE.km, name: "Home" }].map((b) => (
            <li key={b.km} style={{ "--at": b.km / SCALE.km } as CSSProperties}>
              <b>{clock(b.km)}</b>
              {b.name}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
