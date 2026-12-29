"use client";

import { useState } from "react";
import { useFloor } from "./floor-context";
import s from "./tile-showroom.module.css";
import { BOX_KG, CARRY_PENCE, deliveryPence, KERB_PENCE, pounds } from "./tiles";

type Way = "kerb" | "room";

const PER_ROW = 7;

/** Street on the left, house cut open on the right, one pallet with the real number of boxes. */
function Street({ way }: { way: Way }) {
  const { sum, tile } = useFloor();
  const spots = Array.from({ length: sum.boxes }, (_, i) => ({
    col: i % PER_ROW,
    row: Math.floor(i / PER_ROW),
  }));
  return (
    <svg
      className={s.street}
      viewBox="0 0 1000 360"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label={
        way === "kerb"
          ? `${sum.boxes} boxes on a pallet at the kerb, in front of the house`
          : `${sum.boxes} boxes stacked inside the room`
      }
    >
      {/* ground: road, kerb, pavement and floor */}
      <path className={s.road} d="M-900 316H226V360H-900Z" />
      <path className={s.kerb} d="M226 300H1900V360H226Z" />
      <path className={s.kerbEdge} d="M226 300H246V360H226Z" />
      {/* the van, seen from the side with its back to the pavement */}
      <path className={s.van} d="M-160 96H176V286H-160Z" />
      <path className={s.vanEdge} d="M168 96H176V286H168Z" />
      <path className={s.vanEdge} d="M176 282H222V288H176Z" />
      <circle className={s.wheel} cx="92" cy="288" r="28" />
      <circle className={s.hub} cx="92" cy="288" r="11" />
      {/* the house, cut open: room, wall over the door, roof slab */}
      <path className={s.room} d="M560 72H1900V300H560Z" />
      <path className={s.wall} d="M540 -200H1900V72H560V128H540Z" />
      <path className={s.floor} d="M540 294H1900V300H540Z" />
      <path className={s.window} d="M842 118H962V214H842Z" />
      <path className={s.windowBar} d="M900 118V214" />
      <g className={s.pallet} data-way={way}>
        <path
          className={s.wood}
          d="M0 283H176V288H0ZM4 288H20V294H4ZM80 288H96V294H80ZM156 288H172V294H156Z"
        />
        {spots.map(({ col, row }) => (
          <g key={`${col}-${row}`} transform={`translate(${4 + col * 24} ${259 - row * 24})`}>
            <rect className={s.carton} width="23" height="23" />
            <rect width="23" height="6" y="9" fill={tile.colour} />
          </g>
        ))}
      </g>
    </svg>
  );
}

export function Delivery() {
  const { sum, tile, pattern } = useFloor();
  const [way, setWay] = useState<Way>("kerb");
  const [held, setHeld] = useState<{ name: string; key: string } | null>(null);
  const carriage = deliveryPence(way, sum.boxes);
  const boxes = sum.boxes === 1 ? "1 box" : `${sum.boxes} boxes`;
  const key = `${tile.id} ${pattern} ${sum.boxes} ${way}`;

  return (
    <section className={s.delivery} id="delivery" aria-labelledby="delivery-title">
      <Street way={way} />
      <div className={s.deliveryBody}>
        <div className={s.ways}>
          <h2 id="delivery-title">To the kerb, or into the room</h2>
          <p>
            Your {boxes} weigh {(sum.boxes * BOX_KG).toLocaleString("en-GB")} kg. We drive on
            Tuesdays and Fridays, up to 25 miles from the shop.
          </p>
          <fieldset>
            <legend className={s.hidden}>Delivery</legend>
            <label>
              <input
                type="radio"
                name="way"
                checked={way === "kerb"}
                onChange={() => setWay("kerb")}
              />
              <span>
                <b>To the kerb</b>
                On a pallet, by your front gate
              </span>
              <i>{pounds(KERB_PENCE)}</i>
            </label>
            <label>
              <input
                type="radio"
                name="way"
                checked={way === "room"}
                onChange={() => setWay("room")}
              />
              <span>
                <b>Into the room</b>
                Carried in, ground floor, {pounds(CARRY_PENCE)} a box more
              </span>
              <i>{pounds(deliveryPence("room", sum.boxes))}</i>
            </label>
          </fieldset>
        </div>

        <div className={s.bill}>
          <dl>
            {sum.lines.map((l) => (
              <div key={l.tile.id}>
                <dt>
                  {l.tile.name}, {l.boxes} × {pounds(l.boxPence)}
                </dt>
                <dd>{pounds(l.pence)}</dd>
              </div>
            ))}
            <div>
              <dt>{way === "kerb" ? "Delivery to the kerb" : "Delivery into the room"}</dt>
              <dd>{pounds(carriage)}</dd>
            </div>
            <div className={s.billTotal}>
              <dt>Total with VAT</dt>
              <dd>{pounds(sum.pence + carriage)}</dd>
            </div>
          </dl>
          <form
            className={s.form}
            onSubmit={(e) => {
              e.preventDefault();
              const name = String(new FormData(e.currentTarget).get("name")).trim();
              setHeld({ name, key });
            }}
          >
            <label>
              Name
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" autoComplete="tel" required />
            </label>
            <button type="submit" className={s.button}>
              Hold {boxes} for 48 hours
            </button>
            <p role="status" className={s.status}>
              {held?.key === key
                ? `Done, ${held.name}. We ring you to agree the day. You pay nothing until then.`
                : "Nothing to pay now. Unopened boxes come back within 30 days for a full refund."}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
