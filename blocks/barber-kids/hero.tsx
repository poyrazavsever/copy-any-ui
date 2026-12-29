"use client";

import { type CSSProperties, useState } from "react";
import s from "./barber-kids.module.css";
import { ChairIcon, CutIcon } from "./drawings";
import { CHAIRS, type ChairId, CUTS, type CutId, PRICE } from "./menu";
import { useShop } from "./shop";

/** Where each piece of hair starts, where it lands on the rug, how it lies there, when it lets go. */
const PIECES = [
  { x: 214, y: 176, tx: 118, ty: 742, r: -200, size: 1.05, wait: 0 },
  { x: 428, y: 190, tx: 520, ty: 746, r: 220, size: 1, wait: 60 },
  { x: 248, y: 118, tx: 176, ty: 764, r: 160, size: 0.8, wait: 110 },
  { x: 390, y: 112, tx: 452, ty: 766, r: -150, size: 0.9, wait: 90 },
  { x: 318, y: 92, tx: 250, ty: 768, r: 330, size: 0.75, wait: 190 },
  { x: 226, y: 290, tx: 84, ty: 756, r: -340, size: 0.7, wait: 40 },
  { x: 416, y: 296, tx: 560, ty: 752, r: 190, size: 0.75, wait: 150 },
  { x: 350, y: 300, tx: 372, ty: 768, r: -210, size: 0.95, wait: 220 },
];

type Move = { count: number; kind: "still" | "snip" | "chair"; from: CutId };

function Stage({ chair, cut, move }: { chair: ChairId; cut: CutId; move: Move }) {
  return (
    <svg className={s.stage} viewBox="20 30 600 770" aria-hidden="true">
      <ellipse cx={320} cy={752} rx={298} ry={38} className={s.rug} />
      {/* A new key starts the motion again from the beginning, so it can always be interrupted. */}
      <g key={move.count} data-move={move.kind}>
        <g className={s.rock}>
          <use href="#ck-head" transform="translate(320 225)" />
          <use href="#ck-cape" />
          <g transform="translate(320 225)">
            {move.kind === "snip" && <use href={`#ck-${move.from}`} className={s.oldHair} />}
            <use href={`#ck-${cut}`} className={s.newHair} />
          </g>
          <use href="#ck-post" />
          <use href={`#ck-${chair}`} className={s.newChair} />
        </g>
        {PIECES.map((p) => (
          <g
            key={p.wait}
            className={s.piece}
            style={
              {
                "--x": `${p.x}px`,
                "--y": `${p.y}px`,
                "--tx": `${p.tx}px`,
                "--ty": `${p.ty}px`,
                "--r": `${p.r}deg`,
                "--size": p.size,
                "--wait": `${p.wait + 200}ms`,
              } as CSSProperties
            }
          >
            <use href="#ck-lock" />
          </g>
        ))}
        {move.kind === "snip" && (
          <g className={s.scissors}>
            <use href="#ck-blade" className={s.blade} />
            <g transform="scale(1 -1)">
              <use href="#ck-blade" className={s.blade} />
            </g>
            <circle r={6} className={s.screw} />
          </g>
        )}
      </g>
    </svg>
  );
}

export function Hero() {
  const { kids, change } = useShop();
  const { chair, cut } = kids[0];
  const [move, setMove] = useState<Move>({ count: 0, kind: "still", from: cut });

  const pickCut = (next: CutId) => {
    setMove((m) => ({ count: m.count + 1, kind: "snip", from: cut }));
    change(0, { cut: next });
  };
  const pickChair = (next: ChairId) => {
    setMove((m) => ({ count: m.count + 1, kind: "chair", from: cut }));
    change(0, { chair: next });
  };
  const nextCut = CUTS[(CUTS.findIndex((c) => c.id === cut) + 1) % CUTS.length];

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.play}>
        <h1 id="hero-title">
          <span>Pick a chair.</span> <span>Pick a cut.</span>
        </h1>
        <button
          type="button"
          className={s.sitter}
          onClick={() => pickCut(nextCut.id)}
          aria-label={`Snip, and try ${nextCut.name.toLowerCase()} next`}
        >
          <Stage chair={chair} cut={cut} move={move} />
        </button>
        <fieldset className={s.chairs}>
          <legend className={s.srOnly}>Chair</legend>
          {CHAIRS.map((c) => (
            <label key={c.id}>
              <input
                type="radio"
                name="hero-chair"
                checked={chair === c.id}
                onChange={() => pickChair(c.id)}
              />
              <ChairIcon chair={c.id} />
              <b>{c.name}</b>
            </label>
          ))}
        </fieldset>
        <fieldset className={s.cuts}>
          <legend className={s.srOnly}>Cut</legend>
          {CUTS.map((c) => (
            <label key={c.id}>
              <input
                type="radio"
                name="hero-cut"
                checked={cut === c.id}
                onChange={() => pickCut(c.id)}
              />
              <CutIcon cut={c.id} />
              <span>
                <b>
                  <span className={s.the}>The </span>
                  {c.id}
                </b>
                <small>{c.note}</small>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className={s.strip}>
        <a className={s.button} href="#book">
          Book the {chair} and the {cut}
        </a>
        <p>
          <b>£{PRICE}, twenty minutes</b> Children’s barber, ages 1 to 12
        </p>
        <p>
          <b>Tuesday to Sunday, 9:00 to 17:30</b> 5 Pipit Street, Dunmallow
        </p>
      </div>
    </section>
  );
}
