"use client";

import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { makePieces, makeWorld, type World } from "./bodies";
import s from "./login-cubes.module.css";
import { makeStudio, type Studio } from "./studio";

/** There is no server behind this block: nothing is sent, and this is the only word that opens it. */
const WORD = "granite";

export function SignIn() {
  const [email, setEmail] = useState("");
  const [word, setWord] = useState("");
  const [open, setOpen] = useState(false);
  const [wrong, setWrong] = useState<"" | "email" | "word">("");
  const [hint, setHint] = useState(false);
  const [inside, setInside] = useState(false);
  const [live, setLive] = useState(false);

  const root = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const world = useRef<World | null>(null);
  const studio = useRef<Studio | null>(null);
  const calm = useRef(false);

  useEffect(() => {
    const [a, b, box] = [back.current, front.current, root.current];
    if (!a || !b || !box) return;
    calm.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const look = getComputedStyle(box);
    const tint = (name: string) =>
      [1, 3, 5].map(
        (i) =>
          (Number.parseInt(
            look
              .getPropertyValue(name)
              .trim()
              .slice(i, i + 2),
            16,
          ) /
            255) **
          2,
      );
    const pieces = makePieces();
    const made = makeWorld(pieces);
    try {
      studio.current = makeStudio(
        a,
        b,
        pieces.map((p) => p.mesh),
        made,
        {
          deep: tint("--sec-solid"),
          sheen: tint("--sec-sheen"),
          room: tint("--sec-room"),
          shade: tint("--sec-shade").map(Math.sqrt),
        },
        calm.current,
      );
    } catch {
      return; // Without WebGL the picture of the solids stays behind the card.
    }
    world.current = made;
    studio.current.resize(true);
    setLive(true);
    const resize = new ResizeObserver(() => studio.current?.resize());
    resize.observe(box);
    const sight = new IntersectionObserver(([e]) => studio.current?.run(e.isIntersecting));
    sight.observe(box);
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      made.state.pointer = studio.current?.toWorld(e.clientX - r.left, e.clientY - r.top) ?? null;
    };
    const leave = () => {
      made.state.pointer = null;
    };
    const lift = (e: PointerEvent) => e.pointerType !== "mouse" && leave();
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerdown", move);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("pointerup", lift);
    return () => {
      studio.current?.run(false);
      resize.disconnect();
      sight.disconnect();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerdown", move);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("pointerup", lift);
    };
  }, []);

  const refuse = (what: "email" | "word") => {
    setWrong(what);
    root.current?.querySelector<HTMLInputElement>(`#quarry-${what}`)?.focus();
    if (what === "email" || calm.current) return;
    if (world.current) world.current.state.shiver = 1;
    card.current?.animate(
      [0, -7, 6, -4, 3, -1, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 420, easing: "ease-out" },
    );
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return refuse("email");
    if (word.trim().toLowerCase() !== WORD) return refuse("word");
    setWrong("");
    setInside(true);
    world.current?.lock();
    if (calm.current) {
      world.current?.settle();
      studio.current?.paint();
    }
    title.current?.focus({ preventScroll: true });
  };

  const leave = () => {
    setInside(false);
    setWord("");
    setHint(false);
    world.current?.open();
    if (calm.current) {
      world.current?.place();
      studio.current?.paint();
    }
  };

  return (
    <div
      className={s.room}
      ref={root}
      data-live={live || undefined}
      data-inside={inside || undefined}
    >
      <div className={s.still} aria-hidden="true" />
      <canvas className={s.sheet} ref={back} />
      <div className={s.card} ref={card}>
        <h1 ref={title} tabIndex={-1}>
          {inside ? "You’re in" : "Come on in"}
        </h1>
        <p className={s.lead}>
          {inside ? "Everything fell into place." : "Your blocks are where you left them."}
        </p>
        {inside ? (
          <button type="button" className={s.main} onClick={leave}>
            Sign out
          </button>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className={s.field}>
              <label htmlFor="quarry-email">Email</label>
              <input
                id="quarry-email"
                type="email"
                autoComplete="off"
                placeholder="you@studio.com"
                value={email}
                aria-invalid={wrong === "email"}
                aria-describedby="quarry-note"
                onChange={(e) => {
                  setEmail(e.target.value);
                  setWrong("");
                }}
              />
            </div>
            <div className={s.field}>
              <label htmlFor="quarry-word">Password</label>
              <input
                id="quarry-word"
                type={open ? "text" : "password"}
                autoComplete="off"
                value={word}
                aria-invalid={wrong === "word"}
                aria-describedby="quarry-note"
                onChange={(e) => {
                  setWord(e.target.value);
                  setWrong("");
                }}
              />
              <button
                type="button"
                className={s.eye}
                aria-label="Show password"
                aria-pressed={open}
                onClick={() => setOpen(!open)}
              >
                {open ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            <p
              className={s.note}
              id="quarry-note"
              aria-live="polite"
              data-wrong={!!wrong || undefined}
            >
              {wrong === "email" && "That email is missing something."}
              {wrong === "word" && `Not quite. In this demo it’s “${WORD}”.`}
              {!wrong && hint && `In this demo it’s “${WORD}”.`}
              {!wrong && !hint && (
                <button type="button" onClick={() => setHint(true)}>
                  Forgot your password?
                </button>
              )}
            </p>
            <button type="submit" className={s.main}>
              Sign in <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
      <canvas className={s.sheet} ref={front} />
      <a className={s.brand} href="#top">
        Quarry
      </a>
    </div>
  );
}
