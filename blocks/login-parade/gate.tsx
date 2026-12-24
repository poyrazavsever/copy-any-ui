"use client";

import { type FormEvent, useRef, useState } from "react";
import s from "./login-parade.module.css";
import { type Crowd, Parade, type State } from "./parade";

type Errors = { email?: string; password?: string };

const rightEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function Gate() {
  const card = useRef<HTMLDivElement>(null);
  const crowd = useRef<Crowd>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const leave = useRef(0);
  const [errors, setErrors] = useState<Errors>({});
  const [plain, setPlain] = useState(false);
  const [inside, setInside] = useState(false);

  const mood = (next: State, after = 0) => {
    window.clearTimeout(leave.current);
    if (after) leave.current = window.setTimeout(() => crowd.current?.set(next), after);
    else crowd.current?.set(next);
  };

  // Nothing is sent. The form only checks what was typed.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const next: Errors = {};
    if (!rightEmail(String(data.get("email")))) next.email = "That address looks incomplete.";
    if (String(data.get("password")).length < 8)
      next.password = "Passwords here have at least 8 characters.";
    setErrors(next);
    const first = (["email", "password"] as const).find((k) => next[k]);
    if (first) {
      crowd.current?.stumble();
      form.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus();
      return;
    }
    setInside(true);
    mood("cheer");
    leave.current = window.setTimeout(() => crowd.current?.set("walk"), 3700);
    requestAnimationFrame(() => done.current?.focus());
  };

  const field = (name: "email" | "password", next: State) => ({
    name,
    id: `parade-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `parade-${name}-error` : undefined,
    onFocus: () => mood(next),
    onBlur: () => mood("walk", 900),
  });

  return (
    <div className={s.gate}>
      <a href="#top" className={s.brand}>
        Tuesday Walkers
      </a>

      <div className={s.scene}>
        <Parade ref={crowd} card={card} />
        <div ref={card} className={s.card}>
          {inside ? (
            <div className={s.inside}>
              <h1 ref={done} tabIndex={-1}>
                There you are
              </h1>
              <p>We leave from the north gate on Tuesday at ten. Bring a hat.</p>
              <button
                type="button"
                className={s.go}
                onClick={() => {
                  setInside(false);
                  mood("walk");
                }}
              >
                Sign out
              </button>
            </div>
          ) : (
            <>
              <h1>Walk with us</h1>
              <form noValidate onSubmit={submit}>
                <label htmlFor="parade-email">Email</label>
                <input
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  {...field("email", "look")}
                  onChange={(e) => {
                    crowd.current?.follow(Math.min(1, e.target.value.length / 26));
                    if (errors.email) setErrors((v) => ({ ...v, email: undefined }));
                  }}
                />
                {errors.email && (
                  <p className={s.error} id="parade-email-error" role="alert">
                    {errors.email}
                  </p>
                )}

                <label htmlFor="parade-password">Password</label>
                <div className={s.secret}>
                  <input
                    type={plain ? "text" : "password"}
                    autoComplete="current-password"
                    {...field("password", "hide")}
                    onChange={() => {
                      if (errors.password) setErrors((v) => ({ ...v, password: undefined }));
                    }}
                  />
                  <button
                    type="button"
                    aria-label={plain ? "Hide password" : "Show password"}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => setPlain((v) => !v)}
                  >
                    {plain ? "Hide" : "Show"}
                  </button>
                </div>
                {errors.password && (
                  <p className={s.error} id="parade-password-error" role="alert">
                    {errors.password}
                  </p>
                )}

                <button type="submit" className={s.go}>
                  Sign in
                </button>
              </form>
              <p className={s.links}>
                <a href="#forgot">Forgot password</a>
                <a href="#join">Join the walk</a>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
