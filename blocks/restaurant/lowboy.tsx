"use client";

import { Menu, Minus, Plus, X } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Burger } from "./burger";
import { combo, type Group, groups, type Item, items, money } from "./data";
import s from "./restaurant.module.css";

const nav = [
  ["Menu", "#menu"],
  ["Kitchen", "#kitchen"],
  ["Lunch bag", "#combo"],
  ["Find us", "#find"],
];

const all = [...items, combo];

function Mark() {
  return (
    <a href="#top" className={s.mark} aria-label="Lowboy, back to top">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M4 17C4 9 11 5 20 5s16 4 16 12Z" />
        <path d="M3 21h34v4H3z" />
        <path d="M4 29h32v1c0 3-2 5-5 5H9c-3 0-5-2-5-5Z" />
      </svg>
      Lowboy
    </a>
  );
}

export function Lowboy() {
  const [group, setGroup] = useState<Group>("Burgers");
  const [bag, setBag] = useState<Record<string, number>>({});
  const [menu, setMenu] = useState(false);
  const [placed, setPlaced] = useState("");
  const [last, setLast] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const tabs = useRef<HTMLDivElement>(null);

  const lines = all.filter((i) => bag[i.id]);
  const count = lines.reduce((n, i) => n + bag[i.id], 0);
  const total = lines.reduce((n, i) => n + bag[i.id] * i.price, 0);

  const change = (item: Item, by: number) => {
    setBag((b) => ({ ...b, [item.id]: Math.max(0, (b[item.id] ?? 0) + by) }));
    if (by > 0) setLast(item.name);
  };
  const show = () => {
    setPlaced("");
    dialog.current?.showModal();
  };

  useEffect(() => {
    // The other two tabs are ready before anyone opens them.
    const id = setTimeout(() => {
      for (const i of items) new Image().src = `/blocks/restaurant/${i.id}.webp`;
    }, 1500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const key = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [menu]);

  const arrows = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (groups.indexOf(group) + step + groups.length) % groups.length;
    setGroup(groups[next]);
    tabs.current?.querySelectorAll("button")[next].focus();
  };

  return (
    <>
      <header className={s.header} id="top">
        <Mark />
        <nav className={s.nav} data-open={menu || undefined} aria-label="Main" id="lowboy-nav">
          {nav.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenu(false)}>
              {label}
            </a>
          ))}
        </nav>
        <div className={s.headEnd}>
          <button type="button" className={s.pillLight} onClick={show}>
            {count ? `Your bag, ${count}` : "Your bag"}
          </button>
          <button
            type="button"
            className={s.burgerMenu}
            aria-expanded={menu}
            aria-controls="lowboy-nav"
            aria-label="Menu"
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </header>

      <main>
        <section className={s.hero}>
          <h1 className={s.words}>Salt &amp; Sear</h1>
          <Burger />
          <svg className={s.bump} viewBox="0 0 700 110" aria-hidden="true">
            <path d="M0 110.5C80 110.5 104 98 146 56 186 16 208 0 268 0h164c60 0 82 16 122 56 42 42 66 54.500 146 54.500Z" />
          </svg>
          <a href="#menu" className={s.order}>
            Order now
          </a>
        </section>

        <div className={s.under}>
          <a href="#combo" className={s.ticket}>
            {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
            <img
              src="/blocks/restaurant/basket.webp"
              alt="Wire basket of fries"
              width={760}
              height={540}
            />
            <span>Lunch bag, $15</span>
          </a>
          <p className={s.pitch}>Smash burgers cooked while you wait, about six minutes.</p>
          <div className={s.hours}>
            <strong>Till 2 am</strong>
            <span>Friday and Saturday, the grill stays on for the late crowd.</span>
          </div>
        </div>

        <section className={s.lineup} id="menu" aria-labelledby="lowboy-menu">
          <h2 id="lowboy-menu">On the grill</h2>
          <div
            ref={tabs}
            className={s.tabs}
            role="tablist"
            aria-label="Menu part"
            onKeyDown={arrows}
          >
            {groups.map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={g === group}
                aria-controls="lowboy-items"
                tabIndex={g === group ? 0 : -1}
                onClick={() => setGroup(g)}
              >
                {g}
              </button>
            ))}
          </div>
          <div className={s.cards} id="lowboy-items" role="tabpanel" aria-label={group}>
            {items
              .filter((i) => i.group === group)
              .map((i) => (
                <article key={i.id} className={s.card}>
                  <div className={s.shot}>
                    {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
                    <img
                      src={`/blocks/restaurant/${i.id}.webp`}
                      alt={i.name}
                      width={760}
                      height={540}
                      loading="lazy"
                    />
                    <button
                      type="button"
                      className={s.add}
                      onClick={() => change(i, 1)}
                      aria-label={`Add ${i.name}`}
                    >
                      <Plus aria-hidden strokeWidth={2.6} />
                      {bag[i.id] ? `${bag[i.id]} in the bag` : "Add"}
                    </button>
                  </div>
                  <div className={s.cardHead}>
                    <h3>{i.name}</h3>
                    <span>{money(i.price)}</span>
                  </div>
                  <p>{i.text}</p>
                </article>
              ))}
          </div>
        </section>

        <section className={s.kitchen} id="kitchen" aria-labelledby="lowboy-kitchen">
          {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
          <img
            src="/blocks/restaurant/buns.webp"
            alt="Sesame buns cooling on a wire rack"
            width={1100}
            height={900}
            loading="lazy"
          />
          <div>
            <h2 id="lowboy-kitchen">Ground at six</h2>
            <p>
              There is no freezer in the kitchen. The beef is chuck and brisket from Marlow Farm,
              ground here at six. The buns come out of our own oven an hour before that.
            </p>
            <p>When either runs out, we close.</p>
          </div>
        </section>

        <section className={s.comboWrap} id="combo" aria-labelledby="lowboy-combo">
          <div className={s.combo}>
            <div className={s.comboArt} aria-hidden="true">
              {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
              <img
                className={s.bagImg}
                src="/blocks/restaurant/bag.webp"
                alt=""
                width={507}
                height={800}
                loading="lazy"
              />
              {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
              <img
                className={s.friesImg}
                src="/blocks/restaurant/fries.webp"
                alt=""
                width={560}
                height={547}
                loading="lazy"
              />
              <Burger labels={false} />
            </div>
            <div className={s.comboText}>
              <h2 id="lowboy-combo">Lunch bag, $15</h2>
              <p>A Lowboy, fries and a lemonade. Weekdays until three.</p>
              <button
                type="button"
                className={s.pillDark}
                onClick={() => {
                  change(combo, 1);
                  show();
                }}
              >
                Order pickup
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className={s.footer} id="find">
        <div className={s.footIn}>
          <div className={s.footLead}>
            <Mark />
            <p>One grill, one short menu, two counters in Chicago.</p>
          </div>
          <address>
            <h2>Halsted</h2>
            1847 S Halsted St
            <br />
            <a href="tel:+13125550148">(312) 555-0148</a>
          </address>
          <address>
            <h2>Logan Square</h2>
            2610 N Milwaukee Ave
            <br />
            <a href="tel:+13125550163">(312) 555-0163</a>
          </address>
          <div>
            <h2>Hours</h2>
            Sun to Thu, 11 to 10
            <br />
            Fri and Sat, 11 to 2 am
          </div>
        </div>
      </footer>

      <button
        type="button"
        className={s.bar}
        data-on={count > 0 || undefined}
        onClick={show}
        tabIndex={count ? 0 : -1}
        aria-hidden={!count}
      >
        <span key={count}>{count}</span>
        {last || "Your bag"}
        <b>{money(total)}</b>
      </button>
      <p className={s.sr} aria-live="polite">
        {count ? `${count} in the bag, ${money(total)}` : ""}
      </p>

      <dialog
        ref={dialog}
        className={s.dialog}
        aria-labelledby="lowboy-bag"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => e.key === "Escape" && dialog.current?.close()}
      >
        <div className={s.sheet}>
          <div className={s.sheetHead}>
            <h2 id="lowboy-bag">{placed ? "On the grill" : "Your bag"}</h2>
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
              <X aria-hidden />
            </button>
          </div>
          {placed ? (
            <p className={s.done}>
              Thanks, {placed}. Come to the Halsted counter in about fifteen minutes and say your
              name. Pay when you pick up.
            </p>
          ) : count === 0 ? (
            <p className={s.done}>Nothing in here yet. The Lowboy is a good place to start.</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPlaced(String(new FormData(e.currentTarget).get("name")).trim());
                setBag({});
                setLast("");
              }}
            >
              <ul>
                {lines.map((i) => (
                  <li key={i.id}>
                    <span>{i.name}</span>
                    <span className={s.qty}>
                      <button
                        type="button"
                        aria-label={`One less ${i.name}`}
                        onClick={() => change(i, -1)}
                      >
                        <Minus aria-hidden />
                      </button>
                      {bag[i.id]}
                      <button
                        type="button"
                        aria-label={`One more ${i.name}`}
                        onClick={() => change(i, 1)}
                      >
                        <Plus aria-hidden />
                      </button>
                    </span>
                    <b>{money(bag[i.id] * i.price)}</b>
                  </li>
                ))}
              </ul>
              <p className={s.total}>
                Total <b>{money(total)}</b>
              </p>
              <label>
                Name for the order
                <input name="name" required autoComplete="given-name" pattern=".*\S.*" />
              </label>
              <button type="submit" className={s.pillRed}>
                Send to the grill
              </button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
