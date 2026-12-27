"use client";

import { type CSSProperties, useState } from "react";
import s from "./music-school.module.css";
import { byId, days, type TeacherId, teacher, teachers } from "./school";
import { strike } from "./sound";
import { useSchool } from "./state";

const list = new Intl.ListFormat("en-GB");

export function Teachers() {
  const [who, setWho] = useState<TeacherId>("IV");
  const { sound, setFilter } = useSchool();
  const t = teacher(who);
  const what = byId(t.teaches);
  const at = days.filter((d) => d.lanes.some((l) => l.who === who)).map((d) => d.name);
  return (
    <section className={s.teachers} id="teachers" aria-labelledby="teachers-title">
      <div className={s.bigKeys}>
        {teachers.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === who}
            aria-label={`${x.name}, ${byId(x.teaches).name}`}
            onClick={() => {
              setWho(x.id);
              if (sound) strike(x.key, 0.9, 0.6);
            }}
          >
            <span>{byId(x.teaches).name}</span>
            <b>{x.id}</b>
          </button>
        ))}
        {/* C sharp, D sharp, F sharp, G sharp */}
        {[0.91, 2.09, 3.89, 5].map((x) => (
          <i key={x} style={{ "--x": x } as CSSProperties} />
        ))}
      </div>
      <div className={s.about}>
        <h2 id="teachers-title">Six people who also hated scales</h2>
        <div aria-live="polite">
          <h3>{t.name}</h3>
          <p>{t.about}</p>
          <p className={s.when}>
            {what.name} on {list.format(at)}
          </p>
          {/* biome-ignore lint/a11y/useValidAnchor: it does go to the timetable, and sets its filter on the way */}
          <a className={s.textLink} href="#trial" onClick={() => setFilter(t.teaches)}>
            Free trial times
          </a>
        </div>
      </div>
    </section>
  );
}
