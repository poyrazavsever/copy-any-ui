import type { CSSProperties } from "react";
import s from "./bento-robot.module.css";
import { outline, rest } from "./moods";
import type { Pose, Shot } from "./robot-gl";

/*
 * Nub as a drawing, in the place, size and light of the model. It is on the page from the first byte
 * and stays until the graphics card has really drawn its picture, or for good without one.
 * A hundred steps are half the picture; the drawing follows mood, handle, voice and daylight.
 */

/** Closer or further, lower or higher, to fit the three cameras; `pool` is daylight on the floor. */
export type Fit = { size: number; down: number; pool: string };

const Shade = ({ id, stops, flat }: { id: string; stops: [number, string][]; flat?: boolean }) => (
  <linearGradient id={id} x2={flat ? 1 : 0.12} y2={flat ? 0 : 1}>
    {stops.map(([at, color]) => (
      <stop key={at} offset={at} stopColor={color} />
    ))}
  </linearGradient>
);

export function Still({
  id,
  pose,
  shot,
  fit,
  middle,
}: {
  id: string;
  pose: Partial<Pose>;
  shot: Shot;
  fit: Fit;
  middle: number;
}) {
  const p = { ...rest, ...pose };
  const turn = (p.yaw - shot.around) * 25;
  const url = (name: string) => `url(#${id}-${name})`;
  const eye = { wide: p.wide, tall: p.tall, bend: p.bend, slant: p.slant };
  return (
    <div
      className={s.still}
      aria-hidden="true"
      style={
        {
          "--room": shot.room,
          "--late": shot.night,
          "--light": p.day,
          "--middle": `${middle * 100}%`,
        } as CSSProperties
      }
    >
      <svg viewBox="-100 -100 200 200" aria-hidden="true">
        <defs>
          <Shade
            id={`${id}-head`}
            stops={[
              [0, "#68b795"],
              [0.2, "#5fae8b"],
              [0.55, "#4c9576"],
              [0.8, "#3a735a"],
              [1, "#29483b"],
            ]}
          />
          <Shade
            id={`${id}-side`}
            flat
            stops={[
              [0, "rgb(255 255 255 / 0.05)"],
              [0.3, "rgb(255 255 255 / 0.06)"],
              [0.72, "rgb(10 40 30 / 0)"],
              [1, "rgb(10 40 30 / 0.42)"],
            ]}
          />
          <Shade
            id={`${id}-neck`}
            flat
            stops={[
              [0, "#3f8067"],
              [0.45, "#2c5a47"],
              [1, "#1e4032"],
            ]}
          />
          <Shade
            id={`${id}-foot`}
            flat
            stops={[
              [0, "#58a583"],
              [0.35, "#6ab997"],
              [0.7, "#549f80"],
              [1, "#316651"],
            ]}
          />
          <Shade
            id={`${id}-brass`}
            stops={[
              [0, "#ffd84a"],
              [0.5, "#f3a92b"],
              [1, "#b46d16"],
            ]}
          />
          <Shade
            id={`${id}-glass`}
            stops={[
              [0, "#2b312e"],
              [0.17, "#262c29"],
              [0.24, "#141a17"],
              [1, "#070a08"],
            ]}
          />
          <radialGradient id={`${id}-shadow`}>
            <stop offset="0" stopColor="rgb(56 74 70 / 0.42)" />
            <stop offset="0.55" stopColor="rgb(56 74 70 / 0.3)" />
            <stop offset="1" stopColor="rgb(56 74 70 / 0)" />
          </radialGradient>
          <radialGradient id={`${id}-lamp`}>
            <stop offset="0" stopColor="#ffb648" />
            <stop offset="1" stopColor="#ffb648" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-day`}>
            <stop offset="0" stopColor={fit.pool} />
            <stop offset="1" stopColor={fit.pool} stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${id}-window`}>
            <rect x="-37.5" y="-21.4" width="75" height="42.8" rx="18" />
          </clipPath>
        </defs>

        <g transform={`translate(0 ${fit.down}) scale(${fit.size})`}>
          <ellipse
            cx={turn * 1.2}
            cy="72"
            rx="104"
            ry="27"
            fill={url("day")}
            opacity={p.day * 0.85}
          />
          <ellipse
            cx={turn * 1.2}
            cy="70"
            rx="104"
            ry="30"
            fill={url("lamp")}
            opacity={(1 - p.day) * 0.34 * p.glow}
          />
          <ellipse cx="60" cy="51" rx="42" ry="10" fill={url("shadow")} opacity={p.day} />
          <ellipse cx="0" cy="59" rx="43" ry="15" fill={url("shadow")} />

          <g className={s.dark}>
            <path d="M-30.2 53V58C-30 74 30 74 30.2 58V53Z" fill="#2c5c48" />
            <path d="M-30.2 53V56.5C-30 72 30 72 30.2 56.5V53Z" fill={url("foot")} />
            <ellipse cy="53.5" rx="30.2" ry="8.6" fill={url("foot")} />
            <path
              d="M-6 20C-6.4 31-4 34-4.6 40-5 45-9 47.5-13 49-6 53 6 53 13 49 9 47.5 5 45 4.6 40 4 34 6.4 31 6 20Z"
              fill={url("neck")}
            />
          </g>

          <g
            className={s.move}
            style={{
              transform: `translate(${p.yaw * 6}px, ${-7.3 + p.pitch * 6}px) rotate(${-p.roll * 75}deg)`,
            }}
          >
            <g className={s.dark}>
              <rect x="-51.8" y="-6" width="9" height="13" rx="2.4" fill={url("brass")} />
              <rect x="42.8" y="-6" width="9" height="13" rx="2.4" fill={url("brass")} />
              <path
                className={s.move}
                style={{ transform: `scaleY(${p.handle})` }}
                d="M-49.6 0A49.6 49.6 0 0 1 49.6 0"
                fill="none"
                stroke={url("brass")}
                strokeWidth="4.8"
                strokeLinecap="round"
              />
              <rect x="-47.3" y="-31.7" width="94.6" height="63.4" rx="24" fill={url("head")} />
              <rect x="-47.3" y="-31.7" width="94.6" height="63.4" rx="24" fill={url("side")} />
            </g>
            <g
              className={s.move}
              style={{ transform: `translate(${turn}px, ${1.2 + p.pitch * 14}px)` }}
            >
              <g transform={`scale(${1 - Math.abs(turn) * 0.006} 1) skewY(${turn * -0.28})`}>
                <rect
                  x="-37.5"
                  y="-21.4"
                  width="75"
                  height="42.8"
                  rx="18"
                  fill={url("glass")}
                  stroke="#2f6350"
                  strokeWidth="0.8"
                />
                <g clipPath={url("window")}>
                  {[-13.7, 13.7].map((x) => (
                    <g key={x} transform={`translate(${x + p.lookX * 90} -1)`}>
                      <circle r="19" fill={url("lamp")} opacity="0.34" />
                      <path className={s.look} d={outline(eye, Math.sign(x), 98)} fill="#ffdf96" />
                    </g>
                  ))}
                  <g fill="#ffdf96" className={s.look} opacity={p.voice}>
                    {[1.6, 4, 5.4, 3, 2].map((h, i) => (
                      <rect
                        key={h}
                        x={i * 4.2 - 9.4}
                        y={12.5 - h / 2}
                        width="2"
                        height={h}
                        rx="1"
                      />
                    ))}
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
