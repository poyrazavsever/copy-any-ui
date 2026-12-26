import s from "./cinema.module.css";
import type { FilmId } from "./data";

export const SHEET_NUMBERS = [0, 1, 2, 3, 4, 5, 6];

/** A small flat view of a scene, for slides, lists and the ticket. */
export function Round({ film, className = "" }: { film: FilmId; className?: string }) {
  return (
    <span className={`${s.round} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 800 800" aria-hidden="true">
        {SHEET_NUMBERS.map((i) => (
          <use key={i} href={`#cinema-${film}-${i}`} width="800" height="800" />
        ))}
      </svg>
    </span>
  );
}
