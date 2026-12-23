"use client";

import { ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import s from "./devtool.module.css";
import { PixelText } from "./pixel-text";

const apps = [
  { name: "Hiss", line: "Makes clean recordings sound taped", price: "$9" },
  { name: "Dupe", line: "Finds the same photo saved twice", price: "$12" },
  { name: "Tick", line: "One timer in the menu bar, nothing else", price: "$4" },
  { name: "Ruler", line: "Measures anything on screen in pixels", price: "Free" },
];

/** The shelf and the letter below it: picking an app addresses the letter. */
export function Shelf() {
  const [about, setAbout] = useState("Hiss");
  const [sent, setSent] = useState(false);
  const message = useRef<HTMLTextAreaElement>(null);

  return (
    <>
      <section className={s.apps} id="apps" aria-labelledby="apps-title">
        <h2 id="apps-title" className={s.srOnly}>
          All apps
        </h2>
        <ul>
          {apps.map((a) => (
            <li key={a.name}>
              <button
                type="button"
                onClick={() => {
                  setAbout(a.name);
                  setSent(false);
                  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
                  document
                    .getElementById("write")
                    ?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
                  message.current?.focus({ preventScroll: true });
                }}
              >
                <h3>
                  <span className={s.srOnly}>{a.name}</span>
                  <PixelText text={a.name} />
                </h3>
                <span className={s.appLine}>{a.line}</span>
                <span className={s.price}>{a.price}</span>
                <span className={s.srOnly}>, ask us about it</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.write} id="write" aria-labelledby="write-title">
        <div>
          <h2 id="write-title" className={s.big}>
            <span className={s.srOnly}>Tell us what broke</span>
            {["Tell us", "what", "broke"].map((l) => (
              <span key={l} className={s.line}>
                <PixelText text={l} />
              </span>
            ))}
          </h2>
          <p className={s.lead}>
            Bugs, odd wishes, a kind word. Lotte or Bram answers within two days.
          </p>
        </div>
        {sent ? (
          <div className={s.sent} role="status">
            <PixelText text="Got it" />
            <p>Your note about {about} is on the desk. We will write back to you.</p>
            <button type="button" className={s.button} onClick={() => setSent(false)}>
              Write another
            </button>
          </div>
        ) : (
          <form
            className={s.letter}
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <fieldset>
              <legend>It is about</legend>
              {apps.map((a) => (
                <label key={a.name}>
                  <input
                    type="radio"
                    name="about"
                    value={a.name}
                    checked={about === a.name}
                    onChange={() => setAbout(a.name)}
                  />
                  <span>{a.name}</span>
                </label>
              ))}
            </fieldset>
            <label className={s.field}>
              <span>What happened</span>
              <textarea ref={message} name="message" rows={3} required />
            </label>
            <label className={s.field}>
              <span>Your email</span>
              <input type="email" name="email" autoComplete="email" required />
            </label>
            <button type="submit" className={s.solid}>
              Send it <ArrowUpRight aria-hidden="true" strokeWidth={1.25} />
            </button>
          </form>
        )}
      </section>
    </>
  );
}
