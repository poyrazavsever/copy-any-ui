"use client";

import { type FormEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./contact-bottle.module.css";
import { copyPaper, rollRadius } from "./paper";
import { StillBottle, StillBuoy, StillSea } from "./still";
import { THANKS, Voyage } from "./voyage";

type Field = "name" | "email" | "message";
type Values = Record<Field, string>;
const EMPTY: Values = { name: "", email: "", message: "" };
const FIELDS: Field[] = ["name", "email", "message"];
const LONGEST = 600;

function check(v: Values) {
  const wrong: Partial<Values> = {};
  if (!v.name.trim()) wrong.name = "We would like to know your name";
  if (!v.email.trim()) wrong.email = "Without an address we cannot answer";
  else if (!/^\S+@\S+\.\S+$/.test(v.email.trim()))
    wrong.email = "An address looks like you@example.com";
  if (v.message.trim().length < 10) wrong.message = "A line or two, please";
  return wrong;
}

export function BottlePost() {
  const [values, setValues] = useState(EMPTY);
  const [wrong, setWrong] = useState<Partial<Values>>({});
  const [phase, setPhase] = useState<"write" | "going" | "sent">("write");
  const [drawn, setDrawn] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sea = useRef<HTMLDivElement>(null);
  const bottle = useRef<HTMLDivElement>(null);
  const buoy = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const voyage = useRef<Voyage | null>(null);
  const timer = useRef(0);
  const lastY = useRef(0);

  useEffect(() => {
    if (!stage.current || !canvas.current || !sea.current || !bottle.current || !buoy.current)
      return;
    let trip: Voyage;
    try {
      trip = new Voyage(
        canvas.current,
        { stage: stage.current, sea: sea.current, bottle: bottle.current, buoy: buoy.current },
        () => setDrawn(true),
      );
    } catch {
      return; // The drawn sea stays and the form still works.
    }
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const follow = () => {
      trip.still = calm.matches;
    };
    follow();
    calm.addEventListener("change", follow);
    voyage.current = trip;
    return () => {
      calm.removeEventListener("change", follow);
      clearTimeout(timer.current);
      trip.destroy();
      voyage.current = null;
    };
  }, []);

  const write = (field: Field, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    // A mistake disappears as soon as it is put right.
    if (wrong[field]) setWrong({ ...wrong, [field]: check(next)[field] });
    voyage.current?.stir();
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (phase !== "write") return;
    const found = check(values);
    setWrong(found);
    const first = FIELDS.find((f) => found[f]);
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
      return;
    }
    const trip = voyage.current;
    if (!trip || !paper.current || !stage.current) {
      setPhase("sent");
      requestAnimationFrame(() => thanks.current?.focus());
      return;
    }
    const sheet = copyPaper(paper.current, Math.min(2, window.devicePixelRatio || 1) * 1.2);
    const p = paper.current.getBoundingClientRect();
    const box = stage.current.getBoundingClientRect();
    trip.send(sheet, p.left - box.left, p.top - box.top, rollRadius(values.message.length));
    setPhase("going");
    // On small screens the bottle is further down: go there with the note.
    const water = sea.current?.getBoundingClientRect();
    if (water && water.bottom > window.innerHeight + 40 && !trip.still)
      window.setTimeout(
        () => sea.current?.scrollIntoView({ behavior: "smooth", block: "end" }),
        650,
      );
    timer.current = window.setTimeout(
      () => {
        setPhase("sent");
        requestAnimationFrame(() => thanks.current?.focus({ preventScroll: true }));
      },
      trip.still ? 0 : THANKS * 1000,
    );
  };

  const again = () => {
    setValues(EMPTY);
    setPhase("write");
    voyage.current?.again();
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[name=name]")?.focus());
  };

  const hold = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button || phase !== "write") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    voyage.current?.grab(e.clientX, e.clientY);
  };

  const field = (name: Field, label: string) => ({
    label: (
      <label htmlFor={`bottle-${name}`} data-ink="">
        {label}
      </label>
    ),
    input: {
      id: `bottle-${name}`,
      name,
      value: values[name],
      "aria-invalid": wrong[name] ? true : undefined,
      "aria-describedby": wrong[name] ? `bottle-${name}-wrong` : undefined,
      "data-ink": "",
    },
    wrong: wrong[name] && (
      <p className={s.wrong} id={`bottle-${name}-wrong`}>
        {wrong[name]}
      </p>
    ),
  });
  const name = field("name", "Name");
  const email = field("email", "Email");
  const message = field("message", "Your note");

  return (
    <div
      className={s.stage}
      ref={stage}
      data-drawn={drawn || undefined}
      data-phase={phase}
      onPointerMove={(e) => {
        voyage.current?.brush(e.clientX, e.clientY, e.clientY - lastY.current);
        lastY.current = e.clientY;
      }}
    >
      <div className={s.sea} ref={sea} aria-hidden="true">
        <div className={s.still}>
          <StillSea layers={[0, 1, 2]} />
        </div>
        <div className={s.buoy} ref={buoy}>
          <StillBuoy />
        </div>
        <div className={s.still}>
          <StillSea layers={[3, 4]} />
        </div>
        <div
          className={s.bottle}
          ref={bottle}
          onPointerDown={hold}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId))
              voyage.current?.grab(e.clientX, e.clientY);
          }}
          onPointerUp={() => voyage.current?.drop()}
          onPointerCancel={() => voyage.current?.drop()}
        >
          <StillBottle />
        </div>
        <div className={s.still}>
          <StillSea layers={[5]} />
        </div>
      </div>
      <div className={s.canvas} aria-hidden="true">
        <canvas ref={canvas} />
      </div>

      <div className={s.words}>
        <h2 id="bottle-title">Write to us by bottle</h2>
        <p>
          Low Water is a design studio of four on the harbour wall. Whatever the tide brings in, we
          read before breakfast.
        </p>
        <p className={s.direct}>
          <a href="mailto:hello@lowwater.example">hello@lowwater.example</a>
          <a href="tel:+441632960418">01632 960418</a>
        </p>
      </div>

      <div className={s.desk}>
        {/* post, so that a note sent before the script is ready never ends up in the address bar */}
        <form
          method="post"
          ref={form}
          className={s.form}
          noValidate
          onSubmit={send}
          inert={phase !== "write"}
        >
          <div className={s.paper} ref={paper}>
            <div className={s.field}>
              {name.label}
              <input
                {...name.input}
                type="text"
                autoComplete="name"
                required
                onChange={(e) => write("name", e.target.value)}
              />
              {name.wrong}
            </div>
            <div className={s.field}>
              {email.label}
              <input
                {...email.input}
                type="email"
                autoComplete="email"
                required
                onChange={(e) => write("email", e.target.value)}
              />
              {email.wrong}
            </div>
            <div className={`${s.field} ${s.long}`}>
              {message.label}
              <textarea
                {...message.input}
                maxLength={LONGEST}
                required
                onChange={(e) => write("message", e.target.value)}
              />
              {message.wrong}
            </div>
          </div>
          <button type="submit" className={s.send}>
            Send it out
          </button>
        </form>
        {phase === "sent" && (
          <div className={s.thanks}>
            <h3 ref={thanks} tabIndex={-1}>
              Out it goes
            </h3>
            <p>
              Thank you, {values.name.trim()}. We will fish it out in the morning and write back to{" "}
              <b>{values.email.trim()}</b>.
            </p>
            <button type="button" onClick={again}>
              Write another
            </button>
          </div>
        )}
      </div>
      <p className={s.hidden} role="status">
        {phase === "going"
          ? "Your note is on its way."
          : phase === "sent"
            ? "Your note was sent."
            : ""}
      </p>
    </div>
  );
}
