"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./freight-lanes.module.css";
import type { Arm } from "./roads";
import { Scene } from "./scene";

// Two towns on each road out of the junction, with their distance from it.
const TOWNS: { name: string; arm: Arm; km: number }[] = [
  { name: "Tolbrook", arm: 0, km: 118 },
  { name: "Vinehall", arm: 0, km: 336 },
  { name: "Quayle", arm: 1, km: 94 },
  { name: "Sandmere", arm: 1, km: 262 },
  { name: "Alder Point", arm: 2, km: 141 },
  { name: "Frostholm", arm: 2, km: 308 },
  { name: "Westerlin", arm: 3, km: 86 },
  { name: "Coppermouth", arm: 3, km: 215 },
];
const LEAVES = 6 * 60 + 10;
const SPEED = 72; // km an hour, breaks included

const town = (name: string) => TOWNS.find((t) => t.name === name) ?? TOWNS[0];
const quote = (from: string, to: string, pallets: number) => {
  const km = town(from).km + town(to).km;
  return {
    km,
    price: Math.round(85 + km * (0.52 + pallets * 0.034)),
    arrive: LEAVES + (km / SPEED) * 60,
  };
};
const clock = (min: number) => {
  const m = Math.round(min / 5) * 5;
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

export function Freight() {
  const [from, setFrom] = useState("Tolbrook");
  const [to, setTo] = useState("Coppermouth");
  const [pallets, setPallets] = useState(12);
  const [email, setEmail] = useState("");
  const [bad, setBad] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [rolling, setRolling] = useState(false);
  const target = quote(from, to, pallets);
  const [shown, setShown] = useState({ price: target.price, arrive: target.arrive });

  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const signs = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const way = useRef({ from: town(from).arm, to: town(to).arm });
  const place = useRef(() => {});
  const wake = useRef(() => {});

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const css = getComputedStyle(el);
    const sc = new Scene(cv, {
      accent: css.getPropertyValue("--sec-accent").trim(),
      ground: css.getPropertyValue("--sec-field").trim(),
    });
    scene.current = sc;
    sc.onConvoyGone = () => setRolling(false);
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let seen = true;
    let touched = performance.now();

    place.current = () => {
      const p = sc.signs();
      p?.forEach((q, i) => {
        const sign = signs.current?.children[i] as HTMLElement | undefined;
        if (!sign) return;
        sign.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`;
        sign.dataset.side = q.side;
      });
    };
    const tick = (now: number) => {
      frame = 0;
      // A page left alone for a minute parks its traffic until somebody moves again.
      if (now - touched > 60000 || !seen || calm.matches) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      sc.step(dt);
      sc.draw();
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      touched = performance.now();
      if (calm.matches) {
        sc.draw();
        return;
      }
      if (frame || !seen) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    wake.current = start;

    const size = new ResizeObserver(() => {
      const b = el.getBoundingClientRect();
      if (!b.width) return;
      sc.resize(Math.round(b.width), Math.round(b.height), devicePixelRatio);
      sc.draw();
      place.current();
      start();
    });
    size.observe(el);
    sc.resize(el.clientWidth, el.clientHeight, devicePixelRatio);
    sc.route(way.current.from, way.current.to, calm.matches);
    sc.draw();
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) start();
    });
    eye.observe(el);
    const events = ["pointermove", "pointerdown", "keydown", "scroll"] as const;
    for (const e of events) window.addEventListener(e, start, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      frame = -1;
      size.disconnect();
      eye.disconnect();
      for (const e of events) window.removeEventListener(e, start);
    };
  }, []);

  // Price and arrival roll to their new value.
  const { price, arrive } = target;
  const now = useRef({ price, arrive });
  useEffect(() => {
    const a = { ...now.current };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let id = 0;
    const roll = (t: number) => {
      const q = calm ? 1 : Math.min(1, Math.max(0, (t - t0) / 900));
      const e = 1 - (1 - q) ** 4;
      now.current = {
        price: a.price + (price - a.price) * e,
        arrive: a.arrive + (arrive - a.arrive) * e,
      };
      setShown(now.current);
      if (q < 1) id = requestAnimationFrame(roll);
    };
    id = requestAnimationFrame(roll);
    return () => cancelAnimationFrame(id);
  }, [price, arrive]);

  const drive = (a: string, b: string) => {
    way.current = { from: town(a).arm, to: town(b).arm };
    scene.current?.route(
      way.current.from,
      way.current.to,
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    place.current();
    wake.current();
    setSent(null);
    setRolling(false);
  };
  const pick = (side: "from" | "to", name: string) => {
    let a = side === "from" ? name : from;
    let b = side === "to" ? name : to;
    // Both on the same road: the other end moves to the road straight across.
    if (town(a).arm === town(b).arm) {
      const across = TOWNS.find((t) => t.arm === (town(name).arm + 2) % 4)?.name ?? a;
      if (side === "from") b = across;
      else a = across;
    }
    setFrom(a);
    setTo(b);
    drive(a, b);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setBad(true);
      field.current?.focus();
      return;
    }
    setSent(email);
    setRolling(true);
    scene.current?.send(matchMedia("(prefers-reduced-motion: reduce)").matches);
    wake.current();
  };

  const options = TOWNS.map((t) => <option key={t.name}>{t.name}</option>);

  return (
    <section className={s.page} aria-labelledby="freight-title">
      <div ref={root} className={s.scene}>
        <canvas
          ref={canvas}
          className={s.canvas}
          role="img"
          aria-label="A motorway junction among trees in early morning mist, seen from above. Your truck is red and follows its slip road."
        />
        <div className={s.sun} aria-hidden="true" />
        <div ref={signs} className={s.signs} aria-hidden="true">
          <p>
            <i />
            <span>{from}</span>
          </p>
          <p>
            <i />
            <span>{to}</span>
          </p>
        </div>
      </div>

      <div className={s.lift}>
        <form className={s.sheet} onSubmit={submit} noValidate>
          <p className={s.head}>
            <b>Slip Road</b>
            <span>Waybill 2417</span>
          </p>
          <h1 id="freight-title">Where is it going today?</h1>

          <div className={s.lines}>
            <label className={s.line}>
              <span>From</span>
              <select value={from} onChange={(e) => pick("from", e.target.value)}>
                {options}
              </select>
            </label>
            <label className={s.line}>
              <span>To</span>
              <select value={to} onChange={(e) => pick("to", e.target.value)}>
                {options}
              </select>
            </label>
            {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be a flex row in every browser */}
            <div className={`${s.line} ${s.count}`} role="group" aria-label="Pallets">
              <span>Pallets</span>
              <output aria-live="polite">{pallets}</output>
              <button
                type="button"
                aria-label="One pallet less"
                disabled={pallets <= 1}
                onClick={() => setPallets(pallets - 1)}
              >
                <Minus aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="One pallet more"
                disabled={pallets >= 33}
                onClick={() => setPallets(pallets + 1)}
              >
                <Plus aria-hidden="true" />
              </button>
            </div>
            <label className={s.line} data-bad={bad}>
              <span>Email</span>
              <input
                ref={field}
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                aria-invalid={bad}
                aria-describedby="freight-note"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setBad(false);
                  setSent(null);
                }}
              />
            </label>
          </div>

          <div className={s.total}>
            <p className={s.price}>€{Math.round(shown.price)}</p>
            <p className={s.arrive}>
              {target.km} km, there by <b>{clock(shown.arrive)}</b>
            </p>
            {sent && (
              <p className={s.stamp} aria-hidden="true">
                On its way
              </p>
            )}
          </div>
          <p id="freight-note" className={s.note} role="status">
            {bad ? "Add an email so we can reply" : sent ? `Copy sent to ${sent}` : ""}
          </p>
          <button type="submit" className={s.go}>
            {rolling ? "Rolling" : "Send the truck"}
          </button>
        </form>
      </div>
    </section>
  );
}
