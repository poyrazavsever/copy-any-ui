"use client";

import { ArrowRight, Check } from "lucide-react";
import { type FormEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./cta-dominoes.module.css";
import { Stills } from "./still";
import { makeTable, type Phase, type Table } from "./table";

export function Dominoes() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [sent, setSent] = useState("");
  const [wrong, setWrong] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLFormElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const table = useRef<Table | null>(null);
  const byKey = useRef(false);
  const drag = useRef(false);

  useEffect(() => {
    if (!stage.current || !canvas.current || !button.current || !card.current) return;
    const made = makeTable(stage.current, canvas.current, button.current, card.current, setPhase);
    table.current = made;
    return made.stop;
  }, []);

  useEffect(() => {
    if (phase !== "open") return;
    // Whoever pushed with the keyboard goes on typing; nobody else gets a keyboard on screen.
    if (byKey.current) field.current?.focus({ preventScroll: true });
    byKey.current = false;
    card.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [phase]);

  const sweep = (e: PointerEvent) => {
    const i = table.current?.find(e.clientX, e.clientY) ?? -1;
    if (i >= 0) table.current?.push(i);
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    const v = field.current?.value.trim() ?? "";
    const ok = /^\S+@\S+\.\S+$/.test(v);
    setWrong(!ok);
    if (ok) setSent(v);
    else field.current?.focus();
  };

  return (
    <div className={s.layout}>
      <header className={s.intro}>
        <h2 id="dominoes-title">All it takes is the first one</h2>
        <p>
          Tiny Sunday is a letter for people with a big plan. Each week it names one job small
          enough to finish that day.
        </p>
        <button
          type="button"
          className={s.skip}
          disabled={phase === "open"}
          onClick={(e) => {
            byKey.current = e.detail === 0;
            table.current?.last();
          }}
        >
          Skip to the form
        </button>
      </header>

      <div
        ref={stage}
        className={s.stage}
        onPointerDown={(e) => {
          if (e.button || (e.target as HTMLElement).closest("form, button")) return;
          drag.current = true;
          sweep(e);
        }}
        onPointerMove={(e) => drag.current && sweep(e)}
        onPointerUp={() => {
          drag.current = false;
        }}
        onPointerCancel={() => {
          drag.current = false;
        }}
        onPointerLeave={() => {
          drag.current = false;
        }}
      >
        <Stills />
        <canvas ref={canvas} />
        <button
          ref={button}
          type="button"
          className={s.first}
          onPointerEnter={(e) => e.pointerType === "mouse" && table.current?.hint(true)}
          onPointerLeave={() => table.current?.hint(false)}
          onClick={(e) => {
            byKey.current = e.detail === 0;
            if (phase === "ready") table.current?.push(0);
            else table.current?.raise();
          }}
        >
          <span>
            {phase === "ready"
              ? "Push the first domino to open the sign-up form"
              : "Stand the dominoes up again"}
          </span>
        </button>

        <form ref={card} className={s.card} noValidate inert={phase !== "open"} onSubmit={send}>
          {sent ? (
            <div className={s.done} role="status">
              <h3>
                <Check aria-hidden /> That was the hard part
              </h3>
              <p>
                The next Tiny Sunday goes to <b>{sent}</b>.
              </p>
              <button type="button" onClick={() => setSent("")}>
                Use another address
              </button>
            </div>
          ) : (
            <>
              <h3>Now it runs by itself</h3>
              <label htmlFor="dominoes-email">Your email</label>
              <input
                ref={field}
                id="dominoes-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@post.example"
                aria-invalid={wrong}
                aria-describedby="dominoes-note"
                onChange={() => setWrong(false)}
              />
              <button type="submit">
                Send me Sunday&rsquo;s <ArrowRight aria-hidden />
              </button>
              <p id="dominoes-note" data-wrong={wrong} aria-live="polite">
                {wrong ? "That address is missing a piece." : "One letter a week. Leave any time."}
              </p>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
