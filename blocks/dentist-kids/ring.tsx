"use client";

import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import s from "./dentist-kids.module.css";
import type { Mouth } from "./geometry";
import { TEETH, type ToothState } from "./teeth";

/** Puts the brush at `part` (0 to 1) of its way around the mouth. */
export function placeBrush(brush: Element | null | undefined, mouth: Mouth, part: number) {
  const steps = mouth.way.length - 1;
  const spot = Math.max(0, Math.min(1, part)) * steps;
  const i = Math.min(steps - 1, Math.floor(spot));
  const [x, y, turn] = mouth.way[i].map((v, k) => v + (mouth.way[i + 1][k] - v) * (spot - i));
  brush?.setAttribute(
    "transform",
    `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(2)}) scale(${mouth.brush})`,
  );
}

/** A toothbrush from the side. The middle of the bristles is at 0, 0 and the handle trails behind. */
export function BrushShape() {
  return (
    <>
      <path
        d="M-40 14V-20q0-6 5-6h6q5 0 5 6 0-6 5-6h7q5 0 5 6 0-6 5-6h7q5 0 5 6 0-6 5-6h7q5 0 5 6 0-6 5-6h6q5 0 5 6V14Z"
        fill="#c9f5fa"
      />
      <path d="M-40 14V-4H39V14Z" fill="#6fd3e2" />
      <path
        d="M46 10H-62C-92 10-104 20-134 20H-262a15 15 0 0 0 0 30H-128C-98 50-92 32-62 32H46a11 11 0 0 0 0-22Z"
        fill="#1795ad"
      />
      <path d="M-262 28h108a7 7 0 0 1 0 14h-108a7 7 0 0 1 0-14Z" fill="#fff" />
    </>
  );
}

type RingProps = {
  mouth: Mouth;
  className: string;
  states?: ToothState[];
  /** How many teeth are brushed already; the others wait in a duller white. */
  shone?: number | null;
  picked?: number | null;
  focus?: number;
  onPick?: (index: number) => void;
  children: ReactNode;
};

export function Ring(props: RingProps) {
  const { mouth, className, states, shone = null, picked, focus = 0, onPick, children } = props;
  const [x, y, turn] = mouth.way[0];

  const walk = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step || !onPick) return;
    event.preventDefault();
    const next = (focus + step + 20) % 20;
    event.currentTarget.querySelectorAll("button")[next]?.focus();
    onPick(next);
  };

  const teeth = mouth.teeth.map((place, i) => {
    const { name, number } = TEETH[i];
    const look = {
      left: `${place.left}%`,
      top: `${place.top}%`,
      width: `${place.width}%`,
      height: `${place.height}%`,
      "--turn": `${place.turn}deg`,
      "--middle": `${place.middle}%`,
    } as CSSProperties;
    const data = {
      "data-state": states?.[i] ?? "here",
      "data-shone": shone !== null && i < shone ? "" : undefined,
      "data-dull": shone !== null && i >= shone ? "" : undefined,
    };
    const drawing = (
      <>
        <svg viewBox={place.box} aria-hidden="true">
          <path className={s.empty} d={place.path} />
          <path className={s.crown} d={place.path} />
        </svg>
        <span className={s.number} aria-hidden="true">
          {number}
        </span>
        <svg className={s.star} viewBox="-12 -12 24 24" aria-hidden="true">
          <path d="M0-12Q1.600-1.600 12 0 1.600 1.600 0 12-1.600 1.600-12 0-1.600-1.600 0-12Z" />
        </svg>
      </>
    );
    return onPick ? (
      <button
        key={number}
        type="button"
        className={s.tooth}
        style={look}
        tabIndex={i === focus ? 0 : -1}
        aria-pressed={i === picked}
        aria-label={`Tooth ${number}, ${name}`}
        onClick={() => onPick(i)}
        {...data}
      >
        {drawing}
      </button>
    ) : (
      <span key={number} className={s.tooth} style={look} {...data}>
        {drawing}
      </span>
    );
  });

  return (
    <div
      className={`${s.ring} ${className}`}
      style={{ aspectRatio: `${mouth.width} / ${mouth.height}` }}
    >
      <svg className={s.layer} viewBox={`0 0 ${mouth.width} ${mouth.height}`} aria-hidden="true">
        <path className={s.throat} d={mouth.outer} />
      </svg>
      {onPick ? (
        // biome-ignore lint/a11y/useSemanticElements: a fieldset would not add anything to this group
        <div
          role="group"
          aria-label="The twenty milk teeth. Use the arrow keys to walk around."
          onKeyDown={walk}
        >
          {teeth}
        </div>
      ) : (
        <div aria-hidden="true">{teeth}</div>
      )}
      <svg className={s.layer} viewBox={`0 0 ${mouth.width} ${mouth.height}`} aria-hidden="true">
        <path className={s.gum} d={mouth.gum} fillRule="evenodd" />
        <g data-brush="" transform={`translate(${x} ${y}) rotate(${turn}) scale(${mouth.brush})`}>
          <BrushShape />
        </g>
      </svg>
      <div className={s.inside}>{children}</div>
    </div>
  );
}
