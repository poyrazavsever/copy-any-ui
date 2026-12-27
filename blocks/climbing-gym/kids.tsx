"use client";

import { type CSSProperties, useMemo, useState } from "react";
import { type Ends, poseOf, standing } from "./body";
import s from "./climbing-gym.module.css";
import { Figure } from "./figure";
import { ROW, SHAPES, type Shape } from "./routes";

const LOW = 85;
const HIGH = 150;
/** The figure is 318 units tall with its arms down; the kids' wall shows 235 centimetres. */
const TALL = 318;
const VIEW = 235;

const GROUPS = [
  {
    to: 104,
    name: "Floor Crew",
    text: "Saturday, 9:00 to 9:45, with one grown-up each",
    price: 7,
    colour: "lime",
  },
  {
    to: 124,
    name: "Small Hands",
    text: "Saturday, 10:00 to 11:00, eight children to a coach",
    price: 10,
    colour: "blue",
  },
  {
    to: 999,
    name: "After School",
    text: "Wednesday, 16:00 to 17:15, grown-ups have to wait outside",
    price: 12,
    colour: "melon",
  },
] as const;

/** x in percent, height in centimetres, shape, size in centimetres */
const HOLDS: [number, number, Shape, number][] = [
  [30, 62, "jug", 34],
  [70, 78, "bucket", 36],
  [20, 98, "twins", 32],
  [78, 116, "ripple", 34],
  [33, 132, "bucket", 36],
  [66, 148, "jug", 34],
  [24, 166, "ripple", 34],
  [74, 180, "pocket", 34],
  [40, 200, "jug", 34],
];

/** Fingertips with straight arms, on tiptoe. */
export const reachOf = (height: number) => Math.round(height * 1.2);

function reaching() {
  const { body, ends } = standing(170, 420);
  const up: Ends = [
    { x: 122, y: body.chest.y - 132 },
    { x: 218, y: body.chest.y - 132 },
    ends[2],
    ends[3],
  ];
  return poseOf(body, up, 1);
}

export function Kids() {
  const [height, setHeight] = useState(112);
  const pose = useMemo(reaching, []);
  const group = GROUPS.find((one) => height <= one.to) ?? GROUPS[2];
  const reach = reachOf(height);
  const can = HOLDS.filter((hold) => hold[1] <= reach).length;
  return (
    <section className={s.kids} id="kids" aria-labelledby="kids-title">
      <div className={s.kidsText}>
        <h2 id="kids-title">How tall is the small one?</h2>
        <label className={s.height} htmlFor="height">
          <strong>{height}</strong>
          <span>cm, shoes off</span>
        </label>
        <input
          id="height"
          type="range"
          min={LOW}
          max={HIGH}
          value={height}
          style={{ "--at": (height - LOW) / (HIGH - LOW) } as CSSProperties}
          onChange={(e) => setHeight(Number(e.target.value))}
        />
        <div className={s.group} aria-live="polite">
          <h3>{group.name}</h3>
          <p>{group.text}</p>
          <p>
            <strong>£{group.price}</strong> a session, shoes included. {can} of {HOLDS.length} holds
            in reach from the floor.
          </p>
        </div>
      </div>
      <div className={s.kidsWall} aria-hidden="true">
        {HOLDS.map(([x, y, shape, size]) => (
          <span
            key={y}
            className={s.kidHold}
            data-off={y > reach ? "" : undefined}
            style={
              {
                "--left": `${x}%`,
                "--up": `${(y / VIEW) * 100}%`,
                "--size": `${(size / VIEW) * 100}cqh`,
                "--cx": SHAPES[shape].column,
                "--cy": ROW[group.colour],
              } as CSSProperties
            }
          >
            <i />
            <b />
          </span>
        ))}
        <svg
          viewBox="0 0 340 422"
          aria-hidden="true"
          style={
            {
              height: `${(422 / TALL) * (HIGH / VIEW) * 100}%`,
              "--grow": height / HIGH,
            } as CSSProperties
          }
        >
          <Figure pose={pose} />
        </svg>
      </div>
    </section>
  );
}
