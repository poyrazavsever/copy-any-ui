"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./portfolio-designer.module.css";
import { JOBS, KINDS, type Kind } from "./work";

/** A row opens where the pointer rests. The row above closes by the same measure, so the pointer never loses its row. */
export function WorkIndex() {
  const [open, setOpen] = useState<string | null>(JOBS[0].id);
  const [kind, setKind] = useState<Kind | "All">("All");
  const wait = useRef(0);

  useEffect(() => {
    function follow() {
      const id = location.hash.replace("#work-", "");
      if (JOBS.some((j) => j.id === id)) {
        setKind("All");
        setOpen(id);
      }
    }
    follow();
    addEventListener("hashchange", follow);
    return () => {
      removeEventListener("hashchange", follow);
      clearTimeout(wait.current);
    };
  }, []);

  function choose(next: Kind | "All") {
    setKind(next);
    const first = JOBS.find((j) => next === "All" || j.kind === next);
    setOpen(first?.id ?? null);
  }

  return (
    <section className={s.work} id="work" aria-labelledby="work-title">
      <div className={s.workHead}>
        <h2 id="work-title">Selected work, 2019 to now</h2>
        <fieldset className={s.filter}>
          <legend className={s.hidden}>Show</legend>
          {(["All", ...KINDS] as const).map((k) => (
            <label key={k}>
              <input type="radio" name="kind" checked={kind === k} onChange={() => choose(k)} />
              <span className={s.filterName}>
                {k}
                <sup>{k === "All" ? JOBS.length : JOBS.filter((j) => j.kind === k).length}</sup>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      <ul className={s.rows}>
        {JOBS.map((job) => {
          const shown = kind === "All" || job.kind === kind;
          const isOpen = open === job.id;
          return (
            <li
              key={job.id}
              id={`work-${job.id}`}
              className={s.row}
              data-open={isOpen}
              data-shown={shown}
              inert={!shown}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                clearTimeout(wait.current);
                wait.current = window.setTimeout(() => setOpen(job.id), 90);
              }}
              onPointerLeave={() => clearTimeout(wait.current)}
            >
              <div className={s.rowInner}>
                <h3>
                  <button
                    type="button"
                    className={s.line}
                    aria-expanded={isOpen}
                    aria-controls={`picture-${job.id}`}
                    onFocus={(e) => {
                      if (e.currentTarget.matches(":focus-visible")) setOpen(job.id);
                    }}
                    onClick={() => {
                      clearTimeout(wait.current);
                      const touch = matchMedia("(hover: none)").matches;
                      setOpen(touch && isOpen ? null : job.id);
                    }}
                  >
                    <span className={s.year}>{job.year}</span>
                    <span className={s.title}>{job.title}</span>
                    <span className={s.client}>{job.client}</span>
                    <span className={s.role}>{job.role}</span>
                  </button>
                </h3>
                <div className={s.drawer} id={`picture-${job.id}`} aria-hidden={!isOpen}>
                  <div
                    className={s.frame}
                    data-cut={job.ground ? true : undefined}
                    style={
                      job.ground
                        ? ({ "--ground": `var(${job.ground})` } as CSSProperties)
                        : undefined
                    }
                  >
                    {/* biome-ignore lint/performance/noImgElement: plain local webp */}
                    <img src={job.src} alt={job.alt} loading="lazy" />
                  </div>
                  <p className={s.about}>{job.text}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
