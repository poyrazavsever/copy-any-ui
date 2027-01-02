"use client";

import { ChevronRight, Pause, Play } from "lucide-react";
import { type CSSProperties, useRef } from "react";
import s from "./app-banner.module.css";
import { MailLink } from "./mail-link";
import { slot, useGlide } from "./use-glide";
import { DAYS, distance, locate } from "./walks";

const START = DAYS[0].focus;

const place = (index: number) => ({ "--slot": slot(index, START) }) as CSSProperties;

export function Banner() {
  const root = useRef<HTMLElement>(null);
  const { active, playing, goTo, hold, toggle } = useGlide(root, START);
  const { walk, first, day } = locate(active);
  const today = walk.days[day];

  return (
    <section className={s.banner} ref={root} aria-labelledby="app-banner-title">
      <div className={s.copy}>
        <h2 id="app-banner-title">A three day walk, ready to follow</h2>
        <p>Overstile plans the path, the beds and the way home. You bring the boots.</p>
      </div>

      <div className={s.actions}>
        <div className={s.stores}>
          <a href="#iphone">Get it for iPhone</a>
          <a href="#android">Get it for Android</a>
        </div>
        <MailLink />
      </div>

      <div className={s.band} aria-hidden="true">
        {DAYS.map((d, i) => (
          <div className={s.pic} data-pic={i} style={place(i)} key={d.id}>
            {/* biome-ignore lint/performance/noImgElement: plain local webp */}
            <img src={d.photo} alt="" width={1216} height={760} draggable={false} />
          </div>
        ))}
      </div>

      <button
        type="button"
        className={s.pause}
        onClick={toggle}
        aria-label={playing ? "Stop the moving pictures" : "Start the moving pictures"}
      >
        {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
      </button>

      {/* biome-ignore lint/a11y/useSemanticElements: a picture of a phone, not a form */}
      <div
        className={s.phone}
        role="group"
        aria-label="The app, try it"
        onPointerEnter={(event) => event.pointerType === "mouse" && hold(true)}
        onPointerLeave={(event) => event.pointerType === "mouse" && hold(false)}
        onFocus={(event) => event.target.matches(":focus-visible") && hold(true)}
        onBlur={() => hold(false)}
      >
        <div className={s.head}>
          <span className={s.lens} aria-hidden="true" />
          <div className={s.title}>
            <h3>{walk.name}</h3>
            <button
              type="button"
              aria-label="Next walk"
              onClick={() => goTo((first + walk.days.length) % DAYS.length)}
            >
              <ChevronRight size={22} aria-hidden />
            </button>
          </div>
          <p>
            {walk.days.length} days, {distance(walk)} km
          </p>
        </div>

        <div className={s.window}>
          {DAYS.map((d, i) => (
            <div
              className={s.pic}
              data-pic={i}
              style={place(i)}
              key={d.id}
              aria-hidden={i !== active}
            >
              {/* biome-ignore lint/performance/noImgElement: plain local webp */}
              <img src={d.photo} alt={d.alt} width={1216} height={760} draggable={false} />
            </div>
          ))}
          <p className={s.facts}>
            <span>{today.hours}</span>
            <span>{today.climb} m up</span>
          </p>
        </div>

        <ol className={s.days} style={{ "--day": day } as CSSProperties}>
          {walk.days.map((d, i) => (
            <li key={d.id}>
              <button type="button" aria-pressed={i === day} onClick={() => goTo(first + i)}>
                <span className={s.number}>
                  <span className={s.hidden}>Day </span>
                  {i + 1}
                </span>
                <span className={s.stage}>
                  {d.name}
                  <small>{d.detail}</small>
                </span>
                <span className={s.km}>{d.km} km</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
