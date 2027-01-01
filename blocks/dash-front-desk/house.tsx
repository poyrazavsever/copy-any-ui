import s from "./dash-front-desk.module.css";
import { floors, type Stay, sleepsHere, TODAY } from "./data";

/** The front of the house. A window is lit once its guest for tonight has the key. */
export function House({
  stays,
  chosen,
  onRoom,
}: {
  stays: Stay[];
  chosen?: number;
  onRoom: (room: number) => void;
}) {
  return (
    <section className={s.house} aria-label="The house tonight">
      <svg className={s.roof} viewBox="0 0 200 84" preserveAspectRatio="none" aria-hidden="true">
        <path d="M34 20h20v44H34zM150 26h16v38h-16z" data-part="chimney" />
        <path d="M30 14h28v8H30zM146 20h24v8h-24z" data-part="cap" />
        <path d="M24 40h152l24 44H0z" data-part="tiles" />
        <path d="M176 40h0l24 44h-46z" data-part="shade" />
      </svg>
      {floors.map((f) => (
        <div key={f.name} className={s.storey}>
          {f.rooms.map((r) => {
            const guest = stays.find((x) => x.room === r.id && sleepsHere(x, TODAY));
            const light = guest ? (guest.state === "in" ? "on" : "soon") : "off";
            const words = {
              on: `${guest?.guest} is in`,
              soon: `${guest?.guest} arrives today`,
              off: "free tonight",
            }[light];
            return (
              <button
                key={r.id}
                type="button"
                className={s.window}
                data-light={light}
                aria-pressed={chosen === r.id}
                aria-label={`Room ${r.id}, ${words}`}
                onClick={() => onRoom(r.id)}
              >
                <span aria-hidden="true">
                  <i />
                </span>
                <b aria-hidden="true">{r.id}</b>
              </button>
            );
          })}
        </div>
      ))}
      <div className={s.ground} aria-hidden="true">
        <span />
      </div>
    </section>
  );
}
