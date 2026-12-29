"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import s from "./kids-shoes.module.css";
import { ShoeArt } from "./shoe-art";
import {
  CLOSURES,
  type Closure,
  SEASONS,
  type Season,
  SHOES,
  type Shoe,
  type ShoeId,
} from "./shoes";
import { SIZES } from "./sizes";
import { useShop } from "./state";

function Detail({ shoe }: { shoe: Shoe }) {
  const { size: measured, only, held, toggle } = useShop();
  const wish = only ?? measured.eu;
  const [colour, setColour] = useState(0);
  const [size, setSize] = useState<number | null>(
    wish >= shoe.from && wish <= shoe.to ? wish : null,
  );
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }, []);

  const key = `${shoe.id}-${colour}-${size}`;
  const isHeld = held.some((x) => x.key === key);
  const now = shoe.colours[colour];
  return (
    <section className={s.detail} ref={box} id={`detail-${shoe.id}`} aria-label={shoe.name}>
      <ShoeArt
        id={shoe.id}
        colour={now}
        className={s.detailArt}
        label={`${shoe.name} in ${now.name.toLowerCase()}`}
      />
      <div className={s.detailText}>
        <p className={s.note}>{shoe.note}</p>
        <fieldset className={s.swatches}>
          <legend>
            Colour: <b>{now.name}</b>
          </legend>
          {shoe.colours.map((c, i) => (
            <label key={c.name}>
              <input
                type="radio"
                name={`colour-${shoe.id}`}
                checked={i === colour}
                onChange={() => setColour(i)}
                aria-label={c.name}
              />
              <span style={{ background: c.main }} />
            </label>
          ))}
        </fieldset>
        <fieldset className={s.sizes}>
          <legend>
            EU size: <b>{size ?? "pick one"}</b>
          </legend>
          {SIZES.filter((x) => x.eu >= shoe.from && x.eu <= shoe.to).map((x) => (
            <label key={x.eu}>
              <input
                type="radio"
                name={`size-${shoe.id}`}
                checked={size === x.eu}
                onChange={() => setSize(x.eu)}
              />
              <span>{x.eu}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.holdRow}>
          <button
            type="button"
            className={s.tomato}
            disabled={size === null}
            onClick={() =>
              size !== null && toggle({ key, id: shoe.id, colour, size, price: shoe.price })
            }
          >
            {size === null ? "Pick a size first" : isHeld ? "Let it go" : `Hold a pair in ${size}`}
          </button>
          <p role="status">
            {isHeld ? (
              <>
                On hold for three days. <a href="#visit">See your pairs</a>
              </>
            ) : (
              "Free, for three days. You pay in the shop."
            )}
          </p>
        </div>
      </div>
    </section>
  );
}

export function Shelf() {
  const { only, setOnly } = useShop();
  const [season, setSeason] = useState<Season | "any">("any");
  const [closure, setClosure] = useState<Closure | "any">("any");
  const [open, setOpen] = useState<ShoeId | null>(null);

  const list = SHOES.filter(
    (x) =>
      (season === "any" || x.season === season) &&
      (closure === "any" || x.closure === closure) &&
      (only === null || (only >= x.from && only <= x.to)),
  );

  return (
    <section className={s.shelf} id="shoes" aria-labelledby="shoes-title">
      <h2 id="shoes-title">Twelve shoes. We know them all.</h2>
      <div className={s.sentence}>
        <label>
          <span>Shoes for</span>
          <select
            value={season}
            aria-label="Season"
            onChange={(e) => setSeason(e.target.value as Season | "any")}
          >
            <option value="any">any season</option>
            {SEASONS.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          <span>with</span>
          <select
            value={closure}
            aria-label="Closure"
            onChange={(e) => setClosure(e.target.value as Closure | "any")}
          >
            <option value="any">any closure</option>
            {CLOSURES.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          <span>in</span>
          <select
            value={only ?? "any"}
            aria-label="Size"
            onChange={(e) => setOnly(e.target.value === "any" ? null : Number(e.target.value))}
          >
            <option value="any">any size</option>
            {SIZES.map((x) => (
              <option key={x.eu} value={x.eu}>
                EU {x.eu}
              </option>
            ))}
          </select>
        </label>
        <p role="status">{list.length === 1 ? "1 shoe" : `${list.length} shoes`}</p>
      </div>

      {list.length ? (
        <div className={s.rack}>
          {list.map((shoe) => (
            <Fragment key={shoe.id}>
              <button
                type="button"
                className={s.item}
                aria-expanded={open === shoe.id}
                aria-controls={open === shoe.id ? `detail-${shoe.id}` : undefined}
                onClick={() => setOpen(open === shoe.id ? null : shoe.id)}
              >
                <ShoeArt id={shoe.id} colour={shoe.colours[0]} />
                <span className={s.tag}>
                  <b>{shoe.name}</b>
                  <b>£{shoe.price}</b>
                  <span>{shoe.what}</span>
                  <span>
                    {shoe.from} to {shoe.to}
                  </span>
                </span>
              </button>
              {open === shoe.id && <Detail shoe={shoe} />}
            </Fragment>
          ))}
        </div>
      ) : (
        <div className={s.none}>
          <p>Nothing on the shelf fits all three. Loosen one, or start again.</p>
          <button
            type="button"
            className={s.solid}
            onClick={() => {
              setSeason("any");
              setClosure("any");
              setOnly(null);
            }}
          >
            Show all twelve
          </button>
        </div>
      )}
    </section>
  );
}
