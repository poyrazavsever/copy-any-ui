"use client";

import { Check, Minus, Plus } from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import {
  EXTRAS,
  GROUPS,
  money,
  PLANS,
  type Plan,
  priceOf,
  QUESTIONS,
  savedOn,
  TERMS,
  type Term,
} from "./data";
import s from "./pricing-violet.module.css";
import { Roll } from "./roll";
import { TermSwitch } from "./switch";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Plans() {
  const [termAt, setTermAt] = useState(1);
  const [planId, setPlanId] = useState("weekly");
  const [picked, setPicked] = useState<string[]>(["sound"]);
  // What has landed in the total so far: an extra counts once its price has flown over.
  const [landed, setLanded] = useState<string[]>(["sound"]);
  const [look, setLook] = useState("weekly");
  const [sent, setSent] = useState(false);
  const total = useRef<HTMLParagraphElement>(null);
  const flights = useRef(new Map<string, Animation>());

  const term = TERMS[termAt] as Term;
  const plan = PLANS.find((p) => p.id === planId) as Plan;
  const extrasOf = (ids: string[]) =>
    EXTRAS.filter((e) => ids.includes(e.id)).reduce((t, e) => t + e.price, 0);
  const shown = priceOf(plan, term) + extrasOf(landed);
  const sum = priceOf(plan, term) + extrasOf(picked);

  useEffect(() => {
    const all = flights.current;
    return () => {
      for (const f of all.values()) f.cancel();
    };
  }, []);

  /** Throws a price tag from one place to another along an arc. */
  const fly = (id: string, text: string, from: DOMRect, to: DOMRect, home: Element) => {
    flights.current.get(id)?.cancel();
    if (calm()) return Promise.resolve(true);
    const tag = document.createElement("span");
    tag.className = s.flyer ?? "";
    tag.textContent = text;
    home.append(tag);
    const [x0, y0] = [from.left + from.width / 2, from.top + from.height / 2];
    const [x1, y1] = [to.left + to.width / 2, to.top + to.height / 2];
    const lift = 70 + Math.abs(x1 - x0) * 0.16;
    const frames = Array.from({ length: 17 }, (_, i) => {
      const t = i / 16;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t - 4 * lift * t * (1 - t);
      const size = t < 0.2 ? 0.7 + t * 2 : 1.1 - (t - 0.2) * 0.45;
      return {
        transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${(t - 0.5) * 16}deg) scale(${size})`,
        opacity: t > 0.94 ? 0 : 1,
      };
    });
    const run = tag.animate(frames, {
      duration: 640,
      easing: "cubic-bezier(0.45, 0.05, 0.5, 1)",
      fill: "both",
    });
    flights.current.set(id, run);
    return run.finished
      .then(
        () => true,
        () => false,
      )
      .finally(() => {
        tag.remove();
        if (flights.current.get(id) === run) flights.current.delete(id);
      });
  };

  const toggle = async (id: string, el: HTMLElement) => {
    const extra = EXTRAS.find((e) => e.id === id);
    const box = total.current?.getBoundingClientRect();
    const home = el.closest(`.${s.root}`);
    if (!extra || !box || !home) return;
    const on = !picked.includes(id);
    setPicked((list) => (on ? [...list, id] : list.filter((v) => v !== id)));
    const chip = (el.querySelector("[data-price]") ?? el).getBoundingClientRect();
    if (!on) {
      setLanded((list) => list.filter((v) => v !== id));
      if (landed.includes(id)) fly(id, `-${money(extra.price)}`, box, chip, home);
      else flights.current.get(id)?.cancel();
      return;
    }
    if (await fly(id, `+${money(extra.price)}`, chip, box, home)) {
      setLanded((list) => (list.includes(id) ? list : [...list, id]));
      if (!calm())
        total.current?.animate(
          [{ transform: "none" }, { transform: "scale(1.06)", offset: 0.3 }, { transform: "none" }],
          { duration: 420, easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
        );
    }
  };

  const chosenExtras = EXTRAS.filter((e) => picked.includes(e.id)).map((e) => e.name.toLowerCase());
  const extrasText = chosenExtras.length
    ? ` with ${chosenExtras.join(", ").replace(/, ([^,]*)$/, " and $1")}`
    : "";
  const termText = { month: "month by month", quarter: "by the quarter", year: "by the year" }[
    term.id
  ];

  return (
    <main id="top">
      <section className={s.offer} aria-labelledby="plans-title">
        <div className={s.head}>
          <h1 id="plans-title">Plans</h1>
          <div className={s.commit}>
            <p>
              You film. We cut.
              <br />
              Commit for longer and pay less.
            </p>
            <TermSwitch value={termAt} onChange={setTermAt} />
          </div>
        </div>

        <ul className={s.cards}>
          {PLANS.map((p, i) => (
            <Card
              key={p.id}
              plan={p}
              term={term}
              order={i}
              chosen={p.id === planId}
              onChoose={() => {
                setPlanId(p.id);
                setSent(false);
              }}
            />
          ))}
        </ul>

        <section className={s.strip} aria-labelledby="extras-title">
          <div>
            <h2 id="extras-title">Extras</h2>
            <p>Add them to any plan, stop them any month.</p>
          </div>
          <ul className={s.extras}>
            {EXTRAS.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  aria-pressed={picked.includes(e.id)}
                  onClick={(ev) => toggle(e.id, ev.currentTarget)}
                >
                  <span className={s.dot} aria-hidden="true">
                    <Plus />
                    <Check />
                  </span>
                  {e.name}
                  <span data-price>{money(e.price)}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className={s.sum}>
            <p ref={total} className={s.total}>
              <Roll amount={shown} />
              <span className={s.per}>/ month</span>
            </p>
            <p className={s.billed}>
              {plan.name}
              {picked.length ? ` and ${picked.length} extra${picked.length > 1 ? "s" : ""}` : ""},{" "}
              {term.billed(money(sum * term.months))}
            </p>
          </div>
          <a href="#start" className={s.go}>
            Start with {plan.name}
          </a>
        </section>
        <p className={s.srOnly} role="status">
          {plan.name} {termText}
          {extrasText}: {money(sum)} a month
        </p>
      </section>

      <section id="compare" className={s.compare} aria-labelledby="compare-title">
        <h2 id="compare-title">Side by side</h2>
        <fieldset className={s.pick}>
          <legend className={s.srOnly}>Plan to show</legend>
          {PLANS.map((p) => (
            <label key={p.id}>
              <input
                type="radio"
                name="look"
                checked={look === p.id}
                onChange={() => setLook(p.id)}
                className={s.srOnly}
              />
              <span>{p.name}</span>
            </label>
          ))}
        </fieldset>
        <table className={s.table} data-look={look}>
          <thead>
            <tr>
              <td />
              {PLANS.map((p) => (
                <th key={p.id} scope="col" data-plan={p.id}>
                  <span>{p.name}</span>
                  <Roll amount={priceOf(p, term)} places={String(p.monthly).length} />
                </th>
              ))}
            </tr>
          </thead>
          {GROUPS.map((g) => (
            <tbody key={g.name}>
              <tr className={s.group}>
                <th scope="rowgroup" colSpan={4}>
                  {g.name}
                </th>
              </tr>
              {g.rows.map(([label, ...cells]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {cells.map((c, i) => (
                    <td key={PLANS[i]?.id} data-plan={PLANS[i]?.id}>
                      {c === true ? (
                        <span className={s.yes}>
                          <Check aria-hidden="true" />
                          <span className={s.srOnly}>Included</span>
                        </span>
                      ) : c === false ? (
                        <span className={s.no}>
                          <Minus aria-hidden="true" />
                          <span className={s.srOnly}>Not included</span>
                        </span>
                      ) : (
                        c
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </section>

      <section id="questions" className={s.questions} aria-labelledby="questions-title">
        <h2 id="questions-title">Questions</h2>
        <div>
          {QUESTIONS.map((x) => (
            <details key={x.q} name="violet-questions">
              <summary>
                {x.q}
                <Plus aria-hidden="true" />
              </summary>
              <p>{x.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="start" className={s.start} aria-labelledby="start-title">
        <h2 id="start-title">Send us the footage</h2>
        <div>
          <p className={s.recap}>
            {plan.name} {termText}
            {extrasText}. {money(sum)} a month.
          </p>
          {sent ? (
            <p className={s.thanks} role="status">
              <Check aria-hidden="true" />
              Thank you. The upload link is on its way.
            </p>
          ) : (
            <form
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                setSent(true);
              }}
            >
              <label>
                <span className={s.srOnly}>Your email</span>
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="you@yourfilm.com"
                />
              </label>
              <button type="submit">Get the upload link</button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

function Card({
  plan,
  term,
  order,
  chosen,
  onChoose,
}: {
  plan: Plan;
  term: Term;
  order: number;
  chosen: boolean;
  onChoose: () => void;
}) {
  const card = useRef<HTMLLIElement>(null);
  const tag = useRef<HTMLParagraphElement>(null);
  const saved = savedOn(plan, term);
  const [text, setText] = useState(money(saved));
  const first = useRef(true);

  // A new saving is stamped on: the tag comes down on the card and the card gives a little.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!saved) return;
    setText(money(saved));
    if (calm()) return;
    const delay = 240 + order * 110;
    const runs = [
      tag.current?.animate(
        [
          {
            opacity: 0,
            transform: "translate(14px, -46px) rotate(16deg) scale(2)",
            easing: "cubic-bezier(0.6, 0, 1, 0.6)",
          },
          { opacity: 1, transform: "rotate(-5deg) scale(0.9)", offset: 0.42, easing: "ease-out" },
          { transform: "rotate(2deg) scale(1.05)", offset: 0.68, easing: "ease-in-out" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 460, delay, fill: "backwards" },
      ),
      card.current?.animate(
        [
          { transform: "none" },
          { transform: "translateY(5px) rotate(0.5deg)", offset: 0.25 },
          { transform: "translateY(-1px)", offset: 0.6 },
          { transform: "none" },
        ],
        { duration: 380, delay: delay + 190, easing: "ease-out" },
      ),
    ];
    return () => {
      for (const r of runs) r?.cancel();
    };
  }, [saved, order]);

  return (
    <li ref={card} className={s.card} data-chosen={chosen || undefined}>
      <h2>{plan.name}</h2>
      <p className={s.note}>{plan.note}</p>
      <p ref={tag} className={s.tag} data-on={saved > 0 || undefined} aria-hidden={!saved}>
        Save {text}
      </p>
      <p className={s.price}>
        <Roll amount={priceOf(plan, term)} places={String(plan.monthly).length} wait={order * 60} />
        <span className={s.per}>/ month</span>
      </p>
      <ul className={s.points}>
        {plan.points.map((x) => (
          <li key={x}>
            <span className={s.dot} aria-hidden="true">
              <Check />
            </span>
            {x}
          </li>
        ))}
      </ul>
      <button
        type="button"
        aria-pressed={chosen}
        onClick={onChoose}
        style={{ "--order": order } as CSSProperties}
      >
        {chosen ? "Chosen" : "Choose"}
        <span className={s.srOnly}> {plan.name}</span>
      </button>
    </li>
  );
}
