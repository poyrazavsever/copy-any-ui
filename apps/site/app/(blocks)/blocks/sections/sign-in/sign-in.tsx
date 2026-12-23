"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { createScene, type Scene } from "./scene";
import s from "./sign-in.module.css";

type Stage = "form" | "passkey" | "in";

export function SignIn() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const scene = useRef<Scene | null>(null);
  const moved = useRef(false);
  const [stage, setStage] = useState<Stage>("form");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const inside = stage === "in";

  useEffect(() => {
    if (!canvas.current) return;
    const made = createScene(canvas.current);
    scene.current = made;
    return () => made?.stop();
  }, []);

  useEffect(() => {
    scene.current?.night(inside);
    if (moved.current) (inside ? title.current : field.current)?.focus({ preventScroll: true });
    moved.current = inside;
  }, [inside]);

  // The passkey prompt is only acted out: no credential is asked for.
  useEffect(() => {
    if (stage !== "passkey") return;
    const id = setTimeout(() => setStage("in"), 1300);
    return () => clearTimeout(id);
  }, [stage]);

  function submit(e: FormEvent) {
    e.preventDefault(); // Demo form: nothing is sent.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter an email like name@example.com.");
      field.current?.focus();
      return;
    }
    setStage("in");
  }

  return (
    <>
      <div className={s.side}>
        <svg className={s.mark} viewBox="0 0 32 32" role="img" aria-label="Nightjar">
          <path d="M3 17A13 13 0 0 1 29 17Z" />
          <path d="M7 20H25A9.5 9.5 0 0 1 7 20Z" />
        </svg>

        <div className={s.body} key={inside ? "in" : "form"}>
          <h2 id="sign-in-title" ref={title} className={s.title} tabIndex={-1}>
            {inside ? "You’re in" : "Welcome back"}
          </h2>
          <p className={s.lead}>
            {inside
              ? "Your notes are where you left them."
              : "Your notes kept quiet while you were out."}
          </p>

          {inside ? (
            <button
              className={s.outline}
              type="button"
              onClick={() => {
                setEmail("");
                setStage("form");
              }}
            >
              Sign out
            </button>
          ) : (
            <form className={s.form} onSubmit={submit} noValidate>
              <button
                className={s.outline}
                type="button"
                disabled={stage === "passkey"}
                onClick={() => {
                  setError("");
                  setStage("passkey");
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="8" cy="12" r="4.25" />
                  <path d="M12.25 12H21v3.5M17 12v2.5" />
                </svg>
                <span aria-live="polite">
                  {stage === "passkey" ? "Checking your passkey" : "Use a passkey"}
                </span>
              </button>
              <p className={s.or}>or</p>
              <input
                ref={field}
                className={s.field}
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Your email"
                aria-label="Your email"
                aria-invalid={error ? true : undefined}
                aria-describedby="sign-in-error"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
              />
              <button className={s.solid} type="submit" disabled={stage === "passkey"}>
                Sign in with email
              </button>
              <p id="sign-in-error" className={s.error} role="alert">
                {error}
              </p>
            </form>
          )}
        </div>

        <p className={s.foot} hidden={inside}>
          New here? <a href="#sign-up">Create an account</a>
        </p>
      </div>

      <canvas
        ref={canvas}
        className={s.scene}
        role="img"
        aria-label={
          inside
            ? "A lakeside cabin at night with its windows lit, drawn in black and white dots"
            : "A lakeside cabin under tall clouds, drawn in black and white dots"
        }
      />
    </>
  );
}
