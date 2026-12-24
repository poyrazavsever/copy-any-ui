"use client";

import { ArrowRight } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { makeBall } from "./ball";
import s from "./contact-ball.module.css";

const lines = ["Drop", "us a", "line"];
const fields = [
  {
    id: "name",
    label: "Your name",
    type: "text",
    auto: "name",
    need: "We’d like to know who’s writing.",
  },
  {
    id: "email",
    label: "Email",
    type: "email",
    auto: "email",
    need: "This needs an @ and a domain.",
  },
  { id: "phone", label: "Phone, if you like", type: "tel", auto: "tel", need: "" },
  {
    id: "message",
    label: "What’s it about?",
    type: "area",
    auto: "off",
    need: "One sentence is enough.",
  },
] as const;
type Id = (typeof fields)[number]["id"];

const wrong = (id: Id, v: string) =>
  id === "email" ? !/^\S+@\S+\.\S{2,}$/.test(v) : id !== "phone" && v.trim().length < 2;

export function Letter() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const send = useRef<HTMLSpanElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const wires = useRef(
    new Map<string, { path: SVGPathElement; box: HTMLElement; sag: number; v: number }>(),
  );
  const ball = useRef<ReturnType<typeof makeBall>>(undefined);
  const [values, setValues] = useState<Record<Id, string>>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [bad, setBad] = useState<Id[]>([]);
  const [state, setState] = useState<"open" | "going" | "sent">("open");

  useEffect(() => {
    const el = root.current;
    const it = dot.current;
    if (!el || !it) return;
    let over = false;
    let size: ResizeObserver | undefined;
    const b = makeBall(
      el,
      it,
      [...el.querySelectorAll<HTMLElement>("[data-letter]")],
      wires.current,
    );
    ball.current = b;
    const eye = new IntersectionObserver(([e]) => b.sight(e.isIntersecting));
    document.fonts.ready.then(() => {
      if (over) return;
      b.start();
      eye.observe(el);
      let width = el.clientWidth;
      size = new ResizeObserver(() => {
        if (el.clientWidth !== width) b.resize();
        width = el.clientWidth;
      });
      size.observe(el);
    });
    return () => {
      over = true;
      b.stop();
      eye.disconnect();
      size?.disconnect();
    };
  }, []);

  const place = (e: { clientX: number; clientY: number }) => {
    const box = root.current?.getBoundingClientRect();
    return [e.clientX - (box?.left ?? 0), e.clientY - (box?.top ?? 0)] as const;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (state !== "open") return;
    const list = fields.filter((f) => wrong(f.id, values[f.id])).map((f) => f.id);
    setBad(list);
    if (list.length) {
      document.getElementById(`ball-${list[0]}`)?.focus();
      ball.current?.tick();
      return;
    }
    setState("going");
    if (send.current)
      ball.current?.drop(send.current, () => {
        setState("sent");
        setTimeout(() => {
          thanks.current?.focus({ preventScroll: true });
          ball.current?.comeBack();
        }, 350);
      });
  };

  return (
    <div className={s.page} ref={root}>
      <h1 aria-label="Drop us a line" onPointerDown={(e) => ball.current?.toLetter(...place(e))}>
        {lines.map((line) => (
          <span key={line} aria-hidden="true">
            {[...line].map((c, i) =>
              c === " " ? (
                " "
              ) : (
                // biome-ignore lint/suspicious/noArrayIndexKey: the letters never change
                <span key={i} data-letter>
                  {c.toUpperCase()}
                </span>
              ),
            )}
          </span>
        ))}
      </h1>

      <div className={s.side}>
        {state === "sent" ? (
          <div className={s.sent}>
            <h2 ref={thanks} tabIndex={-1}>
              It landed, {values.name.trim().split(/\s+/)[0]}.
            </h2>
            <p>One of us will write back to {values.email.trim()} within two working days.</p>
            <button
              type="button"
              onClick={() => {
                setValues({ ...values, message: "" });
                setState("open");
              }}
            >
              Write another
            </button>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={submit}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget) && document.hasFocus())
                ball.current?.home();
            }}
          >
            {fields.map((f) => {
              const failed = bad.includes(f.id);
              const common = {
                id: `ball-${f.id}`,
                name: f.id,
                value: values[f.id],
                autoComplete: f.auto,
                "aria-invalid": failed || undefined,
                "aria-describedby": failed ? `ball-${f.id}-need` : undefined,
                onFocus: () => ball.current?.toField(f.id),
                onChange: (e: { target: { value: string } }) => {
                  const v = e.target.value;
                  setValues((all) => ({ ...all, [f.id]: v }));
                  if (failed && !wrong(f.id, v)) setBad((l) => l.filter((i) => i !== f.id));
                  ball.current?.tick();
                },
              };
              return (
                <div
                  key={f.id}
                  className={s.field}
                  data-id={f.id}
                  ref={(box) => {
                    const path = box?.querySelector("path");
                    if (box && path) wires.current.set(f.id, { path, box, sag: 0, v: 0 });
                    return () => {
                      wires.current.delete(f.id);
                    };
                  }}
                >
                  <label htmlFor={`ball-${f.id}`}>{f.label}</label>
                  {f.type === "area" ? (
                    <textarea rows={2} required {...common} />
                  ) : (
                    <input type={f.type} required={f.id !== "phone"} {...common} />
                  )}
                  <svg aria-hidden="true">
                    <path d="M0 20H2000" />
                  </svg>
                  {failed && (
                    <p id={`ball-${f.id}-need`} role="alert">
                      {f.need}
                    </p>
                  )}
                </div>
              );
            })}
            <button type="submit" className={s.send} data-open={state === "going" || undefined}>
              Send
              <span ref={send}>
                <ArrowRight aria-hidden="true" strokeWidth={1.4} />
              </span>
            </button>
          </form>
        )}

        <address>
          <p>
            <b>Edinburgh</b>
            14 Tannery Close
            <br />
            Leith, EH6 7QN
            <br />
            <a href="tel:+441314960182">0131 496 0182</a>
          </p>
          <p>
            <b>London</b>3 Plumb Yard
            <br />
            Hackney, E8 4RT
            <br />
            <a href="tel:+442079460317">020 7946 0317</a>
          </p>
        </address>
      </div>

      <div
        className={s.ball}
        ref={dot}
        aria-hidden="true"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          ball.current?.grab(...place(e));
        }}
        onPointerMove={(e) => ball.current?.drag(...place(e))}
        onPointerUp={() => ball.current?.release()}
        onPointerCancel={() => ball.current?.release()}
      />
    </div>
  );
}
