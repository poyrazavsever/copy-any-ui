"use client";

import { ArrowRight, Check } from "lucide-react";
import { type ChangeEvent, type FormEvent, useRef, useState } from "react";
import s from "./contact-giant.module.css";
import { poke } from "./rubber";

type Field = "name" | "mail" | "note";
const empty = { name: "", mail: "", act: "", note: "" };

const wrong = (v: typeof empty): Partial<Record<Field, string>> => ({
  ...(v.name.trim() ? {} : { name: "We need something to call you." }),
  ...(/^\S+@\S+\.\S{2,}$/.test(v.mail) ? {} : { mail: "That address looks unfinished." }),
  ...(v.note.trim().length > 4 ? {} : { note: "A line or two is plenty." }),
});

export function Form() {
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLParagraphElement>(null);
  const [value, setValue] = useState(empty);
  const [checked, setChecked] = useState(false);
  const [sent, setSent] = useState(false);
  const faults = checked ? wrong(value) : {};

  const write = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    setValue({ ...value, [el.name]: el.value });
    // Roughly where the last letter stands: the giant above it feels every key.
    const r = el.getBoundingClientRect();
    const long = el.value.split("\n").at(-1)?.length ?? 0;
    poke(r.left + ((((long * 11) % r.width) + r.width) % r.width), 0.36);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const first = Object.keys(wrong(value))[0];
    if (first) {
      setChecked(true);
      const el = form.current?.elements.namedItem(first) as HTMLElement | null;
      el?.focus();
      const r = el?.getBoundingClientRect();
      if (r) poke(r.left + r.width / 2, 0.7);
      return;
    }
    setSent(true);
    poke(-1, 1.15);
    requestAnimationFrame(() => done.current?.focus());
  };

  const line = (name: keyof typeof empty, label: string, type = "text", auto = "off") => {
    const fault = faults[name as Field];
    return (
      <div
        className={s.field}
        data-area={type === "area" ? "" : undefined}
        data-full={value[name] ? "" : undefined}
      >
        <label htmlFor={`cg-${name}`}>{label}</label>
        {type === "area" ? (
          <textarea
            id={`cg-${name}`}
            name={name}
            value={value[name]}
            onChange={write}
            aria-invalid={!!fault}
            aria-describedby={fault ? `cg-${name}-fault` : undefined}
          />
        ) : (
          <input
            id={`cg-${name}`}
            name={name}
            type={type}
            autoComplete={auto}
            value={value[name]}
            onChange={write}
            aria-invalid={!!fault}
            aria-describedby={fault ? `cg-${name}-fault` : undefined}
          />
        )}
        {fault && (
          <p id={`cg-${name}-fault`} className={s.fault}>
            {fault}
          </p>
        )}
      </div>
    );
  };

  if (sent)
    return (
      <div className={s.sent}>
        <p ref={done} tabIndex={-1}>
          <Check aria-hidden="true" />
          Got it, {value.name.trim().split(" ")[0]}. We answer within two days, usually between
          soundchecks.
        </p>
        <button
          type="button"
          className={s.again}
          onClick={() => {
            setValue(empty);
            setChecked(false);
            setSent(false);
          }}
        >
          Write another
        </button>
      </div>
    );
  return (
    <form ref={form} className={s.form} noValidate onSubmit={submit}>
      <div className={s.fields}>
        {line("name", "Name", "text", "name")}
        {line("mail", "Email", "email", "email")}
        {line("act", "Band or company, if any", "text", "organization")}
      </div>
      {line("note", "What do you have in mind?", "area")}
      <button type="submit" className={s.send}>
        Send
        <ArrowRight aria-hidden="true" />
      </button>
    </form>
  );
}
