import { type CSSProperties, useEffect, useRef } from "react";
import { long, nameOf } from "./films";
import { Picture } from "./picture";
import type { LibraryState } from "./use-library";
import s from "./watch-tonight.module.css";

/** Every strip is as long as its film. */
export function Row({ lib }: { lib: LibraryState }) {
  const box = useRef<HTMLUListElement>(null);
  const id = lib.film.id;

  useEffect(() => {
    const el = box.current;
    const on = el?.querySelector<HTMLElement>(`[data-film="${id}"]`);
    if (!el || !on) return;
    const start = on.offsetLeft - el.offsetLeft;
    const pad = Number.parseFloat(getComputedStyle(el).paddingLeft);
    if (start - pad < el.scrollLeft || start + on.offsetWidth > el.scrollLeft + el.clientWidth) {
      el.scrollTo({
        left: start - pad,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
  }, [id]);

  return (
    <ul ref={box} className={s.row} aria-label="Films that fit">
      {lib.row.map((f) => (
        <li
          key={f.id}
          data-film={f.id}
          style={{ "--min": f.minutes, "--seen": lib.seenOf(f) / 60 / f.minutes } as CSSProperties}
        >
          <button type="button" aria-pressed={f.id === id} onClick={() => lib.show(f)}>
            <span className={s.strip}>
              <Picture film={f} small />
              {lib.seenOf(f) > 0 ? <i className={s.seen} /> : null}
            </span>
            <b>{nameOf(f)}</b>
            <small>{long(f.minutes)}</small>
          </button>
        </li>
      ))}
    </ul>
  );
}
