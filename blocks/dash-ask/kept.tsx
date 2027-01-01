import { X } from "lucide-react";
import s from "./dash-ask.module.css";
import { PIECES, type PieceId, pounds } from "./data";

/** The narrow tray with everything you liked. */
export function Kept({
  kept,
  onRemove,
  onAsk,
}: {
  kept: PieceId[];
  onRemove: (id: PieceId) => void;
  onAsk: (question: string) => void;
}) {
  const sum = kept.reduce((n, id) => n + PIECES[id].price, 0);
  const [a, b] = kept;
  return (
    <aside aria-label="Kept" className={s.tray}>
      <div className={s.trayHead}>
        <h2>Kept</h2>
        <p role="status">{kept.length ? `${kept.length} for ${pounds(sum)}` : "Nothing yet"}</p>
      </div>
      <ul>
        {kept.map((id) => (
          <li key={id}>
            <button
              aria-label={`Will ${PIECES[id].name} fit?`}
              className={s.small}
              onClick={() => onAsk(`Will the ${PIECES[id].name} fit?`)}
              title="Will it fit?"
              type="button"
            >
              <img alt="" src={PIECES[id].picture} />
            </button>
            <p>
              <strong>{PIECES[id].name}</strong> {pounds(PIECES[id].price)}
            </p>
            <button
              aria-label={`Take ${PIECES[id].name} out`}
              className={s.out}
              onClick={() => onRemove(id)}
              type="button"
            >
              <X aria-hidden="true" size={16} />
            </button>
          </li>
        ))}
      </ul>
      {a && b && (
        <button
          className={s.both}
          onClick={() => onAsk(`${PIECES[a].name} or ${PIECES[b].name}?`)}
          type="button"
        >
          Compare {PIECES[a].name} and {PIECES[b].name}
        </button>
      )}
    </aside>
  );
}
