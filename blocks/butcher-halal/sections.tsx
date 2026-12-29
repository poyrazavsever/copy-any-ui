"use client";

import { Check, Plus } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./butcher-halal.module.css";
import { LifeSize } from "./cut-view";
import {
  BREADS,
  DISHES,
  type DishId,
  dishOf,
  EID,
  PACKS,
  packKilos,
  packLoose,
  pounds,
  SPICES,
} from "./data";
import { type Line, useShop } from "./shop";

/** A small add button that answers with a tick. */
function Add({ line, className }: { line: Line; className?: string }) {
  const { add } = useShop();
  const [added, setAdded] = useState(0);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className={className ?? s.add}
      aria-label={`Add ${line.name}, ${pounds(line.pence)}`}
      onClick={() => {
        add(line);
        setAdded((n) => n + 1);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setAdded(0), 1400);
      }}
    >
      {added ? <Check size={20} aria-hidden="true" /> : <Plus size={20} aria-hidden="true" />}
    </button>
  );
}

export function Sizes() {
  const { cm, setCm } = useShop();
  return (
    <section className={s.sizes} id="sizes" aria-labelledby="sizes-title">
      <div className={s.sizesHead}>
        <h2 id="sizes-title">Drawn life size</h2>
        <div className={s.calibrate}>
          <div className={s.card} aria-hidden="true">
            <i />
          </div>
          <label>
            <span>
              Screens differ. Hold a bank card against this outline and slide until they match.
            </span>
            <input
              type="range"
              min={28}
              max={72}
              step={0.2}
              value={cm}
              aria-valuetext={`One centimetre is ${cm} pixels`}
              onChange={(event) => setCm(Number(event.target.value))}
            />
          </label>
        </div>
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the row scrolls sideways on small screens */}
      <section className={s.sizeRow} tabIndex={0} aria-label="One piece for each dish, life size">
        <ul>
          {DISHES.map((dish) => (
            <li key={dish.id}>
              <LifeSize dish={dish.id} />
              <b>{dish.cm} cm</b>
              <span>{dish.label}</span>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}

export function Packs() {
  return (
    <section className={s.packs} id="packs" aria-labelledby="packs-title">
      <div className={s.packsHead}>
        <h2 id="packs-title">Freezer packs</h2>
        <p>In flat 500 g bags that stack like books, each marked with the cut and the day.</p>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Pack</th>
            <th scope="col">Inside</th>
            <th scope="col">Weight</th>
            <th scope="col">Loose</th>
            <th scope="col">Pack</th>
            <th scope="col">
              <span className={s.hidden}>Add</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {PACKS.map((pack) => (
            <tr key={pack.id}>
              <th scope="row">{pack.name}</th>
              <td className={s.inside}>
                {pack.inside.map((part) => `${part.kilos} kg ${part.text}`).join("; ")}
              </td>
              <td className={s.kilos}>{packKilos(pack)} kg</td>
              <td className={s.loose}>
                <s>{pounds(packLoose(pack))}</s>
              </td>
              <td className={s.packPrice}>{pounds(pack.pence)}</td>
              <td className={s.packAdd}>
                <Add
                  line={{
                    id: `pack-${pack.id}`,
                    name: pack.name,
                    note: `Freezer pack, ${packKilos(pack)} kg`,
                    pence: pack.pence,
                  }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const EID_CUTS: DishId[] = ["biryani", "tagine", "roast", "chops"];

export function Eid() {
  const [share, setShare] = useState(EID.shares[0]);
  const [cuts, setCuts] = useState<DishId[]>(["biryani", "roast"]);
  const [done, setDone] = useState<string | null>(null);
  const price = share.kilos * EID.perKilo;

  return (
    <section className={s.eid} id="eid" aria-labelledby="eid-title">
      <div className={s.eidText}>
        <h2 id="eid-title">Eid orders</h2>
        <p>
          A whole lamb or half of one, cut for the dishes you plan, bagged and labelled by dish. The
          days follow the moon, so we fix them when Eid is confirmed and call everyone on the list.
        </p>
        <dl>
          {EID.dates.map(({ name, day }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd data-open={!day}>{day ?? "Date to follow"}</dd>
            </div>
          ))}
        </dl>
      </div>
      {done ? (
        <div className={s.eidForm} role="status">
          <h3>You are on the list</h3>
          <p>{done}</p>
          <button type="button" className={s.outline} onClick={() => setDone(null)}>
            Change the order
          </button>
        </div>
      ) : (
        <form
          className={s.eidForm}
          onSubmit={(event) => {
            event.preventDefault();
            const name = String(new FormData(event.currentTarget).get("eid-name")).trim();
            const dishes = cuts.map((id) => dishOf(id).label.toLowerCase());
            setDone(
              `${name}, we noted a ${share.name.toLowerCase()}, ${dishes.length ? `cut for ${dishes.join(", ")}` : "left in large joints"}. We call you with the dates before taking the ${pounds(EID.deposit)} deposit.`,
            );
          }}
        >
          <fieldset className={s.shares}>
            <legend>How much</legend>
            {EID.shares.map((item) => (
              <label key={item.id}>
                <input
                  type="radio"
                  name="share"
                  checked={item.id === share.id}
                  onChange={() => setShare(item)}
                />
                <span>
                  <b>{item.name}</b>
                  about {item.kilos} kg
                </span>
              </label>
            ))}
          </fieldset>
          <fieldset className={s.eidCuts}>
            <legend>Cut it for</legend>
            {EID_CUTS.map((id) => (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={cuts.includes(id)}
                  onChange={() =>
                    setCuts((now) =>
                      now.includes(id) ? now.filter((item) => item !== id) : [...now, id],
                    )
                  }
                />
                <span>{dishOf(id).label}</span>
              </label>
            ))}
          </fieldset>
          <div className={s.two}>
            <label className={s.field}>
              Name
              <input name="eid-name" required autoComplete="name" />
            </label>
            <label className={s.field}>
              Phone
              <input name="eid-phone" type="tel" required autoComplete="tel" />
            </label>
          </div>
          <div className={s.eidSum}>
            <p>
              <b>{pounds(price)}</b>
              <span>
                about, at {pounds(EID.perKilo)} a kilo. {pounds(EID.deposit)} deposit.
              </span>
            </p>
            <button type="submit" className={s.solid}>
              Put me on the list
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export function Corner() {
  return (
    <section className={s.corner} id="grocery" aria-labelledby="corner-title">
      <ul className={s.tray} aria-label="Spices, 100 g">
        {SPICES.map((spice, i) => (
          <li
            key={spice.id}
            style={
              { "--heap": spice.heap, "--light": spice.light, "--ink": spice.ink } as CSSProperties
            }
          >
            <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <path
                fill="var(--light)"
                transform={`rotate(${i * 7 - 16} 100 100)`}
                d="M-40 118C10 60 60 34 108 40C156 46 200 84 250 130C190 108 150 92 112 94C64 96 20 108 -40 118Z"
              />
            </svg>
            <p>
              <b>{spice.name}</b>
              <span>{pounds(spice.pence)}</span>
            </p>
            <Add
              className={s.trayAdd}
              line={{
                id: `spice-${spice.id}`,
                name: spice.name,
                note: "100 g, ground",
                pence: spice.pence,
              }}
            />
          </li>
        ))}
      </ul>
      <div className={s.breads}>
        <h2 id="corner-title">Spice and flatbread corner</h2>
        <p>Spices by the 100 g, scooped from the tray. Bread comes warm at ten.</p>
        <ul>
          {BREADS.map((bread) => (
            <li key={bread.id}>
              <div>
                <b>{bread.name}</b>
                <span>{bread.note}</span>
              </div>
              <b className={s.sum}>{pounds(bread.pence)}</b>
              <Add
                line={{
                  id: `bread-${bread.id}`,
                  name: bread.name,
                  note: bread.note,
                  pence: bread.pence,
                }}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
