"use client";

import { useState } from "react";
import s from "./about-studio.module.css";
import { PROJECTS, picture } from "./projects";

/** A list of buildings. On wide screens the picture beside it follows the row you are on. */
export function Work() {
  const [on, setOn] = useState(PROJECTS[2]?.id);
  return (
    <div className={s.work}>
      <div className={s.frame} aria-hidden="true">
        {PROJECTS.map((p) => (
          // biome-ignore lint/performance/noImgElement: static block
          <img
            key={p.id}
            src={picture(p.id)}
            width={620}
            height={1364}
            alt=""
            loading="lazy"
            data-on={p.id === on || undefined}
          />
        ))}
      </div>
      <ul className={s.list}>
        {PROJECTS.map((p) => (
          <li
            key={p.id}
            id={p.id}
            data-on={p.id === on || undefined}
            onPointerEnter={() => setOn(p.id)}
          >
            {/* biome-ignore lint/performance/noImgElement: static block */}
            <img src={picture(p.id)} width={620} height={1364} alt="" loading="lazy" />
            <h3>{p.name}</h3>
            <p>{p.what}</p>
            <p>
              {p.place}, {p.year}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
