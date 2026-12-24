"use client";

import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Drawings, Plate, SmallJar } from "./art";
import {
  type Dish,
  dishes,
  FREE_FROM,
  heats,
  MONTHLY,
  money,
  PRICE,
  parts,
  SHIPPING,
} from "./data";
import { Jar } from "./jar";
import s from "./product-jar.module.css";

type Line = { heat: number; monthly: boolean; count: number };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function Count({
  value,
  set,
  min,
  of,
}: {
  value: number;
  set: (n: number) => void;
  min: number;
  of: string;
}) {
  return (
    <fieldset className={s.count}>
      <legend className={s.srOnly}>How many {of}</legend>
      <button
        type="button"
        aria-label="One less"
        disabled={value <= min}
        onClick={() => set(value - 1)}
      >
        <Minus aria-hidden="true" />
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        aria-label="One more"
        disabled={value >= 12}
        onClick={() => set(value + 1)}
      >
        <Plus aria-hidden="true" />
      </button>
    </fieldset>
  );
}

export function Product() {
  const root = useRef<HTMLDivElement>(null);
  const cart = useRef<HTMLDialogElement>(null);
  const [level, setLevel] = useState(2);
  const [view, setView] = useState<Dish | "jar">("jar");
  const [monthly, setMonthly] = useState(false);
  const [count, setCount] = useState(1);
  const [lines, setLines] = useState<Line[]>([]);
  const [paid, setPaid] = useState(false);

  const heat = useRef(2);
  const slide = useRef({ to: 2, frame: 0, last: 0 });
  const [value, setValue] = useState(2);

  useEffect(() => () => cancelAnimationFrame(slide.current.frame), []);

  /** Everything warm on the page follows one number. */
  const paint = (h: number) => {
    heat.current = h;
    const el = root.current;
    if (!el) return;
    const i = Math.min(3, Math.floor(h));
    const part = ((h - i) * 100).toFixed(1);
    for (const name of ["panel", "accent"])
      el.style.setProperty(
        `--sec-${name}`,
        `color-mix(in oklab, var(--sec-${name}-${i + 2}) ${part}%, var(--sec-${name}-${i + 1}))`,
      );
    el.style.setProperty("--heat", (h / 4).toFixed(4));
  };

  const heatTo = (to: number) => {
    const k = slide.current;
    k.to = to;
    setLevel(Math.round(to));
    setView("jar");
    if (calm()) return paint(to);
    if (k.frame) return;
    k.last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.04, (now - k.last) / 1000);
      k.last = now;
      const next = heat.current + (k.to - heat.current) * (1 - Math.exp(-dt * 13));
      const there = Math.abs(k.to - next) < 0.002;
      paint(there ? k.to : next);
      k.frame = there ? 0 : requestAnimationFrame(step);
    };
    k.frame = requestAnimationFrame(step);
  };

  const settle = () => {
    const near = Math.round(slide.current.to);
    setValue(near);
    heatTo(near);
  };
  const keys = (e: KeyboardEvent) => {
    const now = Math.round(value);
    const next = {
      ArrowRight: now + 1,
      ArrowUp: now + 1,
      ArrowLeft: now - 1,
      ArrowDown: now - 1,
      Home: 0,
      End: 4,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const to = Math.max(0, Math.min(4, next));
    setValue(to);
    heatTo(to);
  };

  const each = monthly ? MONTHLY : PRICE;
  const jars = lines.reduce((n, l) => n + l.count, 0);
  const goods = lines.reduce((n, l) => n + l.count * (l.monthly ? MONTHLY : PRICE), 0);
  const shipping = jars >= FREE_FROM ? 0 : SHIPPING;

  const add = () => {
    setPaid(false);
    setLines((all) => {
      const same = all.find((l) => l.heat === level && l.monthly === monthly);
      if (!same) return [...all, { heat: level, monthly, count }];
      return all.map((l) => (l === same ? { ...l, count: Math.min(12, l.count + count) } : l));
    });
    cart.current?.showModal();
  };
  const change = (line: Line, n: number) =>
    setLines((all) =>
      n ? all.map((l) => (l === line ? { ...l, count: n } : l)) : all.filter((l) => l !== line),
    );

  const recipe = parts(level);

  return (
    <div ref={root} className={s.page}>
      <Drawings />
      <header className={s.head}>
        <a href="#top" className={s.brand}>
          Small Fire
        </a>
        <nav aria-label="Page">
          <a href="#inside">What is in it</a>
          <a href="#eat">How to eat it</a>
        </nav>
        <button type="button" className={s.bag} onClick={() => cart.current?.showModal()}>
          <ShoppingBag aria-hidden="true" />
          Cart
          <span key={jars} className={s.bagCount}>
            {jars}
          </span>
        </button>
      </header>

      <section className={s.shop} id="top" aria-labelledby="jar-title">
        <div className={s.pictures}>
          <div className={s.panel}>
            <div
              className={s.scene}
              data-on={view === "jar"}
              role="img"
              aria-label={`A jar of Crackle, ${heats[level].name.toLowerCase()}: red oil, chili flakes and fried shallots`}
            >
              <Jar heat={heat} level={level} />
            </div>
            {dishes.map((d) => (
              <div
                key={d.id}
                className={s.scene}
                data-on={view === d.id}
                role="img"
                aria-label={d.name}
              >
                <Plate dish={d.id} />
              </div>
            ))}
          </div>
          <div className={s.thumbs}>
            <button
              type="button"
              aria-pressed={view === "jar"}
              aria-label="Show the jar"
              onClick={() => setView("jar")}
            >
              <span className={s.thumbJar}>
                <SmallJar />
              </span>
            </button>
            {dishes.map((d) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={view === d.id}
                aria-label={`Show it ${d.name.toLowerCase()}`}
                onClick={() => setView(d.id)}
              >
                <Plate dish={d.id} />
              </button>
            ))}
          </div>
        </div>

        <div className={s.buy}>
          <h1 id="jar-title">
            Crackle
            <br />
            chili crisp
          </h1>
          <p className={s.lead} aria-live="polite">
            <span key={level}>{heats[level].lead}</span>
          </p>
          <p className={s.price}>
            <strong>{money(each)}</strong> <span>{monthly ? "a month, 190 g" : "for 190 g"}</span>
          </p>

          <div className={s.heat}>
            <label htmlFor="jar-heat">
              Heat <b>{heats[level].name}</b>
            </label>
            <div className={s.track}>
              <span className={s.rail}>
                <i />
              </span>
              {heats.map((h, i) => (
                <span
                  key={h.name}
                  className={s.notch}
                  data-past={i <= level}
                  style={{ left: `${i * 25}%` }}
                />
              ))}
              <input
                id="jar-heat"
                type="range"
                min={0}
                max={4}
                step={0.01}
                value={value}
                aria-valuetext={heats[level].name}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setValue(v);
                  heatTo(v);
                }}
                onPointerUp={settle}
                onPointerCancel={settle}
                onBlur={settle}
                onKeyDown={keys}
              />
              <span className={s.knob}>
                <i />
              </span>
            </div>
            <p aria-hidden="true">
              <span>{heats[0].name}</span>
              <span>{heats[4].name}</span>
            </p>
          </div>

          <fieldset className={s.plans}>
            <legend className={s.srOnly}>How often</legend>
            <label>
              <input
                type="radio"
                name="jar-plan"
                checked={!monthly}
                onChange={() => setMonthly(false)}
              />
              <span>
                <b>One time</b>
              </span>
              <strong>{money(PRICE)}</strong>
            </label>
            <label>
              <input
                type="radio"
                name="jar-plan"
                checked={monthly}
                onChange={() => setMonthly(true)}
              />
              <span>
                <b>Monthly</b>
                <small>Skip any month</small>
              </span>
              <strong>{money(MONTHLY)}</strong>
            </label>
          </fieldset>

          <div className={s.order}>
            <Count value={count} set={setCount} min={1} of="jars" />
            <button type="button" className={s.add} onClick={add}>
              Add to cart <span>{money(each * count)}</span>
            </button>
          </div>
          <p className={s.small}>Three jars or more ship free. Keeps for three months once open.</p>
        </div>
      </section>

      <section className={s.inside} id="inside" aria-labelledby="inside-title">
        <div>
          <h2 id="inside-title">What is in it</h2>
          <p>
            Six things and 190 grams. Turn the heat up and chili takes the place of everything else.
          </p>
        </div>
        <ul>
          {recipe.map((p, i) => (
            <li key={heats[2].grams[i]}>
              <b>{p.name}</b>
              <span>{p.grams} g</span>
              <i
                data-part={i}
                style={{
                  clipPath: `inset(0 ${(100 - (p.grams / 96) * 100).toFixed(1)}% 0 0 round 7px)`,
                }}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className={s.eat} id="eat" aria-labelledby="eat-title">
        <h2 id="eat-title">How to eat it</h2>
        <ul>
          {dishes.map((d) => (
            <li key={d.id}>
              <Plate dish={d.id} />
              <h3>{d.name}</h3>
              <p>{d.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className={s.foot}>
        <p>Small Fire, fried on Tuesdays and posted on Wednesdays.</p>
        <a href="#top">Back to the jar</a>
      </footer>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the close button do the same */}
      <dialog
        ref={cart}
        className={s.cart}
        aria-labelledby="cart-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div>
          <header>
            <h2 id="cart-title">{paid ? "Thank you" : "Your cart"}</h2>
            <button type="button" aria-label="Close" onClick={() => cart.current?.close()}>
              <X aria-hidden="true" />
            </button>
          </header>
          {paid ? (
            <p className={s.empty} role="status">
              Your jars are fried on Tuesday and in the post on Wednesday.
            </p>
          ) : lines.length === 0 ? (
            <p className={s.empty}>Nothing here yet. Start with Hot, most people do well on it.</p>
          ) : (
            <>
              <ul>
                {lines.map((l) => (
                  <li key={`${l.heat}-${l.monthly}`}>
                    <span
                      style={
                        {
                          background: `var(--sec-panel-${l.heat + 1})`,
                          "--sec-accent": `var(--sec-accent-${l.heat + 1})`,
                        } as CSSProperties
                      }
                    >
                      <SmallJar />
                    </span>
                    <div>
                      <b>Crackle, {heats[l.heat].name.toLowerCase()}</b>
                      <small>{l.monthly ? "Every month" : "One time"}</small>
                      <Count
                        value={l.count}
                        set={(n) => change(l, n)}
                        min={0}
                        of={`jars, ${heats[l.heat].name.toLowerCase()}`}
                      />
                    </div>
                    <strong>{money(l.count * (l.monthly ? MONTHLY : PRICE))}</strong>
                  </li>
                ))}
              </ul>
              <dl>
                <div>
                  <dt>Shipping</dt>
                  <dd>{shipping ? money(shipping) : "Free"}</dd>
                </div>
                <div>
                  <dt>Total</dt>
                  <dd>{money(goods + shipping)}</dd>
                </div>
              </dl>
              <button
                type="button"
                className={s.pay}
                onClick={() => {
                  setPaid(true);
                  setLines([]);
                }}
              >
                Order now
              </button>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
