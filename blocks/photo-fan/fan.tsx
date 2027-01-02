"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type CSSProperties, type KeyboardEvent, type MouseEvent, useRef } from "react";
import s from "./photo-fan.module.css";
import { PHOTOS, START } from "./photos";
import { useRing } from "./use-ring";

const pose = (index: number) =>
  ({ "--d": index - START, "--up": index === START ? 1 : 0, "--show": 1 }) as CSSProperties;

export function Fan() {
  const list = useRef<HTMLDivElement>(null);
  const { active, step, show, drag, wasDragged } = useRing(list, PHOTOS.length, START);
  const photo = PHOTOS[active];

  const onKeyDown = (event: KeyboardEvent) => {
    const moves: Record<string, () => void> = {
      ArrowLeft: () => step(-1),
      ArrowRight: () => step(1),
      Home: () => show(0),
      End: () => show(PHOTOS.length - 1),
    };
    const move = moves[event.key];
    if (!move || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    move();
  };

  const onClick = (event: MouseEvent) => {
    if (wasDragged.current) return;
    const item = (event.target as Element).closest<HTMLElement>("[data-index]");
    if (item) show(Number(item.dataset.index));
  };

  return (
    <section className={s.section} aria-labelledby="photo-fan-title">
      <header className={s.head}>
        <h2 id="photo-fan-title">Nine places, one year</h2>
        <p>A wall of prints, January to November</p>
      </header>

      <div className={s.stage} {...drag}>
        <div
          ref={list}
          className={s.ring}
          role="listbox"
          aria-label="Photographs, arrow keys turn the ring"
          aria-orientation="horizontal"
          aria-activedescendant={`photo-fan-${photo.id}`}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onClick={onClick}
        >
          {PHOTOS.map((item, index) => (
            <div
              key={item.id}
              id={`photo-fan-${item.id}`}
              className={s.photo}
              style={pose(index)}
              role="option"
              aria-selected={index === active}
              tabIndex={-1}
              data-index={index}
            >
              {/* biome-ignore lint/performance/noImgElement: a plain image, so the block needs no image config */}
              <img src={item.src} alt={item.alt} width={1080} height={720} draggable={false} />
            </div>
          ))}
        </div>
      </div>

      <div className={s.foot}>
        <div className={s.turn}>
          <button type="button" aria-label="Previous photograph" onClick={() => step(-1)}>
            <ArrowLeft aria-hidden="true" size={22} strokeWidth={1.5} />
          </button>
          <button type="button" aria-label="Next photograph" onClick={() => step(1)}>
            <ArrowRight aria-hidden="true" size={22} strokeWidth={1.5} />
          </button>
        </div>
        <div className={s.caption} aria-live="polite">
          <div key={photo.id} className={s.where}>
            <h3>{photo.place}</h3>
            <p>{photo.month}</p>
          </div>
          <p key={photo.note} className={s.note}>
            {photo.note}
          </p>
        </div>
        <a
          className={s.print}
          href={`mailto:prints@example.com?subject=${encodeURIComponent(`A print of ${photo.place}`)}`}
        >
          Ask for a print
        </a>
      </div>
    </section>
  );
}
