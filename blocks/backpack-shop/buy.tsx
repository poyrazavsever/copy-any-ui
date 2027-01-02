"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import s from "./backpack-shop.module.css";
import { Bag } from "./bag";
import { BAG_PRICE, CLOTHS, pounds, SIZES } from "./data";
import { ClothPicker, useShop } from "./shop";

export function Buy() {
  const { cloth, size, setSize, add } = useShop();
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState("");
  const clothName = CLOTHS.find((c) => c.id === cloth)?.name ?? "";

  return (
    <section className={s.buy} id="buy" aria-labelledby="buy-title">
      <div className={s.buyBag}>
        <Bag title={`The Bramlow 32 in ${clothName.toLowerCase()}`} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          add({
            id: `bag-${cloth}-${size}`,
            name: "Bramlow 32",
            detail: `${clothName}, size ${size}`,
            price: BAG_PRICE,
            qty,
          });
          setDone(
            `${qty === 1 ? "One bag" : `${qty} bags`} in ${clothName.toLowerCase()}, size ${size}, in your basket.`,
          );
          setQty(1);
        }}
      >
        <div className={s.buyHead}>
          <h2 id="buy-title">Bramlow 32</h2>
          <p>{pounds(BAG_PRICE)}</p>
        </div>
        <ClothPicker name="buy-cloth" />
        <fieldset className={s.sizes}>
          <legend>Size, by back length</legend>
          {SIZES.map((x) => (
            <label key={x.id}>
              <input
                type="radio"
                name="buy-size"
                checked={size === x.id}
                onChange={() => setSize(x.id)}
              />
              <span>
                <b>{x.id}</b>
                {x.from} to {x.to} cm
              </span>
            </label>
          ))}
        </fieldset>
        <div className={s.buyRow}>
          <div className={s.stepper}>
            <button
              type="button"
              aria-label="One bag less"
              disabled={qty === 1}
              onClick={() => setQty(qty - 1)}
            >
              <Minus size={18} aria-hidden="true" />
            </button>
            <output aria-label="Bags">{qty}</output>
            <button
              type="button"
              aria-label="One bag more"
              disabled={qty === 5}
              onClick={() => setQty(qty + 1)}
            >
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>
          <button type="submit" className={s.button}>
            Add to basket, {pounds(BAG_PRICE * qty)}
          </button>
        </div>
        <p className={s.small} role="status">
          {done ||
            "Posted free within two working days. Send it back within 60 days if it is not right."}
        </p>
      </form>
    </section>
  );
}
