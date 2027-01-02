"use client";

import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { type Build, builds } from "./bond";
import styles from "./building-hero.module.css";
import type { Job } from "./jobs";
import { parts } from "./parts";

/** The page opens on a wall that stands up to here; the last courses follow at once. */
const OPENS_AT = 29;
/** Seconds: a whole wall, the same wall taken down, and the fall of one brick. */
const LAY = 2.5;
const CLEAR = 0.5;
const FALL = 0.3;
const DROP = 46;

/** Parts that only fade, because they stand there before the work begins. */
const still = new Set(["house", "bungalow", "tree"]);

const Pieces = memo(function Pieces({ build }: { build: Build }) {
  return (
    <>
      {build.parts.map((p) => (
        <g key={p.name} className={p.at > OPENS_AT ? styles.later : undefined}>
          {parts[p.name]}
        </g>
      ))}
      {build.bricks.map((b) => (
        <path
          key={b.d}
          className={
            b.at > OPENS_AT ? `${styles[`tone${b.tone}`]} ${styles.later}` : styles[`tone${b.tone}`]
          }
          d={b.d}
        />
      ))}
    </>
  );
});

export function Wall({ job }: { job: Job }) {
  const [shown, setShown] = useState(job);
  const group = useRef<SVGGElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  /** How many courses are up. It runs both ways, so a new choice can interrupt at any time. */
  const level = useRef(OPENS_AT);
  const build = builds[shown.id];

  const paint = useRef((_build: Build, _level: number) => {});
  useLayoutEffect(() => {
    const nodes = [...(group.current?.children ?? [])] as SVGElement[];
    const before = new Float32Array(nodes.length).fill(-1);
    paint.current = (now, courses) => {
      const pieces = [...now.parts, ...now.bricks];
      const fall = (FALL / LAY) * now.end;
      let laid = 0;
      pieces.forEach((piece, i) => {
        const k = Math.min(1, Math.max(0, (courses - piece.at) / fall));
        if (k === 1 && "d" in piece) laid++;
        if (k === before[i]) return;
        before[i] = k;
        const drop = "name" in piece && still.has(piece.name) ? 0 : -DROP * (1 - k) ** 3;
        nodes[i].style.opacity = String(Math.min(1, k * 2.5));
        nodes[i].style.transform = drop ? `translateY(${drop.toFixed(2)}px)` : "none";
      });
      if (counter.current) counter.current.textContent = String(laid);
    };
    paint.current(build, level.current);
  }, [build]);

  useEffect(() => {
    const top = build.end * (1 + FALL / LAY) + 0.01;
    const up = shown === job;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      level.current = builds[job.id].end * 2;
      if (up) paint.current(build, level.current);
      else setShown(job);
      return;
    }
    let frame = 0;
    let last = 0;
    const step = (time: number) => {
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
      last = time;
      level.current += up ? (build.end / LAY) * dt : (-build.end / CLEAR) * dt;
      level.current = Math.min(top, Math.max(0, level.current));
      paint.current(build, level.current);
      if (up && level.current < top) frame = requestAnimationFrame(step);
      if (!up) {
        if (level.current > 0) frame = requestAnimationFrame(step);
        else {
          // the loft starts on a house that is already there
          level.current = job.id === "loft" ? 28 : 0;
          setShown(job);
        }
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [build, shown, job]);

  return (
    <figure className={styles.stage}>
      <svg
        className={styles.wall}
        viewBox="0 0 820 760"
        preserveAspectRatio="xMinYMax meet"
        role="img"
        aria-label={job.picture}
      >
        <g ref={group} transform={`translate(${build.place.x} 760) scale(${build.place.scale})`}>
          <Pieces key={shown.id} build={build} />
        </g>
      </svg>
      <figcaption className={styles.ground} aria-hidden="true">
        <span ref={counter} className={styles.count}>
          {build.bricks.length}
        </span>{" "}
        bricks, {shown.bond}
      </figcaption>
    </figure>
  );
}
