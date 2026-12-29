"use client";

import { Check, Copy } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { slugOf } from "./data";
import s from "./saas-forms.module.css";
import { useForm } from "./store";

const HOST = "askrow.example";
const PLACES = ["In the page", "Behind a button", "As a link"];

const plain = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function codeFor(place: number, name: string) {
  const slug = slugOf(name);
  const script = `<script async src="//${HOST}/embed.js"></script>`;
  if (place === 0) return `<div data-askrow="${slug}"></div>\n${script}`;
  if (place === 1)
    return `<button data-askrow-open="${slug}">\n  ${plain(name || "Your form")}\n</button>\n${script}`;
  return `${HOST}/f/${slug}`;
}

export function Take() {
  const { name, questions } = useForm();
  const [place, setPlace] = useState(0);
  const [copied, setCopied] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "wrong" | "saved">("idle");
  const code = codeFor(place, name);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(""), 2400);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied("Copied");
    } catch {
      setCopied("Select and copy");
    }
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    setState(/^\S+@\S+\.\S+$/.test(email.trim()) ? "saved" : "wrong");
  };

  return (
    <section className={s.take} id="start" aria-label="Take your form with you">
      <div className={s.save}>
        <h2>Keep the form you just made</h2>
        <p>
          “{name || "Your form"}” has {questions.length}{" "}
          {questions.length === 1 ? "question" : "questions"}. Leave your email and it becomes your
          first free form.
        </p>
        {state === "saved" ? (
          <p className={s.saved} role="status">
            <Check size={22} aria-hidden="true" />
            Saved for {email.trim()}
          </p>
        ) : (
          <form onSubmit={save} noValidate>
            <label htmlFor="save-email">Your email</label>
            <div>
              <input
                id="save-email"
                type="email"
                autoComplete="email"
                value={email}
                aria-invalid={state === "wrong"}
                aria-describedby="save-note"
                onChange={(e) => {
                  setEmail(e.target.value);
                  setState("idle");
                }}
              />
              <button type="submit" className={s.button}>
                Save my form
              </button>
            </div>
            <p id="save-note" aria-live="polite">
              {state === "wrong"
                ? "That email looks incomplete. It needs an @ and a dot."
                : "No card needed."}
            </p>
          </form>
        )}
      </div>

      <div className={s.embed} id="embed">
        <h2>Then paste it into your page</h2>
        <fieldset className={`${s.bare} ${s.places}`} aria-label="Where the form appears">
          {PLACES.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={i === place}
              onClick={() => setPlace(i)}
            >
              {label}
            </button>
          ))}
        </fieldset>
        <pre>
          <code>{code}</code>
        </pre>
        <button type="button" className={s.copy} onClick={copy}>
          {copied === "Copied" ? (
            <Check size={18} aria-hidden="true" />
          ) : (
            <Copy size={18} aria-hidden="true" />
          )}
          <span aria-live="polite">{copied || "Copy the code"}</span>
        </button>
      </div>
    </section>
  );
}
