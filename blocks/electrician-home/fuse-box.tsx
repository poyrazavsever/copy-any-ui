"use client";

import { Phone } from "lucide-react";
import { type MouseEvent, useState } from "react";
import { CIRCUITS } from "./circuits";
import s from "./electrician-home.module.css";
import { House } from "./house";
import { jobById, PHONE, pounds, TEL, VISIT } from "./prices";

const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "All eight"];

/** The whole breaker takes the knock when the lever lands. */
function knock(e: MouseEvent<HTMLButtonElement>, down: boolean) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const y = down ? 3 : -3;
  e.currentTarget.animate(
    [
      { transform: "none" },
      { transform: "none", offset: 0.28 },
      { transform: `translateY(${y}px)`, offset: 0.42 },
      { transform: `translateY(${-y / 3}px)`, offset: 0.7 },
      { transform: "none" },
    ],
    { duration: 360, easing: "ease-out" },
  );
}

type BreakerProps = {
  label: string;
  name: string;
  rating: string;
  on: boolean;
  wide?: boolean;
  onFlip: () => void;
};

function Breaker({ label, name, rating, on, wide, onFlip }: BreakerProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={name}
      className={wide ? `${s.breaker} ${s.main}` : s.breaker}
      onClick={(e) => {
        knock(e, on);
        onFlip();
      }}
    >
      <span className={s.face}>
        <span className={s.rating}>{rating}</span>
        <span className={s.slot}>
          <span className={s.lever} />
        </span>
      </span>
      <span className={s.strip}>{label}</span>
    </button>
  );
}

export function FuseBox() {
  const [main, setMain] = useState(true);
  const [off, setOff] = useState<string[]>(["kitchen"]);
  const dark = main ? off : CIRCUITS.map((c) => c.id);
  const one = main && off.length === 1 ? CIRCUITS.find((c) => c.id === off[0]) : undefined;
  const job = one && jobById(one.job);

  let answer = "None. All on.";
  let text = "This is how it should look. Flip a breaker and see which room goes dark.";
  if (!main) {
    answer = "The whole house.";
    text =
      "Are the neighbours dark too? Then it is a power cut: call 105, it is free. If it is only you, call us.";
  } else if (one) {
    answer = one.answer;
    text = one.text;
  } else if (off.length > 1) {
    answer = `${COUNT[off.length]} rooms.`;
    text =
      "Several at once can mean that one safety switch protects them all, or that they share a fault. Leave them off and call.";
  }

  const flip = (id: string) =>
    setOff((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title">Which fuse is it?</h1>
      <House dark={dark} />

      <div className={s.boxWrap}>
        <fieldset className={s.box}>
          <legend className={s.hidden}>Fuse box, a main switch and eight breakers</legend>
          <div className={s.rail}>
            <Breaker
              label="Main"
              name="Main switch"
              rating="100A"
              on={main}
              wide
              onFlip={() => setMain((m) => !m)}
            />
            {CIRCUITS.map((c) => (
              <Breaker
                key={c.id}
                label={c.label}
                name={`${c.label} breaker`}
                rating={c.rating}
                on={!off.includes(c.id)}
                onFlip={() => flip(c.id)}
              />
            ))}
          </div>
        </fieldset>
        <p className={s.note}>
          Up is on, down is off. In your house one breaker may feed several rooms.
        </p>
      </div>

      <div className={s.answer}>
        <div aria-live="polite">
          <p className={s.which}>{answer}</p>
          <p className={s.why}>{text}</p>
          <dl className={s.cost}>
            <div>
              <dt>Visit, fault found</dt>
              <dd>{pounds(VISIT)}</dd>
            </div>
            <div>
              <dt>
                {job ? `Or, if this fixes it: ${job.name.toLowerCase()}` : "Or a fixed price job"}
              </dt>
              <dd>{job ? pounds(job.price) : <a href="#prices">See the list</a>}</dd>
            </div>
          </dl>
          <p className={s.small}>You pay one or the other, never both.</p>
        </div>
        <a className={s.call} href={TEL}>
          <Phone aria-hidden="true" />
          <span>
            <span className={s.hidden}>Call </span>
            {PHONE}
          </span>
        </a>
      </div>
    </section>
  );
}
