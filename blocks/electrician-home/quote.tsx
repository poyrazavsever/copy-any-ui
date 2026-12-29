"use client";

import { Check, Minus, Plus } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./electrician-home.module.css";
import { APPLIANCES, guide, LENGTHS, PARKING, type Plan, pounds, sum } from "./prices";

const STEPS = ["What is it for?", "A few details", "Where do we reach you?"];

const BIG = [
  { id: "charger", name: "Car charger", note: "A 7 kW wall charger at home" },
  { id: "kitchen", name: "New kitchen", note: "Circuits, sockets and appliances" },
] as const;

const FIELDS = [
  { id: "name", label: "Name", auto: "name", type: "text", hint: "Tell us what to call you." },
  { id: "phone", label: "Phone", auto: "tel", type: "tel", hint: "We need at least ten digits." },
  {
    id: "postcode",
    label: "Postcode",
    auto: "postal-code",
    type: "text",
    hint: "So we know how far it is.",
  },
] as const;

type Contact = Record<(typeof FIELDS)[number]["id"], string>;

const good = (id: keyof Contact, v: string) =>
  id === "phone" ? v.replace(/\D/g, "").length >= 10 : v.trim().length >= (id === "name" ? 2 : 5);

type ChoiceProps<T extends string> = {
  legend: string;
  name: string;
  options: readonly T[];
  value: T;
  onPick: (v: T) => void;
};

function Choice<T extends string>({ legend, name, options, value, onPick }: ChoiceProps<T>) {
  return (
    <fieldset className={s.choice}>
      <legend>{legend}</legend>
      <div>
        {options.map((o) => (
          <label key={o}>
            <input type="radio" name={name} checked={value === o} onChange={() => onPick(o)} />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Quote() {
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);
  const [contact, setContact] = useState<Contact>({ name: "", phone: "", postcode: "" });
  const [plan, setPlan] = useState<Plan>({
    job: "charger",
    parking: "On a drive",
    length: "Up to 10 m",
    appliances: ["Oven", "Hob"],
    sockets: 4,
  });
  const head = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const set = (p: Partial<Plan>) => setPlan((old) => ({ ...old, ...p }));

  // biome-ignore lint/correctness/useExhaustiveDependencies: focus follows the step
  useEffect(() => {
    if (moved.current) head.current?.focus();
  }, [step]);

  const go = (n: number) => {
    moved.current = true;
    setTried(false);
    setStep(n);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 2) return go(step + 1);
    const bad = FIELDS.find((f) => !good(f.id, contact[f.id]));
    if (!bad) return go(3);
    setTried(true);
    e.currentTarget.querySelector<HTMLInputElement>(`#q-${bad.id}`)?.focus();
  };

  const lines = guide(plan);
  const charger = plan.job === "charger";
  const street = charger && plan.parking === "On the street";
  const open = street || (charger && plan.length === "Not sure");

  let small = "With parts and VAT, before the plasterer comes. The appliances are yours.";
  if (street)
    small = "A cable across the pavement needs the council first. Ask us before you buy anything.";
  else if (charger) small = "With charger, cable and VAT. We tell the network operator for you.";

  return (
    <section className={s.quote} id="quote" aria-labelledby="quote-title">
      <div className={s.bill}>
        <h2 id="quote-title">Car charger or new kitchen?</h2>
        <p>Three short steps. We come and look, then you get one fixed price in writing.</p>
        <div aria-live="polite">
          <dl>
            {lines.map(([line, price]) => (
              <div key={line}>
                <dt>{line}</dt>
                <dd>{pounds(price)}</dd>
              </div>
            ))}
            <div className={s.sum}>
              <dt>{open ? "Guide price, from" : "Guide price"}</dt>
              <dd>{pounds(sum(lines))}</dd>
            </div>
          </dl>
          <p className={s.small}>{small}</p>
        </div>
      </div>

      <form className={s.form} onSubmit={submit} noValidate>
        {step < 3 ? (
          <>
            <div className={s.progress} aria-hidden="true">
              {STEPS.map((t, i) => (
                <span key={t} data-done={i <= step} />
              ))}
            </div>
            <h3 ref={head} tabIndex={-1}>
              <span>{step + 1}/3</span> {STEPS[step]}
            </h3>

            {step === 0 && (
              <fieldset className={s.big}>
                <legend className={s.hidden}>Job</legend>
                <div>
                  {BIG.map((b) => (
                    <label key={b.id}>
                      <input
                        type="radio"
                        name="job"
                        checked={plan.job === b.id}
                        onChange={() => set({ job: b.id })}
                      />
                      <span>
                        <b>{b.name}</b>
                        {b.note}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 1 && charger && (
              <>
                <Choice
                  legend="Where does the car sleep?"
                  name="parking"
                  options={PARKING}
                  value={plan.parking}
                  onPick={(parking) => set({ parking })}
                />
                <Choice
                  legend="From the fuse box to the car"
                  name="length"
                  options={LENGTHS}
                  value={plan.length}
                  onPick={(length) => set({ length })}
                />
              </>
            )}

            {step === 1 && !charger && (
              <>
                <fieldset className={s.choice}>
                  <legend>What should we connect?</legend>
                  <div>
                    {APPLIANCES.map((a) => (
                      <label key={a}>
                        <input
                          type="checkbox"
                          checked={plan.appliances.includes(a)}
                          onChange={(e) =>
                            set({
                              appliances: e.target.checked
                                ? [...plan.appliances, a]
                                : plan.appliances.filter((x) => x !== a),
                            })
                          }
                        />
                        <span>{a}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className={s.count}>
                  <p id="q-sockets">New double sockets</p>
                  <button
                    type="button"
                    aria-label="One socket less"
                    disabled={plan.sockets === 0}
                    onClick={() => set({ sockets: plan.sockets - 1 })}
                  >
                    <Minus aria-hidden="true" />
                  </button>
                  <output aria-labelledby="q-sockets">{plan.sockets}</output>
                  <button
                    type="button"
                    aria-label="One socket more"
                    disabled={plan.sockets === 12}
                    onClick={() => set({ sockets: plan.sockets + 1 })}
                  >
                    <Plus aria-hidden="true" />
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <div className={s.fields}>
                {FIELDS.map((f) => {
                  const bad = tried && !good(f.id, contact[f.id]);
                  return (
                    <div key={f.id}>
                      <label htmlFor={`q-${f.id}`}>{f.label}</label>
                      <input
                        id={`q-${f.id}`}
                        name={f.id}
                        type={f.type}
                        autoComplete={f.auto}
                        required
                        value={contact[f.id]}
                        aria-invalid={bad}
                        aria-describedby={bad ? `q-${f.id}-hint` : undefined}
                        onChange={(e) => setContact({ ...contact, [f.id]: e.target.value })}
                      />
                      {bad && (
                        <p id={`q-${f.id}-hint`} className={s.error}>
                          {f.hint}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className={s.steps}>
              {step > 0 && (
                <button type="button" className={s.back} onClick={() => go(step - 1)}>
                  Back
                </button>
              )}
              <button type="submit" className={s.next}>
                {step === 2 ? "Ask for a visit" : "Next"}
              </button>
            </div>
          </>
        ) : (
          <div className={s.done}>
            <Check aria-hidden="true" />
            <h3 ref={head} tabIndex={-1}>
              Thank you, {contact.name.trim()}.
            </h3>
            <p>
              {charger ? "Car charger" : "New kitchen"}, {contact.postcode.trim().toUpperCase()}. We
              ring {contact.phone.trim()} within one working day to find a time to look at it.
            </p>
            <button type="button" className={s.back} onClick={() => go(0)}>
              Start again
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
