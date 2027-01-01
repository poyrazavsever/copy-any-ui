"use client";

import { Hand, Volume2, VolumeX } from "lucide-react";
import { type CSSProperties, type MouseEvent, useEffect, useRef, useState } from "react";
import { useClapper } from "./clapper";
import { ROOMS, type RoomId, room } from "./data";
import { Plan } from "./plan";
import s from "./recording-studio.module.css";

const VIEW = { w: 820, h: 676 };

/** Moves and scales the plan so that one room fills most of the picture. */
function camera(id: RoomId | null): CSSProperties {
  if (!id) return { transform: "translate(0px, 0px) scale(1)" };
  const { x, y, w, h } = room(id).box;
  const k = Math.min((VIEW.w * 0.94) / w, (VIEW.h * 0.94) / h, 2.6);
  const tx = VIEW.w / 2 - (x + w / 2) * k;
  const ty = VIEW.h / 2 - (y + h / 2) * k;
  return { transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k.toFixed(3)})` };
}

export function Hero() {
  const { clap, claps, sound, setSound, pick } = useClapper();
  const [inside, setInside] = useState<RoomId | null>(null);
  const moving = useRef<SVGGElement>(null);
  const here = inside ? room(inside) : null;

  // One silent clap in the big room shows what the drawing can do.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wait = setTimeout(() => clap([{ id: "slip" }], true), 1100);
    return () => clearTimeout(wait);
  }, [clap]);

  const press = () => {
    if (inside) clap([{ id: inside }]);
    else clap([{ id: "rope" }, { id: "slip", delay: 0.8 }, { id: "boiler", delay: 2.8 }]);
  };

  // Inside a room a press on the floor claps right there.
  const pressFloor = (e: MouseEvent<SVGSVGElement>) => {
    const matrix = moving.current?.getScreenCTM();
    if (!here || !matrix) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    const { x, y, w, h } = here.box;
    if (p.x > x && p.x < x + w && p.y > y && p.y < y + h)
      clap([{ id: here.id, at: [Math.round(p.x), Math.round(p.y)] }]);
  };

  return (
    <section className={s.hero}>
      <div className={s.water}>
        <h1>The room with the good piano</h1>
        <div className={s.about} aria-live="polite">
          {here ? (
            <>
              <h2>{here.name}</h2>
              <p>
                {here.size}. A clap is gone after {here.echo} seconds. £{here.half} for half a day.
              </p>
            </>
          ) : (
            <p>
              A recording studio in an old boat shed at Garrow Ness, for hire by the half day. Go
              into a room and clap.
            </p>
          )}
        </div>
        <div className={s.act}>
          <button type="button" className={s.button} onClick={press}>
            <Hand aria-hidden="true" />
            {here ? "Clap in here" : "Clap in every room"}
          </button>
          {here ? (
            <button type="button" className={s.link} onClick={() => setInside(null)}>
              Back to the plan
            </button>
          ) : (
            <a className={s.link} href="#dates">
              See free dates
            </a>
          )}
        </div>
      </div>

      <div className={s.shed}>
        <div className={s.plan}>
          <div className={s.rails} aria-hidden="true" />
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: the clap button does the same for the keyboard */}
          <svg
            viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
            role="img"
            aria-label="Floor plan of the studio from above, the grand piano in the middle of the largest room"
            onClick={pressFloor}
            data-inside={Boolean(inside)}
          >
            <g ref={moving} className={s.camera} style={camera(inside)}>
              <Plan inside={inside} claps={claps} />
            </g>
          </svg>
          {!inside &&
            ROOMS.map((r) => (
              <button
                key={r.id}
                type="button"
                className={s.enter}
                style={
                  {
                    left: `${(r.box.x / VIEW.w) * 100}%`,
                    top: `${(r.box.y / VIEW.h) * 100}%`,
                    width: `${(r.box.w / VIEW.w) * 100}%`,
                    height: `${(r.box.h / VIEW.h) * 100}%`,
                  } as CSSProperties
                }
                onClick={() => {
                  setInside(r.id);
                  pick(r.id);
                }}
              >
                <span className={s.hide}>Go into </span>
                <span>{r.name}</span>
              </button>
            ))}
        </div>
        <button
          type="button"
          className={s.sound}
          aria-pressed={sound}
          onClick={() => setSound(!sound)}
        >
          {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          Sound {sound ? "on" : "off"}
        </button>
      </div>
    </section>
  );
}
