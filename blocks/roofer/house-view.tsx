import { PLACES, type PlaceId } from "./data";
import s from "./roofer.module.css";

/** The whole house with every place either broken or mended. */
export function HouseView({ mended }: { mended: (id: PlaceId) => boolean }) {
  return (
    <>
      <use href="#roofer-house" />
      {PLACES.map((p) => {
        const done = mended(p.id);
        return (
          <g key={p.id}>
            <use href={`#roofer-bad-${p.id}`} className={s.bad} data-on={!done} />
            <use href={`#roofer-good-${p.id}`} className={s.good} data-on={done} />
          </g>
        );
      })}
    </>
  );
}
