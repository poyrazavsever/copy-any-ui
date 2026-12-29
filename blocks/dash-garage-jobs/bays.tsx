"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { CarDrawing, SHAPES } from "./car";
import s from "./dash-garage-jobs.module.css";
import { brake, type Pose, pullOff, ram, roll, run } from "./drive";
import type { Car } from "./jobs";

const LOW = 12;
const HIGH = 138;
const ARM = 150;
const useBrowserLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Two crossed pairs of arms, one on the other. Their feet slide in as the lift goes up. */
function armsAt(h: number) {
  const each = (h - 6) / 2;
  const w = Math.sqrt(ARM * ARM - each * each) / 2;
  const a = -5;
  const b = a - each;
  const c = b - each;
  return `M${-w} ${a}L${w} ${b}L${-w} ${c}M${w} ${a}L${-w} ${b}L${w} ${c}`;
}

/** Folded flat, the arms are thin enough to lie inside the deck. */
const armWidth = (h: number) => Math.min(9, Math.max(1, (h - LOW) / 2.5));

/** How far the car has left the ground: the pads first have to reach its sills. */
const carAt = (car: Car, h: number) => Math.max(0, h - SHAPES[car.body].sill);

/** Room from the middle of this place to an edge of the whole band, in drawing units. */
function reach(svg: SVGSVGElement, band: HTMLElement) {
  const scale = svg.getScreenCTM()?.a || 1;
  const box = svg.getBoundingClientRect();
  const all = band.getBoundingClientRect();
  const middle = box.left + box.width / 2;
  return { left: (middle - all.left) / scale + 270, right: (all.right - middle) / scale + 270 };
}

type Props = {
  car?: Car;
  leaving: boolean;
  picked: boolean;
  onGone: () => void;
  children: ReactNode;
};

export function Bay({ n, car, leaving, picked, onGone, children }: Props & { n: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const mover = useRef<SVGGElement>(null);
  const arms = useRef<SVGPathElement>(null);
  const deck = useRef<SVGGElement>(null);
  const pose = useRef<Pose>({ x: 0, h: car ? HIGH : LOW });
  const seen = useRef(car?.id);
  const fresh = useRef(true);
  const gone = useRef(onGone);
  // The first drawing stays in the markup; from then on the driving code moves things.
  const first = useRef({ h: pose.current.h, y: car ? -carAt(car, pose.current.h) : 0 });

  useEffect(() => {
    gone.current = onGone;
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: a run starts only when a car comes or goes
  useBrowserLayout(() => {
    if (fresh.current) {
      fresh.current = false;
      return;
    }
    const band = svg.current?.closest<HTMLElement>("[data-band]");
    if (!car || !svg.current || !band) {
      seen.current = car?.id;
      return;
    }
    const p = pose.current;
    const edge = reach(svg.current, band);
    if (seen.current !== car.id) {
      seen.current = car.id;
      p.x = -edge.left;
      p.h = LOW;
    }
    const paint = () => {
      mover.current?.setAttribute("transform", `translate(${p.x} ${-carAt(car, p.h)})`);
      if (mover.current) roll(mover.current, p.x);
      arms.current?.setAttribute("d", armsAt(p.h));
      arms.current?.setAttribute("stroke-width", `${armWidth(p.h)}`);
      deck.current?.setAttribute("transform", `translate(0 ${-p.h})`);
    };
    paint();
    if (leaving)
      return run(
        p,
        [
          { key: "h", to: LOW, ms: (950 * (p.h - LOW)) / (HIGH - LOW), ease: ram },
          { key: "x", to: edge.right, ms: 420 + edge.right * 0.35, ease: pullOff, wait: 80 },
        ],
        paint,
        () => gone.current(),
      );
    return run(
      p,
      [
        { key: "x", to: 0, ms: 700 + edge.left * 0.4, ease: brake, wait: 380 },
        { key: "h", to: HIGH, ms: 1500, ease: ram, wait: 160 },
      ],
      paint,
    );
  }, [car?.id, leaving]);

  return (
    <li className={s.bay} data-leaving={leaving || undefined}>
      <span className={s.numeral} aria-hidden="true">
        {n + 1}
      </span>
      {children}
      <svg
        ref={svg}
        className={s.hallArt}
        viewBox="-300 -326 600 338"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
      >
        <path d="M-92-5H92" className={s.foot} />
        <path
          ref={arms}
          d={armsAt(first.current.h)}
          strokeWidth={armWidth(first.current.h)}
          className={s.arms}
        />
        <g ref={deck} transform={`translate(0 ${-first.current.h})`}>
          <path d="M-86 5H86" className={s.deck} />
        </g>
        {car && (
          <g key={car.id} ref={mover} transform={`translate(0 ${first.current.y})`}>
            <CarDrawing body={car.body} paint={car.paint} picked={picked} />
          </g>
        )}
      </svg>
    </li>
  );
}

export function Space({ car, leaving, picked, onGone, children }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const mover = useRef<SVGGElement>(null);
  const pose = useRef<Pose>({ x: 0, h: 0 });
  const seen = useRef(car?.id);
  const fresh = useRef(true);
  const gone = useRef(onGone);

  useEffect(() => {
    gone.current = onGone;
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: a run starts only when a car comes or goes
  useBrowserLayout(() => {
    if (fresh.current) {
      fresh.current = false;
      return;
    }
    const band = svg.current?.closest<HTMLElement>("[data-band]");
    if (!car || !svg.current || !band) {
      seen.current = car?.id;
      return;
    }
    const p = pose.current;
    const edge = reach(svg.current, band);
    const isNew = seen.current !== car.id;
    if (isNew) {
      seen.current = car.id;
      p.x = -edge.left;
    }
    const paint = () => {
      mover.current?.setAttribute("transform", `translate(${p.x} 0)`);
      if (mover.current) roll(mover.current, p.x);
    };
    paint();
    return leaving
      ? run(
          p,
          [{ key: "x", to: edge.right, ms: 420 + edge.right * 0.16, ease: pullOff }],
          paint,
          () => gone.current(),
        )
      : run(
          p,
          [{ key: "x", to: 0, ms: 700 + edge.left * 0.2, ease: brake, wait: isNew ? 1500 : 0 }],
          paint,
        );
  }, [car?.id, leaving]);

  return (
    <li className={s.space} data-leaving={leaving || undefined} data-empty={!car || undefined}>
      <svg
        ref={svg}
        className={s.yardArt}
        viewBox="-250 -212 500 216"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
      >
        {car && (
          <g key={car.id} ref={mover}>
            <CarDrawing body={car.body} paint={car.paint} picked={picked} />
          </g>
        )}
      </svg>
      {children}
    </li>
  );
}
