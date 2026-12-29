"use client";

import { Monitor, Smartphone } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { COLOUR_IDS, COLOURS, hostOf, NAME_MAX, PLANS, TRADES, tradeOf } from "./data";
import s from "./saas-website-shop.module.css";
import { Sample } from "./sample";
import { useShop } from "./store";

type Mode = "phone" | "desktop";

/** Below this width the desktop site no longer fits and is shown smaller instead. */
const FITS = 640;
const DESK = 960;

export function Hero() {
  const { typed, name, trade, colour, setName, setTrade, setColour } = useShop();
  const [mode, setMode] = useState<Mode | null>(null);
  const [room, setRoom] = useState(1200);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const watch = new ResizeObserver(([entry]) => setRoom(entry.contentRect.width));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const narrow = room < FITS;
  const now: Mode = mode ?? (narrow ? "phone" : "desktop");
  const shrink = now === "desktop" && narrow;

  return (
    <section className={s.hero}>
      <h1>Your shop, online by lunch</h1>
      <p className={s.lead}>
        Type your shop's name, pick a trade and a colour, and watch the site change. From £
        {PLANS[0].month} a month, first 14 days free.
      </p>

      <form className={s.maker} onSubmit={(e) => e.preventDefault()}>
        <label className={s.nameField}>
          <span>Name of your shop</span>
          <input
            type="text"
            value={typed ?? ""}
            placeholder={tradeOf(trade).shop}
            maxLength={NAME_MAX}
            autoComplete="organization"
            spellCheck={false}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <fieldset className={s.trades}>
          <legend>Trade</legend>
          <div>
            {TRADES.map((t) => (
              <label key={t.id}>
                <input
                  type="radio"
                  name="tw-trade"
                  checked={trade === t.id}
                  onChange={() => setTrade(t.id)}
                />
                <span>{t.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={s.colours}>
          <legend>Colour</legend>
          <div>
            {COLOUR_IDS.map((id) => (
              <label key={id} style={{ "--swatch": COLOURS[id].main } as CSSProperties}>
                <input
                  type="radio"
                  name="tw-colour"
                  aria-label={COLOURS[id].label}
                  checked={colour === id}
                  onChange={() => setColour(id)}
                />
                <span />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={s.modes}>
          <legend>Look at it on</legend>
          <div>
            <button
              type="button"
              aria-label="Phone"
              aria-pressed={now === "phone"}
              onClick={() => setMode("phone")}
            >
              <Smartphone size={21} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Desktop"
              aria-pressed={now === "desktop"}
              onClick={() => setMode("desktop")}
            >
              <Monitor size={21} aria-hidden="true" />
            </button>
          </div>
        </fieldset>
      </form>

      <p className={s.hidden} aria-live="polite">
        {`Sample site: ${name}, ${tradeOf(trade).label}, ${COLOURS[colour].label}, on a ${now}.`}
      </p>

      <div className={s.stage}>
        <div ref={stage} className={s.room}>
          <section
            className={s.window}
            data-mode={mode ?? undefined}
            style={shrink ? { width: DESK, maxWidth: "none", zoom: room / DESK } : undefined}
            aria-label="Sample site"
          >
            <p className={s.bar}>{hostOf(name)}.example</p>
            <Sample />
          </section>
        </div>
      </div>
    </section>
  );
}
