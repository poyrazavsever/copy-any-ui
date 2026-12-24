"use client";

import { Minus, Pause, Play, Plus } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { Chart } from "./chart";
import s from "./dash-market.module.css";
import {
  BUDGET,
  type Candle,
  cost,
  type Lot,
  money,
  lots as morning,
  perStem,
  spentBefore,
} from "./data";
import { Bloom } from "./flowers";

/** falling: the clock runs. held: paused by the buyer. sold: the hammer fell. empty: no stems left. */
type Phase = "falling" | "held" | "sold" | "empty";

const PACKS = [200, 400, 600, 800];
const TICKS = Array.from({ length: 100 }, (_, i) => i);
const START = 1.4;
const FALL = 0.036;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const spark = (rounds: Candle[]) => {
  const last = rounds.slice(-16).map((c) => c.close);
  const lo = Math.min(...last);
  const span = Math.max(...last) - lo || 1;
  const at = last.map((v, i) => [(i / 15) * 100, 28 - ((v - lo) / span) * 24]);
  const d = at
    .map(([x, y], i) => {
      if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
      const [px, py] = at[i - 1];
      const mid = ((px + x) / 2).toFixed(1);
      return `C${mid} ${py.toFixed(1)} ${mid} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join("");
  return { d, end: at[15][1] };
};

export function Market() {
  const [lots, setLots] = useState(morning);
  const [id, setId] = useState<Lot["id"]>("tulip");
  const [days, setDays] = useState(false);
  const [phase, setPhase] = useState<Phase>("falling");
  const [mine, setMine] = useState<{ price: number; stems: number } | null>(null);
  const [wanted, setStems] = useState(400);
  const [spent, setSpent] = useState(spentBefore);
  const [aim, setAim] = useState(38);
  const [armed, setArmed] = useState(false);
  /** The order costs more than what is left; it can become affordable while the price falls. */
  const [short, setShort] = useState(false);

  const lot = lots.find((l) => l.id === id) ?? lots[0];
  const stems = Math.min(wanted, lot.left);
  const room = BUDGET - spent;
  const last = lot.rounds[lot.rounds.length - 1].close;

  const root = useRef<HTMLDivElement>(null);
  const live = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const big = useRef<HTMLParagraphElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const hand = useRef<SVGGElement>(null);
  const arc = useRef<SVGCircleElement>(null);
  const total = useRef<HTMLElement>(null);
  const buyAt = useRef<HTMLSpanElement>(null);
  /** The running round. `taken` is the price at which somebody else presses first. */
  const round = useRef({
    price: morning[0].base * START,
    start: morning[0].base * START,
    taken: morning[0].base * 0.9,
  });

  const paint = () => {
    const { price, start } = round.current;
    const y = ((lot.hi - price) / (lot.hi - lot.lo)) * 100;
    const text = perStem(price);
    setShort(cost(price, stems) > room);
    if (big.current) big.current.textContent = text;
    if (buyAt.current) buyAt.current.textContent = text;
    if (total.current) total.current.textContent = money(cost(price, stems));
    if (line.current) {
      line.current.style.transform = `translateY(${y}cqh)`;
      const tag = line.current.firstElementChild;
      if (tag) tag.textContent = (price / 100).toFixed(3);
    }
    // The tag on the axis takes the place of the number it passes.
    for (const el of root.current?.querySelectorAll<HTMLElement>("[data-mark]") ?? []) {
      const near = Math.abs(Number(el.dataset.mark) - price) / (lot.hi - lot.lo) < 0.055;
      const fade = near && !days ? "0" : "";
      if (el.style.opacity !== fade) el.style.opacity = fade;
    }
    // Set on the parts themselves: a variable on the dial would restyle all its ticks every frame.
    const open = Math.max(0, Math.min(1, (start - price) / (start * 0.42)));
    hand.current?.setAttribute("transform", `rotate(${(price * 3.6).toFixed(2)})`);
    arc.current?.setAttribute("stroke-dasharray", `${price.toFixed(2)} 100`);
    dial.current?.querySelectorAll("[data-ring]").forEach((el, i) => {
      const turn = (1 - open) * (i * 9 - 34);
      const size = 0.72 + open * 0.28 - i * (1 - open) * 0.02;
      el.setAttribute("transform", `rotate(${turn.toFixed(2)}) scale(${size.toFixed(4)})`);
    });
    const [wick, body] = live.current?.firstElementChild?.children ?? [];
    if (live.current && wick && body) {
      const scale = 100 / (lot.hi - lot.lo);
      const low = Math.min(price, last);
      live.current.toggleAttribute("data-up", price >= last);
      (wick as HTMLElement).style.cssText =
        `top:${(lot.hi - start) * scale}%;height:${(start - low) * scale}%`;
      (body as HTMLElement).style.cssText =
        `top:${(lot.hi - Math.max(price, last)) * scale}%;height:${Math.abs(price - last) * scale}%`;
    }
  };

  const order = cost(round.current.price, stems);

  const sell = (toMe: boolean, at?: number) => {
    if (phase !== "falling") return;
    const r = round.current;
    const price = Math.round((at ?? r.price) * 10) / 10;
    r.price = price;
    const amount = toMe ? stems : [200, 400, 600][Math.floor(Math.random() * 3)];
    const gone = Math.min(amount, lot.left);
    if (toMe) {
      setSpent((v) => v + cost(price, gone));
      setMine({ price, stems: gone });
      setArmed(false);
    }
    setLots((all) =>
      all.map((l) => {
        if (l.id !== id) return l;
        const prev = l.rounds[l.rounds.length - 1];
        const next: Candle = {
          at: prev.at + 5,
          open: prev.close,
          high: Math.round(r.start * 10) / 10,
          low: Math.min(price, prev.close),
          close: price,
          mine: toMe ? gone : undefined,
        };
        return { ...l, left: l.left - gone, rounds: [...l.rounds, next] };
      }),
    );
    setPhase("sold");
  };

  const begin = useCallback((next: Lot, run = true) => {
    const start = next.base * (START - Math.random() * 0.04);
    round.current = { price: start, start, taken: next.base * (0.86 + Math.random() * 0.24) };
    setMine(null);
    setPhase(next.left < 200 ? "empty" : run ? "falling" : "held");
  }, []);

  const now = useRef({ sell, paint, armed, aim, lot, stems, room });
  now.current = { sell, paint, armed, aim, lot, stems, room };

  // biome-ignore lint/correctness/useExhaustiveDependencies: redraw whatever the state changed
  useEffect(paint, [lot, phase, stems, days, room]);

  // The clock. It stops off screen, on hold and between lots.
  useEffect(() => {
    if (phase !== "falling" || !root.current) return;
    let frame = 0;
    let then = 0;
    let shown = 0;
    let seen = true;
    const slow = calm();
    const tick = (t: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (t - (then || t)) / 1000);
      then = t;
      if (!seen) return;
      const n = now.current;
      const r = round.current;
      r.price -= n.lot.base * FALL * dt;
      const buys = n.armed && r.price <= n.aim && cost(n.aim, n.stems) <= n.room;
      if (buys) n.sell(true, Math.min(n.aim, r.start));
      else if (r.price <= r.taken) n.sell(false);
      if (slow && t - shown < 1000) return;
      shown = t;
      n.paint();
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
    });
    io.observe(root.current);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [phase]);

  // A breath after the hammer, then the next trolley.
  useEffect(() => {
    if (phase !== "sold") return;
    const wait = setTimeout(() => begin(now.current.lot), mine ? 3200 : 1900);
    return () => clearTimeout(wait);
  }, [phase, mine, begin]);

  // Nobody asked for movement: wait for the reader to start the clock.
  useEffect(() => {
    if (calm()) setPhase("held");
  }, []);

  const choose = (next: Lot) => {
    if (next.id === id) return;
    setId(next.id);
    setAim(Math.round(next.base * 0.95));
    setArmed(false);
    setStems((n) => Math.max(200, Math.min(n, next.left)));
    begin(next, phase !== "held");
  };

  const act = () => {
    if (phase === "held") setPhase("falling");
    else if (phase === "falling" && !short) sell(true);
    else if (phase === "empty") {
      const next = lots.find((l) => l.left >= 200);
      if (next) choose(next);
      else {
        setLots(morning);
        setSpent(spentBefore);
        begin(morning.find((l) => l.id === id) ?? morning[0]);
      }
    }
  };

  const today = lot.rounds;
  const candles = days
    ? [
        ...lot.days,
        {
          at: 24,
          open: today[0].open,
          high: Math.max(...today.map((c) => c.high)),
          low: Math.min(...today.map((c) => c.low)),
          close: last,
        },
      ]
    : today;
  const other = lots.some((l) => l.left >= 200);
  const nobody = phase === "sold" && !mine;

  return (
    <div ref={root} className={s.app} data-phase={phase} data-mine={mine ? "" : undefined}>
      <header className={s.top}>
        <a href="#top" className={s.brand}>
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <path d="M14 26V15M14 15c-5 0-8-3.4-8-9 2.6 0 4 .9 5 2.3C11.5 5.800 12.5 3.6 14 2c1.5 1.6 2.5 3.8 3 6.300C18 6.900 19.400 6 22 6c0 5.600-3 9-8 9Z" />
          </svg>
          Vroeg
        </a>
        <p>Hall 3, Thursday 24 April</p>
        <p className={s.buyer}>
          <span aria-hidden="true">F&D</span>
          Fern & Daughter
        </p>
      </header>

      <section className={s.board} aria-label="Prices">
        <div className={s.head}>
          <h1>
            {lot.flower}
            <span>{lot.kind}, per stem</span>
          </h1>
          <p ref={big} className={s.big}>
            {perStem(round.current.price)}
          </p>
        </div>
        <div className={s.tools}>
          <fieldset className={s.scale}>
            <legend className={s.srOnly}>Show</legend>
            {["Today", "Two weeks"].map((name, i) => (
              <label key={name}>
                <input
                  type="radio"
                  name="market-scale"
                  className={s.srOnly}
                  checked={days === !!i}
                  onChange={() => setDays(!!i)}
                />
                <span>{name}</span>
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            className={s.hold}
            onClick={() => setPhase(phase === "held" ? "falling" : "held")}
            disabled={phase === "sold" || phase === "empty"}
            aria-label={phase === "held" ? "Start the clock" : "Hold the clock"}
          >
            {phase === "held" ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          </button>
        </div>
        <Chart
          lot={lot}
          candles={candles}
          days={days}
          open={phase === "falling" || phase === "held"}
          running={phase === "falling"}
          limit={armed ? aim : null}
          live={live}
          line={line}
        />
      </section>

      <section className={s.desk} aria-label="Your order">
        <div ref={dial} className={s.dial}>
          <svg viewBox="-110 -110 220 220" aria-hidden="true">
            {TICKS.map((v) => (
              <line
                key={v}
                y1={v % 10 ? -97 : -93}
                y2="-104"
                data-ten={v % 10 ? undefined : ""}
                transform={`rotate(${v * 3.6})`}
              />
            ))}
            {[0, 25, 50, 75].map((v) => (
              <text
                key={v}
                x={Math.sin((v / 50) * Math.PI) * 81}
                y={-Math.cos((v / 50) * Math.PI) * 81 + 4.5}
              >
                {v}
              </text>
            ))}
            <circle
              ref={arc}
              className={s.arc}
              strokeDasharray="56 100"
              r="100.5"
              pathLength="100"
            />
            <circle
              className={s.before}
              r="3"
              cy="-111"
              style={{ transform: `rotate(${last * 3.6}deg)` }}
            />
            <g ref={hand} className={s.hand} transform="rotate(201.6)">
              <circle cy="-100.5" r="8" />
            </g>
          </svg>
          <Bloom id={id} className={s.bloom} />
        </div>

        <div className={s.card}>
          <p id="market-stems">Stems</p>
          <div className={s.count}>
            <strong>{stems}</strong>
            <button
              type="button"
              onClick={() => setStems(stems - 100)}
              disabled={stems <= 100}
              aria-label="100 fewer stems"
            >
              <Minus aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setStems(stems + 100)}
              disabled={stems >= Math.min(1200, lot.left)}
              aria-label="100 more stems"
            >
              <Plus aria-hidden="true" />
            </button>
          </div>
          {/* biome-ignore lint/a11y/useSemanticElements: a row of presets for the number above */}
          <div className={s.chips} role="group" aria-labelledby="market-stems">
            {PACKS.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={n === stems}
                disabled={n > lot.left}
                onClick={() => setStems(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className={s.card} data-on={armed || undefined}>
          <div className={s.row}>
            <p id="market-aim">Buy for me at</p>
            <button
              type="button"
              role="switch"
              aria-checked={armed}
              aria-labelledby="market-aim"
              className={s.switch}
              onClick={() => setArmed(!armed)}
            />
          </div>
          <strong className={s.aim}>{perStem(aim)}</strong>
          <input
            type="range"
            className={s.range}
            aria-label="Price to buy at"
            aria-valuetext={perStem(aim)}
            min={lot.lo}
            max={Math.floor(lot.base * 1.3)}
            step={0.5}
            value={aim}
            style={
              {
                "--p": (aim - lot.lo) / (Math.floor(lot.base * 1.3) - lot.lo),
              } as CSSProperties
            }
            onChange={(e) => {
              setAim(Number(e.target.value));
              setArmed(true);
            }}
          />
        </div>

        <button
          type="button"
          className={s.buy}
          onClick={act}
          aria-disabled={phase === "sold" || (phase === "falling" && short)}
        >
          {phase === "held" ? (
            "Start the clock"
          ) : phase === "empty" ? (
            other ? (
              "Sold out, next lot"
            ) : (
              "Start the morning again"
            )
          ) : mine ? (
            `Yours at ${perStem(mine.price)}`
          ) : nobody ? (
            "Somebody was faster"
          ) : short ? (
            "Over your budget"
          ) : (
            <>
              Buy at <span ref={buyAt}>{perStem(round.current.price)}</span>
            </>
          )}
        </button>

        <dl className={s.sums}>
          <div>
            <dt>This order</dt>
            <dd ref={total}>{money(order)}</dd>
          </div>
          <div>
            <dt>Left to spend</dt>
            <dd>{money(room)}</dd>
          </div>
          <div className={s.purse} aria-hidden="true">
            <i style={{ transform: `scaleX(${room / BUDGET})` }} />
          </div>
        </dl>
        <p className={s.srOnly} aria-live="polite">
          {mine ? `You bought ${mine.stems} stems at ${perStem(mine.price)}` : ""}
        </p>
      </section>

      <section className={s.lots} aria-label="Lots in this hall">
        {lots.map((l) => {
          const price = l.rounds[l.rounds.length - 1].close;
          const then = l.days[l.days.length - 1].close;
          const change = ((price - then) / then) * 100;
          const curve = spark(l.rounds);
          return (
            <button key={l.id} type="button" aria-pressed={l.id === id} onClick={() => choose(l)}>
              <Bloom id={l.id} />
              <span className={s.name}>
                {l.flower}
                <span>{l.left ? `${l.left.toLocaleString("en-GB")} stems` : "Sold out"}</span>
              </span>
              <span className={s.last}>{perStem(price)}</span>
              <span className={s.change} data-up={change >= 0 || undefined}>
                <span className={s.srOnly}>{change >= 0 ? "Up" : "Down"} </span>
                <svg viewBox="0 0 10 10" aria-hidden="true">
                  <path d="M5 2 9 8H1Z" />
                </svg>
                {Math.abs(change).toFixed(1)}%
              </span>
              <span className={s.spark} data-up={change >= 0 || undefined} aria-hidden="true">
                <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
                  <path d={curve.d} />
                </svg>
                <i style={{ top: `${(curve.end / 32) * 100}%` }} />
              </span>
            </button>
          );
        })}
      </section>
    </div>
  );
}
