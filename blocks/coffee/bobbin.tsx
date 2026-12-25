"use client";

import { ArrowDownRight, Menu, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Beans } from "./beans";
import s from "./coffee.module.css";
import { clock, type Drink, menu, pairing, pounds, shops } from "./data";

const nav = [
  ["Pour list", "#list"],
  ["Oven", "#oven"],
  ["Visit", "#visit"],
  ["Stamp card", "#stamps"],
];
const reasons = ["A table", "Brew class", "Catering", "Just hello"];
const groups = Object.keys(menu);

const star = Array.from({ length: 97 }, (_, i) => {
  const a = (i / 96) * Math.PI * 2;
  const r = 93 + 6 * Math.cos(a * 14);
  return `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`;
}).join(" ");

function BeanMark() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <ellipse cx="20" cy="20" rx="13" ry="18" transform="rotate(32 20 20)" />
      <path d="M28.500 6.500c-3 6-6.500 7-9 12.500s-3.500 9-8 14.500" />
    </svg>
  );
}

function arrowKeys(
  e: KeyboardEvent<HTMLElement>,
  list: string[],
  now: string,
  set: (v: string) => void,
) {
  const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (!step) return;
  const i = (list.indexOf(now) + step + list.length) % list.length;
  set(list[i]);
  e.currentTarget.querySelectorAll("button")[i].focus();
}

export function Bobbin() {
  const [bag, setBag] = useState<{ drink: Drink; n: number }[]>([]);
  const [pours, setPours] = useState(0);
  const [busy, setBusy] = useState(false);
  const [group, setGroup] = useState("Coffee");
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const cup = useRef<HTMLImageElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const timer = useRef(0);

  const count = bag.reduce((n, l) => n + l.n, 0);
  const total = bag.reduce((n, l) => n + l.n * l.drink.price, 0);

  const change = (drink: Drink, by: number) =>
    setBag((b) => {
      const has = b.find((l) => l.drink.name === drink.name);
      if (!has) return by > 0 ? [...b, { drink, n: by }] : b;
      return b.map((l) => (l === has ? { ...l, n: l.n + by } : l)).filter((l) => l.n > 0);
    });

  const pour = () => {
    if (busy) return;
    change(menu.Iced[0], 1);
    setPours((p) => p + 1);
    setBusy(true);
    timer.current = window.setTimeout(() => setBusy(false), 2600);
  };

  useEffect(() => {
    const el = cup.current;
    if (!el) return;
    let last = 0;
    const plop = () => {
      const now = performance.now();
      if (now - last < 130) return;
      last = now;
      el.animate(
        [
          { transform: "scale(1)" },
          { transform: "translateY(5px) scale(1.025, .975)" },
          { transform: "translateY(-2px) scale(.992, 1.01)" },
          { transform: "scale(1)" },
        ],
        { duration: 340, easing: "cubic-bezier(.3,.7,.3,1)" },
      );
    };
    el.addEventListener("plop", plop);
    return () => {
      el.removeEventListener("plop", plop);
      clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const key = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  const show = () => {
    setSent(false);
    dialog.current?.showModal();
  };

  return (
    <>
      <header className={s.header} id="top">
        <a href="#top" className={s.logo}>
          <BeanMark />
          bobbin
        </a>
        <nav className={s.nav} id="bobbin-nav" aria-label="Main" data-open={open || undefined}>
          {nav.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <div className={s.headEnd}>
          <button
            type="button"
            className={s.bagButton}
            onClick={show}
            aria-label={`Your order, ${count} items`}
          >
            <ShoppingBag aria-hidden />
            {count > 0 && <span key={count}>{count}</span>}
          </button>
          <a href="#visit" className={s.solid}>
            Book a table
          </a>
          <button
            type="button"
            className={s.menuButton}
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="bobbin-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </header>

      <main>
        <section className={s.hero}>
          <h1 className={s.words}>
            <span className={s.small}>Cold coffee for</span> <span className={s.big}>Slow</span>{" "}
            <span className={s.big}>Mornings</span>
          </h1>
          {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
          <img
            ref={cup}
            className={s.cup}
            src="/blocks/coffee/cup.webp"
            alt="Iced latte in a clear cup, milk curling through the coffee"
            width={771}
            height={1000}
          />
          <div className={s.intro}>
            <p>
              <strong>Iced latte, {pounds(4.2)}</strong>
              Two shots of our Huila roast over ice, milk poured last. We roast on Mondays, so it is
              never older than a week.
            </p>
            <a href="#list" className={s.solid}>
              See the pour list <ArrowDownRight aria-hidden />
            </a>
          </div>
          <button type="button" className={s.sticker} onClick={pour} data-busy={busy || undefined}>
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <polygon points={star} />
            </svg>
            <span>
              {busy ? "On its" : "Order"}
              <br />
              {busy ? "way" : "one"}
            </span>
          </button>
          <Beans pours={pours} cup={cup} />
        </section>

        <section className={s.list} id="list" aria-labelledby="bobbin-list">
          <div className={s.listLead}>
            <h2 id="bobbin-list">On the bar today</h2>
            <p>Whole, oat or almond milk, same price. Everything comes small unless you say so.</p>
            {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
            <img
              src="/blocks/coffee/latte.webp"
              alt="Flat white in a red cup on dark wood"
              width={1000}
              height={840}
              loading="lazy"
            />
          </div>
          <div className={s.board}>
            <div
              className={s.tabs}
              role="tablist"
              aria-label="Menu part"
              onKeyDown={(e) => arrowKeys(e, groups, group, setGroup)}
            >
              {groups.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  id={`bobbin-tab-${g}`}
                  aria-selected={g === group}
                  aria-controls="bobbin-panel"
                  tabIndex={g === group ? 0 : -1}
                  onClick={() => setGroup(g)}
                >
                  {g}
                  <span className={s.liquid} aria-hidden="true">
                    {g}
                  </span>
                </button>
              ))}
            </div>
            <div
              className={s.panel}
              id="bobbin-panel"
              role="tabpanel"
              aria-labelledby={`bobbin-tab-${group}`}
            >
              <ul key={group} className={s.items}>
                {menu[group].map((d) => (
                  <li key={d.name}>
                    <div>
                      <h3>{d.name}</h3>
                      <p>{d.note}</p>
                    </div>
                    <b>{pounds(d.price)}</b>
                    <button type="button" onClick={() => change(d, 1)} aria-label={`Add ${d.name}`}>
                      <Plus aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className={s.pair}>
              {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
              <img
                src="/blocks/coffee/butter.webp"
                alt="Croissant on a plate"
                width={760}
                height={900}
                loading="lazy"
              />
              <div>
                <h3>{pairing.name}</h3>
                <p>{pounds(pairing.price)} together, before eleven</p>
              </div>
              <button type="button" className={s.solid} onClick={() => change(pairing, 1)}>
                <Plus aria-hidden /> Add both
              </button>
            </div>
          </div>
        </section>

        <section className={s.oven} id="oven" aria-labelledby="bobbin-oven">
          <div className={s.ovenLead}>
            <h2 id="bobbin-oven">Fresh from the oven</h2>
            <p>We bake three times a morning in small trays. When the bell goes, get in line.</p>
          </div>
          {[
            ["butter", "Butter croissant", "7:10", "Glazed croissant on a pale green plate", 900],
            ["sugar", "Sugar croissant", "8:20", "Sugar dusted croissant beside two coffees", 960],
            ["tray", "Second tray", "9:30", "Three croissants and their crumbs", 700],
          ].map(([id, name, time, alt, h]) => (
            <figure key={id} className={s[id as "butter"]}>
              {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
              <img
                src={`/blocks/coffee/${id}.webp`}
                alt={String(alt)}
                width={id === "tray" ? 900 : 760}
                height={Number(h)}
                loading="lazy"
              />
              <figcaption>
                {name} <b>{time}</b>
              </figcaption>
            </figure>
          ))}
        </section>

        <Visit />
        <Stamps />
      </main>

      <footer className={s.footer}>
        <div className={s.footTop}>
          <p>Roasted in Bedminster on Mondays. Poured all week.</p>
          <nav aria-label="Footer">
            {nav.map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
          <p>
            <a href="mailto:hello@bobbin.example">hello@bobbin.example</a>
          </p>
        </div>
        <p className={s.footWord} aria-hidden="true">
          bobbin
        </p>
      </footer>

      <p className={s.sr} aria-live="polite">
        {count ? `${count} in your order, ${pounds(total)}` : ""}
      </p>
      <dialog
        ref={dialog}
        className={s.dialog}
        aria-labelledby="bobbin-order"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => e.key === "Escape" && dialog.current?.close()}
      >
        <div className={s.sheet}>
          <div className={s.sheetHead}>
            <h2 id="bobbin-order">{sent ? "We are on it" : "Your order"}</h2>
            <button
              type="button"
              className={s.round}
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <X aria-hidden />
            </button>
          </div>
          {sent ? (
            <p>Pick it up at North Street in about eight minutes. Pay at the bar.</p>
          ) : bag.length === 0 ? (
            <p>Empty so far. Tap the plus next to anything on the pour list.</p>
          ) : (
            <>
              <ul>
                {bag.map(({ drink, n }) => (
                  <li key={drink.name}>
                    <span>{drink.name}</span>
                    <span className={s.qty}>
                      <button
                        type="button"
                        className={s.round}
                        aria-label={`One less ${drink.name}`}
                        onClick={() => change(drink, -1)}
                      >
                        <Minus aria-hidden />
                      </button>
                      {n}
                      <button
                        type="button"
                        className={s.round}
                        aria-label={`One more ${drink.name}`}
                        onClick={() => change(drink, 1)}
                      >
                        <Plus aria-hidden />
                      </button>
                    </span>
                    <b>{pounds(n * drink.price)}</b>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={s.solid}
                onClick={() => {
                  setSent(true);
                  setBag([]);
                }}
              >
                Send to the bar, {pounds(total)}
              </button>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}

function Visit() {
  const [at, setAt] = useState(shops[0].id);
  const [why, setWhy] = useState(reasons[0]);
  const [done, setDone] = useState("");
  const [now, setNow] = useState<{ day: number; h: number } | null>(null);
  const shop = shops.find((x) => x.id === at) ?? shops[0];

  useEffect(() => {
    const read = () => {
      const d = new Date();
      setNow({ day: d.getDay(), h: d.getHours() + d.getMinutes() / 60 });
    };
    read();
    const id = setInterval(read, 60000);
    return () => clearInterval(id);
  }, []);

  const row = now ? (now.day === 0 ? 2 : now.day === 6 ? 1 : 0) : -1;
  const isOpen = now && now.h >= shop.hours[row][1] && now.h < shop.hours[row][2];

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setDone(String(new FormData(e.currentTarget).get("name")).trim());
  };

  return (
    <section className={s.visit} id="visit" aria-labelledby="bobbin-visit">
      <h2 id="bobbin-visit">Come and sit down</h2>
      <div className={s.visitGrid}>
        <div className={s.shop}>
          <div className={s.shopPhoto}>
            {shops.map((x) => (
              // biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly
              <img
                key={x.id}
                src={x.photo}
                alt={x.id === at ? x.alt : ""}
                data-on={x.id === at || undefined}
                width={1300}
                height={900}
                loading="lazy"
              />
            ))}
            <div
              className={s.tabs}
              role="tablist"
              aria-label="Shop"
              onKeyDown={(e) =>
                arrowKeys(
                  e,
                  shops.map((x) => x.id),
                  at,
                  setAt,
                )
              }
            >
              {shops.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  aria-selected={x.id === at}
                  aria-controls="bobbin-shop"
                  tabIndex={x.id === at ? 0 : -1}
                  onClick={() => setAt(x.id)}
                >
                  {x.id}
                  <span className={s.liquid} aria-hidden="true">
                    {x.id}
                  </span>
                </button>
              ))}
            </div>
            {now && (
              <span className={s.state} data-on={isOpen || undefined}>
                {isOpen ? "Open now" : "Closed right now"}
              </span>
            )}
          </div>
          <div className={s.shopText} id="bobbin-shop" role="tabpanel" aria-label={at}>
            <address>
              {shop.address}
              <br />
              <a href={`tel:${shop.phone.replaceAll(" ", "")}`}>{shop.phone}</a>
            </address>
            <dl>
              {shop.hours.map(([d, a, b], i) => (
                <div key={d} data-today={i === row || undefined}>
                  <dt>{d}</dt>
                  <dd>
                    {clock(a)} to {clock(b)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className={s.book}>
          {done ? (
            <div className={s.thanks} role="status">
              <h3>See you soon, {done}</h3>
              <p>{at} has your note. We answer the same day, usually between two coffees.</p>
              <button type="button" className={s.pale} onClick={() => setDone("")}>
                Write another
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <h3>Save a seat or say hello</h3>
              <fieldset>
                <legend className={s.sr}>What is it about?</legend>
                {reasons.map((r) => (
                  <label key={r}>
                    <input
                      type="radio"
                      name="why"
                      value={r}
                      checked={why === r}
                      onChange={() => setWhy(r)}
                    />
                    <span>{r}</span>
                  </label>
                ))}
              </fieldset>
              <div className={s.fields}>
                <input
                  name="name"
                  aria-label="Your name"
                  placeholder="Your name"
                  autoComplete="name"
                  required
                  pattern=".*\S.*"
                />
                <input
                  name="email"
                  type="email"
                  aria-label="Email"
                  placeholder="Email"
                  autoComplete="email"
                  required
                />
                {why !== "Just hello" && (
                  <>
                    <input name="date" type="date" aria-label="Date" required />
                    <select name="guests" aria-label="Guests" defaultValue="2 guests">
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n}>{n === 1 ? "1 guest" : `${n} guests`}</option>
                      ))}
                    </select>
                  </>
                )}
                <textarea
                  name="note"
                  aria-label="Note"
                  placeholder="Pram, dog, birthday? Tell us."
                  rows={3}
                />
              </div>
              <button type="submit" className={s.pale}>
                Send to {at}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Stamps() {
  const [n, setN] = useState(6);
  return (
    <section className={s.stamps} id="stamps" aria-labelledby="bobbin-stamps">
      <div>
        <h2 id="bobbin-stamps">Every tenth cup is ours to pay</h2>
        <p>Ask for a card at the bar. No app, no account. If you lose it, we start you on three.</p>
      </div>
      <div className={s.card}>
        <div className={s.cardHead}>
          <span>bobbin</span>
          <b aria-live="polite">{n === 10 ? "This one is free" : `${n} of 10`}</b>
        </div>
        <div className={s.slots}>
          {Array.from({ length: 10 }, (_, i) => (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: ten fixed slots
              key={i}
              type="button"
              data-on={i < n || undefined}
              aria-pressed={i < n}
              aria-label={`Stamp ${i + 1}`}
              onClick={() => setN(i < n ? i : i + 1)}
            >
              <BeanMark />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
