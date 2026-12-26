"use client";

import { useEffect, useRef, useState } from "react";
import s from "./kindergarten.module.css";
import { roomBlocks } from "./rooms";
import { frames } from "./scenes";
import type { Table } from "./table";

const [l, r, d, u] = frames.rooms.box;
const [ex, ey, ez] = frames.rooms.eye;

/** The middle of a block's upper face, in percent of the picture. */
function spot(i: number, t: number, up: number) {
  const { inside, outside, high } = roomBlocks[i];
  // The name of the long hall sits where the big room does not cover it.
  const aside = roomBlocks[i].id === "hall" ? 2.4 : 0;
  const x = inside.spot[0] + (outside.spot[0] - inside.spot[0]) * t + aside;
  const y = inside.spot[1] + (outside.spot[1] - inside.spot[1]) * t;
  const near = (ez - 0.5) / (ez - high - up);
  return {
    left: `${((ex + (x - ex) * near - l) / (r - l)) * 100}%`,
    top: `${((u - ey - (y - ey) * near) / (u - d)) * 100}%`,
  };
}

export function Rooms() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const table = useRef<Table | null>(null);
  const [outside, setOutside] = useState(false);
  const [picked, setPicked] = useState(0);
  const [live, setLive] = useState(false);
  const block = roomBlocks[picked];
  const place = outside ? block.outside : block.inside;
  const now = useRef({ outside, picked });

  useEffect(() => {
    const view = canvas.current;
    if (!view) return;
    let gone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("./table").then(({ Table }) => {
          if (gone) return;
          try {
            const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
            table.current = new Table(view, calm, (i, t, up) => {
              const label = labels.current[i];
              if (!label) return;
              // Names go out while the blocks pass over each other.
              const opacity = String(Math.max(0, 1 - Math.sin(Math.PI * t) * 2.5));
              Object.assign(label.style, spot(i, t, up), { opacity });
            });
            table.current.set(now.current.outside, now.current.picked);
            setLive(true);
          } catch {
            // No WebGL: two pictures and the same labels do the work.
          }
        });
      },
      { rootMargin: "300px" },
    );
    near.observe(view);
    const lost = () => setLive(false);
    view.addEventListener("webglcontextlost", lost);
    return () => {
      gone = true;
      near.disconnect();
      view.removeEventListener("webglcontextlost", lost);
      table.current?.close();
      table.current = null;
    };
  }, []);

  useEffect(() => {
    now.current = { outside, picked };
    table.current?.set(outside, picked);
  }, [outside, picked]);

  return (
    <section className={s.rooms} id="rooms" aria-labelledby="rooms-title">
      <div className={s.roomsText}>
        <h2 id="rooms-title">Six blocks make the rooms. The same six make the garden.</h2>
        <fieldset className={s.switch}>
          <legend className={s.srOnly}>Show</legend>
          {["Rooms", "Garden"].map((name, i) => (
            <label key={name}>
              <input
                type="radio"
                name="plank-place"
                checked={outside === Boolean(i)}
                onChange={() => setOutside(Boolean(i))}
              />
              <span>{name}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.place} aria-live="polite">
          <h3>{place.name}</h3>
          <p>{place.text}</p>
          <p className={s.placeSize}>{place.size}</p>
        </div>
      </div>
      <div className={s.table}>
        {/* biome-ignore lint/performance/noImgElement: plain local webp under the canvas */}
        <img
          src="/blocks/kindergarten/rooms.webp"
          alt=""
          width={1360}
          height={809}
          data-shown={!outside}
          data-live={live || undefined}
        />
        {/* biome-ignore lint/performance/noImgElement: plain local webp under the canvas */}
        <img
          src="/blocks/kindergarten/garden.webp"
          alt=""
          width={1360}
          height={809}
          loading="lazy"
          data-shown={outside}
          data-live={live || undefined}
        />
        <canvas ref={canvas} data-live={live || undefined} />
        {roomBlocks.map((b, i) => (
          <button
            key={b.id}
            ref={(el) => {
              labels.current[i] = el;
            }}
            type="button"
            data-paint={b.paint}
            data-id={b.id}
            data-outside={outside || undefined}
            aria-pressed={i === picked}
            style={spot(i, !live && outside ? 1 : 0, 0)}
            onClick={() => setPicked(i)}
          >
            {(outside ? b.outside : b.inside).name}
          </button>
        ))}
      </div>
    </section>
  );
}
