"use client";

import { useChoice } from "./choice";
import { COURSES } from "./data";
import s from "./surf-school.module.css";

export function Courses() {
  const { choose } = useChoice();
  return (
    <section className={s.courses} id="courses" aria-labelledby="courses-title">
      <h2 id="courses-title">One, two or five lessons</h2>
      <ul>
        {COURSES.map((c) => (
          <li key={c.id}>
            <div className={s.count}>
              {["a", "b", "c", "d", "e"].slice(0, c.lessons).map((k) => (
                <svg key={k} viewBox="0 0 40 180" aria-hidden="true">
                  <path d="M12 178H28C38 140 41 78 32 34C28 12 23 2 20 2C17 2 12 12 8 34C-1 78 2 140 12 178Z" />
                </svg>
              ))}
            </div>
            <h3>{c.name}</h3>
            <p>{c.text}</p>
            <button
              type="button"
              onClick={() => {
                choose(c.id);
                document.getElementById("book")?.scrollIntoView();
              }}
            >
              £{c.pounds}
              <span>Choose {c.name.toLowerCase()}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
