import { Minus, Plus } from "lucide-react";
import s from "./dash-stockroom.module.css";
import { allBays, type Item, inBay, isLow, kindOf, MOST } from "./data";
import { metres } from "./walk";

export function Bay({
  bay,
  items,
  said,
  onCount,
  onMove,
  onUndo,
}: {
  bay: string;
  items: Item[];
  said: string;
  onCount: (item: Item, count: number, text: string) => void;
  onMove: (item: Item, bay: string) => void;
  onUndo: () => void;
}) {
  const here = inBay(items, bay);
  const room = allBays.filter((b) => b !== bay && inBay(items, b).length < MOST);
  return (
    <section className={s.bay} aria-label={`Bay ${bay}`}>
      <header>
        <h2>{bay}</h2>
        <p>
          {kindOf(bay)}
          <br />
          {metres([bay])} m from the door
        </p>
      </header>
      {here.length === 0 && (
        <p className={s.empty}>This bay is empty. There is room for {MOST} kinds.</p>
      )}
      {here.map((i) => (
        <article key={i.id}>
          <h3>{i.name}</h3>
          <div className={s.count}>
            <button
              type="button"
              aria-label={`Take one ${i.name} out`}
              disabled={i.count === 0}
              onClick={() => onCount(i, i.count - 1, `${i.name}: one taken out`)}
            >
              <Minus aria-hidden="true" />
            </button>
            <output aria-label={`${i.name} on the shelf`}>{i.count}</output>
            <button
              type="button"
              aria-label={`Put one ${i.name} in`}
              disabled={i.count === i.full}
              onClick={() => onCount(i, i.count + 1, `${i.name}: one put in`)}
            >
              <Plus aria-hidden="true" />
            </button>
          </div>
          <div className={s.gauge} aria-hidden="true">
            <span style={{ transform: `scaleX(${i.count / i.full})` }} />
            <i style={{ left: `${(i.min / i.full) * 100}%` }} />
          </div>
          <p className={s.limits}>
            <span>
              {isLow(i) ? `${i.min - i.count} below the minimum of ${i.min}` : `Minimum ${i.min}`}
            </span>
            <span>{i.full} fit</span>
          </p>
          <div className={s.acts}>
            <button
              type="button"
              data-low={isLow(i)}
              disabled={i.count === i.full}
              onClick={() => onCount(i, i.full, `${i.name}: ${i.full - i.count} put in`)}
            >
              {i.count === i.full ? "Shelf is full" : `Refill with ${i.full - i.count}`}
            </button>
            <label>
              <span className={s.hidden}>Move {i.name} to another bay</span>
              <select value="" onChange={(e) => e.target.value && onMove(i, e.target.value)}>
                <option value="">Move to</option>
                {room.map((b) => (
                  <option key={b} value={b}>
                    {b}
                    {inBay(items, b).length ? "" : ", empty"}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </article>
      ))}
      <p className={s.said} role="status">
        {said && (
          <>
            {said}{" "}
            <button type="button" onClick={onUndo}>
              Undo
            </button>
          </>
        )}
      </p>
    </section>
  );
}
