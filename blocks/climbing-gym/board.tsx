"use client";

import { useState } from "react";
import s from "./climbing-gym.module.css";
import { HoldPicture } from "./hold-picture";
import type { Colour, Shape } from "./routes";
import { PICK } from "./wall";

const GRADES = ["4", "5", "6A", "6B", "6C", "7A", "7B"] as const;
type Grade = (typeof GRADES)[number];

/** One colour is one band of grades, everywhere in the hall. */
const COLOUR: Record<Grade, Colour> = {
  "4": "lime",
  "5": "lime",
  "6A": "blue",
  "6B": "blue",
  "6C": "melon",
  "7A": "melon",
  "7B": "violet",
};

type Entry = { grade: Grade; name: string; setter: string; shape: Shape; note: string };
type Side = { name: string; up: string; down: string; entries: Entry[] };

const WALLS: Side[] = [
  {
    name: "Front Wall",
    up: "18 May",
    down: "15 June",
    entries: [
      {
        grade: "4",
        name: "Slow Sunday",
        setter: "Ines",
        shape: "jug",
        note: "Big handles, all the way across.",
      },
      {
        grade: "6A",
        name: "Bus Stop",
        setter: "Marek",
        shape: "pocket",
        note: "Two good holds, then one you have to believe in.",
      },
      {
        grade: "6C",
        name: "Wet Paint",
        setter: "Ines",
        shape: "sloper",
        note: "Nothing to hold, so push.",
      },
      {
        grade: "7B",
        name: "Cold Spoon",
        setter: "Tove",
        shape: "pinch",
        note: "Small, far apart and set by someone in a mood.",
      },
    ],
  },
  {
    name: "Long Wall",
    up: "11 May",
    down: "8 June",
    entries: [
      {
        grade: "4",
        name: "Door Handle",
        setter: "Marek",
        shape: "bucket",
        note: "A ladder that forgot it is a ladder.",
      },
      {
        grade: "5",
        name: "Second Tea",
        setter: "Marek",
        shape: "twins",
        note: "Long and kind. A good one to warm up on.",
      },
      {
        grade: "6A",
        name: "Left Shoe",
        setter: "Tove",
        shape: "ripple",
        note: "You will step up with the wrong foot first.",
      },
      {
        grade: "6B",
        name: "Side Street",
        setter: "Ines",
        shape: "banana",
        note: "Lean left, then lean more.",
      },
      {
        grade: "7A",
        name: "Loose Change",
        setter: "Tove",
        shape: "crimp",
        note: "Six tiny edges and one big breath.",
      },
    ],
  },
  {
    name: "The Prow",
    up: "4 May",
    down: "1 June",
    entries: [
      {
        grade: "5",
        name: "Garden Gate",
        setter: "Ines",
        shape: "ripple",
        note: "Swings open half way. Let it.",
      },
      {
        grade: "6B",
        name: "Hat Stand",
        setter: "Marek",
        shape: "pinch",
        note: "Squeeze with everything, knees too.",
      },
      {
        grade: "6C",
        name: "Low Bridge",
        setter: "Tove",
        shape: "bucket",
        note: "Under the edge, then over it. Mind your head.",
      },
      {
        grade: "7A",
        name: "Quiet Please",
        setter: "Ines",
        shape: "sloper",
        note: "Round holds. Move slowly or not at all.",
      },
      {
        grade: "7B",
        name: "Bent Fork",
        setter: "Tove",
        shape: "banana",
        note: "Four moves. Nobody has asked for a fifth.",
      },
    ],
  },
  {
    name: "The Cave",
    up: "27 April",
    down: "25 May",
    entries: [
      {
        grade: "5",
        name: "Upside Tram",
        setter: "Marek",
        shape: "jug",
        note: "Steep, with handles as big as loaves.",
      },
      {
        grade: "6A",
        name: "Wrong Way Up",
        setter: "Ines",
        shape: "twins",
        note: "Hook a heel and it gets easier.",
      },
      {
        grade: "6B",
        name: "Lost Glove",
        setter: "Tove",
        shape: "pocket",
        note: "Two fingers fit. Choose which.",
      },
      {
        grade: "6C",
        name: "Ceiling Fan",
        setter: "Marek",
        shape: "ripple",
        note: "All of it on the roof, all of it shoulders.",
      },
      {
        grade: "7B",
        name: "Night Shift",
        setter: "Tove",
        shape: "crimp",
        note: "Dark corner, dark thoughts, good landing.",
      },
    ],
  },
];

export function Board() {
  const [at, setAt] = useState<[number, number]>([1, 2]);
  const side = WALLS[at[0]];
  const entry = side.entries[at[1]];
  const colour = COLOUR[entry.grade];
  return (
    <section className={s.board} id="routes" aria-labelledby="routes-title">
      <h2 id="routes-title">Nineteen routes and four walls, for now</h2>
      <p className={s.lead}>Every Tuesday one wall comes down and starts again.</p>
      <div className={s.boardGrid}>
        <div className={s.matrix}>
          <div className={s.gradeRow} aria-hidden="true">
            {GRADES.map((grade) => (
              <span key={grade}>{grade}</span>
            ))}
          </div>
          {WALLS.map((wall, w) => (
            <fieldset key={wall.name} className={s.wallRow}>
              <legend>
                <strong>{wall.name}</strong>
                <span>Down {wall.down}</span>
              </legend>
              {wall.entries.map((one, i) => {
                const on = at[0] === w && at[1] === i;
                return (
                  <button
                    key={one.name}
                    type="button"
                    aria-pressed={on}
                    aria-label={`${one.name}, grade ${one.grade}`}
                    style={{ gridColumn: GRADES.indexOf(one.grade) + 1 }}
                    onClick={() => setAt([w, i])}
                  >
                    <HoldPicture shape={one.shape} colour={COLOUR[one.grade]} />
                  </button>
                );
              })}
            </fieldset>
          ))}
        </div>
        <article className={s.ticket} data-colour={colour} aria-live="polite">
          <div className={s.ticketHold} key={entry.name}>
            <HoldPicture shape={entry.shape} colour="white" turn={-6} />
          </div>
          <p className={s.ticketGrade}>{entry.grade}</p>
          <h3>{entry.name}</h3>
          <p className={s.ticketNote}>{entry.note}</p>
          <dl>
            <div>
              <dt>Set by</dt>
              <dd>
                {entry.setter}, {side.up}
              </dd>
            </div>
            <div>
              <dt>{side.name}</dt>
              <dd>until {side.down}</dd>
            </div>
          </dl>
          {at[0] === 0 ? (
            <button
              type="button"
              onClick={() => {
                document.getElementById("wall")?.scrollIntoView();
                window.dispatchEvent(new CustomEvent(PICK, { detail: colour }));
              }}
            >
              Watch it climbed
            </button>
          ) : null}
        </article>
      </div>
    </section>
  );
}
