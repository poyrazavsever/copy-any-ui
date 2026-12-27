"use client";

import { useEffect, useRef } from "react";
import s from "./bike-workshop.module.css";
import { hole, PITCH, pitchRadius, sprocket, TURN } from "./drive";
import { jobs, pounds } from "./shop";

const art = jobs.map((job, i) => {
  const r = pitchRadius(job.teeth);
  const cut = r - 15;
  const holes = job.teeth < 20 ? 0 : 5 + (i % 2);
  let d = sprocket(job.teeth) + hole(job.teeth < 28 ? 9 : 12);
  for (let k = 0; k < holes; k++) {
    const a = (k * TURN) / holes;
    const size = Math.min(cut * 0.34, ((cut * 0.68 * TURN) / holes) * 0.36);
    d += hole(size, Math.cos(a) * cut * 0.68, Math.sin(a) * cut * 0.68);
  }
  return { d, box: r + 5, r };
});

/** Seven sprockets on one chain. The chain moves with the page, every sprocket turns at its own rate. */
export function Prices() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const box = list.current;
    if (!box) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const cogs = [...box.querySelectorAll<SVGElement>("[data-cog]")];
    const chain = box.querySelector<HTMLElement>("[data-run]");
    let at: number[] = [];
    let mm = 1;
    let upright = false;
    let frame = 0;
    let shown = Number.NaN;
    let near = false;

    const measure = () => {
      const r = box.getBoundingClientRect();
      mm = Number.parseFloat(getComputedStyle(box).getPropertyValue("--mm")) || 1;
      upright = getComputedStyle(box).getPropertyValue("--upright").trim() === "1";
      at = cogs.map((c) => {
        const q = (c.parentElement as HTMLElement).getBoundingClientRect();
        return ((upright ? q.top + q.height / 2 - r.top : q.left + q.width / 2 - r.left) /
          mm) as number;
      });
      shown = Number.NaN;
      ask();
    };
    const draw = () => {
      const goal = calm.matches ? 0 : ((innerHeight - box.getBoundingClientRect().top) * 0.42) / mm;
      if (Number.isNaN(shown)) shown = goal;
      shown += (goal - shown) * 0.16;
      if (Math.abs(goal - shown) < 0.1) shown = goal;
      const tile = PITCH * 2;
      if (chain)
        chain.style.transform = `translate${upright ? "Y" : "X"}(${(((shown % tile) + tile) % tile) * mm}px)`;
      cogs.forEach((c, i) => {
        // The next roller past the middle of the sprocket decides where its valley has to be.
        const past = (((shown - at[i]) % PITCH) + PITCH) % PITCH;
        const turns = Math.floor((shown - at[i]) / PITCH);
        const step = TURN / jobs[i].teeth;
        c.style.transform = `rotate(${(upright ? Math.PI : Math.PI / 2) - (past / PITCH) * step - turns * step}rad)`;
      });
      frame = near && shown !== goal ? requestAnimationFrame(draw) : 0;
    };
    const ask = () => {
      if (!frame && near) frame = requestAnimationFrame(draw);
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        ask();
      },
      { rootMargin: "120px" },
    );
    const size = new ResizeObserver(measure);
    seen.observe(box);
    size.observe(box);
    addEventListener("scroll", ask, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      size.disconnect();
      removeEventListener("scroll", ask);
    };
  }, []);

  return (
    <ol className={s.jobs} ref={list}>
      {jobs.map((job, i) => (
        <li key={job.name} style={{ "--teeth": job.teeth } as React.CSSProperties}>
          <div
            className={s.jobCog}
            style={{ "--box": art[i].box, "--r": art[i].r } as React.CSSProperties}
          >
            <svg
              data-cog
              viewBox={`${-art[i].box} ${-art[i].box} ${art[i].box * 2} ${art[i].box * 2}`}
              aria-hidden="true"
              style={{ transform: "rotate(90deg)" }}
            >
              <path d={art[i].d} fillRule="evenodd" />
            </svg>
          </div>
          <h3>{job.name}</h3>
          <p className={s.jobPrice}>
            {pounds(job.price)}
            {job.plus && <small> {job.plus}</small>}
          </p>
          <p className={s.jobText}>{job.text}</p>
        </li>
      ))}
      <li className={s.run} aria-hidden="true">
        <i data-run />
      </li>
    </ol>
  );
}
