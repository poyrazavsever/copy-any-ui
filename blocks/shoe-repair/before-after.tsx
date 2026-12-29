"use client";

import { MoveHorizontal } from "lucide-react";
import { type CSSProperties, useState } from "react";
import s from "./shoe-repair.module.css";

const OX = "#80172a";
const SHADE = "#671021";
const DEEP = "#4d0a17";
const TAN = "#cf9156";
const OLD = "#a07755";
/** Puts the torn end on the left, where the slider shows the state before. */
const MIRROR = "matrix(-1 0 0 1 900 0)";

function RearShoe({ x, worn, flip }: { x: number; worn: boolean; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 0) scale(${flip ? -1 : 1} 1)`}>
      <g transform={worn ? "rotate(-7 86 470)" : undefined}>
        <path d="M-62 92C-56 190-98 270-94 384H94C98 270 56 190 62 92Q0 112-62 92Z" fill={OX} />
        <path d="M62 92C56 190 98 270 94 384H40C52 270 30 190 34 101Z" fill={SHADE} />
        <path d="M-13 103H13L17 384H-17Z" fill={DEEP} />
        <path d="M-62 92Q0 112 62 92L61 108Q0 128-61 108Z" fill={DEEP} />
        <path d="M-100 380H100V400H-100Z" fill="#3f1c17" />
        <path
          d={worn ? "M-88 400H88L86 470L-87 449Z" : "M-88 400H88L86 470H-86Z"}
          fill={worn ? OLD : "#25262e"}
        />
        {!worn && <path d="M-87 424H87" stroke="#565968" strokeWidth="3" />}
      </g>
    </g>
  );
}

function Heels({ worn }: { worn: boolean }) {
  return (
    <>
      <path d="M0 470H900V560H0Z" className={worn ? s.floorOld : s.floorNew} />
      <RearShoe x={312} worn={worn} />
      <RearShoe x={588} worn={worn} flip />
    </>
  );
}

function Toe({ worn }: { worn: boolean }) {
  return (
    <>
      {worn && <path d="M196 360L206 470C300 420 380 392 520 388V350Z" fill="#2a060d" />}
      <path
        d="M186 366C160 262 262 222 384 200C530 172 630 110 676 -10H900V388H440C330 388 240 384 186 366Z"
        fill={OX}
      />
      <path
        d="M226 284C268 252 340 246 420 230"
        stroke="#b84a5b"
        strokeWidth="13"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M452 386C510 325 620 210 704 -10" stroke={DEEP} strokeWidth="4" fill="none" />
      {worn ? (
        <path
          d="M900 384H480C380 388 290 414 200 466C196 482 202 494 216 500C300 452 390 428 480 428H900Z"
          fill={OLD}
        />
      ) : (
        <>
          <path
            d="M900 384H440C330 384 240 380 178 354C166 368 168 384 182 392C240 420 330 428 440 428H900Z"
            fill={TAN}
          />
          <path
            d="M186 374C246 400 334 402 440 402H900"
            stroke="#ffffff"
            strokeWidth="5"
            strokeDasharray="16 10"
            fill="none"
          />
        </>
      )}
    </>
  );
}

function Bag({ worn }: { worn: boolean }) {
  return (
    <>
      <path
        d={
          worn
            ? "M330 268C330 70 500 50 580 128C616 164 640 200 694 214"
            : "M330 268C330 40 570 40 570 268"
        }
        transform={MIRROR}
        stroke={DEEP}
        strokeWidth="28"
        fill="none"
      />
      <path d="M236 236H664L700 500H200Z" fill={OX} />
      <path d="M610 236H664L700 500H630Z" fill={SHADE} />
      <path d="M236 236H664L674 310H226Z" fill={SHADE} />
      <g transform={MIRROR}>
        <path d="M306 236H354V330L330 352L306 330Z" fill={TAN} />
        <path d="M314 250V324M346 250V324" stroke="#fff" strokeWidth="4" strokeDasharray="9 6" />
        {worn ? (
          <>
            <path d="M546 236H594V268L584 282L574 270L562 288L546 276Z" fill={OLD} />
            <path
              d="M554 312V330M586 312V330"
              stroke="#d8bfae"
              strokeWidth="4"
              strokeDasharray="4 7"
            />
          </>
        ) : (
          <>
            <path d="M546 236H594V330L570 352L546 330Z" fill={TAN} />
            <path
              d="M554 250V324M586 250V324"
              stroke="#fff"
              strokeWidth="4"
              strokeDasharray="9 6"
            />
          </>
        )}
      </g>
    </>
  );
}

const REPAIRS = [
  {
    id: "heels",
    name: "Heels worn to a slant",
    work: "Levelled, new rubber heels. £14, done the same morning.",
    before: "Two shoes from behind, tilting on slanted heels",
    after: "The same shoes standing straight on new heels",
    Draw: Heels,
  },
  {
    id: "toe",
    name: "A sole that talks",
    work: "Glued, pressed, then the welt sewn again in linen. £18, ready next day.",
    before: "A shoe with the sole hanging open at the toe",
    after: "The same shoe with the sole closed and stitched",
    Draw: Toe,
  },
  {
    id: "bag",
    name: "A handle that let go",
    work: "New leather tab, sewn by hand. £16, ready next day.",
    before: "A handbag with one end of the handle torn off",
    after: "The same handbag with both ends sewn on",
    Draw: Bag,
  },
];

export function BeforeAfter() {
  const [at, setAt] = useState(0);
  const [split, setSplit] = useState(50);
  const { Draw, before, after, name } = REPAIRS[at];

  return (
    <section className={s.repairs} id="repairs" aria-labelledby="repairs-title">
      <div className={s.repairsText}>
        <h2 id="repairs-title">Came in like this, went home like that</h2>
        <ul>
          {REPAIRS.map((repair, i) => (
            <li key={repair.id}>
              <button type="button" aria-pressed={at === i} onClick={() => setAt(i)}>
                <b>{repair.name}</b>
                <span>{repair.work}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.compare} style={{ "--split": split / 100 } as CSSProperties}>
        <svg
          viewBox="0 0 900 560"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label={`After: ${after}`}
        >
          <Draw worn={false} />
        </svg>
        <div className={s.old}>
          <svg
            viewBox="0 0 900 560"
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label={`Before: ${before}`}
          >
            <Draw worn />
          </svg>
        </div>
        <span className={s.tagOld}>Before</span>
        <span className={s.tagNew}>After</span>
        <span className={s.handle} aria-hidden="true">
          <i>
            <MoveHorizontal size={22} />
          </i>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(event) => setSplit(Number(event.target.value))}
          aria-label={`${name}: slide between before and after`}
          aria-valuetext={`${split}% before, ${100 - split}% after`}
        />
      </div>
    </section>
  );
}
