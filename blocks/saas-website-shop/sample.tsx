"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { Art } from "./art";
import { COLOURS, type ColourId, money, SHOP_PHONE, type TradeId, tradeOf } from "./data";
import s from "./saas-website-shop.module.css";
import { useShop } from "./store";

type Look = { trade: TradeId; colour: ColourId };

const STEP = 130;
const COVER = 300;
const CLEAR = 440;
const AWAY = -101;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * One block of the sample site. When the look changes it waits for its turn, a slab in the new
 * colour drops over it, the content is swapped underneath, and the slab leaves at the bottom.
 * A change in the middle of a drop carries on from where the slab is.
 */
function Slot({
  index,
  look,
  children,
}: {
  index: number;
  look: Look;
  children: (look: Look) => ReactNode;
}) {
  const [shown, setShown] = useState(look);
  const slab = useRef<HTMLSpanElement>(null);
  const built = useRef(look);
  const at = useRef(AWAY);
  const { trade, colour } = look;

  useEffect(() => {
    const el = slab.current;
    if (!el) return;
    const same = built.current.trade === trade && built.current.colour === colour;
    if (same && at.current === AWAY) return;

    const swap = () => {
      built.current = { trade, colour };
      setShown(built.current);
    };
    const place = (y: number) => {
      at.current = y;
      el.style.transform = `translateY(${y}%)`;
    };
    if (still()) {
      swap();
      place(AWAY);
      return;
    }

    let run: Animation | undefined;
    const move = (to: number, duration: number, easing: string, then: () => void) => {
      run = el.animate(
        [{ transform: `translateY(${at.current}%)` }, { transform: `translateY(${to}%)` }],
        { duration, easing },
      );
      run.onfinish = () => {
        run = undefined;
        place(to);
        then();
      };
    };
    const drop = () => {
      // Two tones in turn, so neighbouring slabs stay separate blocks.
      el.style.background = index % 2 ? COLOURS[colour].main : COLOURS[colour].deep;
      const way = Math.abs(at.current / AWAY);
      move(0, Math.max(60, COVER * way), "cubic-bezier(.55,.05,.45,1)", () => {
        swap();
        move(-AWAY, CLEAR, "cubic-bezier(.6,0,.15,1)", () => place(AWAY));
      });
    };
    const timer = setTimeout(drop, at.current === AWAY ? index * STEP : 0);

    return () => {
      clearTimeout(timer);
      if (!run) return;
      const matrix = new DOMMatrix(getComputedStyle(el).transform);
      run.onfinish = null;
      place((matrix.m42 / Math.max(1, el.offsetHeight)) * 100);
      run.cancel();
    };
  }, [index, trade, colour]);

  const c = COLOURS[shown.colour];
  return (
    <div
      className={s.slot}
      data-slot={index}
      data-trade={shown.trade}
      style={
        { "--main": c.main, "--on": c.on, "--deep": c.deep, "--tint": c.tint } as CSSProperties
      }
    >
      {children(shown)}
      <span ref={slab} className={s.slab} aria-hidden="true" />
    </div>
  );
}

export function Sample() {
  const { name, trade, colour, lines } = useShop();
  const site = useRef<HTMLDivElement>(null);
  const look = { trade, colour };

  function show(index: number) {
    const slot = site.current?.querySelector<HTMLElement>(`[data-slot="${index}"]`);
    if (!slot) return;
    slot.scrollIntoView({ block: "nearest", behavior: still() ? "auto" : "smooth" });
    slot.animate(
      [
        { outlineColor: "var(--main)" },
        { outlineColor: "var(--main)", offset: 0.6 },
        { outlineColor: "transparent" },
      ],
      { duration: 1300 },
    );
  }

  return (
    <div ref={site} className={s.site}>
      <Slot index={0} look={look}>
        {() => (
          <div className={s.siteTop}>
            <b>{name}</b>
            <div className={s.siteNav}>
              <button type="button" onClick={() => show(3)}>
                Prices
              </button>
              <button type="button" onClick={() => show(2)}>
                Hours
              </button>
              <button type="button" onClick={() => show(4)}>
                Find us
              </button>
            </div>
            <span className={s.siteCall}>{SHOP_PHONE}</span>
          </div>
        )}
      </Slot>

      <Slot index={1} look={look}>
        {(l) => {
          const t = tradeOf(l.trade);
          const longest = Math.max(...name.split(/\s+/).map((w) => w.length), 5);
          return (
            <div className={s.siteHero} style={{ "--word": longest } as CSSProperties}>
              <div>
                <p className={s.siteName}>{name}</p>
                <p className={s.siteLine}>{t.headline}</p>
                <p className={s.siteSub}>{t.sub}</p>
                <a className={s.siteButton} href="#message">
                  {t.button}
                </a>
              </div>
              <Art trade={l.trade} className={s.siteArt} />
            </div>
          );
        }}
      </Slot>

      <Slot index={2} look={look}>
        {(l) => (
          <dl className={s.siteHours}>
            {tradeOf(l.trade).hours.map(([days, time]) => (
              <div key={days}>
                <dt>{days}</dt>
                <dd>{time}</dd>
              </div>
            ))}
          </dl>
        )}
      </Slot>

      <Slot index={3} look={look}>
        {(l) => {
          const t = tradeOf(l.trade);
          const rows = l.trade === trade ? lines : t.lines;
          return (
            <div className={s.siteList}>
              <p className={s.siteTitle}>{t.listTitle}</p>
              <ul>
                {rows.map((x) => (
                  <li key={x.id}>
                    <span>{x.name}</span>
                    <b>{money(x.pence)}</b>
                  </li>
                ))}
              </ul>
            </div>
          );
        }}
      </Slot>

      <Slot index={4} look={look}>
        {(l) => {
          const t = tradeOf(l.trade);
          return (
            <div className={s.siteEnd}>
              <div>
                <p className={s.siteTitle}>{t.noteTitle}</p>
                <p>{t.note}</p>
              </div>
              <p>
                <b>{name}</b>
                <br />
                14 Fiddler's Row, Ockenby
                <br />
                {SHOP_PHONE}
              </p>
            </div>
          );
        }}
      </Slot>
    </div>
  );
}
