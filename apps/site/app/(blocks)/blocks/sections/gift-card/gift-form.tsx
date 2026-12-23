"use client";

import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import s from "./gift-card.module.css";
import { createRibbon, type Ribbon } from "./ribbon";

const AMOUNTS = [25, 50, 80, 120];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const say = (iso: string) => {
  const [, m, d] = iso.split("-").map(Number);
  return m && d ? `${d} ${MONTHS[m - 1]}` : "today";
};

const part = (t: number, from: number, to: number) =>
  Math.max(0, Math.min(1, (t - from) / (to - from)));
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

function token(el: Element, name: string) {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 1;
  const g = c.getContext("2d");
  if (!g) return [200, 160, 80];
  g.fillStyle = getComputedStyle(el).getPropertyValue(name).trim();
  g.fillRect(0, 0, 1, 1);
  return [...g.getImageData(0, 0, 1, 1).data.slice(0, 3)];
}

export function GiftForm() {
  const id = useId();
  const [amount, setAmount] = useState(50);
  const [before, setBefore] = useState<number | null>(null);
  const [date, setDate] = useState("2027-02-14");
  const [note, setNote] = useState("Lunch is on me. Order the good wine.");
  const [wrapped, setWrapped] = useState(false);

  const panel = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef({ t: 0, goal: 0, raf: 0 });
  const play = useRef<(goal: number) => void>(() => {});

  // one clock drives the whole wrapping; undo runs the same film backwards from wherever it is
  useEffect(() => {
    const box = scene.current;
    const el = canvas.current;
    if (!box || !el) return;
    const ribbon: Ribbon | null = createRibbon(el, {
      deep: token(el, "--sec-ribbon-deep"),
      mid: token(el, "--sec-ribbon"),
      lit: token(el, "--sec-ribbon-lit"),
    });
    const m = time.current;

    const show = () => {
      const t = m.t;
      const fall = inOut(part(t, 0, 0.27));
      const fold = inOut(part(t, 0.24, 0.45));
      const rise = inOut(part(t, 0.16, 0.5));
      const turn = Math.cos(Math.PI * (1 - fold));
      const set = (k: string, v: number) => box.style.setProperty(k, v.toFixed(4));
      set("--slide", fall);
      set("--flap", turn);
      set("--rise", rise);
      set("--glint", Math.sin(Math.PI * fold));
      box.dataset.shut = String(turn > 0);
      ribbon?.draw(inOut(part(t, 0.43, 0.68)), part(t, 0.64, 1));
      const thump = part(t, 0.9, 1);
      set("--thump", thump > 0 && thump < 1 ? Math.sin(Math.PI * thump) : 0);
    };

    let last = 0;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const rate = m.goal > m.t ? 1 / 3.3 : -1 / 1.9;
      const next = m.t + rate * dt;
      const there = rate > 0 ? next >= m.goal : next <= m.goal;
      m.t = there ? m.goal : next;
      show();
      m.raf = there ? 0 : requestAnimationFrame(step);
    };

    play.current = (goal) => {
      m.goal = goal;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        m.t = goal;
        show();
        return;
      }
      if (!m.raf && m.t !== goal) {
        last = performance.now();
        m.raf = requestAnimationFrame(step);
      }
    };

    const fit = new ResizeObserver(() => {
      ribbon?.size();
      show();
    });
    fit.observe(el);
    return () => {
      fit.disconnect();
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, []);

  const wrap = (on: boolean) => {
    setWrapped(on);
    play.current(on ? 1 : 0);
    // on phones the button sits below the scene it drives
    if (on)
      panel.current?.scrollIntoView({
        block: "nearest",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
  };

  const choose = (v: number) => {
    if (v === amount) return;
    setBefore(amount);
    setAmount(v);
    if (wrapped) wrap(false);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    wrap(!wrapped);
  };

  return (
    <form className={s.sheet} onSubmit={submit}>
      <div className={s.panel} ref={panel}>
        <div className={s.scene} ref={scene} aria-hidden="true">
          <svg className={s.rings} viewBox="0 0 760 620" aria-hidden="true">
            <circle cx="380" cy="310" r="270" />
            <circle cx="380" cy="310" r="222" />
          </svg>
          <div className={s.floor} />
          <div className={s.rig}>
            <Envelope part="back" />
            <div className={s.card}>
              <span className={s.brand}>Pepper Lane Kitchen</span>
              <span className={s.sum}>
                {before !== null && (
                  <b key={`old-${amount}`} className={s.was}>
                    €{before}
                  </b>
                )}
                <b key={amount} className={before === null ? undefined : s.fresh}>
                  €{amount}
                </b>
              </span>
              <i className={s.line}>{note || "A gift for you"}</i>
              {before !== null && <span key={`bar-${amount}`} className={s.press} />}
            </div>
            <Envelope part="front" />
            <canvas ref={canvas} className={s.ribbon} />
          </div>
        </div>
      </div>

      <div className={s.fields}>
        <h2 id="gift-title">Send someone out to lunch</h2>
        <p className={s.lead}>Good for any table, any day. It never expires.</p>

        <fieldset className={s.amounts}>
          <legend>Amount</legend>
          {AMOUNTS.map((v) => (
            <label key={v}>
              <input
                type="radio"
                name="amount"
                value={v}
                checked={v === amount}
                onChange={() => choose(v)}
              />
              <span>€{v}</span>
            </label>
          ))}
        </fieldset>

        <div className={s.field}>
          <label htmlFor={`${id}-date`}>Arrives on</label>
          <input
            id={`${id}-date`}
            name="date"
            type="date"
            required
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (wrapped) wrap(false);
            }}
          />
        </div>

        <div className={s.field}>
          <label htmlFor={`${id}-note`}>Note on the card</label>
          <input
            id={`${id}-note`}
            name="note"
            maxLength={44}
            autoComplete="off"
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (wrapped) wrap(false);
            }}
          />
        </div>

        <button type="submit" className={s.go} data-wrapped={wrapped}>
          {wrapped ? "Undo the ribbon" : "Wrap it"}
        </button>
        <p className={s.status} role="status">
          {wrapped && (
            <span>
              Wrapped. €{amount} arrives by email on {say(date)}.
            </span>
          )}
        </p>
      </div>
    </form>
  );
}

const POCKET =
  "M150 296Q150 290 156 292L352 354Q380 363 408 354L604 292Q610 290 610 296V550Q610 560 600 560H160Q150 560 150 550Z";
const FLAP = "M152 290H608Q611 292 607 296L406 452Q380 470 354 452L153 296Q149 292 152 290Z";

/** Back half: the open flap and the lining. Front half: the pocket and the closed flap. */
function Envelope({ part: side }: { part: "back" | "front" }) {
  if (side === "back")
    return (
      <svg className={s.paper} viewBox="0 0 760 620" aria-hidden="true">
        <g className={s.flapOpen}>
          <path d={FLAP} className={s.edgeFill} />
          <path d="M172 296H588L402 440Q380 455 358 440Z" className={s.lining} />
        </g>
        <rect x="150" y="289" width="460" height="271" rx="8" className={s.inside} />
      </svg>
    );
  return (
    <svg className={s.paper} viewBox="0 0 760 620" aria-hidden="true">
      <defs>
        <linearGradient id="gift-pocket" x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" className={s.stopLit} />
          <stop offset="1" className={s.stopDeep} />
        </linearGradient>
        <linearGradient id="gift-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={s.stopLit} />
          <stop offset="0.9" className={s.stopDeep} />
        </linearGradient>
        <clipPath id="gift-pocket-clip">
          <path d={POCKET} />
        </clipPath>
        <clipPath id="gift-flap-clip">
          <path d={FLAP} />
        </clipPath>
      </defs>
      <g clipPath="url(#gift-pocket-clip)">
        <path d={POCKET} fill="url(#gift-pocket)" />
        <path d="M146 566 354 404Q380 386 406 404L614 566Z" className={s.under} />
        <path d="M146 566 354 410Q380 392 406 410L614 566Z" fill="url(#gift-base)" />
        <path d="M146 566 354 410Q380 392 406 410L614 566" className={s.piping} />
        <image
          href="/sections/gift-card/velvet.webp"
          x="140"
          y="280"
          width="480"
          height="306"
          preserveAspectRatio="none"
          className={s.nap}
        />
      </g>
      <path d={POCKET} className={s.piping} />
      <g className={s.flapShut}>
        <path d={FLAP} className={s.under} transform="translate(0 7)" />
        <g clipPath="url(#gift-flap-clip)">
          <path d={FLAP} fill="url(#gift-pocket)" />
          <image
            href="/sections/gift-card/velvet.webp"
            x="90"
            y="200"
            width="620"
            height="394"
            preserveAspectRatio="none"
            className={s.nap}
          />
        </g>
        <path d={FLAP} className={s.piping} />
      </g>
    </svg>
  );
}
