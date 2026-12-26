"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { fly } from "./bird";
import { Card } from "./card";
import s from "./rsvp-pop.module.css";

const foods = ["Eats everything", "Vegetarian", "Vegan", "No gluten"];
const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return ends
    .map((w) => [...w][0])
    .join("")
    .toUpperCase();
};

export function Invitation() {
  const [answer, setAnswer] = useState<"yes" | "no">();
  const [name, setName] = useState("");
  const [seats, setSeats] = useState([foods[0]]);
  const [words, setWords] = useState("");
  const [sent, setSent] = useState(false);
  const [bird, setBird] = useState(false);
  const [wind, setWind] = useState(0);
  const flying = useRef<HTMLDivElement>(null);
  const send = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(undefined);
  const id = useId();
  const first = name.trim().split(/\s+/)[0];

  useEffect(() => () => stop.current?.(), []);

  const choose = (next: "yes" | "no") => {
    setAnswer(next);
    if (next === "yes") setWind((w) => w + 1);
  };
  const count = (by: number) =>
    setSeats((now) =>
      by > 0 ? [...now, foods[0]].slice(0, 4) : now.slice(0, Math.max(1, now.length - 1)),
    );

  const submit = () => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (answer === "yes") setWind((w) => w + 1);
    else if (still || !flying.current || !send.current || !stage.current) setBird(true);
    else {
      const sheet = flying.current;
      sheet.hidden = false;
      stop.current = fly(
        sheet,
        send.current.getBoundingClientRect(),
        stage.current.getBoundingClientRect(),
        () => {
          sheet.hidden = true;
          setBird(true);
        },
      );
    }
    setSent(true);
    requestAnimationFrame(() => done.current?.focus({ preventScroll: true }));
  };
  const again = () => {
    stop.current?.();
    if (flying.current) flying.current.hidden = true;
    setSent(false);
    setBird(false);
  };

  return (
    <>
      <div className={s.words}>
        <h2 id="rsvp-title">
          Odile <span>&</span> Bram
        </h2>
        <p className={s.lead}>
          invite you to dinner in the garden. One lantern for every guest who says yes.
        </p>
        <dl className={s.details}>
          <div>
            <dt>When</dt>
            <dd>Saturday 19 June 2027, seven o’clock</dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>4 Orchard Lane, Hallowby</dd>
          </div>
        </dl>
      </div>

      <div className={s.garden} ref={stage}>
        <Card
          mine={answer === "yes" ? { initials: initialsOf(name) || "You", lit: sent } : undefined}
          bird={bird && answer === "no"}
          wind={wind}
        />
      </div>

      <div className={s.reply}>
        {sent ? (
          <div className={s.done} ref={done} tabIndex={-1} role="status">
            <p className={s.doneTitle}>
              {answer === "yes" ? `Your lantern is lit, ${first}` : `We’ll miss you, ${first}`}
            </p>
            <p>
              {answer === "yes"
                ? `${seats.length === 1 ? "One chair is" : `${["Two", "Three", "Four"][seats.length - 2]} chairs are`} yours. We eat outside, so bring something warm for later.`
                : "Your note is flying over. There will be another summer, and another table."}
            </p>
            <button type="button" onClick={again}>
              Change my answer
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <fieldset className={s.answer}>
              <legend>Will you come?</legend>
              {(["yes", "no"] as const).map((a) => (
                <label key={a}>
                  <input
                    type="radio"
                    name="answer"
                    required
                    checked={answer === a}
                    onChange={() => choose(a)}
                  />
                  <span>{a === "yes" ? "Yes, gladly" : "I can’t"}</span>
                </label>
              ))}
            </fieldset>

            {answer && (
              <div className={s.more}>
                <label htmlFor={`${id}name`}>
                  Your name
                  <input
                    id={`${id}name`}
                    required
                    maxLength={40}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>

                {answer === "yes" && (
                  <>
                    <div className={s.count}>
                      <span id={`${id}seats`}>Chairs</span>
                      <span className={s.stepper}>
                        <button
                          type="button"
                          aria-label="One chair less"
                          disabled={seats.length === 1}
                          onClick={() => count(-1)}
                        >
                          <Minus aria-hidden="true" />
                        </button>
                        <output aria-labelledby={`${id}seats`}>{seats.length}</output>
                        <button
                          type="button"
                          aria-label="One chair more"
                          disabled={seats.length === 4}
                          onClick={() => count(1)}
                        >
                          <Plus aria-hidden="true" />
                        </button>
                      </span>
                    </div>
                    <div className={s.foods}>
                      {seats.map((food, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: a chair is its place
                        <label key={i} htmlFor={`${id}food${i}`}>
                          {i ? `Guest ${i + 1}` : "You"}
                          <select
                            id={`${id}food${i}`}
                            value={food}
                            onChange={(e) =>
                              setSeats(seats.map((f, k) => (k === i ? e.target.value : f)))
                            }
                          >
                            {foods.map((f) => (
                              <option key={f}>{f}</option>
                            ))}
                          </select>
                        </label>
                      ))}
                    </div>
                  </>
                )}

                <label htmlFor={`${id}words`}>
                  {answer === "yes" ? "A song for after dinner" : "A few words for them"}
                  <input
                    id={`${id}words`}
                    maxLength={120}
                    value={words}
                    onChange={(e) => setWords(e.target.value)}
                  />
                </label>
                <button type="submit" className={s.send} ref={send}>
                  {answer === "yes" ? "Light my lantern" : "Send a bird"}
                </button>
              </div>
            )}
          </form>
        )}
      </div>

      <div className={s.bird} ref={flying} hidden aria-hidden="true">
        <div>
          <i />
          <i />
          <i />
        </div>
      </div>
    </>
  );
}
