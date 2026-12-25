"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { clean, LONGEST } from "./letters";
import { Machine } from "./machine";
import { Mark } from "./mark";
import { Rings, Tape } from "./prints";
import s from "./synth-type.module.css";

const NAME = "modem";
const nights = [
  { day: "Fri 12", word: "motor", what: "Drum machines, live" },
  { day: "Sat 13", word: "tempo", what: "Six patches, one clock" },
  { day: "Sun 14", word: "relay", what: "Slow tape until sunrise" },
];

export function Sheet() {
  const [word, setWord] = useState(NAME);
  const [own, setOwn] = useState("");
  const touched = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLDivElement>(null);

  // Runs through the three nights once, then rests on the name. Any touch ends the tour.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = true;
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
    });
    if (root.current) eye.observe(root.current);
    const tour = [...nights.map((n) => n.word), NAME];
    let i = 0;
    let timer = window.setTimeout(function next() {
      if (touched.current) return;
      if (seen && !document.hidden) setWord(tour[i++]);
      if (i < tour.length) timer = window.setTimeout(next, 3400);
    }, 3200);
    return () => {
      clearTimeout(timer);
      eye.disconnect();
    };
  }, []);

  const show = (next: string) => {
    touched.current = true;
    setWord(next);
  };

  return (
    <div ref={root} id="top" className={s.sheet}>
      <header className={s.top}>
        <a href="#top" aria-label="Modem, start">
          <Mark word={NAME} />
        </a>
        <nav aria-label="Main">
          <a href="#nights">Nights</a>
          <a href="#word">Letters</a>
          <a href="#tickets">Tickets</a>
        </nav>
      </header>

      <div className={s.strip} aria-hidden="true">
        <Rings className={s.print} />
        <span />
        <span />
        <Tape className={s.print} />
      </div>

      <div ref={frame} className={s.frame}>
        <h1 className={s.hidden}>Modem, three nights of music made by machines</h1>
        <Mark word={NAME} className={s.first} />
      </div>

      <div className={s.say} id="tickets">
        <p>Three nights of music made by machines, in Hall 9.</p>
        <a href="#nights">
          Pick a night
          <ArrowRight size={20} aria-hidden="true" />
        </a>
      </div>

      <ul id="nights" className={s.nights} aria-label="Nights">
        {nights.map((n) => (
          <li key={n.word}>
            <button
              type="button"
              aria-pressed={word === n.word}
              onClick={() => {
                setOwn("");
                show(word === n.word ? NAME : n.word);
              }}
            >
              <span>{n.day}</span>
              <span>{n.what}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className={s.own} id="word">
        <label htmlFor="modem-word">Set your own word</label>
        <input
          id="modem-word"
          value={own}
          maxLength={LONGEST}
          placeholder="type here"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          onChange={(e) => {
            const next = clean(e.target.value);
            setOwn(next);
            show(next || NAME);
          }}
        />
      </div>

      <div className={s.panel}>
        <div ref={tray} />
      </div>

      <Machine word={word} frame={frame} tray={tray} />
    </div>
  );
}
