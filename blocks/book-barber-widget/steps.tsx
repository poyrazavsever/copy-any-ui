import { CalendarPlus } from "lucide-react";
import { type CSSProperties, type ReactNode, useState } from "react";
import s from "./book-barber-widget.module.css";
import {
  BARBERS,
  type Booking,
  barberName,
  clock,
  DAYS,
  dayOf,
  firstFree,
  freeSpans,
  freeStarts,
  handsFor,
  isOpen,
  SERVICES,
  SHOP,
  serviceOf,
  type Who,
} from "./shop";

const focusIt = (el: HTMLElement | null) => el?.focus();

type Common = { notice?: string; back?: () => void };

function Head({ title, children, notice, back }: Common & { title: string; children?: ReactNode }) {
  return (
    <div className={s.head}>
      <h3 tabIndex={-1}>{title}</h3>
      {notice ? (
        <p className={s.notice} role="status">
          {notice}
        </p>
      ) : (
        children && <p>{children}</p>
      )}
      {back && (
        <button type="button" className={s.quiet} onClick={back}>
          Keep my booking as it is
        </button>
      )}
    </div>
  );
}

export function ServiceStep({
  value,
  onPick,
  ...head
}: Common & { value?: string; onPick: (id: string, el: Element) => void }) {
  return (
    <>
      <Head title="What are we doing?" {...head}>
        Same price whoever cuts it. You pay in the shop.
      </Head>
      <ul className={s.services}>
        {SERVICES.map((x) => (
          <li key={x.id}>
            <button
              type="button"
              aria-pressed={x.id === value}
              onClick={(e) => onPick(x.id, e.currentTarget)}
            >
              <b>
                <span data-word="">{x.noun}</span>
              </b>
              <span className={s.note}>{x.note}</span>
              <span className={s.mins}>{x.mins} min</span>
              <span className={s.price}>£{x.price}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

export function BarberStep({
  mins,
  value,
  onPick,
  ...head
}: Common & { mins: number; value?: Who; onPick: (id: Who, el: Element) => void }) {
  const people: { id: Who; name: string; note: string }[] = [
    ...BARBERS,
    { id: "anyone", name: "anyone", note: "Whoever has a chair free first" },
  ];
  return (
    <>
      <Head title="Who with?" {...head}>
        Pick a person, or let the clock decide.
      </Head>
      <ul className={s.people}>
        {people.map((p) => {
          const first = firstFree(p.id, mins);
          return (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={p.id === value}
                onClick={(e) => onPick(p.id, e.currentTarget)}
              >
                <b>
                  <span data-word="">{p.name}</span>
                </b>
                <span className={s.note}>{p.note}</span>
                <span className={s.week}>
                  {DAYS.slice(0, 7).map((d) => {
                    const on = isOpen(p.id, d.index);
                    return (
                      <i key={d.iso} data-on={on || undefined}>
                        <span aria-hidden="true">{d.weekday[0]}</span>
                        {on && <span className={s.hidden}>{d.weekday}, </span>}
                      </i>
                    );
                  })}
                </span>
                <span className={s.first}>
                  {first ? (
                    <>
                      First free{" "}
                      <strong>
                        {dayOf(first.day).weekday} {clock(first.time)}
                      </strong>
                    </>
                  ) : (
                    "Nothing free in these two weeks"
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** The day columns run from nine in the morning to eight at night. */
const TOP = 9 * 60;
const TALL = 11 * 60;
const place = (from: number, to: number) =>
  ({
    "--from": `${((from - TOP) / TALL) * 100}%`,
    "--tall": `${((to - from) / TALL) * 100}%`,
  }) as CSSProperties;

export function DayStep({
  mins,
  who,
  value,
  onPick,
  ...head
}: Common & {
  mins: number;
  who: Who;
  value?: number;
  onPick: (day: number, el: Element) => void;
}) {
  return (
    <>
      <Head title="Which day?" {...head}>
        The solid parts are free for {mins} minutes
        {who === "anyone" ? "" : ` with ${barberName(who)}`}.
      </Head>
      <div className={s.calendar}>
        <div className={s.hours} aria-hidden="true">
          {[9, 12, 15, 18, 20].map((hour) => (
            <span key={hour} style={place(hour * 60, hour * 60)}>
              {hour}:00
            </span>
          ))}
        </div>
        <ul className={s.days}>
          {DAYS.map((d) => {
            const count = freeStarts(who, d.index, mins).length;
            const open = isOpen(who, d.index);
            const off = who === "anyone" ? "closed" : "off";
            const state = count
              ? `${count} ${count === 1 ? "time" : "times"}`
              : open
                ? "full"
                : off;
            return (
              <li key={d.iso}>
                <button
                  type="button"
                  disabled={!count}
                  aria-pressed={d.index === value}
                  aria-label={`${d.full}, ${state}`}
                  onClick={(e) => onPick(d.index, e.currentTarget)}
                >
                  <span className={s.weekday}>
                    <span data-word="">{d.weekday.slice(0, 3)}</span>
                  </span>
                  <b>{d.number}</b>
                  <span className={s.bar} data-open={open || undefined}>
                    {freeSpans(who, d.index, mins).map(([from, to]) => (
                      <i key={from} style={place(from, to)} />
                    ))}
                  </span>
                  <span className={s.count}>
                    {count || state}
                    {count > 0 && <span className={s.unit}> {count === 1 ? "time" : "times"}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

const PARTS_OF_DAY = [
  { label: "Morning", from: 0, to: 12 * 60 },
  { label: "Afternoon", from: 12 * 60, to: 17 * 60 },
  { label: "After five", from: 17 * 60, to: 24 * 60 },
];

export function TimeStep({
  mins,
  who,
  day,
  value,
  onPick,
  onOtherDay,
  ...head
}: Common & {
  mins: number;
  who: Who;
  day: number;
  value?: number;
  onPick: (time: number, el: Element) => void;
  onOtherDay: () => void;
}) {
  const starts = freeStarts(who, day, mins);
  return (
    <>
      <div>
        <Head title="What time?" {...head}>
          {dayOf(day).full}. You will be out {mins} minutes later.
        </Head>
        <button type="button" className={s.quiet} onClick={onOtherDay}>
          Another day
        </button>
      </div>
      <div className={s.times}>
        {PARTS_OF_DAY.map((part) => {
          const here = starts.filter((t) => t >= part.from && t < part.to);
          return (
            <section key={part.label} aria-label={part.label}>
              <h4>{part.label}</h4>
              {here.length ? (
                <ul>
                  {here.map((t) => (
                    <li key={t}>
                      <button
                        type="button"
                        aria-pressed={t === value}
                        onClick={(e) => onPick(t, e.currentTarget)}
                      >
                        <span data-word="">{clock(t)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Nothing free</p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}

function Facts({ booking, hands }: { booking: Booking; hands: string }) {
  const { mins, price } = serviceOf(booking.service);
  return (
    <dl className={s.facts}>
      <div>
        <dt>When</dt>
        <dd>
          {dayOf(booking.day).full}, {clock(booking.time)} to {clock(booking.time + mins)}
        </dd>
      </div>
      <div>
        <dt>Who</dt>
        <dd>
          {hands}
          {booking.who === "anyone" && ", first one free"}
        </dd>
      </div>
      <div>
        <dt>Where</dt>
        <dd>
          {SHOP.name}, {SHOP.street}
        </dd>
      </div>
      <div>
        <dt>To pay</dt>
        <dd>£{price} in the shop, card or cash</dd>
      </div>
    </dl>
  );
}

export function DetailsStep({
  booking,
  name,
  mobile,
  onName,
  onMobile,
  onBook,
}: {
  booking: Booking;
  name: string;
  mobile: string;
  onName: (v: string) => void;
  onMobile: (v: string) => void;
  onBook: () => void;
}) {
  const [tried, setTried] = useState(false);
  const noName = tried && !name.trim();
  const noMobile = tried && mobile.replace(/\D/g, "").length < 10;
  return (
    <>
      <Head title="Whose chair is it?">
        A name to call out and a number in case we run late. We delete both the day after. No
        account.
      </Head>
      <form
        className={s.form}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          const wrong = !name.trim() ? "name" : mobile.replace(/\D/g, "").length < 10 && "mobile";
          if (wrong) e.currentTarget.querySelector<HTMLInputElement>(`[name=${wrong}]`)?.focus();
          else onBook();
        }}
      >
        <label>
          <span>First name</span>
          <input
            name="name"
            autoComplete="given-name"
            value={name}
            aria-invalid={noName}
            aria-describedby={noName ? "strop-name-help" : undefined}
            onChange={(e) => onName(e.target.value)}
          />
        </label>
        {noName && (
          <p id="strop-name-help" className={s.wrong}>
            We need something to call out.
          </p>
        )}
        <label>
          <span>Mobile number</span>
          <input
            name="mobile"
            type="tel"
            autoComplete="tel"
            value={mobile}
            aria-invalid={noMobile}
            aria-describedby={noMobile ? "strop-mobile-help" : undefined}
            onChange={(e) => onMobile(e.target.value)}
          />
        </label>
        {noMobile && (
          <p id="strop-mobile-help" className={s.wrong}>
            That looks too short for a phone number.
          </p>
        )}
        <button type="submit" className={s.primary}>
          Book the chair
        </button>
      </form>
      <Facts booking={booking} hands={barberName(handsFor(booking))} />
    </>
  );
}

export function DoneStep({
  booking,
  hands,
  name,
  notice,
  onSave,
  onChange,
  onCancel,
}: {
  booking: Booking;
  hands: string;
  name: string;
  notice?: string;
  onSave: () => void;
  onChange: () => void;
  onCancel: () => void;
}) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Head title={`See you ${dayOf(booking.day).weekday}, ${name.trim()}`} notice={notice}>
        It is in the book. If something comes up, tell us two hours before.
      </Head>
      <div className={s.actions}>
        <button type="button" className={s.primary} onClick={onSave}>
          <CalendarPlus size={20} aria-hidden="true" />
          Add to my calendar
        </button>
        <button type="button" className={s.second} onClick={onChange}>
          Change the time
        </button>
        {asking ? (
          <div className={s.sure}>
            <p id="strop-sure">Give the chair back?</p>
            <button type="button" ref={focusIt} aria-describedby="strop-sure" onClick={onCancel}>
              Yes, cancel it
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.closest("[data-sheet]")?.querySelector("h3")?.focus();
                setAsking(false);
              }}
            >
              No, keep it
            </button>
          </div>
        ) : (
          <button type="button" className={s.quiet} onClick={() => setAsking(true)}>
            Cancel the booking
          </button>
        )}
      </div>
      <Facts booking={booking} hands={hands} />
    </>
  );
}
