"use client";

import { useEffect, useRef, useState } from "react";
import { PLACES, type PlaceId } from "./data";
import { Dial } from "./dial";
import s from "./hearing-aids.module.css";

const RINGS = 7;
const RING_KEYS = Array.from({ length: RINGS }, (_, i) => i);
const VOICE = { x: 300, y: 560, from: 70, reach: 430 };
const SPOTS = [
  { x: 690, y: 190 },
  { x: 215, y: 165 },
  { x: 770, y: 660 },
];
/** The rings travel for a while after the last touch, then come to rest. */
const TRAVEL_MS = 4200;

/** Ring k of a source: its radius and how clear it is. `held` is 0 (all noise) to 1 (held back). */
function ring(k: number, phase: number, from: number, reach: number, held: number) {
  const t = ((k + phase) % RINGS) / RINGS;
  const far = reach * (1 - 0.78 * held);
  const fade = Math.min(1, t * 8) * (1 - t) ** 1.15;
  return {
    r: (from + t * far).toFixed(1),
    o: reach < 2 ? "0" : (fade * (1 - 0.72 * held)).toFixed(3),
  };
}

const heldBack = (dial: number, floor: number) => (dial / 10) * (1 - floor);

export function Sound() {
  const [placeId, setPlaceId] = useState<PlaceId>("cafe");
  const [dial, setDial] = useState(2);
  const place = PLACES.find((p) => p.id === placeId) ?? PLACES[1];
  const held = heldBack(dial, place.floor);

  const scene = useRef<HTMLDivElement>(null);
  const goal = useRef({ held, reach: place.noises.map((n) => n.reach) });
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    goal.current = { held, reach: place.noises.map((n) => n.reach) };
    wake.current();
  }, [held, place]);

  useEffect(() => {
    const box = scene.current;
    if (!box) return;
    const voice = [...box.querySelectorAll<SVGCircleElement>("[data-source='voice'] circle")];
    const noise = SPOTS.map((_, i) => [
      ...box.querySelectorAll<SVGCircleElement>(`[data-source='${i}'] circle`),
    ]);
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const now = { held: goal.current.held, reach: [...goal.current.reach] };
    let phase = 0.5;
    let frame = 0;
    let last = 0;
    let until = 0;
    let onScreen = false;

    const paint = () => {
      const put = (c: SVGCircleElement, v: { r: string; o: string }) => {
        c.setAttribute("r", v.r);
        c.setAttribute("stroke-opacity", v.o);
      };
      voice.forEach((c, k) => {
        put(c, ring(k, phase, VOICE.from, VOICE.reach, 0));
      });
      noise.forEach((list, i) => {
        list.forEach((c, k) => {
          put(c, ring(k, phase, 48, now.reach[i], now.held));
        });
      });
    };
    const tick = (time: number) => {
      const dt = Math.min(48, time - last);
      last = time;
      const ease = 1 - Math.exp(-dt / 170);
      let gap = Math.abs(goal.current.held - now.held);
      now.held += (goal.current.held - now.held) * ease;
      goal.current.reach.forEach((g, i) => {
        gap += Math.abs(g - now.reach[i]) / 500;
        now.reach[i] += (g - now.reach[i]) * ease;
      });
      const rest = Math.max(0, Math.min(1, (until - time) / 1600));
      phase = (phase + (dt / 1150) * rest) % RINGS;
      paint();
      frame = onScreen && (rest > 0 || gap > 0.002) ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (calm.matches) {
        now.held = goal.current.held;
        now.reach = [...goal.current.reach];
        paint();
        return;
      }
      until = performance.now() + TRAVEL_MS;
      if (!frame && onScreen && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    wake.current = start;
    const seen = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start();
      },
      { threshold: 0.15 },
    );
    seen.observe(box);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      wake.current = () => {};
    };
  }, []);

  return (
    <section className={s.sound} id="sound" aria-labelledby="sound-title">
      <div className={s.soundText}>
        <h2 id="sound-title">Turn the room down, keep the voice</h2>
        <fieldset className={s.places}>
          <legend className={s.hidden}>Where are you?</legend>
          {PLACES.map((p) => (
            <label key={p.id}>
              <input
                type="radio"
                name="place"
                checked={p.id === placeId}
                onChange={() => setPlaceId(p.id)}
              />
              <span>{p.name}</span>
            </label>
          ))}
        </fieldset>
        <Dial value={dial} onChange={setDial} label="Noise held back" />
        <p className={s.placeNote} aria-live="polite">
          {place.note}
        </p>
        <p className={s.honest}>
          A picture of the idea, not a measurement. How much it helps differs from person to person.
        </p>
      </div>
      <div
        ref={scene}
        className={s.scene}
        role="img"
        aria-label={`Sound rings. The voice stays clear. Around it: ${place.noises
          .map((n) => n.name.toLowerCase())
          .filter(Boolean)
          .join(", ")}, held back ${Math.round(dial)} of 10.`}
      >
        <svg viewBox="0 0 900 860" aria-hidden="true">
          {SPOTS.map((spot, i) => (
            <g key={`${spot.x}-${spot.y}`} data-source={i} className={s.noiseRings}>
              {RING_KEYS.map((k) => {
                const v = ring(k, 0.5, 48, PLACES[1].noises[i].reach, heldBack(2, PLACES[1].floor));
                return <circle key={k} cx={spot.x} cy={spot.y} r={v.r} strokeOpacity={v.o} />;
              })}
            </g>
          ))}
          <g data-source="voice" className={s.voiceRings}>
            {RING_KEYS.map((k) => {
              const v = ring(k, 0.5, VOICE.from, VOICE.reach, 0);
              return <circle key={k} cx={VOICE.x} cy={VOICE.y} r={v.r} strokeOpacity={v.o} />;
            })}
          </g>
        </svg>
        {SPOTS.map((spot, i) => (
          <span
            key={`${spot.x}-${spot.y}`}
            className={s.noise}
            data-empty={!place.noises[i].name}
            style={{ left: `${spot.x / 9}%`, top: `${spot.y / 8.6}%` }}
          >
            {place.noises[i].name}
          </span>
        ))}
        <span className={s.voice} style={{ left: `${VOICE.x / 9}%`, top: `${VOICE.y / 8.6}%` }}>
          The voice
        </span>
      </div>
    </section>
  );
}
