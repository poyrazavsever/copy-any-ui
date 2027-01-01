import { X } from "lucide-react";
import { useState } from "react";
import s from "./dash-deals.module.css";
import {
  months,
  type Offer,
  pounds,
  type Stage,
  shortDay,
  stageName,
  stages,
  TODAY,
  tell,
  worth,
} from "./data";

/** Everything about one offer: where it stands, what comes next, what happened. */
export function Panel({
  offer,
  open,
  onClose,
  onChange,
  onMove,
}: {
  offer: Offer | undefined;
  open: boolean;
  onClose: () => void;
  onChange: (next: Partial<Offer>) => void;
  onMove: (to: Stage) => void;
}) {
  const [note, setNote] = useState("");
  if (!offer) return null;
  return (
    <aside className={s.panel} data-open={open} aria-label={`Offer for ${offer.name}`}>
      <button type="button" className={s.close} onClick={onClose}>
        <X aria-hidden />
        <span className={s.hidden}>Close</span>
      </button>
      <h2>{offer.name}</h2>
      <p>
        {offer.room}
        <br />
        {offer.place}, {offer.phone}
      </p>
      <p className={s.worth}>
        <strong>{pounds(offer.sum)}</strong>
        <span>{pounds(worth(offer))} in the forecast</span>
      </p>

      <div className={s.pair}>
        <label>
          Stands at
          <select
            value={String(offer.stage)}
            onChange={(e) => {
              const v = e.target.value;
              onMove(v === "won" || v === "lost" ? v : (Number(v) as Stage));
            }}
          >
            {stages.map((stage, i) => (
              <option key={stage.name} value={i}>
                {stage.name}
              </option>
            ))}
            <option value="won">{stageName("won")}</option>
            <option value="lost">{stageName("lost")}</option>
          </select>
        </label>
        <label>
          Build in
          <select value={offer.month} onChange={(e) => onChange({ month: Number(e.target.value) })}>
            {months.map((m, i) => (
              <option key={m} value={i}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset>
        <legend>Next step for {offer.owner}</legend>
        <input
          aria-label="What to do next"
          value={offer.next.text}
          maxLength={60}
          onChange={(e) => onChange({ next: { ...offer.next, text: e.target.value } })}
        />
        <input
          type="date"
          aria-label="When"
          min={TODAY}
          value={offer.next.day}
          onChange={(e) => onChange({ next: { ...offer.next, day: e.target.value } })}
        />
      </fieldset>

      <div className={s.past}>
        <h3>So far</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!note.trim()) return;
            onChange({ quiet: 0, past: tell(offer, note.trim()) });
            setNote("");
          }}
        >
          <input
            aria-label="Quick note"
            placeholder="Quick note"
            maxLength={120}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button type="submit" disabled={!note.trim()}>
            Add
          </button>
        </form>
        <ol>
          {offer.past.map((p) => (
            <li key={p.id}>
              <span>{p.day === TODAY ? "Today" : shortDay(p.day)}</span>
              {p.text}
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
