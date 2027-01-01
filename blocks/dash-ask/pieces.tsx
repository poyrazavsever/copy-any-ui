import { Check, Plus } from "lucide-react";
import { type CSSProperties, createContext, useContext } from "react";
import s from "./dash-ask.module.css";
import { PIECES, type PieceId, pounds } from "./data";

/** The tray, for every answer that shows a piece. */
export const Tray = createContext<{
  kept: PieceId[];
  toggle: (id: PieceId) => void;
}>({ kept: [], toggle: () => {} });

export function KeepButton({ id }: { id: PieceId }) {
  const { kept, toggle } = useContext(Tray);
  const is = kept.includes(id);
  const Icon = is ? Check : Plus;
  return (
    <button
      aria-label={`Keep ${PIECES[id].name}`}
      aria-pressed={is}
      className={s.keep}
      onClick={() => toggle(id)}
      type="button"
    >
      <Icon aria-hidden="true" size={18} />
      {is ? "Kept" : "Keep"}
    </button>
  );
}

/** Pictures in one answer share one scale, so a wide chair looks wide. */
export function PieceRow({ pieces }: { pieces: PieceId[] }) {
  const widest = Math.max(...pieces.map((id) => PIECES[id].width), 92);
  return (
    <ul className={s.row} data-count={pieces.length}>
      {pieces.map((id) => {
        const p = PIECES[id];
        return (
          <li className={s.rise} key={id}>
            <div className={s.stand}>
              <img
                alt={p.what}
                src={p.picture}
                style={{ "--size": p.width / widest } as CSSProperties}
              />
            </div>
            <h3>{p.name}</h3>
            <strong className={s.price}>{pounds(p.price)}</strong>
            <p>
              {p.what}
              <span>{p.width} cm wide</span>
            </p>
            <KeepButton id={id} />
          </li>
        );
      })}
    </ul>
  );
}
