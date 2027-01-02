"use client";

import { ArrowRight, Check } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./app-banner.module.css";

const LOOKS_RIGHT = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Connect `send` to your own mail service; the form only checks the address and answers. */
export function MailLink({ send }: { send?: (address: string) => void }) {
  const [address, setAddress] = useState("");
  const [wrong, setWrong] = useState(false);
  const [sent, setSent] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const again = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (sent) again.current?.focus({ preventScroll: true });
  }, [sent]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!LOOKS_RIGHT.test(address.trim())) {
      setWrong(true);
      field.current?.focus();
      return;
    }
    send?.(address.trim());
    setSent(true);
  };

  return (
    <div className={s.mail}>
      {sent ? (
        <div className={s.sent}>
          <Check size={20} aria-hidden />
          <p>
            Link sent to <strong>{address.trim()}</strong>
          </p>
          <button
            ref={again}
            type="button"
            onClick={() => {
              setSent(false);
              setAddress("");
            }}
          >
            Change
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <label htmlFor="app-banner-mail">Or send the link by mail</label>
          <div className={s.field}>
            <input
              ref={field}
              id="app-banner-mail"
              type="email"
              autoComplete="email"
              placeholder="you@home.example"
              value={address}
              aria-invalid={wrong}
              aria-describedby="app-banner-note"
              onChange={(event) => {
                setAddress(event.target.value);
                setWrong(false);
              }}
            />
            <button type="submit" aria-label="Send the link">
              <ArrowRight size={22} aria-hidden />
            </button>
          </div>
        </form>
      )}
      <p className={s.note} id="app-banner-note" role="status">
        {wrong ? "That address is missing something." : sent ? "Open it on your phone." : ""}
      </p>
    </div>
  );
}
