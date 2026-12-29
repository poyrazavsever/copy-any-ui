"use client";

import { useEffect, useState } from "react";
import s from "./car-wash.module.css";
import { programmeOf } from "./wash";
import { useWash } from "./wash-context";

/** On phones the running total stays in reach once the lane has scrolled away. */
export function Dock() {
  const { programme, total, minutes } = useWash();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target, e.isIntersecting);
        setShown(![...seen.values()].some(Boolean));
      },
      { rootMargin: "-40px 0px" },
    );
    for (const id of ["lane", "find"]) {
      const el = document.getElementById(id);
      if (el) watch.observe(el);
    }
    return () => watch.disconnect();
  }, []);

  return (
    <div className={s.dock} data-shown={shown}>
      <p>
        <b>£{total}</b>
        <span>
          {programmeOf(programme).name}, {minutes} min
        </span>
      </p>
      <a href="#find">Find us</a>
    </div>
  );
}
