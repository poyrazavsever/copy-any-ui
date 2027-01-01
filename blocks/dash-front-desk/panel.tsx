import { Minus, Plus, X } from "lucide-react";
import { type FormEvent, type ReactNode, useState } from "react";
import s from "./dash-front-desk.module.css";
import {
  BREAKFAST,
  dates,
  freeRooms,
  nights,
  nightsFree,
  nightText,
  pounds,
  refusal,
  roomOf,
  rooms,
  type Stay,
  stillIn,
  surname,
  TODAY,
  total,
} from "./data";

function Head({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <header className={s.head}>
      <div>
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
      <button type="button" aria-label="Close" onClick={onClose}>
        <X aria-hidden />
      </button>
    </header>
  );
}

function Breakfast({
  on,
  people,
  disabled,
  onChange,
}: {
  on: boolean;
  people: number;
  disabled?: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <label className={s.toggle}>
      <span>
        Breakfast
        <small>
          {pounds(BREAKFAST)} each, for {people}
        </small>
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-checked={on}
        checked={on}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}

export function Today({
  stays,
  onPick,
  onIn,
  onOut,
  onWalk,
}: {
  stays: Stay[];
  onPick: (id: string) => void;
  onWalk: (room: number) => void;
  onIn: (stay: Stay) => void;
  onOut: (stay: Stay) => void;
}) {
  const coming = stays.filter((x) => x.state === "booked" && x.from === TODAY);
  const going = stays.filter((x) => x.state === "in" && x.to === TODAY);
  const list = (
    title: string,
    some: Stay[],
    done: string,
    verb: string,
    act: (x: Stay) => void,
  ) => (
    <section className={s.today}>
      <h2>{title}</h2>
      <ul>
        {some.map((x) => (
          <li key={x.id}>
            <button type="button" className={s.guest} onClick={() => onPick(x.id)}>
              <b>{x.guest}</b>
              <span>
                Room {x.room}, {nightText(nights(x))}
              </span>
            </button>
            <button
              type="button"
              className={s.act}
              aria-label={`${verb} ${x.guest}`}
              onClick={() => act(x)}
            >
              {verb}
            </button>
          </li>
        ))}
        {some.length === 0 && <li className={s.done}>{done}</li>}
      </ul>
    </section>
  );
  return (
    <>
      {list("Leaving today", going, "Everybody has left who was going to.", "Check out", onOut)}
      {list("Arriving today", coming, "All of today's guests are here.", "Check in", onIn)}
      <section className={s.today}>
        <h2>Free tonight</h2>
        <ul>
          {freeRooms(stays, TODAY).map((r) => (
            <li key={r.id}>
              <button type="button" className={s.room} onClick={() => onWalk(r.id)}>
                <b>{r.id}</b>
                <span>
                  {r.kind}
                  {stillIn(stays, r.id) && ", after check-out"}
                </span>
                <span>{pounds(r.price)}</span>
              </button>
            </li>
          ))}
          {freeRooms(stays, TODAY).length === 0 && <li className={s.done}>Every room is taken.</li>}
        </ul>
      </section>
    </>
  );
}

export function Detail({
  stay,
  stays,
  onChange,
  onMove,
  onIn,
  onOut,
  onClose,
}: {
  stay: Stay;
  stays: Stay[];
  onChange: (part: Partial<Stay>) => void;
  onMove: (room: number, from: number) => void;
  onIn: () => void;
  onOut: () => void;
  onClose: () => void;
}) {
  const count = nights(stay);
  const gone = stay.state === "out";
  const room = roomOf(stay.room);
  return (
    <section className={s.detail} aria-label="Stay">
      <Head title={stay.guest} onClose={onClose}>
        {
          {
            booked:
              stay.from === TODAY
                ? "Arrives today"
                : `Arrives in ${stay.from - TODAY} ${stay.from - TODAY === 1 ? "day" : "days"}`,
            in: stay.to === TODAY ? "Leaves today" : "In the house",
            out: "Has left",
          }[stay.state]
        }
        , {stay.people} {stay.people === 1 ? "guest" : "guests"}
      </Head>

      <div className={s.move}>
        <label>
          Room
          <select
            value={stay.room}
            disabled={gone}
            onChange={(e) => onMove(Number(e.target.value), stay.from)}
          >
            {rooms.map((r) => (
              <option
                key={r.id}
                value={r.id}
                disabled={r.id !== stay.room && !!refusal(stays, stay, r.id, stay.from)}
              >
                {r.id}, {r.kind}
              </option>
            ))}
          </select>
        </label>
        <div>
          <span id="front-desk-dates">{dates(stay)}</span>
          {stay.state === "booked" ? (
            <fieldset className={s.stepper} aria-labelledby="front-desk-dates">
              <button
                type="button"
                aria-label="One day earlier"
                onClick={() => onMove(stay.room, stay.from - 1)}
              >
                <Minus aria-hidden />
              </button>
              <span>1 day</span>
              <button
                type="button"
                aria-label="One day later"
                onClick={() => onMove(stay.room, stay.from + 1)}
              >
                <Plus aria-hidden />
              </button>
            </fieldset>
          ) : (
            <p>{room.kind} room</p>
          )}
        </div>
      </div>

      <Breakfast
        on={stay.breakfast}
        people={stay.people}
        disabled={gone}
        onChange={(breakfast) => onChange({ breakfast })}
      />

      <dl className={s.bill}>
        <div>
          <dt>
            {nightText(count)} at {pounds(stay.rate)}
          </dt>
          <dd>{pounds(count * stay.rate)}</dd>
        </div>
        {stay.breakfast && (
          <div>
            <dt>
              {count * stay.people} {count * stay.people === 1 ? "breakfast" : "breakfasts"}
            </dt>
            <dd>{pounds(count * stay.people * BREAKFAST)}</dd>
          </div>
        )}
        <div className={s.sum}>
          <dt>{gone ? "Paid" : "Total"}</dt>
          <dd>{pounds(total(stay))}</dd>
        </div>
      </dl>

      <label className={s.note}>
        Note for the desk
        <textarea
          rows={2}
          value={stay.note}
          placeholder="Nothing written yet"
          onChange={(e) => onChange({ note: e.target.value })}
        />
      </label>

      {stay.state === "booked" && stay.from === TODAY && (
        <button type="button" className={s.main} onClick={onIn}>
          Check in
        </button>
      )}
      {stay.state === "in" && stay.from < TODAY && (
        <button type="button" className={s.main} onClick={onOut}>
          {stay.to === TODAY ? "Check out" : "Check out early"}
        </button>
      )}
    </section>
  );
}

export function WalkIn({
  stays,
  first,
  onAdd,
  onClose,
}: {
  stays: Stay[];
  /** The room that was asked for, if any. */
  first?: number;
  onAdd: (stay: Omit<Stay, "id">) => void;
  onClose: () => void;
}) {
  const free = freeRooms(stays, TODAY);
  const [chosen, setRoom] = useState(
    () =>
      (free.find((r) => r.id === first) ?? free.find((r) => !stillIn(stays, r.id)) ?? free[0])?.id,
  );
  const [guest, setGuest] = useState("");
  const [people, setPeople] = useState(1);
  const [wanted, setNights] = useState(1);
  const [breakfast, setBreakfast] = useState(false);
  const [wrong, setWrong] = useState(false);
  const room = free.find((r) => r.id === chosen) ?? free[0];

  if (!room)
    return (
      <section className={s.detail} aria-label="Walk-in">
        <Head title="Full tonight" onClose={onClose}>
          Every room is taken.
        </Head>
      </section>
    );

  const most = nightsFree(stays, room.id);
  const count = Math.min(wanted, most);
  const heads = Math.min(people, room.sleeps);
  const cost = count * (room.price + (breakfast ? BREAKFAST * heads : 0));
  const waiting = stillIn(stays, room.id);

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!guest.trim()) return setWrong(true);
    if (waiting) return;
    onAdd({
      guest: guest.trim(),
      people: heads,
      room: room.id,
      from: TODAY,
      to: TODAY + count,
      state: "in",
      rate: room.price,
      breakfast,
      note: "",
    });
  };
  const stepper = (name: string, value: number, max: number, set: (n: number) => void) => (
    <div className={s.count}>
      <span>{name}</span>
      <fieldset className={s.stepper} aria-label={name}>
        <button
          type="button"
          aria-label={`Fewer ${name.toLowerCase()}`}
          disabled={value <= 1}
          onClick={() => set(value - 1)}
        >
          <Minus aria-hidden />
        </button>
        <output>{value}</output>
        <button
          type="button"
          aria-label={`More ${name.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => set(value + 1)}
        >
          <Plus aria-hidden />
        </button>
      </fieldset>
    </div>
  );

  return (
    <form className={s.detail} aria-label="Walk-in" onSubmit={add} noValidate>
      <Head title="Walk-in" onClose={onClose}>
        From tonight, {free.length} {free.length === 1 ? "room is" : "rooms are"} free
      </Head>
      <label className={s.field}>
        Name of the guest
        <input
          value={guest}
          autoComplete="off"
          aria-invalid={wrong}
          onChange={(e) => {
            setGuest(e.target.value);
            setWrong(false);
          }}
        />
        {wrong && <small role="alert">Write a name first.</small>}
      </label>
      <fieldset className={s.choices}>
        <legend>Room</legend>
        {free.map((r) => (
          <label key={r.id}>
            <input
              type="radio"
              name="room"
              checked={r.id === room.id}
              onChange={() => setRoom(r.id)}
            />
            <span>
              <b>{r.id}</b> {r.kind}
              <em>{pounds(r.price)}</em>
            </span>
          </label>
        ))}
      </fieldset>
      {stepper("Nights", count, most, setNights)}
      {stepper("Guests", heads, room.sleeps, setPeople)}
      <Breakfast on={breakfast} people={heads} onChange={setBreakfast} />
      <p className={s.hint}>
        {waiting
          ? `${surname(waiting)} has to check out of room ${room.id} first.`
          : most < 14 && count === most
            ? `The next guest comes on ${TODAY + most} June.`
            : ""}
      </p>
      <button type="submit" className={s.main} disabled={!!waiting}>
        Check in, {pounds(cost)}
      </button>
    </form>
  );
}
