"use client";

import { ArrowDownUp, ArrowUpRight, Menu, Minus, Plus, X } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Crane } from "./crane";
import {
  daysBetween,
  euro,
  type Kind,
  kinds,
  legs,
  ports,
  questions,
  rateFor,
  sailings,
} from "./data";
import s from "./logistics.module.css";
import { Voyage } from "./voyage";

const nav = [
  ["Service", "#service"],
  ["Quote", "#quote"],
  ["Tracking", "#tracking"],
  ["Before you book", "#questions"],
];
const src = (n: string) => `/blocks/logistics/${n}.webp`;

function Mark() {
  // a fairlead: the ring that guides a mooring rope over the side
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <path d="M4 11a7 7 0 0 1 7-7h14a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7H11a7 7 0 0 1-7-7zm14-.500a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15z" />
      <path d="M18 18 36 5v8L22 22z" />
    </svg>
  );
}

function PortSelect(props: {
  label: string;
  value: number;
  avoid: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className={s.field}>
      <span>{props.label}</span>
      <select value={props.value} onChange={(e) => props.onChange(Number(e.target.value))}>
        {ports.map((p, i) => (
          <option key={p.code} value={i} disabled={i === props.avoid}>
            {p.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function Desk() {
  const [tab, setTab] = useState(0);
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(5);
  const [date, setDate] = useState("2027-03-01");
  const [found, setFound] = useState<ReturnType<typeof sailings> | null>(null);
  const [box, setBox] = useState("FL-20417");
  const [track, setTrack] = useState<"" | "ok" | "no">("");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const n = 1 - tab;
    setTab(n);
    tabs.current[n]?.focus();
  };
  const search = (e: FormEvent) => {
    e.preventDefault();
    setFound(sailings(from, to, date));
  };
  const find = (e: FormEvent) => {
    e.preventDefault();
    setTrack(box.trim().toUpperCase().replace(/\s/g, "") === "FL-20417" ? "ok" : "no");
  };

  return (
    <div className={s.desk}>
      <div className={s.tabs} role="tablist" aria-label="Find a ship or a box" data-at={tab}>
        {["Schedules", "Tracking"].map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`desk-tab-${i}`}
            aria-selected={tab === i}
            aria-controls="desk-panel"
            tabIndex={tab === i ? 0 : -1}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            onClick={() => setTab(i)}
            onKeyDown={onKey}
          >
            {t}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="desk-panel" aria-labelledby={`desk-tab-${tab}`}>
        {tab === 0 ? (
          <form onSubmit={search}>
            <div className={s.pair}>
              <PortSelect label="From" value={from} avoid={to} onChange={setFrom} />
              <PortSelect label="To" value={to} avoid={from} onChange={setTo} />
              <button
                type="button"
                className={s.swap}
                aria-label="Swap ports"
                onClick={() => {
                  setFrom(to);
                  setTo(from);
                }}
              >
                <ArrowDownUp aria-hidden="true" />
              </button>
            </div>
            <div className={s.deskRow}>
              <label className={s.field}>
                <span>Ready from</span>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
              <button type="submit" className={s.go}>
                Find ships
              </button>
            </div>
            <ul className={s.found} aria-live="polite">
              {found?.map((f) => (
                <li key={f.leave}>
                  <b>{f.leave}</b>
                  <span>{f.ship.replace("Fairlead ", "")}</span>
                  <span>{f.days} days</span>
                </li>
              ))}
            </ul>
          </form>
        ) : (
          <form onSubmit={find}>
            <label className={s.field}>
              <span>Booking number</span>
              <input value={box} onChange={(e) => setBox(e.target.value)} required />
            </label>
            <button type="submit" className={s.go}>
              Find my box
            </button>
            <p className={s.trackOut} aria-live="polite">
              {track === "ok" && (
                <>
                  On board Fairlead Astrid, bay 14.{" "}
                  <a href="#tracking">
                    Follow the ship
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </>
              )}
              {track === "no" && "No box under that number. The sample booking is FL-20417."}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

function Quote() {
  const [kind, setKind] = useState<Kind>("40");
  const [count, setCount] = useState(3);
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(5);
  const [held, setHeld] = useState(false);
  const change = (fn: () => void) => {
    fn();
    setHeld(false);
  };
  const each = rateFor(kind, from, to);
  return (
    <form
      className={s.quote}
      onSubmit={(e) => {
        e.preventDefault();
        setHeld(true);
      }}
    >
      <div className={s.scene}>
        <Crane kind={kind} count={count} />
      </div>
      <div className={s.order}>
        <fieldset className={s.kinds}>
          <legend className={s.sr}>Container size</legend>
          {(Object.keys(kinds) as Kind[]).map((k) => (
            <label key={k}>
              <input
                type="radio"
                name="kind"
                checked={k === kind}
                onChange={() => change(() => setKind(k))}
              />
              <span>
                <b>{kinds[k].label}</b>
                {kinds[k].note}
              </span>
            </label>
          ))}
        </fieldset>
        <div className={s.count}>
          <span id="box-count">Containers</span>
          <button
            type="button"
            aria-label="One container less"
            disabled={count === 1}
            onClick={() => change(() => setCount((n) => Math.max(1, n - 1)))}
          >
            <Minus aria-hidden="true" />
          </button>
          <output aria-labelledby="box-count">{count}</output>
          <button
            type="button"
            aria-label="One container more"
            disabled={count === 8}
            onClick={() => change(() => setCount((n) => Math.min(8, n + 1)))}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
        <div className={s.ends}>
          <PortSelect
            label="From"
            value={from}
            avoid={to}
            onChange={(n) => change(() => setFrom(n))}
          />
          <PortSelect label="To" value={to} avoid={from} onChange={(n) => change(() => setTo(n))} />
        </div>
        <p className={s.total}>
          <strong>{euro(each * count)}</strong>
          <span>
            {euro(each)} a box, {daysBetween(from, to)} days at sea. Port fees and fuel included.
          </span>
        </p>
        <button type="submit" className={s.dark}>
          <span>{held ? "Space held for 48 hours" : "Hold this space"}</span>
          <i>
            <ArrowUpRight aria-hidden="true" />
          </i>
        </button>
        <p className={s.sr} aria-live="polite">
          {held ? "Space held for 48 hours" : ""}
        </p>
      </div>
    </form>
  );
}

export function Fairlead() {
  const [menu, setMenu] = useState(false);
  const [sent, setSent] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menu) return;
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      toggle.current?.focus();
    };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [menu]);

  return (
    <>
      <div className={s.card}>
        <header className={s.header}>
          <a href="#top" className={s.logo}>
            <Mark />
            fairlead
          </a>
          <nav className={s.nav} aria-label="Main" data-open={menu} id="fairlead-nav">
            {nav.map(([t, h]) => (
              <a key={h} href={h} onClick={() => setMenu(false)}>
                {t}
              </a>
            ))}
          </nav>
          <a href="#quote" className={`${s.hot} ${s.headCta}`}>
            <span>Get a quote</span>
            <i>
              <ArrowUpRight aria-hidden="true" />
            </i>
          </a>
          <button
            type="button"
            className={s.burger}
            ref={toggle}
            aria-expanded={menu}
            aria-controls="fairlead-nav"
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </header>
        <main>
          <section className={s.hero} id="top">
            {/* biome-ignore lint/performance/noImgElement: local, sized asset */}
            <img
              src={src("hero")}
              width={2200}
              height={1165}
              alt="A Fairlead container ship leaving port with a tug at its stern"
              fetchPriority="high"
            />
            <h1>
              Every Tuesday,
              <br />
              Gothenburg
              <br />
              to Singapore
            </h1>
            <Desk />
          </section>

          <section className={s.service} id="service">
            <div className={s.serviceText}>
              <h2>A berth on the next ship, held in your name</h2>
              <p>
                We run three ships on one line and nothing else. You book a box, we give it a bay
                number the same day, and it leaves on the ship we said it would.
              </p>
              <p>
                One price covers the quay, the sea and the fuel. You load, we seal, and the person
                who took your booking stays on it until the doors open in port.
              </p>
              <a href="#quote" className={s.dark}>
                <span>Ship now</span>
                <i>
                  <ArrowUpRight aria-hidden="true" />
                </i>
              </a>
            </div>
            <div className={s.mosaic}>
              {/* biome-ignore lint/performance/noImgElement: local, sized asset */}
              <img
                src={src("yard")}
                width={760}
                height={1347}
                alt="Container yard and quay cranes from the air"
                loading="lazy"
              />
              {/* biome-ignore lint/performance/noImgElement: local, sized asset */}
              <img
                src={src("cranes")}
                width={1500}
                height={566}
                alt="Orange ship-to-shore cranes"
                loading="lazy"
              />
              {/* biome-ignore lint/performance/noImgElement: local, sized asset */}
              <img
                src={src("wake")}
                width={900}
                height={624}
                alt="A loaded ship under way with a tug alongside"
                loading="lazy"
              />
            </div>
          </section>

          <section className={s.quoteSection} id="quote">
            <h2>Stack your order, see the price</h2>
            <Quote />
          </section>

          <section className={s.tracking} id="tracking">
            <div className={s.trackHead}>
              <h2>Booking FL‑20417 is on its way</h2>
              <p>
                Fairlead Astrid, thirty-two days door to quay. Every customer gets this map, with
                their own ship on it.
              </p>
            </div>
            <Voyage />
            <ol className={s.sr}>
              {ports.map((p, i) => (
                <li key={p.code}>
                  Day {p.day}, {p.name}: {legs[i]}
                </li>
              ))}
            </ol>
          </section>

          <section className={s.questions} id="questions">
            <h2>Before you book</h2>
            <div>
              {questions.map(([q, a], i) => (
                <details key={q} name="fairlead-questions" open={i === 0}>
                  <summary>
                    {q}
                    <Plus aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>
        </main>
      </div>

      <footer className={s.footer}>
        <div className={s.close}>
          <h2>The next ship has room</h2>
          {sent ? (
            <p className={s.sent} role="status">
              Thank you. Someone from the Gothenburg desk rings you before 17:00.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
            >
              <label className={s.sr} htmlFor="fairlead-phone">
                Your phone number
              </label>
              <input
                id="fairlead-phone"
                type="tel"
                required
                autoComplete="tel"
                pattern="[0-9+ \-]{6,}"
                title="At least six digits"
                placeholder="Your phone number"
              />
              <button type="submit" className={s.go}>
                Ring me
              </button>
            </form>
          )}
        </div>
        <div className={s.foot}>
          <a href="#top" className={s.logo}>
            <Mark />
            fairlead
          </a>
          <p>
            Skandiahamnen, Portentrén 2<br />
            418 34 Gothenburg
          </p>
          <p>
            Desk open Mon to Fri, 7:00 to 18:00
            <br />
            <a href="tel:+46315550142">+46 31 555 01 42</a>
          </p>
          <nav aria-label="Footer">
            {nav.map(([t, h]) => (
              <a key={h} href={h}>
                {t}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </>
  );
}
