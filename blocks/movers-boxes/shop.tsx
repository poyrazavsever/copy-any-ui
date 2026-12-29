"use client";

import { Minus, Plus } from "lucide-react";
import { GoodsArt } from "./art";
import { BUNDLE_FROM, basketSums, bundleFor, EMPTY_BASKET, PRODUCTS, type ProductId } from "./load";
import s from "./movers-boxes.module.css";
import { useMove } from "./store";

const money = (n: number) => `£${n.toFixed(2)}`;

export function Shop() {
  const { load, basket, setBasket } = useMove();
  const need = Math.max(BUNDLE_FROM, load.boxes);
  const bundle = bundleFor(need);
  const price = basketSums(bundle);
  const sums = basketSums(basket);
  const inBasket = PRODUCTS.every((p) => basket[p.id] >= bundle[p.id]);
  const set = (id: ProductId, n: number) =>
    setBasket({ ...basket, [id]: Math.min(99, Math.max(0, n)) });

  return (
    <section className={s.shop} id="boxes" aria-labelledby="shop-title">
      <div className={s.shopHead}>
        <h2 id="shop-title">Packing it yourself?</h2>
        <p>
          Then you only need the boxes. We drop them off free in Hoxley Bridge, and buy back every
          whole one for 50p.
        </p>
      </div>

      <ul className={s.shelf}>
        {PRODUCTS.map((p) => (
          <li key={p.id}>
            <div className={s.stand}>
              <GoodsArt id={p.id} className={s.goods} />
            </div>
            <h3>{p.name}</h3>
            <p>{p.note}</p>
            <div className={s.buy}>
              <b>{money(p.price)}</b>
              <span className={s.stepper}>
                <button
                  type="button"
                  aria-label={`One less: ${p.name}`}
                  disabled={!basket[p.id]}
                  onClick={() => set(p.id, basket[p.id] - 1)}
                >
                  <Minus size={18} aria-hidden="true" />
                </button>
                <output aria-label={`${p.name}, count`}>{basket[p.id]}</output>
                <button
                  type="button"
                  aria-label={`One more: ${p.name}`}
                  onClick={() => set(p.id, basket[p.id] + 1)}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </span>
            </div>
          </li>
        ))}
      </ul>

      <div className={s.bundle}>
        <div>
          <h3>
            {load.boxes >= BUNDLE_FROM
              ? `The bundle for your ${load.boxes} boxes`
              : `The small bundle, ${need} boxes`}
          </h3>
          <p>
            {bundle.everyday} everyday boxes, {bundle.book} book boxes, {bundle.paper}{" "}
            {bundle.paper === 1 ? "pack" : "packs"} of paper, {bundle.tape}{" "}
            {bundle.tape === 1 ? "roll" : "rolls"} of tape. From ten boxes on, everything is 15%
            less.
          </p>
        </div>
        <p className={s.bundlePrice}>
          <b>{money(price.total)}</b>
          <s>
            <span className={s.srOnly}>instead of </span>
            {money(price.full)}
          </s>
        </p>
        <button
          type="button"
          className={s.solid}
          disabled={inBasket}
          onClick={() => setBasket({ ...bundle, robe: basket.robe })}
        >
          {inBasket ? "In your basket" : "Take the bundle"}
        </button>
      </div>

      <div className={s.basket} aria-live="polite">
        {sums.full > 0 ? (
          <>
            <p>
              Your basket: <b>{money(sums.total)}</b>
              {sums.off > 0 && `, ${money(sums.off)} saved`}. It goes along with your request.
            </p>
            <button type="button" onClick={() => setBasket(EMPTY_BASKET)}>
              Empty it
            </button>
          </>
        ) : (
          <p>Your basket is empty. One box is fine too, there is no minimum.</p>
        )}
      </div>
    </section>
  );
}
