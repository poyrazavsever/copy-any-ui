"use client";

import { useState } from "react";
import { BOARDS, boardFor, suitFor } from "./data";
import { Person, standing } from "./figure";
import s from "./surf-school.module.css";

const at = (i: number) => 250 + i * 88;

export function Finder() {
  const [cm, setCm] = useState(172);
  const [kilos, setKilos] = useState(68);
  const [stood, setStood] = useState(false);
  const pick = boardFor(cm, kilos, stood);
  const board = BOARDS[pick];

  return (
    <section className={s.finder} id="board" aria-labelledby="board-title">
      <div className={s.ask}>
        <h2 id="board-title">Your board is waiting</h2>
        <label>
          <span>
            Height <b>{cm} cm</b>
          </span>
          <input
            type="range"
            min={125}
            max={200}
            value={cm}
            onChange={(e) => setCm(Number(e.target.value))}
          />
        </label>
        <label>
          <span>
            Weight <b>{kilos} kg</b>
          </span>
          <input
            type="range"
            min={28}
            max={120}
            value={kilos}
            onChange={(e) => setKilos(Number(e.target.value))}
          />
        </label>
        <label className={s.check}>
          <input type="checkbox" checked={stood} onChange={(e) => setStood(e.target.checked)} />I
          have stood on a wave before
        </label>
      </div>
      <svg className={s.rack} viewBox="0 0 660 330" aria-hidden="true">
        {[1, 2].map((m) => (
          <g key={m}>
            <path d={`M0 ${312 - m * 100}H660`} className={s.metre} />
            <text x="0" y={306 - m * 100} className={s.metreName}>
              {m} m
            </text>
          </g>
        ))}
        {BOARDS.map((b, i) => (
          <g
            key={b.name}
            transform={`translate(${at(i)} 311)`}
            className={s.stood}
            data-on={i === pick}
          >
            <path d={standing(b.cm)} />
            <path d={`M0 -14V${-b.cm + 16}`} />
          </g>
        ))}
        <g transform="translate(120 311)">
          <Person cm={cm} kilos={kilos} />
        </g>
        <path d="M0 312H660" className={s.ground} />
      </svg>
      <div className={s.result} aria-live="polite">
        <p>
          <b>{board.name}</b>
          Soft board, {board.cm} cm, {board.litres} litres
        </p>
        <p>
          <b>{suitFor(cm, kilos)}</b>
          Wetsuit, 5 mm, with boots and a hood
        </p>
        <p className={s.small}>
          {stood
            ? "Once you can stand, a little less board turns more easily."
            : "For a first wave: about a litre of board for every kilo, and a good bit longer than you."}{" "}
          You try both on in the hut, and we swap what does not fit.
        </p>
      </div>
    </section>
  );
}
