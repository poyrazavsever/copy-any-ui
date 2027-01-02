import { Phone } from "lucide-react";
import type { RefObject } from "react";
import { caller, people } from "./data";
import s from "./feature-switch.module.css";

/* The air above the four heads, in units: 660 wide, 230 high, heads 150 wide. */
const W = 660;
const H = 230;
const BALL = 100;
const headX = (i: number) => 75 + i * 170;
const HIT = H - BALL / 2;
const LANDED = HIT + 30;
const START = { x: headX(0), y: 50 };
const MESSAGE = { x: headX(3), y: 62 };

const rest = (i: number) => (i < 0 ? MESSAGE : { x: headX(i), y: LANDED });

/** Where the circle touches head `i`, measured inside the panel. -1 is the start. */
export function headSpot(
  panel: HTMLElement | null,
  air: HTMLElement | null,
  i: number,
  landed: boolean,
) {
  if (!panel || !air) return null;
  const p = panel.getBoundingClientRect();
  const a = air.getBoundingClientRect();
  const k = a.width / W;
  const { x, y } = i < 0 ? START : { x: headX(i), y: landed ? LANDED : HIT };
  return { x: a.left - p.left + x * k, y: a.top - p.top + y * k, size: 100 * k };
}

/** The way the call took, from the first phone to the one that answers. */
function trail(holder: number) {
  const last = holder < 0 ? people.length - 1 : holder;
  let d = `M${START.x} ${START.y}V${holder === 0 ? LANDED : HIT}`;
  for (let i = 1; i <= last; i++)
    d += `Q${headX(i) - 85} ${-10} ${headX(i)} ${i === holder ? LANDED : HIT}`;
  if (holder < 0) d += `V${MESSAGE.y}`;
  return d;
}

function result(busy: string[], holder: number) {
  if (holder < 0) return `Everyone is busy. ${caller.first} leaves a message.`;
  const skipped = people.slice(0, holder).filter((p) => busy.includes(p.id));
  const names = skipped.map((p) => p.first);
  const list =
    names.length > 1
      ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)} are`
      : `${names[0]} is`;
  const first = people[holder].first;
  return names.length ? `${list} busy, so ${first} picks up.` : `${first} picks up.`;
}

export function Calls({
  air,
  busy,
  holder,
  onRing,
  onToggle,
  tried,
}: {
  air: RefObject<HTMLDivElement | null>;
  busy: string[];
  holder: number;
  onRing: () => void;
  onToggle: (id: string) => void;
  tried: number | null;
}) {
  const ringing = tried !== null;
  const dock = rest(holder);

  return (
    <>
      <p aria-live="polite" className={s.say}>
        {ringing ? `${caller.name} is calling.` : result(busy, holder)}
      </p>
      <div className={s.middle}>
        <div className={s.heads}>
          <div className={s.air} ref={air}>
            <svg
              aria-hidden="true"
              className={s.trail}
              data-off={ringing || undefined}
              viewBox={`0 0 ${W} ${H}`}
            >
              <path d={trail(holder)} />
            </svg>
            <span
              className={s.callDock}
              data-dock=""
              style={{
                left: `${(dock.x / W) * 100}%`,
                top: `${(dock.y / H) * 100}%`,
              }}
            />
          </div>
          <ul className={s.row}>
            {people.map((p, i) => {
              const away = busy.includes(p.id);
              const talks = !ringing && i === holder;
              return (
                <li key={p.id}>
                  <button
                    aria-label={`${p.name} is free`}
                    aria-pressed={!away}
                    className={s.head}
                    data-away={away || undefined}
                    data-hit={(ringing && tried === i + 1) || undefined}
                    onClick={() => onToggle(p.id)}
                    type="button"
                  >
                    <span className={s.face}>{p.initials}</span>
                    <b>{p.first}</b>
                    <small>{talks ? "Talking" : away ? p.away : "Free"}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className={s.foot}>
        <p>Press a person to make them free or busy.</p>
        <button className={s.action} onClick={onRing} type="button">
          <Phone aria-hidden="true" size={18} strokeWidth={2.2} />
          Ring again
        </button>
      </div>
    </>
  );
}
