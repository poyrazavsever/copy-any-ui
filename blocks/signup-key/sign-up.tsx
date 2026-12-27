"use client";

import { Check, Eye, EyeOff } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Lock } from "./lock";
import { Locksmith } from "./locksmith";
import s from "./signup-key.module.css";
import { complaint, cutsFor, least } from "./strength";

type Errors = { name?: string; email?: string; password?: string };
type Step = "form" | "trying" | "open";
const nothing = { name: "", email: "", password: "" };

export function SignUp() {
  const [value, setValue] = useState(nothing);
  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState<Step>("form");
  const [seen, setSeen] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const smith = useRef<Locksmith | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const again = useRef(false);

  useEffect(() => {
    if (!svg.current) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const made = new Locksmith(svg.current, still);
    smith.current = made;
    return () => made.stop();
  }, []);

  const cuts = cutsFor(value.password, value.name, value.email);
  const pattern = cuts.map(Number).join("");
  useEffect(() => {
    if (step === "form") smith.current?.cut([...pattern].map((c) => c === "1"));
  }, [pattern, step]);

  useEffect(() => {
    if (step === "open") done.current?.focus({ preventScroll: true });
    if (step === "form" && again.current) {
      again.current = false;
      form.current?.querySelector("input")?.focus({ preventScroll: true });
    }
  }, [step]);

  const change = (field: keyof typeof nothing, text: string) => {
    setValue({ ...value, [field]: text });
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const lock = smith.current;
    if (step !== "form" || !lock) return;
    const found: Errors = {};
    if (!value.name.trim()) found.name = "Whose papers are they?";
    if (!/^\S+@\S+\.\S+$/.test(value.email.trim()))
      found.email = "That address needs an @ and a dot after it.";
    const wrong = complaint(cuts, value.password);
    const focus = (field: string) =>
      form.current?.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus();

    if (found.name || found.email || !value.password) {
      setErrors({ ...found, password: wrong || undefined });
      focus(found.name ? "name" : found.email ? "email" : "password");
      return;
    }
    setErrors({});
    setSeen(false);
    setStep("trying");
    const off = await lock.insert();
    if (off.length) {
      const which = off.map((i) => i + 1).join(" and ");
      setErrors({
        password: `Pin${off.length > 1 ? "s" : ""} ${which} ${off.length > 1 ? "stick" : "sticks"}. ${wrong}`,
      });
      await lock.refuse();
      setStep("form");
      requestAnimationFrame(() => focus("password"));
      return;
    }
    await lock.open();
    // The password has done its work in this demo, so it is forgotten here.
    setValue({ ...value, password: "" });
    setStep("open");
  };

  const lockAgain = async () => {
    setStep("trying");
    setValue(nothing);
    await smith.current?.shut();
    again.current = true;
    setStep("form");
  };

  const checks = [
    { ok: cuts[1], text: `${least} characters or more` },
    { ok: cuts[2], text: "Not one of the usual guesses" },
    { ok: cuts[3], text: "Without your name or email" },
  ];
  const made = cuts.filter(Boolean).length;
  const field = (name: keyof typeof nothing) => ({
    id: `key-${name}`,
    name,
    value: value[name],
    readOnly: step === "trying",
    "aria-invalid": !!errors[name] || undefined,
    "aria-describedby": errors[name] ? `key-${name}-error` : undefined,
    onChange: (e: { target: { value: string } }) => change(name, e.target.value),
  });
  const error = (name: keyof typeof nothing) =>
    errors[name] && (
      <p className={s.error} id={`key-${name}-error`} role="alert">
        {errors[name]}
      </p>
    );

  return (
    <>
      <div className={s.scene} data-step={step}>
        <Lock svg={svg} />
      </div>
      {step === "open" ? (
        <div className={s.words}>
          <h2 id="key-title" ref={done} tabIndex={-1}>
            It fits.
          </h2>
          <p className={s.lead}>
            Your drawer is open, {value.name.trim().split(" ")[0]}. We wrote to {value.email.trim()}{" "}
            so that you can find it again.
          </p>
          <p className={s.lead}>Good first thing to put in: the paper you looked for last time.</p>
          <button type="button" className={s.submit} onClick={lockAgain}>
            Lock it again
          </button>
        </div>
      ) : (
        <div className={s.words}>
          <h2 id="key-title">Cut your own key</h2>
          <p className={s.lead}>Papertrunk keeps your family’s papers behind one good password.</p>
          <form ref={form} onSubmit={submit} noValidate>
            <div className={s.field}>
              <label htmlFor="key-name">Your name</label>
              <input type="text" autoComplete="name" {...field("name")} />
              {error("name")}
            </div>
            <div className={s.field}>
              <label htmlFor="key-email">Email</label>
              <input type="email" autoComplete="email" {...field("email")} />
              {error("email")}
            </div>
            <div className={s.field}>
              <label htmlFor="key-password">Password</label>
              <div className={s.secret}>
                <input
                  type={seen ? "text" : "password"}
                  autoComplete="new-password"
                  autoCapitalize="none"
                  spellCheck={false}
                  {...field("password")}
                  aria-describedby={`${errors.password ? "key-password-error " : ""}key-advice`}
                />
                <button
                  type="button"
                  aria-label="Show password"
                  aria-pressed={seen}
                  onClick={() => setSeen(!seen)}
                >
                  {seen ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </button>
              </div>
              {error("password")}
              <ul className={s.checks}>
                {checks.map((c) => (
                  <li key={c.text} data-ok={c.ok || undefined}>
                    <span className={s.tick}>
                      <Check aria-hidden="true" />
                    </span>
                    {c.text}
                    <span className={s.srOnly}>{c.ok ? ", done" : ", not yet"}</span>
                  </li>
                ))}
              </ul>
              <p id="key-advice" className={s.advice}>
                Four odd words beat one word with symbols. The cuts show these checks and the
                length, never what you type.
              </p>
            </div>
            <button type="submit" className={s.submit} aria-disabled={step === "trying"}>
              {step === "trying" ? "Trying the key" : "Try the key"}
            </button>
          </form>
          <p className={s.srOnly} role="status">
            {value.password && `${made} of 6 cuts made`}
          </p>
        </div>
      )}
    </>
  );
}
