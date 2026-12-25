"use client";

import { Eye, EyeOff } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import s from "./login-dodge.module.css";
import { type Spot, startRunner } from "./runner";

const LENGTH = 8;

/** What is still missing: the field it is about, and one short sentence. */
function missing(email: string, password: string) {
  if (!email.trim()) return { field: "email", text: "Email first, please" } as const;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()))
    return { field: "email", text: "That email is not finished" } as const;
  if (!password) return { field: "password", text: "Now your password" } as const;
  const left = LENGTH - password.length;
  if (left > 0)
    return {
      field: "password",
      text: `${left} more character${left === 1 ? "" : "s"}`,
    } as const;
  return null;
}

export function SignIn() {
  const id = useId();
  const scene = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const eyes = useRef<HTMLSpanElement>(null);
  const legA = useRef<SVGGElement>(null);
  const legB = useRef<SVGGElement>(null);
  const emailBox = useRef<HTMLInputElement>(null);
  const passBox = useRef<HTMLInputElement>(null);
  const runner = useRef<ReturnType<typeof startRunner>>(null);
  const held = useRef(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [seen, setSeen] = useState(false);
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);
  const [spot, setSpot] = useState<{ at: Spot; side: number }>({ at: "home", side: 1 });

  const gap = missing(email, password);
  const open = gap !== null && !done;
  const state = useRef({ open });
  state.current.open = open;

  useEffect(() => {
    if (
      !scene.current ||
      !card.current ||
      !slot.current ||
      !button.current ||
      !body.current ||
      !eyes.current ||
      !legA.current ||
      !legB.current ||
      !passBox.current
    )
      return;
    const el = button.current;
    const r = startRunner(
      {
        scene: scene.current,
        card: card.current,
        slot: slot.current,
        field: passBox.current,
        button: el,
        body: body.current,
        legs: [legA.current, legB.current],
        eyes: eyes.current,
      },
      (at, side) => setSpot({ at, side }),
    );
    runner.current = r;
    // Only a real approach scares it: the cursor has to be almost on the button.
    const near = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      r.watch(e.clientX, e.clientY);
      if (!state.current.open || held.current || r.moving()) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const b = el.getBoundingClientRect();
      const dx = Math.max(b.left - e.clientX, e.clientX - b.right);
      const dy = Math.max(b.top - e.clientY, e.clientY - b.bottom);
      if (Math.max(dx, dy) > 12) return;
      // Behind the card there is nothing to catch but the part that peeks out.
      if (el.hasAttribute("data-back") && card.current) {
        const c = card.current.getBoundingClientRect();
        if (e.clientY > c.top && e.clientX > c.left && e.clientX < c.right) return;
      }
      setTried(true);
      r.flee(e.clientX);
    };
    addEventListener("pointermove", near);
    return () => {
      removeEventListener("pointermove", near);
      r.stop();
    };
  }, []);

  useEffect(() => {
    if (!open) runner.current?.home();
  }, [open]);

  const watchField = (el: HTMLElement) => {
    const b = el.getBoundingClientRect();
    runner.current?.watch(b.left + 60, b.top + b.height / 2);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (done) {
      setDone(false);
      setTried(false);
      setEmail("");
      setPassword("");
      setSeen(false);
      requestAnimationFrame(() => emailBox.current?.focus());
      return;
    }
    if (gap) {
      // Reached only by keyboard, assistive tech or the return key in a field: no running here.
      setTried(true);
      runner.current?.refuse();
      (gap.field === "email" ? emailBox : passBox).current?.focus();
      return;
    }
    setDone(true);
    runner.current?.home(() => runner.current?.cheer());
  };

  const error = (field: "email" | "password") =>
    tried && gap?.field === field ? gap.text : undefined;

  return (
    <div className={s.scene} ref={scene}>
      <div className={s.light} aria-hidden="true" />
      <header className={s.head}>
        <h1 className={s.title}>This button is shy</h1>
        <p className={s.intro}>Fill in both fields and it will hold still.</p>
      </header>

      <div className={s.stand}>
        <div className={s.card} ref={card} />
        <form className={s.form} onSubmit={submit} noValidate aria-labelledby={`${id}-title`}>
          <h2 className={s.name} id={`${id}-title`}>
            {done ? "You caught it" : "Sign in to Larder"}
          </h2>

          <div className={s.fields} data-done={done || undefined}>
            {done && (
              <p className={s.welcome} role="status">
                Hello {email.split("@")[0]}. This is a sample, so nothing was sent anywhere.
              </p>
            )}
            <div className={s.field} hidden={done}>
              <label htmlFor={`${id}-email`}>Email</label>
              <span className={s.error} id={`${id}-email-error`}>
                {error("email")}
              </span>
              <input
                ref={emailBox}
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="username"
                inputMode="email"
                placeholder="you@home.com"
                value={email}
                aria-invalid={error("email") ? true : undefined}
                aria-describedby={`${id}-email-error`}
                onFocus={(e) => watchField(e.currentTarget)}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className={s.field} hidden={done}>
              <label htmlFor={`${id}-password`}>Password</label>
              <span className={s.error} id={`${id}-password-error`}>
                {error("password")}
              </span>
              <input
                ref={passBox}
                id={`${id}-password`}
                name="password"
                type={seen ? "text" : "password"}
                autoComplete="current-password"
                placeholder="At least 8 characters"
                value={password}
                aria-invalid={error("password") ? true : undefined}
                aria-describedby={`${id}-password-error`}
                onFocus={(e) => watchField(e.currentTarget)}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className={s.peek}
                aria-label="Show password"
                aria-pressed={seen}
                onClick={() => setSeen(!seen)}
              >
                {seen ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className={s.slot} ref={slot} data-away={spot.at !== "home" || undefined}>
            <span
              className={s.hint}
              data-side={spot.at === "slot" ? (spot.side > 0 ? "right" : "left") : undefined}
              aria-hidden="true"
            >
              {gap?.text}
            </span>
            <button
              type="submit"
              ref={button}
              className={s.button}
              onPointerDown={(e) => {
                if (!open) return;
                // Too early. A fast hand or a finger gets here before the button has moved.
                e.preventDefault();
                setTried(true);
                runner.current?.flee(e.clientX);
              }}
              onClick={(e) => {
                // Presses from a pointer were answered above; the rest go through the form.
                if (open && e.detail > 0 && !matchMedia("(prefers-reduced-motion: reduce)").matches)
                  e.preventDefault();
              }}
              onFocus={(e) => {
                if (!e.currentTarget.matches(":focus-visible")) return;
                held.current = true;
                runner.current?.home();
              }}
              onBlur={() => {
                held.current = false;
              }}
            >
              <svg className={s.legs} viewBox="0 0 64 20" aria-hidden="true">
                <g ref={legA}>
                  <path d="M16 0V14H22" />
                </g>
                <g ref={legB}>
                  <path d="M46 0V14H52" />
                </g>
              </svg>
              <span className={s.body} ref={body}>
                <span className={s.eyes} ref={eyes} aria-hidden="true">
                  <i />
                  <i />
                </span>
                {done ? "Again" : "Sign in"}
              </span>
            </button>
          </div>
          <p className={s.quiet} role="status">
            {tried && open ? gap?.text : ""}
          </p>
        </form>
      </div>
    </div>
  );
}
