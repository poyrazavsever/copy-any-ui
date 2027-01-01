import { type KeyboardEvent, type ReactNode, useState } from "react";
import { DAYS, DOCTORS, MODES, type Mode, PRACTICE, REASONS } from "./data";
import s from "./doctor-booking.module.css";
import { canSee, clock, keyOf, type Slot } from "./schedule";
import type { BookingState, Details } from "./use-booking";

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];

const Problem = ({ id, children }: { id: string; children?: string }) => (
  <p id={id} className={s.error} role="alert">
    {children}
  </p>
);

function Switch<T extends string>(p: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string; off?: boolean }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className={s.switch}>
      <legend className={s.srOnly}>{p.legend}</legend>
      {p.options.map((o) => (
        <label key={o.value}>
          <input
            type="radio"
            name={p.name}
            checked={o.value === p.value}
            disabled={o.off}
            onChange={() => p.onChange(o.value)}
          />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Row(p: {
  name: string;
  checked: boolean;
  disabled?: boolean;
  invalid: boolean;
  describedBy: string;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label className={s.row}>
      <input
        type="radio"
        name={p.name}
        checked={p.checked}
        disabled={p.disabled}
        aria-invalid={p.invalid}
        aria-describedby={p.invalid ? p.describedBy : undefined}
        onChange={p.onChange}
      />
      <span>{p.children}</span>
    </label>
  );
}

export function About({ b }: { b: BookingState }) {
  return (
    <>
      <Switch
        legend="Who is it for?"
        name="person"
        value={b.person}
        options={[
          { value: "me", label: "It is for me" },
          { value: "child", label: "It is for my child" },
        ]}
        onChange={b.setPerson}
      />
      <fieldset className={s.rows}>
        <legend className={s.srOnly}>Reason</legend>
        {REASONS.map((r) => (
          <Row
            key={r.id}
            name="reason"
            checked={b.reason?.id === r.id}
            invalid={!!b.errors.reason}
            describedBy="reason-error"
            onChange={() => b.setReason(r.id)}
          >
            {r.name}
            <small>{r.minutes} min</small>
          </Row>
        ))}
      </fieldset>
      <Problem id="reason-error">{b.errors.reason}</Problem>
    </>
  );
}

export function Who({ b }: { b: BookingState }) {
  return (
    <>
      <Switch
        legend="How would you like to talk?"
        name="mode"
        value={b.mode}
        options={(Object.keys(MODES) as Mode[]).map((m) => ({
          value: m,
          label: MODES[m].name,
          off: !b.reason?.modes.includes(m),
        }))}
        onChange={b.setMode}
      />
      <fieldset className={s.rows}>
        <legend className={s.srOnly}>Doctor</legend>
        <Row
          name="doctor"
          checked={b.doctorId === "any"}
          invalid={!!b.errors.doctor}
          describedBy="doctor-error"
          onChange={() => b.setDoctor("any")}
        >
          Whoever is free first
        </Row>
        {DOCTORS.map((d) => {
          const fits = canSee(d, b.person, b.mode);
          return (
            <Row
              key={d.id}
              name="doctor"
              checked={b.doctorId === d.id}
              disabled={!fits}
              invalid={!!b.errors.doctor}
              describedBy="doctor-error"
              onChange={() => b.setDoctor(d.id)}
            >
              <b className={s.face} aria-hidden="true">
                {d.initials}
              </b>
              {d.name}
              <small>
                {fits
                  ? d.about
                  : b.person === "child" && !d.children
                    ? "Sees adults only"
                    : `Not ${MODES[b.mode].name.toLowerCase()}`}
              </small>
            </Row>
          );
        })}
      </fieldset>
      <Problem id="doctor-error">{b.errors.doctor}</Problem>
    </>
  );
}

export function When({ b }: { b: BookingState }) {
  const first = b.slots[0];
  const [day, setDay] = useState(b.slot?.day ?? first?.day ?? 0);
  const active = b.slot ?? first;
  const find = (d: number, start: number) => b.slots.find((v) => v.day === d && v.start === start);

  const pick = (v: Slot, el?: HTMLElement | null) => {
    b.pick(v);
    setDay(v.day);
    const box = el?.closest("[role=radiogroup]");
    requestAnimationFrame(() =>
      box?.querySelector<HTMLElement>(`[data-key="${keyOf(v)}"]`)?.focus(),
    );
  };

  const keys = (e: KeyboardEvent<HTMLButtonElement>, at: Slot) => {
    const same = b.slots.filter((v) => v.day === at.day);
    const beside = (way: 1 | -1) => {
      for (let d = at.day + way; d >= 0 && d < DAYS.length; d += way) {
        const all = b.slots.filter((v) => v.day === d);
        if (all.length)
          return all.reduce((a, c) =>
            Math.abs(c.start - at.start) < Math.abs(a.start - at.start) ? c : a,
          );
      }
      return undefined;
    };
    const i = same.indexOf(at);
    const to = {
      ArrowDown: same[i + 1],
      ArrowUp: same[i - 1],
      ArrowRight: beside(1),
      ArrowLeft: beside(-1),
      Home: b.slots[0],
      End: b.slots[b.slots.length - 1],
    }[e.key];
    if (e.key.startsWith("Arrow") || to) e.preventDefault();
    if (to) pick(to, e.currentTarget);
  };

  if (!first) {
    return (
      <div className={s.none}>
        <p>
          {b.doctor?.name} has no {b.reason?.minutes} minutes free this week.
        </p>
        <button type="button" className={s.back} onClick={() => b.setDoctor("any")}>
          Show every doctor who is free
        </button>
      </div>
    );
  }

  return (
    <>
      <fieldset className={s.dayTabs}>
        <legend className={s.srOnly}>Day</legend>
        {DAYS.map((d, i) => (
          <button
            key={d.iso}
            type="button"
            aria-pressed={i === day}
            disabled={!b.slots.some((v) => v.day === i)}
            onClick={() => setDay(i)}
          >
            {d.short}
            <small>{d.date.split(" ")[0]}</small>
          </button>
        ))}
      </fieldset>
      <div
        className={s.week}
        role="radiogroup"
        aria-label="Free hours, Monday 10 to Friday 14 May"
        aria-describedby="slot-error"
      >
        <div className={s.axis} aria-hidden="true">
          <p />
          {HOURS.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>
        {DAYS.map((d, i) => (
          <div key={d.iso} className={s.day} data-show={i === day || undefined}>
            <p>
              {d.short} <span>{d.date.split(" ")[0]}</span>
            </p>
            {HOURS.map((h) => (
              <div key={h} className={s.hour}>
                <span aria-hidden="true">{h}</span>
                {[0, 30].map((m) => {
                  const v = find(i, h * 60 + m);
                  if (!v) return <i key={m} />;
                  const on = b.slot === v;
                  return (
                    // biome-ignore lint/a11y/useSemanticElements: arrow keys here follow the week, not the order in the document
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={`${d.name} ${clock(v.start)}${v === first ? ", the soonest" : ""}`}
                      data-key={keyOf(v)}
                      data-first={v === active || undefined}
                      data-soonest={v === first || undefined}
                      tabIndex={v === active ? 0 : -1}
                      onClick={(e) => pick(v, e.currentTarget)}
                      onKeyDown={(e) => keys(e, v)}
                    >
                      {clock(v.start)}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className={s.soon}>
        <i aria-hidden="true" /> The soonest is {DAYS[first.day].name} at {clock(first.start)}
      </p>
      <Problem id="slot-error">{b.errors.slot}</Problem>
    </>
  );
}

function Field(p: {
  b: BookingState;
  name: keyof Details;
  label: string;
  hint?: string;
  complete?: string;
  mode?: "numeric" | "tel";
  wide?: boolean;
}) {
  const error = p.b.errors[p.name];
  const id = `details-${p.name}`;
  return (
    <div className={s.field} data-wide={p.wide || undefined}>
      <label htmlFor={id}>{p.label}</label>
      <input
        id={id}
        value={p.b.details[p.name]}
        placeholder={p.hint}
        autoComplete={p.complete ?? "off"}
        inputMode={p.mode}
        aria-invalid={!!error}
        aria-describedby={`${id}-error`}
        onChange={(e) => p.b.write(p.name, e.target.value)}
      />
      <Problem id={`${id}-error`}>{error}</Problem>
    </div>
  );
}

export function Mine({ b }: { b: BookingState }) {
  const child = b.person === "child";
  return (
    <div className={s.fields}>
      <Field
        b={b}
        name="name"
        label={child ? "Your child's name" : "Your name"}
        complete={child ? "off" : "name"}
      />
      {child ? <Field b={b} name="parent" label="Your name" complete="name" /> : null}
      <Field
        b={b}
        name="born"
        label="Date of birth"
        hint="day / month / year"
        complete={child ? "off" : "bday"}
      />
      <Field b={b} name="phone" label="Phone" complete="tel" mode="tel" />
      <Field b={b} name="note" label="A word to the doctor, if you like" wide={!child} />
    </div>
  );
}

const ON_THE_DAY: Record<Mode, string> = {
  here: "Come five minutes early. The door on the left has no steps.",
  phone: "Keep your phone near. The doctor may call up to ten minutes late.",
  video: "Open the link from our text message. Any phone with a camera will do.",
};

export function Done({ b }: { b: BookingState }) {
  const [sure, setSure] = useState(false);
  if (b.cancelled) {
    return (
      <div className={s.done}>
        <p>The hour is free for somebody else now. Thank you for telling us.</p>
        <div className={s.move}>
          <button type="button" className={s.next} onClick={b.restart}>
            Book a new one
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className={s.done}>
      <h2>Have this ready</h2>
      <ul>
        {b.person === "child" ? <li>Your child's health record book</li> : null}
        {b.reason?.bring.map((item) => (
          <li key={item}>{item}</li>
        ))}
        <li>{ON_THE_DAY[b.mode]}</li>
      </ul>
      <p>
        If things change before then, call us on {PRACTICE.phone}. We cannot give advice through
        this page.
      </p>
      {sure ? (
        <div className={s.move}>
          <button type="button" className={s.next} onClick={b.cancel}>
            Yes, cancel it
          </button>
          <button type="button" className={s.back} onClick={() => setSure(false)}>
            Keep it
          </button>
        </div>
      ) : (
        <div className={s.move}>
          <button type="button" className={s.next} onClick={() => b.go(2)}>
            Move it
          </button>
          <button type="button" className={s.back} onClick={() => setSure(true)}>
            Cancel it
          </button>
        </div>
      )}
    </div>
  );
}
