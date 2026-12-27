"use client";

import { Minus, Plus, ShoppingBasket, X } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { Dish, Tin } from "./art";
import s from "./product-spice.module.css";
import {
  blends,
  colourOf,
  css,
  gramsOf,
  heatWord,
  type Mix,
  type Part,
  pounds,
  priceOf,
  spiceOf,
  spices,
  TIN,
  tasteOf,
  tastes,
} from "./spices";
import { type TrayHandle, TrayView } from "./tray-view";

type Item = {
  key: number;
  name: string;
  grams: number;
  pence: number;
  colour: string;
  how: string;
};

const HINT = "Press and hold a spice to pour it.";

export function Shop() {
  const [mix, setMix] = useState<Mix>(blends[0].mix);
  const [name, setName] = useState(blends[0].name);
  const [fine, setFine] = useState(0);
  const [grinding, setGrinding] = useState(false);
  const [say, setSay] = useState("");
  const [look, setLook] = useState("");
  const [basket, setBasket] = useState<Item[]>([]);
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const tray = useRef<TrayHandle | null>(null);
  /* The newest mix, for the timer that pours while a finger is down. */
  const now = useRef(mix);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const basketRoot = useRef<HTMLDivElement>(null);

  const change = useCallback((next: Mix) => {
    now.current = next;
    setMix(next);
    setAdded(false);
  }, []);

  const grams = gramsOf(mix);
  const price = priceOf(mix);
  const taste = tasteOf(mix);
  const colour = css(colourOf(mix));
  const ground = fine > 0.93;
  const label = name.trim() || "No name yet";

  /** Pours some grams. Says why when it cannot. */
  const pour = useCallback(
    (id: string, wish: number, seconds: number) => {
      const old = now.current;
      const spice = spiceOf(id);
      let slot = old.findIndex((p) => p?.id === id);
      if (slot < 0) slot = old.indexOf(null);
      if (slot < 0) {
        setSay("Five spices is the limit. Take one out first.");
        return false;
      }
      const more = Math.min(wish, TIN.grams - gramsOf(old));
      if (more <= 0) {
        setSay(`The tin is full at ${TIN.grams} g.`);
        return false;
      }
      const has = old[slot]?.grams ?? 0;
      change(old.map((p, i) => (i === slot ? { id, grams: has + more } : p)));
      tray.current?.pour(id, slot, more, seconds);
      setSay(`${spice.name}, ${has + more} g`);
      return true;
    },
    [change],
  );

  const take = (part: Part, less: number) => {
    const gone = Math.min(part.grams, less);
    const left = part.grams - gone;
    change(now.current.map((p) => (p?.id === part.id ? (left ? { ...p, grams: left } : null) : p)));
    tray.current?.take(part.id, gone);
    setSay(left ? `${spiceOf(part.id).name}, ${left} g` : `${spiceOf(part.id).name} taken out`);
  };

  const stopPour = useCallback(() => clearInterval(timer.current), []);
  const startPour = (id: string) => {
    stopPour();
    if (!pour(id, 2, 0.24)) return;
    let wait = 2;
    timer.current = setInterval(() => {
      if (wait-- > 0) return;
      if (!pour(id, 1, 0.12)) stopPour();
    }, 120);
  };

  const startGrind = () => {
    if (gramsOf(now.current) === 0) return setSay("Pour something first.");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return tray.current?.grindAll(now.current);
    setGrinding(true);
    tray.current?.grind(true, now.current);
  };
  const stopGrind = useCallback(() => {
    setGrinding(false);
    tray.current?.grind(false, now.current);
  }, []);

  /* A finger can leave the button anywhere on the page. */
  useEffect(() => {
    const up = () => {
      stopPour();
      stopGrind();
    };
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    addEventListener("blur", up);
    return () => {
      up();
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      removeEventListener("blur", up);
    };
  }, [stopPour, stopGrind]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      basketRoot.current?.querySelector("button")?.focus();
    };
    const away = (e: PointerEvent) =>
      !basketRoot.current?.contains(e.target as Node) && setOpen(false);
    addEventListener("keydown", key);
    addEventListener("pointerdown", away);
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("pointerdown", away);
    };
  }, [open]);

  const start = (i: number) => {
    change(blends[i].mix);
    setName(blends[i].name);
    setSay(blends[i].use);
    tray.current?.swap(blends[i].mix);
  };
  const chosen = blends.findIndex((b) => b.mix === mix);
  const line = look ? `${spiceOf(look).name}. ${spiceOf(look).note}` : say || HINT;

  return (
    <div className={s.page}>
      <header className={s.nav}>
        <p className={s.brand}>Tumble &amp; Clove</p>
        <fieldset className={s.blends}>
          <legend className={s.hidden}>Start from a ready blend</legend>
          {blends.map((b, i) => (
            <button key={b.name} type="button" aria-pressed={i === chosen} onClick={() => start(i)}>
              {b.name}
            </button>
          ))}
        </fieldset>
        <div ref={basketRoot} className={s.basketRoot}>
          <button
            type="button"
            className={s.basketButton}
            aria-expanded={open}
            onClick={() => setOpen((on) => !on)}
          >
            <ShoppingBasket aria-hidden="true" />
            Basket <span>{basket.length}</span>
          </button>
          {open && (
            <section className={s.basket} aria-label="Basket">
              {basket.length === 0 ? (
                <p>Nothing in it yet.</p>
              ) : (
                <>
                  <ul>
                    {basket.map((item) => (
                      <li key={item.key}>
                        <i style={{ background: item.colour }} />
                        <span>
                          <strong>{item.name}</strong>
                          {item.grams} g, {item.how}
                        </span>
                        <b>{pounds(item.pence)}</b>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => setBasket((all) => all.filter((x) => x !== item))}
                        >
                          <X aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p className={s.sum}>
                    Together <b>{pounds(basket.reduce((sum, x) => sum + x.pence, 0))}</b>
                  </p>
                </>
              )}
            </section>
          )}
        </div>
      </header>

      <h1 className={s.title}>Mix your own tin</h1>

      <div className={s.work}>
        <div className={s.tray}>
          <TrayView first={blends[0].mix} handle={tray} onFine={setFine} />
          <button
            type="button"
            className={s.grinder}
            data-on={grinding || undefined}
            style={{ "--fine": fine } as CSSProperties}
            aria-label={ground ? "Ground. Hold to grind again" : "Hold to grind"}
            onPointerDown={(e) => e.button === 0 && startGrind()}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if ((e.key !== " " && e.key !== "Enter") || e.repeat) return;
              e.preventDefault();
              startGrind();
            }}
            onKeyUp={(e) => (e.key === " " || e.key === "Enter") && stopGrind()}
            onBlur={stopGrind}
          >
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle className={s.ring} cx="60" cy="60" r="55" />
              <circle className={s.ringOn} cx="60" cy="60" r="55" pathLength="1" />
              <g className={s.crank}>
                <path d="M60 60 L60 22" />
                <circle cx="60" cy="60" r="9" />
                <circle className={s.knob} cx="60" cy="22" r="12" />
              </g>
            </svg>
            <span>{ground ? "Ground" : "Hold to grind"}</span>
          </button>
        </div>
        <ol className={s.slots}>
          {mix.map((p, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: five fixed places in the tray
            <li key={i} data-empty={!p || undefined}>
              {p ? (
                <>
                  <button
                    type="button"
                    aria-label={`Less ${spiceOf(p.id).name.toLowerCase()}`}
                    onClick={() => take(p, 1)}
                  >
                    <Minus aria-hidden="true" />
                  </button>
                  <span>
                    <strong>{spiceOf(p.id).name}</strong>
                    {p.grams} g
                  </span>
                  <button
                    type="button"
                    aria-label={`More ${spiceOf(p.id).name.toLowerCase()}`}
                    onClick={() => pour(p.id, 1, 0.12)}
                  >
                    <Plus aria-hidden="true" />
                  </button>
                </>
              ) : (
                <span>{mix.indexOf(null) === i ? "Room for one more" : "Empty"}</span>
              )}
            </li>
          ))}
        </ol>
      </div>

      <section className={s.shelf} aria-label="Spices">
        <ul>
          {spices.map((spice) => {
            const used = mix.some((p) => p?.id === spice.id);
            return (
              <li key={spice.id}>
                <button
                  type="button"
                  data-used={used || undefined}
                  aria-label={`Pour ${spice.name.toLowerCase()}. ${spice.note}`}
                  onPointerDown={(e) => e.button === 0 && startPour(spice.id)}
                  onPointerLeave={() => {
                    stopPour();
                    setLook("");
                  }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setLook(spice.id)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && setLook(spice.id)}
                  onBlur={() => setLook("")}
                  onContextMenu={(e) => e.preventDefault()}
                  onClick={(e) => e.detail === 0 && pour(spice.id, 2, 0.24)}
                >
                  <Dish spice={spice} />
                  <span>{spice.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className={s.note}>{line}</p>
      </section>

      <form
        className={s.side}
        onSubmit={(e) => {
          e.preventDefault();
          if (grams === 0) return setSay("Pour something first.");
          setBasket((all) => [
            ...all,
            {
              key: (all[all.length - 1]?.key ?? 0) + 1,
              name: label,
              grams,
              pence: price,
              colour,
              how: ground ? "ground" : "left whole",
            },
          ]);
          setAdded(true);
        }}
      >
        <Tin name={label} colour={colour} grams={grams} />
        <label className={s.name}>
          <span>Name on the label</span>
          <input
            value={name}
            maxLength={14}
            autoComplete="off"
            onKeyDown={(e) => {
              /* Enter is done with the name, not with the shopping. */
              if (e.key !== "Enter") return;
              e.preventDefault();
              e.currentTarget.blur();
            }}
            onChange={(e) => {
              setName(e.target.value);
              setAdded(false);
            }}
          />
        </label>
        <dl className={s.tastes}>
          {tastes.map((t, i) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd style={{ "--much": taste[i] / 10 } as CSSProperties}>
                <span className={s.hidden}>
                  {taste[i].toFixed(1)} of 10{i === 0 && `, ${heatWord(taste[0])}`}
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <button type="submit" className={s.buy} disabled={grams === 0}>
          <span>{added ? "In your basket" : "Add to basket"}</span>
          <b>{pounds(price)}</b>
        </button>
        <p className={s.about}>
          {grams} of {TIN.grams} g, {heatWord(taste[0])}, {ground ? "ground" : "left whole"}
        </p>
      </form>
      <p className={s.hidden} aria-live="polite">
        {added ? `${label} is in your basket` : say}
        {ground && ". Ground"}
      </p>
    </div>
  );
}
