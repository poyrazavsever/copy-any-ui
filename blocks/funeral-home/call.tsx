"use client";

import { Phone } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { PHONE, TEL } from "./data";
import s from "./funeral-home.module.css";

/** The large number on the first screen. When it scrolls away on a phone, a call bar takes over. */
export function CallLink() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [away, setAway] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => {
      if (e) setAway(!e.isIntersecting && e.boundingClientRect.top < 0);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  return (
    <>
      <a className={s.number} href={TEL} ref={ref}>
        {PHONE}
      </a>
      <a className={s.dock} data-on={away} href={TEL}>
        <Phone aria-hidden="true" size={20} strokeWidth={1.75} />
        Call {PHONE}
      </a>
    </>
  );
}

const TIMES = ["As soon as you can", "This morning", "This afternoon", "This evening"];

export function CallBack() {
  const [sent, setSent] = useState<{ name: string; phone: string; when: string } | null>(null);
  const [wrong, setWrong] = useState(false);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const phone = String(data.get("phone")).trim();
    if (phone.replace(/\D/g, "").length < 7) {
      setWrong(true);
      e.currentTarget.querySelector<HTMLInputElement>("[name=phone]")?.focus();
      return;
    }
    setWrong(false);
    setSent({ name: String(data.get("name")).trim(), phone, when: String(data.get("when")) });
  };

  if (sent)
    return (
      <div className={s.sent} ref={done} role="status" tabIndex={-1}>
        <h3>Thank you{sent.name && `, ${sent.name}`}.</h3>
        <p>
          One of us will call {sent.phone}. You asked for: {sent.when.toLowerCase()}. If you would
          rather not wait, <a href={TEL}>{PHONE}</a> is answered now.
        </p>
        <button className={s.plain} onClick={() => setSent(null)} type="button">
          Change something
        </button>
      </div>
    );

  return (
    <form className={s.callback} noValidate onSubmit={submit}>
      <h3>Or we call you</h3>
      <label>
        Your name
        <input autoComplete="name" maxLength={60} name="name" type="text" />
      </label>
      <label>
        Your phone number
        <input
          aria-describedby={wrong ? "phone-wrong" : undefined}
          aria-invalid={wrong}
          autoComplete="tel"
          maxLength={24}
          name="phone"
          required
          type="tel"
        />
        {wrong && (
          <span className={s.wrong} id="phone-wrong">
            Please write a number we can call.
          </span>
        )}
      </label>
      <label>
        When
        <select name="when">
          {TIMES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <button className={s.solid} type="submit">
        Ask for a call
      </button>
    </form>
  );
}
