"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { jobs } from "./data";
import s from "./plumber.module.css";

export function Jobs() {
  const list = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const go = (dir: number) => {
    const el = list.current;
    const step = (el?.children[1] as HTMLElement | undefined)?.offsetLeft ?? 0;
    const first = (el?.children[0] as HTMLElement | undefined)?.offsetLeft ?? 0;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollBy({ left: dir * (step - first), behavior: smooth ? "smooth" : "instant" });
  };
  return (
    <div className={s.jobs}>
      <ul
        ref={list}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling strip has to be reachable by keyboard
        tabIndex={0}
        aria-label="Recent jobs"
        onScroll={(e) => {
          const el = e.currentTarget;
          setEdge({
            start: el.scrollLeft < 8,
            end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8,
          });
        }}
      >
        {jobs.map((j) => (
          <li key={j.id}>
            {/* biome-ignore lint/performance/noImgElement: pre-sized webp */}
            <img
              src={`/blocks/plumber/${j.id}.webp`}
              alt=""
              width={840}
              height={630}
              loading="lazy"
            />
            <h3>{j.name}</h3>
            <p>{j.where}</p>
          </li>
        ))}
      </ul>
      <div className={s.arrows}>
        <button type="button" aria-label="Earlier job" disabled={edge.start} onClick={() => go(-1)}>
          <ArrowLeft aria-hidden />
        </button>
        <button type="button" aria-label="Next job" disabled={edge.end} onClick={() => go(1)}>
          <ArrowRight aria-hidden />
        </button>
      </div>
    </div>
  );
}
