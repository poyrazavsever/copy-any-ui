"use client";

import { ArrowRight, BookOpen, Check, ChevronsRight, Feather } from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./pricing-oxblood.module.css";
import { Ribbon } from "./ribbon";

const MONTHLY = 20;
const YEARLY = 15;
const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

type PlanName = "Reader" | "Member";

const features: Record<PlanName, string[]> = {
  Reader: [
    "Two visits a month, any weekday",
    "The full catalogue, searchable",
    "Six low-resolution plates a month",
    "Drawing evenings at $8 a seat",
  ],
  Member: [
    "Come in whenever we are open",
    "Eight books at home for four weeks",
    "Every plate in print resolution",
    "Drawing evenings included",
  ],
};

function Price({ amount }: { amount: number }) {
  const wheels = [...String(amount)].map(Number);
  return (
    <p className={s.price}>
      <span className={s.srOnly}>${amount} a month</span>
      <span className={s.amount} aria-hidden="true">
        <sup>$</sup>
        {wheels.map((d, i) => {
          const place = `place-${wheels.length - i}`;
          return (
            <span key={place} className={s.wheel}>
              <span style={{ "--digit": d, "--order": i } as CSSProperties}>
                {digits.map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
      <span className={s.per} aria-hidden="true">
        a month
      </span>
    </p>
  );
}

function Card({
  name,
  icon,
  title,
  text,
  amount,
  note,
  cta,
  onChoose,
  children,
}: {
  name: PlanName;
  icon: ReactNode;
  title: string;
  text: string;
  amount: number;
  note: string;
  cta: string;
  onChoose: () => void;
  children?: ReactNode;
}) {
  return (
    <article className={s.card} data-plan={name} aria-labelledby={`plan-${name}`}>
      <h2 className={s.band} id={`plan-${name}`}>
        {name}
      </h2>
      <div className={s.panel}>
        {children}
        <span className={s.icon} aria-hidden="true">
          {icon}
        </span>
        <p className={s.planTitle}>{title}</p>
        <p className={s.planText}>{text}</p>
        <Price amount={amount} />
        <p className={s.note}>{note}</p>
        <button type="button" className={s.button} onClick={onChoose}>
          {cta}
        </button>
        <ul className={s.features}>
          {features[name].map((f) => (
            <li key={f}>
              <ChevronsRight aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function Pricing({ children }: { children: ReactNode }) {
  const [yearly, setYearly] = useState(true);
  const [plan, setPlan] = useState<PlanName>("Member");
  const [sent, setSent] = useState("");
  const edge = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLParagraphElement>(null);

  // The light leaves the slot the ribbon falls from and goes once round the card.
  useEffect(() => {
    const el = edge.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const runs = [...el.querySelectorAll<HTMLElement>("i")].map((light) =>
      light.animate(
        [
          { offsetDistance: yearly ? "0%" : "100%", opacity: 0 },
          { opacity: 1, offset: 0.08 },
          { opacity: 1, offset: 0.86 },
          { offsetDistance: yearly ? "100%" : "0%", opacity: 0 },
        ],
        {
          duration: yearly ? 2300 : 1300,
          delay: yearly ? 180 : 0,
          easing: "cubic-bezier(0.45, 0.05, 0.25, 1)",
        },
      ),
    );
    return () => {
      for (const run of runs) run.cancel();
    };
  }, [yearly]);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const choose = (name: PlanName) => {
    setPlan(name);
    setSent("");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const join = document.getElementById("join");
    join?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
    join?.querySelector<HTMLInputElement>(`input[value="${name}"]`)?.focus({ preventScroll: true });
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("email")));
  };

  const terms =
    plan === "Reader"
      ? "Reader, $0"
      : yearly
        ? `Member, $${YEARLY * 12} a year`
        : `Member, $${MONTHLY} a month`;

  return (
    <>
      <div className={s.billing}>
        <button
          type="button"
          role="switch"
          aria-checked={yearly}
          aria-label="Pay yearly"
          className={s.switch}
          onClick={() => setYearly((v) => !v)}
        >
          <span data-on={!yearly || undefined}>Monthly</span>
          <span className={s.track}>
            <span className={s.thumb} />
          </span>
          <span data-on={yearly || undefined}>Yearly</span>
        </button>
      </div>

      <div className={s.cards} id="plans">
        <Card
          name="Reader"
          icon={<BookOpen />}
          title="For a look around"
          text="Sit at the long table and see what we keep."
          amount={0}
          note="No card needed, no end date"
          cta="Get a reader’s ticket"
          onChoose={() => choose("Reader")}
        />
        <div className={s.lit}>
          <div className={s.glow} aria-hidden="true" ref={edge}>
            <i />
            <span className={s.ring}>
              <i />
            </span>
          </div>
          <Card
            name="Member"
            icon={<Feather />}
            title="For working illustrators"
            text="Take the shelves home and print from them."
            amount={yearly ? YEARLY : MONTHLY}
            note={
              yearly
                ? `$${YEARLY * 12} once a year, $${(MONTHLY - YEARLY) * 12} less than monthly`
                : `$${MONTHLY} each month, stop whenever you like`
            }
            cta="Become a member"
            onChoose={() => choose("Member")}
          >
            <Ribbon down={yearly} label="25%" />
          </Card>
        </div>
      </div>

      {children}

      <section className={s.join} id="join" aria-labelledby="join-title">
        <h2 id="join-title" className={s.heading}>
          The kett<em>l</em>e is on <em>f</em>rom te<em>n</em>
        </h2>
        {sent ? (
          <p className={s.sent} ref={done} tabIndex={-1}>
            <span aria-hidden="true">
              <Check />
            </span>
            Your {plan.toLowerCase()}’s ticket is on its way to {sent}. Show it at the desk.
          </p>
        ) : (
          <form className={s.form} onSubmit={submit}>
            <fieldset className={s.choice}>
              <legend className={s.srOnly}>Plan</legend>
              {(["Reader", "Member"] as const).map((name) => (
                <label key={name}>
                  <input
                    type="radio"
                    name="plan"
                    value={name}
                    checked={plan === name}
                    onChange={() => setPlan(name)}
                  />
                  <span>{name}</span>
                </label>
              ))}
            </fieldset>
            <div className={s.field}>
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder="you@studio.com"
                aria-label="Email address"
              />
              <button type="submit" aria-label="Send my ticket">
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
            <p className={s.terms} aria-live="polite">
              {terms}
              {plan === "Member" && ". You pay at the desk on your first visit."}
            </p>
          </form>
        )}
      </section>
    </>
  );
}
