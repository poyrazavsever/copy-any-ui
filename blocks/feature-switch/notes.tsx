import { Check } from "lucide-react";
import { useState } from "react";
import { CALL_LENGTH, caller, clock, noteLines, people } from "./data";
import s from "./feature-switch.module.css";

const BARS = 56;

/** Height of each bar of the voice, in percent: words, with pauses between. */
const voice = Array.from({ length: BARS }, (_, i) => {
  const word = Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21 + 0.6));
  const grain = Math.abs(Math.sin(i * 2.4));
  return {
    id: `b${i}`,
    at: ((i + 0.5) / BARS) * CALL_LENGTH,
    height: Math.round(14 + 62 * word + 24 * word * grain),
  };
});

export function Notes({ holder }: { holder: number }) {
  const [line, setLine] = useState(noteLines[0]);
  const [done, setDone] = useState(false);
  const by = holder < 0 ? null : people[holder].first;

  return (
    <>
      <p aria-live="polite" className={s.say}>
        {done
          ? "Done. The note stays with the number."
          : "Two minutes of talk, three lines to read."}
      </p>
      <div className={s.middle}>
        <div className={s.sheet}>
          <div className={s.from}>
            <span className={s.noteDock} data-dock="" />
            <div>
              <b>{caller.name}</b>
              <small>
                {caller.phone}, {by ? `with ${by}` : "left a message"}
              </small>
            </div>
            <span className={s.length}>{clock(CALL_LENGTH)}</span>
          </div>
          <div aria-hidden="true" className={s.voice}>
            {voice.map((b) => (
              <i
                data-on={(b.at >= line.from && b.at <= line.to) || undefined}
                key={b.id}
                style={{ height: `${b.height}%` }}
              />
            ))}
          </div>
          <ul className={s.lines}>
            {noteLines.map((n) => (
              <li data-on={n === line || undefined} key={n.id}>
                <button aria-expanded={n === line} onClick={() => setLine(n)} type="button">
                  <b>{n.text}</b>
                  <small>{clock(n.from)}</small>
                </button>
                <div className={s.fold}>
                  <p>“{n.said}”</p>
                </div>
              </li>
            ))}
          </ul>
          <label className={s.todo}>
            <input checked={done} onChange={(e) => setDone(e.target.checked)} type="checkbox" />
            <span className={s.tick}>
              <Check aria-hidden="true" size={18} strokeWidth={3} />
            </span>
            <span>{by ?? people[2].first} rings back with a time</span>
          </label>
        </div>
      </div>
      <div className={s.foot}>
        <p>Press a line to read the words it came from.</p>
      </div>
    </>
  );
}
