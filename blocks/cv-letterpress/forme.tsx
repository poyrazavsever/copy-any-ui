"use client";

import { Check, Copy, Printer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { copy, note, set } from "./compositor";
import { offer, person, type Reading, readings, school, skills, talks, work } from "./cv";
import s from "./cv-letterpress.module.css";
import { Name } from "./name";

/** A line of wood letters: read as a sentence, moved as pieces. */
function Setting({ text }: { text: string }) {
  return (
    <p className={s.line}>
      <span className={s.hidden}>{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, w) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a line is always set as a whole
          <span key={w}>
            <span className={s.word}>
              {[...word].map((c, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: a line is always set as a whole
                <span key={i} className={s.sort} data-letter={c.toUpperCase()}>
                  {c}
                </span>
              ))}
            </span>{" "}
          </span>
        ))}
      </span>
    </p>
  );
}

/** Two wedges in the frame. Turned against each other they hold all the type in place. */
const Quoin = () => (
  <svg viewBox="0 0 20 96" className={s.quoin} aria-hidden="true">
    <path d="M3 4h14v64L3 84Z" />
    <path d="M17 92H3V88L17 72Z" />
  </svg>
);

export function Forme() {
  const [reading, setReading] = useState<Reading>("full");
  const [copied, setCopied] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const line = readings.find((r) => r.id === reading)?.line ?? "";
  const jobs = work.filter((j) => j.text[reading]);
  const mine = <T extends { in: Reading[] }>(list: T[]) =>
    list.filter((x) => x.in.includes(reading));

  /* Whoever prints in the middle of the work gets the finished page. */
  useEffect(() => {
    const finish = () => {
      timers.current.forEach(clearTimeout);
      for (const a of host.current?.getAnimations({ subtree: true }) ?? [])
        if (a.id === "set") a.cancel();
      tray.current?.replaceChildren();
      if (host.current) host.current.dataset.state = "set";
    };
    addEventListener("beforeprint", finish);
    return () => {
      removeEventListener("beforeprint", finish);
      timers.current.forEach(clearTimeout);
    };
  }, []);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);

  const change = (next: Reading) => {
    const [el, box] = [host.current, tray.current];
    if (!el || !box || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return setReading(next);
    timers.current.forEach(clearTimeout);
    const was = note(el);
    const copies = copy(was);
    const tall = el.offsetHeight;
    flushSync(() => setReading(next));
    el.dataset.state = "loose";
    const long = set(el, box, was, copies);
    /* The frame follows the new length of the page. */
    if (tall !== el.offsetHeight)
      el.animate([{ height: `${tall}px` }, { height: `${el.offsetHeight}px` }], {
        id: "set",
        duration: 700,
        easing: "cubic-bezier(0.5, 0, 0.12, 1)",
      });
    timers.current = [
      window.setTimeout(() => {
        el.dataset.state = "press";
      }, long + 30),
      window.setTimeout(() => {
        el.dataset.state = "set";
      }, long + 330),
    ];
  };

  const copyMail = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
    } catch {
      location.href = `mailto:${person.email}`;
    }
  };

  return (
    <div className={s.forme} ref={host} data-state="set" data-reading={reading}>
      <Quoin />
      <Quoin />
      <Quoin />
      <div className={s.sheet}>
        <Name>{person.name}</Name>

        <div className={s.bar}>
          <fieldset className={s.readings}>
            <legend>Set it for</legend>
            {readings.map((r) => (
              <label key={r.id}>
                <input
                  type="radio"
                  name="reading"
                  checked={r.id === reading}
                  onChange={() => change(r.id)}
                />
                <span>{r.name}</span>
              </label>
            ))}
          </fieldset>
          <button type="button" onClick={() => print()} className={s.print}>
            <Printer aria-hidden />
            Print on A4
          </button>
        </div>

        <div className={s.columns}>
          <div className={s.left}>
            <Setting text={line} />
            {offer[reading] && (
              <p className={s.offer} data-slug={`offer-${reading}`}>
                {offer[reading]}
              </p>
            )}
            <address className={s.contact} data-slug="contact">
              <button type="button" onClick={copyMail} aria-label={`Copy ${person.email}`}>
                <span>{person.email}</span>
                {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                <span className={s.said} role="status">
                  {copied ? "Copied" : ""}
                </span>
              </button>
              <a href={`tel:${person.tel}`}>{person.phone}</a>
              <span>{person.town}</span>
            </address>
          </div>

          <div className={s.right}>
            <section aria-label="Work">
              <h2 data-slug="h-work">Work</h2>
              <ul className={s.jobs}>
                {jobs.map((j) => (
                  <li key={j.id}>
                    <div className={s.head} data-slug={j.id}>
                      <span className={s.years}>
                        {j.from} to {j.to ?? "now"}
                      </span>
                      <h3>{j.role}</h3>
                      <span className={s.place}>{j.place}</span>
                    </div>
                    <p className={s.text} data-slug={`${j.id}-${reading}`}>
                      {j.text[reading]}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <div className={s.rest}>
              <section aria-label="Skills">
                <h2 data-slug="h-skills">Skills</h2>
                <ul className={s.skills}>
                  {mine(skills).map((k) => (
                    <li key={k.name} data-slug={k.name}>
                      {k.name}
                    </li>
                  ))}
                </ul>
              </section>
              <div className={s.notes}>
                {[
                  { title: "Education", list: mine(school) },
                  { title: "Talks", list: mine(talks) },
                ].map(
                  ({ title, list }) =>
                    list.length > 0 && (
                      <section key={title} aria-label={title}>
                        <h2 data-slug={title}>{title}</h2>
                        <ul>
                          {list.map((n) => (
                            <li key={n.id} data-slug={n.id} className={s.note}>
                              <span>{n.what}</span>
                              <span className={s.place}>{n.where}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ),
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div ref={tray} className={s.tray} aria-hidden="true" />
    </div>
  );
}
