import type { Film } from "./films";
import { Scene } from "./scenes";
import s from "./watch-tonight.module.css";

/** The still of one film, full size on the stage and small in the row. */
export function Picture({ film, small }: { film: Film; small?: boolean }) {
  if (film.scene) return <Scene name={film.scene} />;
  if (!film.photo) return null;
  return (
    <img
      src={film.photo.src}
      alt=""
      className={film.photo.side && !small ? s.side : undefined}
      style={{ objectPosition: film.photo.focus }}
      draggable={false}
    />
  );
}
