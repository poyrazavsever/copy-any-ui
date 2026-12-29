"use client";

import { X } from "lucide-react";
import s from "./kids-shoes.module.css";
import { shoeById } from "./shoes";
import { useShop } from "./state";

export function HoldLink() {
  const { held } = useShop();
  return (
    <a className={s.holdLink} href="#visit">
      On hold <b>{held.length}</b>
    </a>
  );
}

export function OnHold() {
  const { held, toggle } = useShop();
  const total = held.reduce((sum, x) => sum + x.price, 0);
  if (!held.length) {
    return <p>Nothing on hold yet. Pick a pair above and it waits here for three days.</p>;
  }
  return (
    <div className={s.holding}>
      <ul>
        {held.map((x) => {
          const shoe = shoeById(x.id);
          return (
            <li key={x.key}>
              <span>
                {shoe.name}, {shoe.colours[x.colour].name.toLowerCase()}, EU {x.size}
                {x.key.startsWith("used") && ", hand-me-down"}
              </span>
              <b>£{x.price}</b>
              <button type="button" aria-label={`Let ${shoe.name} go`} onClick={() => toggle(x)}>
                <X aria-hidden="true" size={18} strokeWidth={2.5} />
              </button>
            </li>
          );
        })}
      </ul>
      <p>
        £{total} for {held.length === 1 ? "one pair" : `${held.length} pairs`}, paid in the shop if
        they fit.
      </p>
    </div>
  );
}
