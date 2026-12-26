"use client";

import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./article-flipbook.module.css";

export type Part = { id: string; title: string };
const sizes = ["Small text", "Medium text", "Large text"];

/** Everything around the text: the bar with the progress, the text size, the contents. */
export function Reader({
  name,
  parts,
  head,
  children,
}: {
  name: string;
  parts: Part[];
  head: ReactNode;
  children: ReactNode;
}) {
  const [size, setSize] = useState(1);
  const [here, setHere] = useState("");
  const line = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = text.current?.getBoundingClientRect();
      if (!box || !line.current) return;
      const done = (innerHeight * 0.6 - box.top) / box.height;
      line.current.style.transform = `scaleX(${Math.max(0, Math.min(1, done)).toFixed(4)})`;
      let now = "";
      for (const p of parts) {
        const el = document.getElementById(p.id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.4) now = p.id;
      }
      if (box.bottom < innerHeight * 0.3) now = "";
      setHere(now);
    };
    const ask = () => {
      frame ||= requestAnimationFrame(read);
    };
    ask();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, [parts]);

  return (
    <>
      <header className={s.bar}>
        <a className={s.name} href="#top">
          {name}
        </a>
        <fieldset className={s.sizes}>
          <legend>Text size</legend>
          {sizes.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              aria-pressed={size === i}
              onClick={() => setSize(i)}
            >
              A
            </button>
          ))}
        </fieldset>
        <span ref={line} className={s.progress} aria-hidden="true" />
      </header>
      {head}
      <div className={s.read} data-size={size}>
        <nav className={s.contents} aria-label="In this article">
          <ol>
            {parts.map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`} aria-current={here === p.id ? "location" : undefined}>
                  {p.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className={s.text} ref={text}>
          {children}
        </div>
      </div>
    </>
  );
}

export function Letter() {
  const [state, setState] = useState<"empty" | "wrong" | "sent">("empty");
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const mail = String(new FormData(e.currentTarget).get("mail") ?? "").trim();
    setState(/^\S+@\S+\.\S+$/.test(mail) ? "sent" : "wrong");
  };
  if (state === "sent")
    return (
      <p className={s.sent} role="status">
        You are on the list. The next one is about wheels.
      </p>
    );
  return (
    <form className={s.form} onSubmit={send} noValidate>
      <label htmlFor="letter-mail">Email</label>
      <div>
        <input
          id="letter-mail"
          name="mail"
          type="email"
          autoComplete="email"
          placeholder="you@home.example"
          aria-invalid={state === "wrong"}
          aria-describedby="letter-help"
          onChange={() => state === "wrong" && setState("empty")}
        />
        <button type="submit">Send it to me</button>
      </div>
      <p id="letter-help" role={state === "wrong" ? "alert" : undefined}>
        {state === "wrong"
          ? "That address is missing something. Please check it."
          : "Twelve letters a year. Leave with one click."}
      </p>
    </form>
  );
}
