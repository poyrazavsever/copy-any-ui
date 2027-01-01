import { Heart, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { kindName, pounds, type Seat } from "./seats";
import s from "./shop-filters.module.css";

export function Quick({
  seat,
  first,
  saved,
  onSave,
  onAdd,
  onClose,
}: {
  seat: Seat;
  first: number;
  saved: boolean;
  onSave: () => void;
  onAdd: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pick, setPick] = useState(first);
  const [added, setAdded] = useState(false);
  const colour = seat.colours[pick];

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: a click beside the window closes it, the keyboard has Escape
    <dialog
      ref={dialog}
      className={s.quick}
      aria-labelledby="quick-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <div className={s.quickIn}>
        <div className={s.quickPhoto}>
          {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
          <img key={colour.photo} src={colour.photo} alt={`${seat.name} in ${colour.name}`} />
        </div>
        <div className={s.quickText}>
          <h2 id="quick-title">
            {seat.name} {kindName[seat.kind]}
          </h2>
          <p className={s.quickPrice}>{pounds(seat.price)}</p>
          <p>{seat.made}</p>
          <fieldset>
            <legend>
              Colour: <b>{colour.name}</b>
            </legend>
            {seat.colours.map((c, i) => (
              <label key={c.name}>
                <input
                  type="radio"
                  name="quick-colour"
                  checked={i === pick}
                  aria-label={c.name}
                  onChange={() => {
                    setPick(i);
                    setAdded(false);
                  }}
                />
                <i style={{ background: c.dot }} />
              </label>
            ))}
          </fieldset>
          <dl>
            {(
              [
                ["Width", seat.w],
                ["Depth", seat.d],
                ["Height", seat.h],
                ["Seat height", seat.sit],
              ] as const
            ).map(([term, cm]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{cm} cm</dd>
              </div>
            ))}
          </dl>
          <div className={s.quickDo}>
            <button
              className={s.button}
              type="button"
              onClick={() => {
                onAdd();
                setAdded(true);
              }}
            >
              {added ? "Added, put in one more" : "Put in the basket"}
            </button>
            <button
              className={s.save}
              type="button"
              aria-pressed={saved}
              aria-label="Save"
              onClick={onSave}
            >
              <Heart aria-hidden="true" />
            </button>
          </div>
        </div>
        <button
          className={s.close}
          type="button"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}
