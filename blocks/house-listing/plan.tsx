import type { CSSProperties, RefObject } from "react";
import { area, metres, type Part, ROOMS, type RoomId } from "./data";
import s from "./house-listing.module.css";

const W = 18;
const H = 11.5;
const OUTER = "M0 0H18V9.5H8V11.5H0Z";
const INNER = "M6 0V5.5M9 0V3.5M13.5 0V3.5M6 3.5H18M0 5.5H18M8 5.5V9.5M12.5 5.5V9.5";
/** Openings in the inner walls. */
const DOORS =
  "M6 4.05V4.95M6.55 5.5H7.45M7.05 3.5H7.95M10.75 3.5H11.65M15.25 3.5H16.15M9.75 5.5H10.65M14.75 5.5H15.65M2 5.5H4.4";
const WINDOWS =
  "M0 1V4.5M1.4 0H4.6M0 6.5V10.5M1 11.5H7M10 0H12.5M14.5 0H16.5M18 .8V2.7M18 6.3V8.7M14 9.5H17M9 9.5H11.8M18 4.05V4.95";
/** Sun on the floor: from the south-east in the morning, from the west in the evening. */
const SUN: Record<Part, string> = {
  morning:
    "M18 .8V2.7L14.6 1.5V0H15.6ZM18 4.05V4.95L11.5 3.9V3.5H14.6ZM18 6.3V8.7L15 7.5V5.6H16.2ZM17 9.5H14L12.6 7.6V6.6H14.8ZM11.8 9.5H9L8.1 8.2V6.4H9.6Z",
  evening: "M0 1V4.5L4.7 5.5H5.9V2.4ZM0 6.5V10.5L4.5 11.4H7.2L7.9 9.9V8.4Z",
};

export function Plan({
  room,
  part,
  onPick,
  walker,
  start,
}: {
  room: RoomId;
  part: Part;
  onPick: (id: RoomId) => void;
  walker: RefObject<SVGCircleElement | null>;
  start: number[];
}) {
  return (
    <div className={s.plan}>
      <svg viewBox={`-.2 -.2 ${W + 0.4} ${H + 0.4}`} aria-hidden="true">
        <defs>
          {[
            ["morning", 18, 9.5],
            ["evening", 0, 7.5],
          ].map(([p, from, to]) => (
            <linearGradient
              key={p}
              id={`house-sun-${p}`}
              gradientUnits="userSpaceOnUse"
              x1={from}
              x2={to}
              y1="0"
              y2="0"
            >
              <stop offset="0" />
              <stop offset="1" stopOpacity=".25" />
            </linearGradient>
          ))}
        </defs>
        <path d={OUTER} className={s.floor} />
        {(["morning", "evening"] as const).map((p) => (
          <path
            key={p}
            d={SUN[p]}
            fill={`url(#house-sun-${p})`}
            className={s.sun}
            data-on={p === part || undefined}
          />
        ))}
      </svg>
      <ul>
        {ROOMS.map((r) => {
          const [x, y, w, h] = r.box;
          const place = {
            left: `${(x / W) * 100}%`,
            top: `${(y / H) * 100}%`,
            width: `${(w / W) * 100}%`,
            height: `${(h / H) * 100}%`,
          } as CSSProperties;
          return (
            <li key={r.id} style={place}>
              <button type="button" aria-pressed={r.id === room} onClick={() => onPick(r.id)}>
                {r.name}
                <small>{metres(area(r))} m²</small>
              </button>
            </li>
          );
        })}
      </ul>
      <svg viewBox={`-.2 -.2 ${W + 0.4} ${H + 0.4}`} aria-hidden="true">
        <path d={INNER} className={s.inner} />
        <path d={DOORS} className={s.door} />
        <path d={OUTER} className={s.outer} />
        <path d={WINDOWS} className={s.gap} />
        <path d={WINDOWS} className={s.pane} />
        <circle
          ref={walker}
          r=".26"
          transform={`translate(${start[0]} ${start[1]})`}
          className={s.walker}
        />
        <path d="M17.4 11.5V10.2M17.05 10.65L17.4 10.2L17.75 10.65" className={s.north} />
        <text x="16.3" y="11.4" className={s.north}>
          N
        </text>
      </svg>
    </div>
  );
}
