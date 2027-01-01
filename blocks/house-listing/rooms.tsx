"use client";

import { useEffect, useRef, useState } from "react";
import { area, HALL_Y, metres, type Part, ROOMS, type Room, type RoomId, TOTAL } from "./data";
import s from "./house-listing.module.css";
import { Plan } from "./plan";

const EASE = "cubic-bezier(.7,0,.18,1)";
const middle = (r: Room) => [r.box[0] + r.box[2] / 2, r.box[1] + r.box[3] / 2];

/** The door stands on the side of the picture you walk towards. */
const doorway = (from: Room, to: Room) => {
  const [ax, ay] = middle(from);
  const [bx, by] = middle(to);
  const dx = bx - ax;
  if (Math.abs(dx) < Math.abs(by - ay) * 0.8) {
    return ["inset(20% 50% 0% 50%)", "inset(20% 38% 0% 38%)"];
  }
  return dx > 0
    ? ["inset(20% 6% 0% 94%)", "inset(20% 6% 0% 70%)"]
    : ["inset(20% 94% 0% 6%)", "inset(20% 70% 0% 6%)"];
};

const byId = (id: RoomId) => ROOMS.find((r) => r.id === id) as Room;

export function Rooms() {
  const [id, setId] = useState<RoomId>("living");
  const [part, setPart] = useState<Part>("evening");
  const layers = useRef(new Map<RoomId, HTMLElement>());
  const walker = useRef<SVGCircleElement>(null);
  const last = useRef<RoomId>("living");
  const depth = useRef(1);
  const room = byId(id);

  useEffect(() => {
    if (last.current === id) return;
    const from = byId(last.current);
    const to = byId(id);
    last.current = id;
    const layer = layers.current.get(id);
    if (!layer) return;
    depth.current += 1;
    layer.style.zIndex = String(depth.current);
    const [cx, cy] = middle(to);
    walker.current?.setAttribute("transform", `translate(${cx} ${cy})`);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    for (const a of layer.getAnimations({ subtree: true })) a.cancel();
    const [shut, ajar] = doorway(from, to);
    layer.animate(
      [
        { clipPath: shut, easing: "cubic-bezier(.3,0,.3,1)" },
        { clipPath: ajar, offset: 0.34, easing: EASE },
        { clipPath: "inset(0% 0% 0% 0%)" },
      ],
      { duration: 1050 },
    );
    layer.firstElementChild?.animate([{ transform: "scale(1.16)" }, { transform: "scale(1)" }], {
      duration: 1250,
      easing: "cubic-bezier(.2,.7,.2,1)",
    });

    const stops = [
      middle(from),
      from.door,
      [from.door[0], HALL_Y],
      [to.door[0], HALL_Y],
      to.door,
      [cx, cy],
    ];
    const gaps = stops.map((p, i) =>
      i ? Math.hypot(p[0] - stops[i - 1][0], p[1] - stops[i - 1][1]) : 0,
    );
    const whole = gaps.reduce((a, b) => a + b, 0) || 1;
    let done = 0;
    walker.current?.animate(
      stops.map((p, i) => {
        done += gaps[i];
        return {
          transform: `translate(${p[0]}px, ${p[1]}px)`,
          offset: Math.min(1, done / whole),
        };
      }),
      { duration: 1050, easing: "cubic-bezier(.45,0,.25,1)" },
    );
  }, [id]);

  return (
    <section id="rooms" className={s.rooms}>
      <div className={s.roomsHead}>
        <h2>Walk through it</h2>
        <fieldset className={s.part}>
          <legend className={s.srOnly}>Time of day</legend>
          {(["morning", "evening"] as const).map((p) => (
            <label key={p}>
              <input type="radio" name="part" checked={part === p} onChange={() => setPart(p)} />
              <span>{p === "morning" ? "Morning" : "Evening"}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.planCol}>
        <Plan room={id} part={part} onPick={setId} walker={walker} start={middle(byId("living"))} />
        <p className={s.sum}>
          Eight rooms, {metres(TOTAL)} m² together. Sizes are taken to the middle of the walls.
        </p>
      </div>

      <div className={s.view}>
        {ROOMS.map((r) => (
          <div
            key={r.id}
            className={s.layer}
            data-on={r.id === id || undefined}
            aria-hidden={r.id !== id}
            ref={(el) => {
              if (el) layers.current.set(r.id, el);
              else layers.current.delete(r.id);
            }}
          >
            {r.photo ? (
              <img src={r.photo.src} alt={r.photo.alt} width={1200} height={800} />
            ) : (
              <p className={s.bare}>
                {metres(r.box[2])} × {metres(r.box[3])} m<span>No photograph of this one</span>
              </p>
            )}
          </div>
        ))}
      </div>

      <div className={s.about} aria-live="polite">
        <h3>
          {room.name}
          <span>{metres(area(room))} m²</span>
        </h3>
        <p>{room.about}</p>
        <p className={s.light}>{room[part]}</p>
      </div>
    </section>
  );
}
