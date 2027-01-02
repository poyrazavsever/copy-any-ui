"use client";

import { Check } from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import { answerBy, phoneNow } from "./clock";
import { Folding, type Sheet } from "./folding";
import s from "./lets-talk.module.css";
import { check, EMPTY, type Field, type Message } from "./message";
import { OFFICE, WISHES } from "./office";
import { Sentence } from "./sentence";
import { useReflow } from "./use-reflow";

/** Length of the fold in the stylesheet, and how far the sheet stands out around the words. */
const FOLD = 1750;
const MARGIN = { wide: 32, narrow: 14 };

type Sun = { x: number; y: number; size: number };
type Sent = Sheet & { margin: number; room: number; sun: Sun };

function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(() => !document.hidden && tick(), 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return now;
}

export function Contact() {
  const now = useNow();
  const [message, setMessage] = useState<Message>(EMPTY);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);
  const [step, setStep] = useState<"write" | "fold" | "done">("write");

  const stage = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const again = useRef(false);

  const wrong = tried ? check(message) : [];
  const remember = useReflow(
    form,
    `${Object.values(message).join("|")}#${wrong.map((w) => w.text).join("|")}`,
  );

  const answerer = WISHES.find((item) => item.wish === message.wish) ?? WISHES[0];
  const phone = now && phoneNow(now);
  const day = now && answerBy(now);

  const change = (field: Field, value: string) => {
    remember();
    setMessage((old) => ({ ...old, [field]: value }));
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    const problems = check(message);
    if (problems.length > 0) {
      remember();
      setTried(true);
      document.getElementById(`lets-talk-${problems[0].field}`)?.focus();
      return;
    }
    const words = form.current?.firstElementChild?.getBoundingClientRect();
    const button = form.current?.querySelector("button")?.getBoundingClientRect();
    const room = stage.current?.getBoundingClientRect();
    if (!words || !button || !room) return;

    // Post `message` to your own server here, and go on only when it has arrived.
    const margin = window.innerWidth < 700 ? MARGIN.narrow : MARGIN.wide;
    setSent({
      width: words.width + margin * 2,
      height: words.height + margin * 2,
      margin,
      room: room.height,
      sun: { x: button.left - room.left, y: button.top - room.top, size: button.width },
    });
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStep(calm ? "done" : "fold");
  };

  const restart = () => {
    again.current = true;
    setMessage(EMPTY);
    setTried(false);
    setSent(null);
    setStep("write");
  };

  useEffect(() => {
    if (step === "fold") {
      const timer = setTimeout(() => setStep("done"), FOLD);
      return () => clearTimeout(timer);
    }
    if (step === "done") {
      thanks.current?.focus({ preventScroll: true });
      stage.current?.scrollIntoView({ block: "nearest" });
    } else if (again.current) {
      again.current = false;
      document.getElementById("lets-talk-name")?.focus();
    }
  }, [step]);

  const size = sent
    ? ({
        "--w": `${sent.width}px`,
        "--h": `${sent.height}px`,
        "--margin": `${sent.margin}px`,
        "--sun-x": `${sent.sun.x}px`,
        "--sun-y": `${sent.sun.y}px`,
        "--sun": sent.sun.size,
        minHeight: step === "fold" ? sent.room : undefined,
      } as CSSProperties)
    : undefined;

  return (
    <div className={s.inner}>
      <h2 className={s.title} id="lets-talk-title">
        Write to us
      </h2>

      <div className={s.stage} ref={stage} style={size}>
        {step === "write" && (
          <form className={s.form} ref={form} onSubmit={send} noValidate>
            <Sentence message={message} onChange={change} wrong={wrong.map((w) => w.field)} />
            <div className={s.send} data-token="block">
              <button type="submit" className={s.sun}>
                Send
              </button>
              <div className={s.say} role="status">
                {wrong.length > 0 ? (
                  <ul>
                    {wrong.map((w) => (
                      <li key={w.field} id={`lets-talk-${w.field}-wrong`}>
                        {w.text}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>You hear back from us within two working days.</p>
                )}
              </div>
            </div>
          </form>
        )}

        {step === "fold" && sent && (
          <Folding message={message} width={sent.width} height={sent.height} />
        )}

        {step === "done" && (
          <div className={s.done}>
            <div className={s.note}>
              <p className={s.to}>
                <span>To</span> {answerer.person}
              </p>
              <p className={s.from}>
                {message.name.trim()}, {message.town.trim()}
              </p>
            </div>
            <div className={s.thanks}>
              <h3 ref={thanks} tabIndex={-1}>
                On its way, {message.name.trim()}.
              </h3>
              <p>
                {answerer.person} writes to <b>{message.email.trim()}</b>
                {day ? ` by ${day}.` : " within two working days."}
              </p>
              <button type="button" className={s.again} onClick={restart}>
                Write another
              </button>
            </div>
          </div>
        )}

        {step !== "write" && (
          <span className={s.seal} data-step={step} aria-hidden="true">
            <Check strokeWidth={2.6} />
          </span>
        )}
      </div>

      <div className={s.side}>
        <address>
          <b>{OFFICE.name}</b>
          {OFFICE.address.map((line) => (
            <span key={line}>{line}</span>
          ))}
          <a href={`mailto:${OFFICE.email}`}>{OFFICE.email}</a>
        </address>
        <div>
          <a className={s.phone} href={OFFICE.phoneHref}>
            {OFFICE.phone}
          </a>
          <p className={s.now} data-open={phone?.open || undefined}>
            {phone?.text ?? "\u00a0"}
          </p>
          <p>
            Monday to Thursday 9 to 17
            <br />
            Friday 9 to 13
          </p>
        </div>
        <div className={s.who} aria-live="polite">
          <p>
            <b key={answerer.person}>{answerer.person}</b>
            {answerer.job}, answers you{day ? ` by ${day}` : " within two working days"}
          </p>
        </div>
      </div>
    </div>
  );
}
