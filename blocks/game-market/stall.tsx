"use client";

import { Minus, Plus } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { fly } from "./flight";
import s from "./game-market.module.css";
import { type Good, GoodsSheet, goods, type Kind } from "./goods";
import { answer, type Deal, PATIENCE } from "./haggle";
import { Hand, Keeper, type Mood } from "./keeper";
import { Awning, BagBack, BagFront, Lamp } from "./props";

type Bought = { key: number; id: string; paid: number };
type Coin = { key: string; big: boolean; x: number; y: number };
type Pile = { key: number; coins: Coin[]; swept: boolean; from: [number, number] };

const kinds: ("All goods" | Kind)[] = ["All goods", "Potions", "Herbs", "Tools", "Charms"];
const PURSE = 240;
const EACH = 62;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const byId = (id: string) => goods.find((g) => g.id === id) as Good;

/** Tens as gold crowns, the rest as silver bits, stacked the way a careful person counts. */
const count = (sum: number): Coin[] => {
  const crowns = Math.floor(sum / 10);
  const bits = sum % 10;
  const piles = Math.ceil(crowns / 4);
  return [
    ...Array.from({ length: crowns }, (_, i) => ({
      key: `c${i}`,
      big: true,
      x: Math.floor(i / 4) * 62,
      y: (i % 4) * -9,
    })),
    ...Array.from({ length: bits }, (_, i) => ({
      key: `b${i}`,
      big: false,
      x: piles * 62 + 4 + Math.floor(i / 5) * 46,
      y: (i % 5) * -7,
    })),
  ];
};

function Art({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <use href={`#gm-${id}`} />
    </svg>
  );
}

function CoinIcon() {
  return (
    <svg className={s.coin} viewBox="0 0 24 24" aria-hidden="true">
      <use href="#gm-coin" />
    </svg>
  );
}

export function Stall() {
  const [kind, setKind] = useState<(typeof kinds)[number]>("All goods");
  const [id, setId] = useState("sleep");
  const [stock, setStock] = useState<Record<string, number>>(() =>
    Object.fromEntries(goods.map((g) => [g.id, g.stock])),
  );
  const [deals, setDeals] = useState<Record<string, Deal>>(() =>
    Object.fromEntries(goods.map((g) => [g.id, { ask: g.price, tries: 0 }])),
  );
  const [offer, setOffer] = useState(byId("sleep").price);
  const [purse, setPurse] = useState(PURSE);
  const [seen, setSeen] = useState(PURSE);
  const [bag, setBag] = useState<Bought[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mood, setMood] = useState<Mood>("calm");
  const [line, setLine] = useState("Evening. Touch nothing that hums.");
  const [pile, setPile] = useState<Pile | null>(null);
  const [sweeps, setSweeps] = useState(0);
  const [gulps, setGulps] = useState(0);

  const root = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const lamps = useRef<(HTMLDivElement | null)[]>([]);
  const big = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const air = useRef<HTMLDivElement>(null);
  const till = useRef<HTMLDivElement>(null);
  const purseBox = useRef<HTMLDivElement>(null);
  const sack = useRef<HTMLButtonElement>(null);
  const timers = useRef(new Set<number>());
  const flights = useRef(new Set<() => void>());
  const keys = useRef(0);

  const good = byId(id);
  const deal = deals[id];
  const left = stock[id];
  const firm = deal.tries >= PATIENCE;
  const least = Math.ceil(good.price * 0.5);
  const short = offer - purse;

  const later = (ms: number, run: () => void) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      run();
    }, ms);
    timers.current.add(t);
  };

  useEffect(() => {
    const all = timers.current;
    const up = flights.current;
    return () => {
      for (const t of all) clearTimeout(t);
      for (const stop of up) stop();
    };
  }, []);

  /* ---------- light: it comes to the pointer, the lamps lean after it, the toad looks ---------- */

  useEffect(() => {
    const el = root.current;
    if (!el || calm()) return;
    const at = { x: 0.5, y: 0.42 };
    const to = { x: 0.5, y: 0.42 };
    const swing = [
      { a: 0, v: 0 },
      { a: 0, v: 0 },
    ];
    let frame = 0;
    let last = 0;
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - (last || now - 16)) / 1000);
      last = now;
      const k = 1 - Math.exp(-dt * 5);
      at.x += (to.x - at.x) * k;
      at.y += (to.y - at.y) * k;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (light.current) light.current.style.transform = `translate(${at.x * w}px, ${at.y * h}px)`;
      let moving = Math.abs(to.x - at.x) + Math.abs(to.y - at.y) > 0.001;
      for (const [i, p] of swing.entries()) {
        const want = (to.x - (i ? 0.75 : 0.25)) * -16;
        p.v += ((want - p.a) * 34 - p.v * 2.6) * dt;
        p.a += p.v * dt;
        if (Math.abs(p.v) + Math.abs(want - p.a) > 0.05) moving = true;
        const lamp = lamps.current[i];
        if (lamp) lamp.style.transform = `rotate(${p.a}deg)`;
      }
      el.style.setProperty("--look-x", `${Math.max(-1, Math.min(1, (at.x - 0.12) * 1.6))}`);
      el.style.setProperty("--look-y", `${Math.max(-1, Math.min(1, (at.y - 0.65) * 2))}`);
      big.current?.style.setProperty("--fall", `${(0.86 - at.x) * 46}px`);
      frame = moving ? requestAnimationFrame(step) : 0;
      if (!moving) last = 0;
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      to.x = (e.clientX - r.left) / r.width;
      to.y = (e.clientY - r.top) / r.height;
      frame ||= requestAnimationFrame(step);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
    };
  }, []);

  /* ---------- shopping ---------- */

  const choose = (g: Good) => {
    setId(g.id);
    setOffer(Math.min(deals[g.id].ask, g.price));
    if (!busy) setMood("calm");
    if (matchMedia("(max-width: 760px)").matches)
      sheet.current?.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
  };

  const hand = (g: Good, paid: number) => {
    const key = ++keys.current;
    setStock((v) => ({ ...v, [g.id]: v[g.id] - 1 }));
    setBag((b) => [...b, { key, id: g.id, paid }]);
    setBusy(false);
  };

  const sell = (g: Good, paid: number, say: string) => {
    setPurse(purse - paid);
    setBusy(true);
    const coins = count(paid);
    const a = purseBox.current?.getBoundingClientRect();
    const b = till.current?.getBoundingClientRect();
    if (calm() || !a || !b) {
      setSeen(purse - paid);
      setMood("happy");
      setLine(say);
      hand(g, paid);
      return;
    }
    setMood("think");
    setPile({
      key: ++keys.current,
      coins,
      swept: false,
      from: [a.left + a.width / 2 - b.left - 28, a.top + a.height / 2 - b.bottom],
    });
    let gone = 0;
    coins.forEach((c, i) => {
      gone += c.big ? 10 : 1;
      const now = purse - gone;
      later(i * EACH, () => setSeen(now));
    });
    later(coins.length * EACH + 480, () => {
      setMood("happy");
      setLine(say);
      setSweeps((n) => n + 1);
      const from = big.current?.getBoundingClientRect();
      const to = sack.current?.getBoundingClientRect();
      hand(g, paid);
      if (air.current && from && to) {
        const stop = fly(air.current, from, to, `gm-${g.id}`, g.glow, () => {
          flights.current.delete(stop);
          setGulps((n) => n + 1);
        });
        flights.current.add(stop);
      }
    });
    later(coins.length * EACH + 780, () => setPile((p) => p && { ...p, swept: true }));
    later(coins.length * EACH + 1500, () => setPile(null));
    later(coins.length * EACH + 3600, () => setMood((m) => (m === "happy" ? "calm" : m)));
  };

  const buy = () => {
    if (busy || !left || short > 0) return;
    const a = answer(good, deal, offer);
    if (a.sold !== undefined) {
      setDeals((d) => ({ ...d, [id]: { ...deal, ask: a.ask } }));
      setOffer(a.ask);
      sell(good, a.sold, a.line);
      return;
    }
    setMood(a.mood);
    setLine(a.line);
    setDeals((d) => ({ ...d, [id]: { ask: a.ask, tries: deal.tries + 1 } }));
    setOffer(a.ask);
  };

  const back = (b: Bought) => {
    setBag((all) => all.filter((x) => x.key !== b.key));
    setStock((v) => ({ ...v, [b.id]: v[b.id] + 1 }));
    setPurse(purse + b.paid);
    setSeen(purse + b.paid);
    setMood("cross");
    setLine("Back already? It had just left home.");
    later(2600, () => setMood((m) => (m === "cross" ? "calm" : m)));
    if (bag.length === 1) {
      setOpen(false);
      sack.current?.focus();
    }
  };

  const label = !left
    ? "Sold out"
    : short > 0
      ? `${short} short`
      : busy
        ? "Counting"
        : offer < deal.ask
          ? `Offer ${offer}`
          : `Buy for ${offer}`;

  return (
    <div className={s.stall} ref={root}>
      <svg className={s.defs} aria-hidden="true">
        <GoodsSheet />
      </svg>
      <div className={s.wall} aria-hidden="true" />
      <Awning />
      {[0, 1].map((i) => (
        <div
          key={i}
          className={s.lamp}
          data-side={i ? "right" : "left"}
          ref={(el) => {
            lamps.current[i] = el;
          }}
        >
          <Lamp />
        </div>
      ))}

      <header className={s.sign}>
        <h1>The Late Stall</h1>
      </header>

      <div className={s.purse} ref={purseBox}>
        <CoinIcon />
        <span aria-hidden="true">{seen}</span>
        <span className={s.srOnly}>{purse} coins in your purse</span>
      </div>

      <fieldset className={s.kinds}>
        <legend className={s.srOnly}>Show</legend>
        {kinds.map((k) => (
          <label key={k}>
            <input
              type="radio"
              name="kind"
              className={s.srOnly}
              checked={kind === k}
              onChange={() => setKind(k)}
            />
            <span>{k}</span>
          </label>
        ))}
      </fieldset>

      <ul className={s.shelf} aria-label="Goods">
        {goods.map((g) => {
          const off = kind !== "All goods" && g.kind !== kind;
          const none = !stock[g.id];
          return (
            <li key={g.id} data-off={off || undefined}>
              <button
                type="button"
                className={s.card}
                disabled={off}
                aria-pressed={g.id === id}
                data-none={none || undefined}
                onClick={() => choose(g)}
              >
                <Art id={g.id} />
                <b>{g.name}</b>
                <span className={s.price}>
                  {none ? (
                    "Sold"
                  ) : (
                    <>
                      <CoinIcon />
                      {deals[g.id].ask}
                    </>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <section className={s.sheet} ref={sheet} aria-labelledby="gm-name">
        <div className={s.big} ref={big} data-none={!left || undefined}>
          <div key={`${id}${left}`}>
            <Art id={id} />
          </div>
        </div>
        <h2 id="gm-name">{good.name}</h2>
        <p>{good.note}</p>
        <div className={s.offer}>
          <button
            type="button"
            aria-label="Offer one less"
            disabled={!left || firm || offer <= least}
            onClick={() => setOffer(offer - 1)}
          >
            <Minus aria-hidden="true" />
          </button>
          <output aria-label="Your offer">
            <CoinIcon />
            {offer}
          </output>
          <button
            type="button"
            aria-label="Offer one more"
            disabled={!left || firm || offer >= deal.ask}
            onClick={() => setOffer(offer + 1)}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          className={s.buy}
          aria-disabled={busy || !left || short > 0}
          onClick={buy}
        >
          {label}
        </button>
        <p className={s.left}>
          {left === 0
            ? "None left on the shelf"
            : `${left === 1 ? "The last one" : `${left} left`}${firm ? ", price is final" : ""}`}
        </p>
      </section>

      <div className={s.keeper}>
        <Keeper mood={mood} />
      </div>
      <div className={s.counter} aria-hidden="true" />
      <p className={s.bubble} aria-live="polite">
        <span key={line}>{line}</span>
      </p>
      <div className={s.hand} aria-hidden="true">
        <Hand sweep={sweeps} />
      </div>
      <div className={s.till} ref={till} aria-hidden="true">
        {pile && (
          <div key={pile.key} data-swept={pile.swept || undefined}>
            {pile.coins.map((c, i) => (
              <svg
                key={c.key}
                aria-hidden="true"
                viewBox={c.big ? "0 0 56 26" : "0 0 40 20"}
                data-big={c.big || undefined}
                style={
                  {
                    left: c.x,
                    bottom: -c.y,
                    "--from-x": `${pile.from[0] - c.x}px`,
                    "--from-y": `${pile.from[1] - c.y}px`,
                    animationDelay: `${i * EACH}ms`,
                  } as CSSProperties
                }
              >
                <use href={c.big ? "#gm-crown" : "#gm-bit"} />
              </svg>
            ))}
          </div>
        )}
      </div>

      <div className={s.bag} data-open={open || undefined}>
        <div className={s.bagBack} key={`b${gulps}`} data-gulp={gulps || undefined}>
          <BagBack />
        </div>
        <button
          type="button"
          ref={sack}
          className={s.sack}
          aria-expanded={open}
          onClick={() => bag.length && setOpen(!open)}
        >
          <span className={s.srOnly}>
            Your bag, {bag.length === 0 ? "empty" : `${bag.length} inside`}
          </span>
          <span className={s.bagFront} key={`f${gulps}`} data-gulp={gulps || undefined}>
            <BagFront />
            <span aria-hidden="true">{bag.length || ""}</span>
          </span>
        </button>
        {open && (
          <section
            className={s.inside}
            aria-label="In your bag"
            onKeyDown={(e) => {
              if (e.key !== "Escape") return;
              setOpen(false);
              sack.current?.focus();
            }}
          >
            <ul>
              {bag.map((b) => (
                <li key={b.key}>
                  <Art id={b.id} />
                  <span>{byId(b.id).name}</span>
                  <button type="button" onClick={() => back(b)}>
                    Give back
                    <span className={s.srOnly}>
                      {" "}
                      {byId(b.id).name} for {b.paid}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <div className={s.air} ref={air} aria-hidden="true" />
      <div className={s.dark} aria-hidden="true">
        <div ref={light} />
      </div>
    </div>
  );
}
