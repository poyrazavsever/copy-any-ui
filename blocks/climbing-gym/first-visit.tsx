import type { CSSProperties } from "react";
import { type Body, type Ends, poseOf, settle, standing } from "./body";
import s from "./climbing-gym.module.css";
import { Figure, shadowOf } from "./figure";
import { gripPoint, type Hold, ROW, SHAPES } from "./routes";

const FLOOR = 420;
const MID = 170;

function hello() {
  const { body, ends } = standing(MID, FLOOR);
  ends[1] = { x: MID + 108, y: body.chest.y - 82 };
  return poseOf(body, ends, 1);
}

function falling() {
  const body: Body = { hip: { x: MID - 4, y: FLOOR - 62 }, chest: { x: MID + 2, y: FLOOR - 146 } };
  const ends: Ends = [
    { x: MID - 104, y: FLOOR - 208 },
    { x: MID + 110, y: FLOOR - 200 },
    { x: MID - 62, y: FLOOR - 4 },
    { x: MID + 60, y: FLOOR - 4 },
  ];
  return poseOf(body, ends, 0.25);
}

const HOLDS: Hold[] = [
  [106, 108, "jug", 104, -6],
  [226, 62, "bucket", 112, 4],
  [100, 344, "chip", 100, 0],
  [232, 300, "twins", 92, 6],
];

function climbing() {
  const ends = HOLDS.map((hold, limb) => gripPoint(hold, limb)) as Ends;
  return poseOf(settle(ends).body, ends);
}

function sitting() {
  const body: Body = { hip: { x: MID, y: FLOOR - 24 }, chest: { x: MID, y: FLOOR - 110 } };
  const ends: Ends = [
    { x: MID - 84, y: FLOOR - 6 },
    { x: MID + 84, y: FLOOR - 6 },
    { x: MID - 50, y: FLOOR - 6 },
    { x: MID + 50, y: FLOOR - 6 },
  ];
  return poseOf(body, ends);
}

const STEPS = [
  {
    title: "Say hello",
    text: "Sign one form, borrow shoes a size too small. Ten minutes, and you never do it again.",
    pose: hello(),
  },
  {
    title: "Learn to fall",
    text: "Bent knees, arms in front, roll back. We practise from a metre up until it is boring.",
    pose: falling(),
  },
  {
    title: "Follow one colour",
    text: "Start with both hands on the lowest pair. You are done when both hands hold the top one.",
    pose: climbing(),
    holds: HOLDS,
  },
  {
    title: "Sit down",
    text: "Rest longer than you climb. Tea is at the back and somebody will tell you what to try.",
    pose: sitting(),
  },
];

export function FirstVisit() {
  return (
    <section className={s.first} id="first" aria-labelledby="first-title">
      <h2 id="first-title">Never done this? Good, come on a weekday morning</h2>
      <ol>
        {STEPS.map(({ title, text, pose, holds }) => {
          const cast = shadowOf(pose);
          return (
            <li key={title}>
              <div className={s.pose} aria-hidden="true">
                {holds?.map(([x, y, shape, size, turn]) => (
                  <span
                    key={x}
                    className={s.hold}
                    style={
                      {
                        "--x": x,
                        "--y": y,
                        "--s": size,
                        "--r": `${turn}deg`,
                        "--cx": SHAPES[shape].column,
                        "--cy": ROW.blue,
                      } as CSSProperties
                    }
                  >
                    <i />
                    <b />
                  </span>
                ))}
                <svg className={s.shadow} viewBox="0 0 340 430" aria-hidden="true">
                  <path d={cast.limbs} strokeWidth="20" />
                  <path d={cast.trunk} strokeWidth="56" />
                  <path d={cast.head} strokeWidth="38" />
                </svg>
                <svg className={s.figure} viewBox="0 0 340 430" aria-hidden="true">
                  <Figure pose={pose} />
                </svg>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
