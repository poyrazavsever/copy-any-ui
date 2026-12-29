"use client";

import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./dog-groomer.module.css";
import {
  COATS,
  clock,
  DAYS,
  FROM_PRICE,
  MAX_KG,
  MIN_KG,
  QUIET,
  SIZES,
  STARTS,
  spell,
  TAKEN,
} from "./salon";
import { useSalon } from "./state";

/** A link to the form that already ticks the puppy visit. */
export function PuppyLink({ children }: { children: ReactNode }) {
  const { setVisit } = useSalon();
  return (
    <button
      className={s.button}
      type="button"
      onClick={() => {
        setVisit("puppy");
        document.getElementById("book")?.scrollIntoView();
      }}
    >
      {children}
    </button>
  );
}

/** On phones the way to the form stays under the thumb until the form is there. */
export function QuickBook() {
  const [away, setAway] = useState(true);
  useEffect(() => {
    const form = document.getElementById("book");
    if (!form) return;
    const watch = new IntersectionObserver(([entry]) =>
      setAway(!entry.isIntersecting && entry.boundingClientRect.top > 0),
    );
    watch.observe(form);
    return () => watch.disconnect();
  }, []);
  if (!away) return null;
  return (
    <a className={s.quick} href="#book">
      Book, from £{FROM_PRICE}
    </a>
  );
}

type Errors = { name?: string; kg?: string; phone?: string };

export function Booking() {
  const { coat, setCoat, kg, setKg, visit, setVisit, size, bookPrice, bookMinutes } = useSalon();
  const [name, setName] = useState("");
  const [weight, setWeight] = useState(String(kg));
  const [phone, setPhone] = useState("");
  const [nervous, setNervous] = useState(false);
  const [slot, setSlot] = useState("1-690");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const done = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);

  // The slider further up and this field are the same answer.
  if (
    Number(weight) !== kg &&
    weight !== "" &&
    Number(weight) >= MIN_KG &&
    Number(weight) <= MAX_KG
  )
    setWeight(String(kg));

  const [day, start] = slot.split("-").map(Number);
  const called = name.trim() || "Your dog";
  const coatName = COATS.find((item) => item.id === coat)?.name.toLowerCase();

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found: Errors = {};
    const number = Number(weight);
    if (!name.trim()) found.name = "What do we call your dog?";
    if (!weight || number < MIN_KG || number > MAX_KG)
      found.kg = `A number from ${MIN_KG} to ${MAX_KG}, or ring us.`;
    if (phone.replace(/\D/g, "").length < 7) found.phone = "We need a number to ring you back.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) form.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
    else setSent(true);
  };

  const field = (key: keyof Errors) => ({
    name: key,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
  });
  const problem = (key: keyof Errors) =>
    errors[key] && (
      <span className={s.error} id={`${key}-error`}>
        {errors[key]}
      </span>
    );

  return (
    <section className={s.booking} id="book" aria-labelledby="book-title">
      <div className={s.tag} aria-hidden="true">
        <svg viewBox="0 0 400 440" aria-hidden="true">
          <circle cx="200" cy="40" r="28" fill="none" stroke="var(--page-fg)" strokeWidth="9" />
          <circle cx="200" cy="240" r="196" fill="var(--page-bg)" />
          <circle cx="200" cy="74" r="13" fill="var(--page-accent)" />
        </svg>
        <div>
          <b style={{ fontSize: `${Math.min(4.6, 27 / Math.max(5, called.length))}em` }}>
            {called}
          </b>
          <span>
            {DAYS[day]}, {clock(start)} to {clock(start + bookMinutes)}
          </span>
          <span>£{bookPrice}</span>
        </div>
      </div>

      {sent ? (
        <div className={s.sent}>
          <h2 ref={done} tabIndex={-1} id="book-title">
            {called} is in the diary
          </h2>
          <p>
            {DAYS[day]} next week at {clock(start)}, {spell(bookMinutes)}, £{bookPrice}. We ring you
            on {phone} to confirm. Please bring the vaccination card.
          </p>
          <button className={s.plain} type="button" onClick={() => setSent(false)}>
            Change something
          </button>
        </div>
      ) : (
        <form
          ref={form}
          onSubmit={submit}
          onInput={(event) => {
            const { name: key } = event.target as HTMLInputElement;
            if (key in errors) setErrors({ ...errors, [key]: undefined });
          }}
          noValidate
        >
          <h2 id="book-title">Who is coming in?</h2>

          <div className={s.fields}>
            <label className={s.field}>
              <span>Name of the dog</span>
              <input
                {...field("name")}
                value={name}
                maxLength={18}
                autoComplete="off"
                onChange={(event) => setName(event.target.value)}
              />
              {problem("name")}
            </label>
            <label className={`${s.field} ${s.short}`}>
              <span>Weight in kg</span>
              <input
                {...field("kg")}
                value={weight}
                inputMode="numeric"
                autoComplete="off"
                onChange={(event) => {
                  const next = event.target.value.replace(/\D/g, "").slice(0, 2);
                  setWeight(next);
                  if (Number(next) >= MIN_KG && Number(next) <= MAX_KG) setKg(Number(next));
                }}
              />
              {problem("kg")}
            </label>
            <label className={s.field}>
              <span>Coat</span>
              <select
                value={coat}
                onChange={(event) =>
                  setCoat(COATS.find((item) => item.id === event.target.value)?.id ?? "long")
                }
              >
                {COATS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={s.field}>
              <span>Your phone</span>
              <input
                {...field("phone")}
                type="tel"
                value={phone}
                autoComplete="tel"
                onChange={(event) => setPhone(event.target.value)}
              />
              {problem("phone")}
            </label>
          </div>

          <fieldset className={s.kind}>
            <legend>What for</legend>
            <label>
              <input
                type="radio"
                name="visit"
                checked={visit === "groom"}
                onChange={() => setVisit("groom")}
              />
              Full groom
            </label>
            <label>
              <input
                type="radio"
                name="visit"
                checked={visit === "puppy"}
                onChange={() => setVisit("puppy")}
              />
              Puppy, first visit
            </label>
          </fieldset>

          <fieldset className={s.diary}>
            <legend>Next week</legend>
            <div>
              {DAYS.map((label, d) => (
                <div key={label} className={s.day}>
                  <span className={s.dayName}>
                    {label.slice(0, 3)}
                    <span className={s.srOnly}>{label.slice(3)}</span>
                  </span>
                  {STARTS.map((minute) => {
                    const id = `${d}-${minute}`;
                    const taken = TAKEN.has(id);
                    return (
                      <label key={id}>
                        <input
                          type="radio"
                          name="slot"
                          checked={slot === id}
                          disabled={taken}
                          onChange={() => setSlot(id)}
                          aria-label={`${label} ${clock(minute)}${taken ? ", taken" : id === QUIET ? ", the quiet one" : ""}`}
                        />
                        <span className={s.slot}>
                          {clock(minute)}
                          {id === QUIET && <small>quiet</small>}
                        </span>
                      </label>
                    );
                  })}
                </div>
              ))}
            </div>
          </fieldset>

          <label className={s.check}>
            <input
              type="checkbox"
              checked={nervous}
              onChange={(event) => {
                setNervous(event.target.checked);
                if (event.target.checked) setSlot(QUIET);
              }}
            />
            <span>My dog is nervous. Put us on the quiet table, Tuesday at nine.</span>
          </label>

          <div className={s.send}>
            <button className={s.button} type="submit">
              Book for £{bookPrice}
            </button>
            <p>
              {visit === "puppy"
                ? "Puppy, first visit"
                : `${SIZES[size].name} dog, ${coatName} coat`}
              , {spell(bookMinutes)}. Pay on the day. Free to cancel up to 24 hours before.
            </p>
          </div>
        </form>
      )}
    </section>
  );
}
