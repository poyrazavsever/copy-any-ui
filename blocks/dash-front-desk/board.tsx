import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./dash-front-desk.module.css";
import {
  board,
  DAYS,
  dates,
  floors,
  freeRooms,
  nights,
  nightText,
  refusal,
  rooms,
  START,
  type Stay,
  surname,
  TODAY,
  weekday,
} from "./data";

/** A stay begins at three in the afternoon and ends at eleven in the morning. */
const ARRIVE = 0.63;
const LEAVE = 0.45;

const look = (x: Stay) =>
  x.state === "booked" && x.from === TODAY
    ? "today"
    : x.state === "in" && x.to === TODAY
      ? "leaving"
      : x.state;
const spoken = {
  booked: "booked",
  today: "arrives today",
  leaving: "leaves today",
  in: "in the house",
  out: "has left",
};

/** As much of the name as the length of the stay has room for. */
const short = (x: Stay) =>
  x.to - (x.since ?? x.from) > 3
    ? x.guest
    : x.to - (x.since ?? x.from) > 1
      ? surname(x)
      : x.guest
          .split(" ")
          .map((w) => w[0])
          .join("");

type Aim = { id: string; room: number; from: number; why: string };

export function Board({
  stays,
  chosen,
  onPick,
  onMove,
}: {
  stays: Stay[];
  chosen?: string;
  onPick: (id: string) => void;
  onMove: (stay: Stay, room: number, from: number) => void;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const grip = useRef<{
    stay: Stay;
    pointer: number;
    x: number;
    y: number;
    live: boolean;
    wait: number;
  } | null>(null);
  const skip = useRef(false);
  const [shift, setShift] = useState<{ id: string; x: number; y: number } | null>(null);
  const [aim, setAim] = useState<Aim | null>(null);

  // A finger that has picked up a stay must not scroll the board as well.
  useEffect(() => {
    const el = layer.current;
    const hold = (e: TouchEvent) => grip.current?.live && e.preventDefault();
    const quiet = (e: Event) => grip.current && e.preventDefault();
    el?.addEventListener("touchmove", hold, { passive: false });
    el?.addEventListener("contextmenu", quiet);
    return () => {
      el?.removeEventListener("touchmove", hold);
      el?.removeEventListener("contextmenu", quiet);
      clearTimeout(grip.current?.wait);
    };
  }, []);

  const target = (stay: Stay, room: number, from: number): Aim => ({
    id: stay.id,
    room,
    from,
    why: refusal(stays, stay, room, from),
  });

  const press = (e: PointerEvent<HTMLButtonElement>, stay: Stay) => {
    skip.current = false;
    if (e.button !== 0 || stay.state === "out") return;
    const touch = e.pointerType === "touch";
    const el = e.currentTarget;
    const g = { stay, pointer: e.pointerId, x: e.clientX, y: e.clientY, live: false, wait: 0 };
    if (touch) {
      g.wait = window.setTimeout(() => {
        if (grip.current !== g) return;
        g.live = true;
        setShift({ id: stay.id, x: 0, y: -4 });
      }, 280);
    }
    grip.current = g;
    el.setPointerCapture(e.pointerId);
  };
  const carry = (e: PointerEvent) => {
    const g = grip.current;
    const box = layer.current?.getBoundingClientRect();
    if (!g || g.pointer !== e.pointerId || !box) return;
    const x = e.clientX - g.x;
    const y = e.clientY - g.y;
    if (!g.live) {
      const far = Math.hypot(x, y);
      if (e.pointerType === "touch") {
        if (far > 10) letGo();
        return;
      }
      if (far < 5) return;
      g.live = true;
    }
    const row =
      rooms.findIndex((r) => r.id === g.stay.room) + Math.round((y / box.height) * rooms.length);
    const room = rooms[Math.max(0, Math.min(rooms.length - 1, row))].id;
    const days = g.stay.state === "in" ? 0 : Math.round((x / box.width) * DAYS);
    setShift({ id: g.stay.id, x, y });
    setAim(target(g.stay, room, g.stay.from + days));
  };
  const letGo = () => {
    clearTimeout(grip.current?.wait);
    grip.current = null;
    setShift(null);
    setAim(null);
  };
  const drop = () => {
    const g = grip.current;
    if (g?.live) {
      skip.current = true;
      if (aim && (aim.room !== g.stay.room || aim.from !== g.stay.from)) {
        onMove(g.stay, aim.room, aim.from);
      }
    }
    letGo();
  };

  const steer = (e: KeyboardEvent, stay: Stay) => {
    if (e.key === "Escape") return letGo();
    const mine = aim?.id === stay.id ? aim : null;
    if (!mine) {
      if (e.key !== " " || stay.state === "out") return;
      e.preventDefault();
      setAim(target(stay, stay.room, stay.from));
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onMove(stay, mine.room, mine.from);
      setAim(null);
      return;
    }
    const down = { ArrowUp: -1, ArrowDown: 1 }[e.key] ?? 0;
    const along = { ArrowLeft: -1, ArrowRight: 1 }[e.key] ?? 0;
    if (!down && !along) return;
    e.preventDefault();
    const row = rooms.findIndex((r) => r.id === mine.room) + down;
    if (!rooms[row]) return;
    setAim(target(stay, rooms[row].id, mine.from + (stay.state === "in" ? 0 : along)));
  };

  const place = (room: number, from: number, to: number) =>
    ({
      "--row": rooms.findIndex((r) => r.id === room),
      "--from": (from - START + ARRIVE) / DAYS,
      "--to": (to - START + LEAVE) / DAYS,
    }) as CSSProperties;
  const aimed = aim && stays.find((x) => x.id === aim.id);

  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: on phones the board scrolls sideways
    <section className={s.board} aria-label="Two weeks, room by room" tabIndex={0}>
      <div className={s.sheet}>
        <div className={s.scale} aria-hidden="true">
          {board.map((d) => (
            <span key={d} data-today={d === TODAY}>
              {weekday(d).slice(0, 3)}
              <b>{d}</b>
            </span>
          ))}
        </div>

        <div className={s.names}>
          {floors.map((f) => (
            <ul key={f.name} aria-label={f.name} style={{ flexGrow: f.rooms.length }}>
              {f.rooms.map((r) => (
                <li key={r.id}>
                  <b>{r.id}</b>
                  <span>{r.kind}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>

        <div className={s.lanes}>
          <div className={s.grid} aria-hidden="true">
            {board.map((d) => (
              <span key={d} data-today={d === TODAY} data-rest={/^S/.test(weekday(d))} />
            ))}
          </div>
          <div className={s.lines} aria-hidden="true">
            {rooms.map((r) => (
              <span key={r.id} data-top={r.id % 10 === 1} />
            ))}
          </div>
          <div ref={layer} className={s.stays}>
            {aim && aimed && (
              <span
                className={s.aim}
                data-no={!!aim.why}
                style={place(
                  aim.room,
                  aimed.state === "in" && aim.room !== aimed.room ? TODAY : aim.from,
                  aim.from + nights(aimed),
                )}
              />
            )}
            {stays.map((x) => {
              const held = shift?.id === x.id;
              return (
                <button
                  key={x.id}
                  type="button"
                  className={s.stay}
                  data-look={look(x)}
                  data-held={held}
                  aria-pressed={chosen === x.id}
                  aria-label={`${x.guest}, room ${x.room}, ${dates(x)}, ${nightText(nights(x))}, ${spoken[look(x)]}`}
                  style={{
                    ...place(x.room, x.since ?? x.from, x.to),
                    ...(held && { translate: `${shift.x}px ${shift.y}px` }),
                  }}
                  onPointerDown={(e) => press(e, x)}
                  onPointerMove={carry}
                  onPointerUp={drop}
                  onPointerCancel={letGo}
                  onKeyDown={(e) => steer(e, x)}
                  onBlur={() => aim?.id === x.id && !grip.current && setAim(null)}
                  onClick={() => {
                    if (skip.current) skip.current = false;
                    else onPick(x.id);
                  }}
                >
                  <span data-early={x.from < START} data-tiny={x.to - (x.since ?? x.from) === 1}>
                    {short(x)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p className={s.freeName}>Free</p>
        <ol className={s.free} aria-label="Free rooms each night">
          {board.map((d) => (
            <li key={d} data-today={d === TODAY}>
              <span className={s.hidden}>{d} June: </span>
              {freeRooms(stays, d).length}
            </li>
          ))}
        </ol>
      </div>
      <p className={s.hidden} role="status">
        {aim && !shift && aimed
          ? `${aimed.guest}: room ${aim.room}, from ${weekday(aim.from)} ${aim.from} June. ${aim.why || "Free. Enter puts it here, Escape leaves it."}`
          : ""}
      </p>
    </section>
  );
}
