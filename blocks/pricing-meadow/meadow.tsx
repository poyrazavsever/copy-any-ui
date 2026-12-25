"use client";

import { ArrowRight, Check } from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { Compare } from "./compare";
import { createField, type Field } from "./field";
import { basis, best, euro, fit, LIMIT, type PlanId, persons, plans, total } from "./plans";
import s from "./pricing-meadow.module.css";

const START = 24;

export function Meadow({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLUListElement>(null);
  const field = useRef<Field | null>(null);
  const email = useRef<HTMLInputElement>(null);
  const hand = useRef<{ x: number; t: number } | null>(null);
  const [people, setPeople] = useState(START);
  const [yearly, setYearly] = useState(false);
  const [choice, setChoice] = useState<PlanId | null>(null);
  const [sent, setSent] = useState("");
  const right = best(people);
  const picked = choice ?? right;
  const pickedName = plans.find((p) => p.id === picked)?.name;

  useEffect(() => {
    const [box, a, b, rule, list] = [
      stage.current,
      back.current,
      front.current,
      line.current,
      cards.current,
    ];
    if (!box || !a || !b || !rule || !list) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let f: Field | null = null;
    try {
      f = createField(a, b, calm);
    } catch (e) {
      console.warn("The meadow needs WebGL:", e);
    }
    if (!f) return;
    const meadow = f;
    field.current = meadow;
    meadow.people(START);
    let was = "";
    let timer = 0;
    const measure = () => {
      const top = box.getBoundingClientRect();
      const spot = (el: Element) => {
        const r = (el as HTMLElement).getBoundingClientRect();
        return { x: r.left - top.left, y: r.top - top.top, w: r.width, h: r.height };
      };
      const [w, h] = [box.clientWidth, box.clientHeight];
      const now = `${w}x${h}`;
      if (now === was) return;
      was = now;
      const track = spot(rule);
      meadow.size(
        {
          w,
          h,
          horizon: Math.round(track.y + track.h / 2),
          cards: [...list.children].map(spot),
          track: { x: track.x, y: track.y - 34, w: track.w, h: 72 },
        },
        Math.min(2, devicePixelRatio || 1),
      );
    };
    measure();
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 120);
    });
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => meadow.show(e.isIntersecting));
    io.observe(box);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
      io.disconnect();
      meadow.end();
      field.current = null;
    };
  }, []);

  const count = (n: number) => {
    setPeople(n);
    field.current?.people(n);
  };
  const bill = (y: boolean) => {
    if (y === yearly) return;
    setYearly(y);
    field.current?.time(y ? 1 : 0);
  };
  const stir = (e: PointerEvent<HTMLElement>) => {
    const p = hand.current;
    hand.current = { x: e.clientX, t: e.timeStamp };
    if (e.pointerType !== "mouse" || !p || e.timeStamp - p.t > 120) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (Math.abs(e.clientX - p.x) > 3) field.current?.stir(e.clientX - r.left, e.clientX - p.x);
  };
  const choose = (id: PlanId) => {
    setChoice(id);
    setSent("");
    email.current?.focus({ preventScroll: true });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    email.current?.form?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("email") ?? ""));
  };

  return (
    <>
      <main>
        <section
          ref={stage}
          className={s.stage}
          aria-labelledby="meadow-title"
          data-hour={yearly ? "evening" : "morning"}
          onPointerMove={stir}
        >
          <canvas
            ref={back}
            className={s.painting}
            role="img"
            aria-label={`A painted meadow with ${persons(people) === "1 person" ? "one poppy" : `${people} poppies`}`}
          />
          <header className={s.top}>
            <a href="#meadow-title" className={s.brand}>
              Sorrel
            </a>
            <p>Rota, dues and shed keys for clubs</p>
          </header>
          <h1 id="meadow-title" className={s.title}>
            How many are you?
          </h1>

          <fieldset className={s.billing}>
            <legend className={s.quiet}>How you pay</legend>
            <label>
              <input type="radio" name="bill" checked={!yearly} onChange={() => bill(false)} />
              <span>Monthly</span>
            </label>
            <label>
              <input type="radio" name="bill" checked={yearly} onChange={() => bill(true)} />
              <span>Yearly, two months free</span>
            </label>
          </fieldset>

          <div className={s.slider} style={{ "--at": (people - 1) / (LIMIT - 1) } as CSSProperties}>
            <div ref={line} className={s.line} />
            <span className={s.tag} aria-hidden="true">
              {people}
            </span>
            <input
              type="range"
              min={1}
              max={LIMIT}
              value={people}
              aria-label="How many people are in your group"
              aria-valuetext={persons(people)}
              onChange={(e) => count(Number(e.target.value))}
            />
          </div>

          <ul ref={cards} className={s.cards}>
            {plans.map((p) => (
              <li key={p.id}>
                <article className={s.card} data-right={p.id === right || undefined}>
                  <h2>{p.name}</h2>
                  <p className={s.who}>{p.who}</p>
                  <p className={s.price}>
                    <strong>{euro(total(p.id, people, yearly))}</strong>
                    <span>{basis(p.id, yearly)}</span>
                  </p>
                  <p className={s.fit}>{fit(p.id, people)}</p>
                  <button type="button" onClick={() => choose(p.id)}>
                    Choose {p.name}
                  </button>
                </article>
              </li>
            ))}
          </ul>
          <div aria-hidden="true">
            <canvas ref={front} className={s.grass} />
          </div>
        </section>
        <p className={s.quiet} role="status">
          {`${persons(people)}: ${plans.find((p) => p.id === right)?.name} fits best, ${euro(total(right, people, yearly))} ${yearly ? "a year" : "a month"}.`}
        </p>

        <Compare people={people} yearly={yearly} right={right} />
        {children}
      </main>

      <footer className={s.foot}>
        <h2 className={s.closing}>See you in the long grass.</h2>
        <form className={s.form} onSubmit={submit}>
          <p>
            {pickedName} for {persons(people)},{" "}
            <strong>
              {euro(total(picked, people, yearly))} {yearly ? "a year" : "a month"}
            </strong>
            {picked === "patch" && people > 12 ? ". It stops at 12 people." : "."}
          </p>
          <div className={s.field}>
            <input
              ref={email}
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="you@yourclub.org"
              aria-label="Email address"
            />
            <button type="submit">
              Start
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
          <p className={s.sent} role="status">
            {sent && (
              <>
                <Check aria-hidden="true" />
                Your invitation is on its way to {sent}.
              </>
            )}
          </p>
        </form>
        <p className={s.small}>
          <span>Sorrel, a small co-operative in Ghent</span>
          <a href="mailto:hello@sorrel.example">hello@sorrel.example</a>
        </p>
      </footer>
    </>
  );
}
