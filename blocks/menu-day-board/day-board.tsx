"use client";

import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Kitchen } from "./kitchen";
import s from "./menu-day-board.module.css";
import { Bowl, Sign, STROKE } from "./shapes";
import { useTighten } from "./use-tighten";
import {
  ADDRESS,
  ALLERGENS,
  type Allergen,
  allergenKeys,
  type Dish,
  ems,
  HOURS,
  money,
  priceEms,
  type Soup,
  TODAY,
  WEEK,
} from "./week";

function Codes({ has }: { has: Allergen[] }) {
  if (!has.length) return null;
  return (
    <span className={s.codes}>
      <span className={s.hidden}>
        Contains {has.map((k) => ALLERGENS[k].toLowerCase()).join(", ")}.
      </span>
      {has.map((k) => (
        <span key={k} aria-hidden="true">
          {k}
        </span>
      ))}
    </span>
  );
}

function Row({ dish }: { dish: Dish }) {
  const price = money(dish.price);
  const at = (part: string) => `${dish.id}-${part}`;
  const room = { "--em": (ems(dish.name) + priceEms(price)).toFixed(2) } as CSSProperties;
  return (
    <li className={s.row} data-gone={dish.gone || undefined} style={room}>
      <i className={s.rule} data-flip={at("rule")} aria-hidden="true" />
      <span className={s.name} data-flip={at("name")} data-scale="">
        {dish.name}
        <svg
          className={s.stroke}
          viewBox="0 0 100 22"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={STROKE} />
        </svg>
      </span>
      <span className={s.cost} data-flip={at("cost")} data-scale="">
        {price}
      </span>
      <span className={s.words} data-flip={at("words")}>
        {dish.words}
        {"\u2002"}
        <Codes has={dish.has} />
      </span>
      <span className={s.shapes} data-flip={at("shapes")} data-scale="" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <Sign key={i} shape={dish.shapes[i]} />
        ))}
      </span>
      {dish.gone && (
        <span className={s.gone} data-flip={at("gone")}>
          Sold out
        </span>
      )}
    </li>
  );
}

export function DayBoard() {
  const [week, setWeek] = useState(WEEK);
  const [at, setAt] = useState(TODAY);
  const [kitchen, setKitchen] = useState(false);
  const [turned, setTurned] = useState(false);
  /** What the board said when it was last on screen. On a phone the kitchen covers it, so the news waits here. */
  const [held, setHeld] = useState<Record<string, boolean> | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const before = useTighten(root);

  const day = week[at];
  const dishes = day.dishes
    .filter((d) => d.name.trim())
    .map((d) => (held ? { ...d, gone: held[d.id] ?? d.gone } : d));
  const left = dishes.filter((d) => !d.gone).length;
  const flags = (i: number) => Object.fromEntries(week[i].dishes.map((d) => [d.id, d.gone]));
  const covered = () => matchMedia("(max-width: 1099px)").matches;

  // Back on the board: show it as it was for a moment, then strike what has gone.
  useEffect(() => {
    if (kitchen || !held) return;
    const t = setTimeout(() => {
      before(true);
      setHeld(null);
    }, 380);
    return () => clearTimeout(t);
  }, [kitchen, held, before]);

  const pick = (i: number) => {
    if (i === at) return;
    setTurned(true);
    setAt(i);
    if (held) setHeld(kitchen ? flags(i) : null);
  };
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const to =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? week.length - 1
          : step
            ? (at + step + week.length) % week.length
            : -1;
    if (to < 0) return;
    e.preventDefault();
    pick(to);
    tabs.current[to]?.focus();
  };
  const show = (next: boolean) => {
    if (next === kitchen) return;
    setTurned(false);
    if (next && covered()) setHeld(flags(at));
    if (next && !covered()) setHeld(null);
    setKitchen(next);
  };

  const onDish = (id: string, change: Partial<Dish>) => {
    if (change.gone !== undefined) before(change.gone);
    setWeek((w) =>
      w.map((d, i) =>
        i === at
          ? { ...d, dishes: d.dishes.map((x) => (x.id === id ? { ...x, ...change } : x)) }
          : d,
      ),
    );
  };
  const onSoup = (change: Partial<Soup>) =>
    setWeek((w) => w.map((d, i) => (i === at ? { ...d, soup: { ...d.soup, ...change } } : d)));

  const counts = { "--n": Math.max(1, left), "--gone": dishes.length - left } as CSSProperties;
  const soupPrice = money(day.soup.price);
  // "& fennel" stays together, so the name never leaves a lone sign on a line
  const soupName = day.soup.name.trim().replace(/ & /g, " &\u00a0");
  const longest = Math.max(1, ...soupName.split(" ").map(ems));

  return (
    <div ref={root} className={s.frame} data-view={kitchen ? "kitchen" : "guests"}>
      <div className={s.days} role="tablist" aria-label="Day of the week" onKeyDown={keys}>
        {week.map((d, i) => (
          <button
            key={d.short}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`day-${d.short}`}
            aria-selected={i === at}
            aria-controls="day-board"
            aria-label={i === TODAY ? `${d.name}, today` : d.name}
            tabIndex={i === at ? 0 : -1}
            onClick={() => pick(i)}
          >
            <span>{d.short}</span>
            {i === TODAY && <small>Today</small>}
          </button>
        ))}
      </div>

      <div className={s.main} id="day-board" role="tabpanel" aria-labelledby={`day-${day.short}`}>
        <div className={s.head}>
          <div>
            <h2>{day.name} lunch</h2>
            <p>
              {ADDRESS}. From {HOURS}, or until it has gone.
            </p>
          </div>
          <fieldset className={s.view}>
            <legend className={s.hidden}>Who is looking</legend>
            <button type="button" aria-pressed={!kitchen} onClick={() => show(false)}>
              Guests
            </button>
            <button type="button" aria-pressed={kitchen} onClick={() => show(true)}>
              Kitchen
            </button>
          </fieldset>
        </div>

        <div className={s.board}>
          <ol key={day.short} className={s.list} style={counts} data-turned={turned || undefined}>
            {dishes.map((d) => (
              <Row key={d.id} dish={d} />
            ))}
            {left === 0 && (
              <li className={s.empty} data-flip="empty">
                All gone for today.
              </li>
            )}
          </ol>
          <div className={s.foot} data-flip="foot">
            <dl>
              {allergenKeys.map((k) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{ALLERGENS[k]}</dd>
                </div>
              ))}
            </dl>
            <p>
              Tell us about any allergy before you order. It is one small kitchen, so traces are
              always possible.
            </p>
          </div>
        </div>
      </div>

      <div
        className={s.soup}
        data-flip="soup"
        style={
          {
            "--long": longest.toFixed(2),
            "--full": (ems(day.soup.name) + priceEms(soupPrice)).toFixed(2),
          } as CSSProperties
        }
      >
        <div className={s.soupText}>
          <h3>Soup of the day</h3>
          {day.soup.name.trim() ? (
            <>
              <p className={s.soupName}>
                {soupName} <span>{soupPrice}</span>
              </p>
              <p>
                {day.soup.words}
                {"\u2002"}
                <Codes has={day.soup.has} />
              </p>
            </>
          ) : (
            <p className={s.soupName}>No soup today</p>
          )}
        </div>
        {day.soup.name.trim() && (
          <div className={s.bowl}>
            <Bowl colour={day.soup.colour} />
          </div>
        )}
      </div>

      {kitchen && <Kitchen key={day.short} day={day} onDish={onDish} onSoup={onSoup} />}
    </div>
  );
}
