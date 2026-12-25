"use client";

import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./contact-mail.module.css";
import { fly, fold, journey, Stopped, stamp, unfold } from "./post";
import { Postmark, Stamp } from "./stamp";

const WORDS = ["Write", "to us"];
/** Letters the envelope passes behind once it flies. The others it passes in front of. */
const OVER = new Set(["r", "t"]);
const JOBS = ["Repair", "New binding", "Box", "Miracle"];

type Step = "write" | "post" | "gone" | "open";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Desk({ children }: { children: ReactNode }) {
  const [step, setStep] = useState<Step>("write");
  const [mail, setMail] = useState("");
  const [name, setName] = useState("");
  const [date, setDate] = useState({ day: "", year: "" });
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const away = useRef<HTMLDivElement>(null);
  const packet = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const run = useRef<ReturnType<typeof journey> | null>(null);

  useEffect(() => () => run.current?.stop(), []);

  // Focus follows the letter: to the button once it has gone, back to the first line after.
  const was = useRef<Step>("write");
  useEffect(() => {
    if (step === "gone") {
      again.current?.focus({ preventScroll: true });
      again.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "nearest" });
    }
    if (step === "write" && was.current !== "write") first.current?.focus({ preventScroll: true });
    was.current = step;
  }, [step]);

  /** Prints the sheet as it stands, handwriting included, on the three folds. */
  const print = () => {
    const sheet = form.current;
    const box = packet.current;
    if (!sheet || !box) return;
    const third = sheet.offsetHeight / 3;
    box.style.setProperty("--third", `${third}px`);
    for (const face of box.querySelectorAll<HTMLElement>("[data-print]")) {
      const i = Number(face.dataset.print);
      const copy = sheet.cloneNode(true) as HTMLFormElement;
      const was = sheet.querySelectorAll<HTMLInputElement>("input, textarea");
      for (const [k, field] of [
        ...copy.querySelectorAll<HTMLInputElement>("input, textarea"),
      ].entries()) {
        field.value = was[k].value;
        field.checked = was[k].checked;
        field.removeAttribute("name");
        field.removeAttribute("id");
      }
      copy.style.transform = `translateY(${-third * i}px)`;
      copy.style.height = `${third * 3}px`;
      copy.removeAttribute("data-away");
      face.replaceChildren(copy);
    }
  };

  const parts = () => {
    const box = packet.current;
    const part = (n: string) => box?.querySelector(`[data-part="${n}"]`) as HTMLElement;
    return {
      fly: away.current as HTMLElement,
      packet: box as HTMLElement,
      top: part("top"),
      low: part("low"),
      flap: part("flap"),
      mark: mark.current as HTMLElement,
      shades: [part("shade-low"), part("shade-top")],
      letters: [...(word.current?.querySelectorAll<HTMLElement>("i") ?? [])],
    };
  };

  // Only a demo: the letter never leaves the page. Post the form to your own endpoint here.
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const now = new Date();
    setDate({
      day: now.toLocaleDateString("en-GB", { day: "numeric", month: "short" }).toUpperCase(),
      year: String(now.getFullYear()),
    });
    if (!calm() && away.current) {
      print();
      setStep("post");
      const trip = journey();
      run.current = trip;
      const p = parts();
      try {
        await fold(trip.go, p, form.current?.offsetHeight ?? 500);
        // On a phone the word is above the fold; go and watch.
        const top = word.current?.getBoundingClientRect().top ?? 0;
        if (top < 0) root.current?.scrollIntoView({ behavior: "smooth" });
        await stamp(trip.go, p);
        await new Promise((r) => setTimeout(r, 380));
        word.current?.setAttribute("data-fly", "");
        await fly(trip.go, p);
      } catch (err) {
        if (!(err instanceof Stopped)) throw err;
        return;
      }
      trip.stop();
    }
    setStep("gone");
  };

  const restart = async () => {
    run.current?.stop();
    word.current?.removeAttribute("data-fly");
    form.current?.reset();
    setMail("");
    setName("");
    if (!calm()) {
      print();
      setStep("open");
      const trip = journey();
      run.current = trip;
      try {
        await unfold(trip.go, parts());
      } catch (err) {
        if (!(err instanceof Stopped)) throw err;
        return;
      }
      trip.stop();
    }
    setStep("write");
  };

  const busy = step === "post" || step === "open";

  return (
    <div ref={root} className={s.desk}>
      <header className={s.top}>
        <a href="#top" className={s.brand}>
          Quire
        </a>
        <p>Bookbinders by the harbour</p>
      </header>

      <h1 ref={word} className={s.word}>
        <span className={s.quiet}>Write to us</span>
        {WORDS.map((w) => (
          <span key={w} className={s.line} aria-hidden="true">
            {[...w].map((l, i) =>
              l === " " ? (
                <b key="gap" />
              ) : (
                <i key={`${w}${l}${i > 2 ? "2" : ""}`} data-over={OVER.has(l) || undefined}>
                  {l}
                </i>
              ),
            )}
          </span>
        ))}
      </h1>

      {children}

      <div className={s.place}>
        <form
          ref={form}
          className={s.sheet}
          onSubmit={send}
          data-away={step === "write" ? undefined : ""}
          inert={step !== "write"}
        >
          <div className={s.head}>
            <p>Dear Quire,</p>
            <Stamp />
          </div>
          <label className={s.row}>
            <span>My name is</span>
            <input
              ref={first}
              name="name"
              autoComplete="name"
              required
              maxLength={60}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className={s.row}>
            <span>Answer me at</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              onChange={(e) => setMail(e.target.value)}
            />
          </label>
          <fieldset className={s.jobs}>
            <legend>I need a</legend>
            {JOBS.map((j, i) => (
              <label key={j}>
                <input type="radio" name="job" value={j} defaultChecked={i === 0} />
                <span>{j}</span>
              </label>
            ))}
          </fieldset>
          <label className={s.story}>
            <span>What happened to it</span>
            <textarea name="story" rows={2} required maxLength={600} />
          </label>
          <button type="submit" className={s.send}>
            Fold it and send
          </button>
        </form>

        <div className={s.gone} data-on={step === "gone" || undefined} inert={step !== "gone"}>
          <div aria-live="polite">
            {step === "gone" && (
              <>
                <h2>Off it goes.</h2>
                <p>
                  Thank you{name.trim() ? `, ${name.trim().split(" ")[0]}` : ""}. The answer comes
                  to {mail || "you"} within two days.
                </p>
              </>
            )}
          </div>
          <button ref={again} type="button" onClick={restart}>
            Write another
          </button>
        </div>

        <div ref={away} className={s.away} data-on={busy || undefined} aria-hidden="true" inert>
          <div ref={packet} className={s.packet}>
            <div className={s.third}>
              <div className={s.print} data-print="1" />
              <div data-part="shade-low" className={s.shade} />
              <div className={s.face}>
                <p>
                  Quire
                  <br />3 Weavers’ Row
                  <br />
                  Whitby
                </p>
                <Stamp />
                <div ref={mark} className={s.mark}>
                  <Postmark {...date} />
                </div>
              </div>
            </div>
            <div data-part="low" className={`${s.third} ${s.low}`}>
              <div className={s.print} data-print="2" />
              <div className={s.back}>
                <div data-part="shade-top" className={s.shade} />
              </div>
            </div>
            <div data-part="top" className={`${s.third} ${s.upper}`}>
              <div className={s.print} data-print="0" />
              <div data-part="flap" className={`${s.back} ${s.flap}`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
