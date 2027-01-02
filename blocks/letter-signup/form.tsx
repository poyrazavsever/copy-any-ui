import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./letter-signup.module.css";

export type Reader = { name: string; email: string };
type Errors = Partial<Record<keyof Reader, string>>;

function check({ name, email }: Reader): Errors {
  const errors: Errors = {};
  if (!name) errors.name = "Who is it for?";
  if (!email) errors.email = "Where should it go?";
  else if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email))
    errors.email = email.includes("@")
      ? "The part after the @ looks unfinished."
      : "An address needs an @ in it.";
  return errors;
}

type Props = { reader: Reader | null; onSign: (reader: Reader) => void; onChange: () => void };

/** Connect onSign to your mailing list. Nothing is sent from here. */
export function Form({ reader, onSign, onChange }: Props) {
  const [draft, setDraft] = useState<Reader>({ name: "", email: "" });
  const [errors, setErrors] = useState<Errors>({});
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const wasDone = useRef(false);

  useEffect(() => {
    if (reader) done.current?.focus({ preventScroll: true });
    else if (wasDone.current) form.current?.querySelector("input")?.focus({ preventScroll: true });
    wasDone.current = Boolean(reader);
  }, [reader]);

  const change = (field: keyof Reader, value: string) => {
    setDraft({ ...draft, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const clean = { name: draft.name.trim(), email: draft.email.trim() };
    const found = check(clean);
    setErrors(found);
    const first = found.name ? "name" : found.email ? "email" : null;
    if (first) form.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
    else onSign(clean);
  };

  if (reader)
    return (
      <div ref={done} className={s.done} role="status" tabIndex={-1}>
        <h3>See you Sunday, {reader.name}.</h3>
        <p>
          Your first letter goes to <b>{reader.email}</b> at nine in the morning.
        </p>
        <button type="button" onClick={onChange}>
          Change name or address
        </button>
      </div>
    );

  const field = (key: keyof Reader, label: string, more: Record<string, string | number>) => (
    <div className={s.field}>
      <label htmlFor={`letter-signup-${key}`}>{label}</label>
      <input
        {...more}
        id={`letter-signup-${key}`}
        name={key}
        value={draft[key]}
        aria-required="true"
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `letter-signup-${key}-error` : undefined}
        onChange={(event) => change(key, event.target.value)}
      />
      {errors[key] && <p id={`letter-signup-${key}-error`}>{errors[key]}</p>}
    </div>
  );

  return (
    <form ref={form} className={s.form} onSubmit={submit} noValidate>
      {field("name", "First name", { type: "text", autoComplete: "given-name", maxLength: 24 })}
      {field("email", "Email", { type: "email", autoComplete: "email", maxLength: 120 })}
      <button type="submit">Send me the letter</button>
      <p className={s.promise}>
        Sundays at nine, never more than one a week. Every letter has a link to stop.
      </p>
    </form>
  );
}
