"use client";

import { ArrowUp, Menu, X } from "lucide-react";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import s from "./ai.module.css";
import { abilities, asks, otherwise } from "./data";
import { Day } from "./day";
import { Light } from "./light";

const nav = [
  ["Your day", "#day"],
  ["What it does", "#abilities"],
  ["Price", "#price"],
];

function Mark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 3 29 10 16 17 3 10z" />
      <path d="m3 16 13 7 13-7M3 22l13 7 13-7" />
    </svg>
  );
}

const glyphs = [
  // a week with one bright day, two matching lines, a resting bell
  <path key="a" d="M5 27V15M12 27V9M19 27V19M26 27V5M33 27V13" />,
  <path key="b" d="M4 11c5-8 9 8 15 0s10 8 15 0M4 23c5-8 9 8 15 0s10 8 15 0" />,
  <path key="c" d="M4 17h11M23 17h11M19 13.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7z" />,
];

export function Oriel() {
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  const [text, setText] = useState("");
  const [asked, setAsked] = useState("");
  const [answer, setAnswer] = useState("");
  const [menu, setMenu] = useState(false);
  const [yearly, setYearly] = useState(false);
  const [joined, setJoined] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      burger.current?.focus();
    };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [menu]);

  const ask = (q: string) => {
    if (!q.trim()) return;
    setAsked(q.trim());
    setAnswer(asks.find((a) => a.hit.test(q))?.a ?? otherwise);
    setText("");
    setPhase(1);
  };
  const arrive = useCallback(() => setPhase(2), []);

  return (
    <div className={s.page}>
      <header className={s.header}>
        <a href="#top" className={`${s.pill} ${s.logo}`}>
          <Mark />
          Oriel
        </a>
        <nav className={`${s.pill} ${s.nav}`} id="oriel-nav" aria-label="Main" data-open={menu}>
          {nav.map(([t, h]) => (
            <a key={h} href={h} onClick={() => setMenu(false)}>
              {t}
            </a>
          ))}
        </nav>
        <a href="#start" className={s.gold}>
          Start free
        </a>
        <button
          type="button"
          ref={burger}
          className={s.burger}
          aria-expanded={menu}
          aria-controls="oriel-nav"
          aria-label={menu ? "Close menu" : "Open menu"}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </header>

      <main>
        <section className={s.hero} id="top">
          <Light phase={phase} onArrive={arrive} />
          <div className={s.ring} data-ring data-open={phase === 2}>
            <p aria-live="polite">{phase === 2 ? answer : ""}</p>
          </div>
          <h1>
            Ask it <em>once</em>, then
            <br />
            get on with your day
          </h1>
          <p className={s.lead}>
            Oriel keeps your calendar, notes and errands in one head, so yours can be somewhere
            else.
          </p>
          <form
            className={s.ask}
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              ask(text);
            }}
          >
            <label htmlFor="oriel-ask" className={s.sr}>
              Ask Oriel about your day
            </label>
            <input
              id="oriel-ask"
              ref={field}
              value={text}
              maxLength={90}
              autoComplete="off"
              onChange={(e) => {
                setText(e.target.value);
                if (phase === 2) setPhase(0);
              }}
              placeholder={asked && phase ? asked : "Ask about your day"}
            />
            <button type="submit" aria-label="Ask">
              <ArrowUp aria-hidden="true" />
            </button>
          </form>
          <div className={s.tries}>
            {asks.map((a) => (
              <button
                type="button"
                key={a.q}
                aria-pressed={phase > 0 && asked === a.q}
                onClick={() => ask(a.q)}
              >
                {a.q}
              </button>
            ))}
          </div>
        </section>

        <section className={s.meet} id="day">
          <h2>
            Throw everything in.
            <br />
            It comes back as a Thursday.
          </h2>
          <Day />
        </section>

        <section className={s.abilities} id="abilities">
          <h2 className={s.sr}>What it does</h2>
          {abilities.map((a, i) => (
            <article key={a.title}>
              <svg viewBox="0 0 38 34" aria-hidden="true">
                {glyphs[i]}
              </svg>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
            </article>
          ))}
        </section>

        <section className={s.price} id="price">
          <h2>One price, no tiers</h2>
          <div className={s.sum}>
            <p>
              <strong>€{yearly ? "7" : "9"}</strong> a month
            </p>
            <fieldset className={s.terms}>
              <legend className={s.sr}>How you pay</legend>
              {["Monthly", "Yearly"].map((t, i) => (
                <label key={t}>
                  <input
                    type="radio"
                    name="oriel-term"
                    checked={yearly === Boolean(i)}
                    onChange={() => setYearly(Boolean(i))}
                  />
                  <span>{t}</span>
                </label>
              ))}
            </fieldset>
          </div>
          <p className={s.terms2}>
            {yearly ? "€84, paid once a year." : "Stop in any month."} The first thirty days are
            free, without a card. Your notes stay on your own devices, and we never train on them.
          </p>
        </section>
      </main>

      <footer className={s.footer}>
        <section className={s.start} id="start">
          <h2>Give it tomorrow</h2>
          {joined ? (
            <p role="status" className={s.joined}>
              Check your inbox. Your first morning summary comes at 7:00.
            </p>
          ) : (
            <form
              className={s.ask}
              onSubmit={(e) => {
                e.preventDefault();
                setJoined(true);
              }}
            >
              <label htmlFor="oriel-mail" className={s.sr}>
                Email
              </label>
              <input
                id="oriel-mail"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
              <button type="submit" className={s.wideGo}>
                Start free
              </button>
            </form>
          )}
        </section>
        <div className={s.foot}>
          <a href="#top" className={s.logo}>
            <Mark />
            Oriel
          </a>
          <nav aria-label="Footer">
            {nav.map(([t, h]) => (
              <a key={h} href={h}>
                {t}
              </a>
            ))}
            <a href="mailto:hello@oriel.example">hello@oriel.example</a>
          </nav>
          <p>Oriel Labs, Westerstraat 118, Amsterdam</p>
        </div>
      </footer>
    </div>
  );
}
