import type { CSSProperties, RefObject } from "react";
import { Art } from "./art";
import s from "./gift-voucher.module.css";
import { goodFor, lastDay, type Order, SHOP } from "./shop";

type Props = { order: Order; sealed: boolean; scene: RefObject<HTMLDivElement | null> };

export function Voucher({ order, sealed, scene }: Props) {
  const gift = goodFor(order);
  const to = order.to.trim() || "you";
  const from = order.from.trim();
  // the longest words that still fit the width of the paper
  const size = { "--fit": Math.min(23, 186 / gift.length).toFixed(2) } as CSSProperties;

  return (
    <div className={s.scene} ref={scene} data-design={order.design}>
      <div className={s.rig} data-part="rig">
        <div className={s.pouch} data-part="pouch" aria-hidden="true">
          <div className={s.lining} />
          <div className={s.flap} data-part="flapUp" data-open="">
            <svg viewBox="0 0 540 180" aria-hidden="true">
              <path d="M0 0H540L286 172Q270 183 254 172Z" />
            </svg>
          </div>
        </div>

        <div className={s.ground} data-part="ground" aria-hidden="true" />
        {/* biome-ignore lint/a11y/useSemanticElements: a voucher is a group of facts, not a fieldset */}
        <div
          className={s.card}
          data-part="card"
          role="group"
          aria-label="Your voucher"
          aria-hidden={sealed || undefined}
        >
          <div className={s.middle}>
            <p className={s.gift} style={size}>
              <span>Good for</span> <b>{gift}</b>
            </p>
            <span className={s.shade} data-part="shade" />
          </div>
          <div className={s.foot} data-part="foot">
            <div className={s.sheet}>
              <p className={s.names}>
                <b>For {to}</b>
                {from && <span>from {from}</span>}
              </p>
              <p className={s.message}>{order.message}</p>
              <p className={s.small}>
                <span>
                  <b>{SHOP.name}</b>
                  <br />
                  {SHOP.address}
                </span>
                <span>
                  <b>{SHOP.code}</b>
                  <br />
                  Until {lastDay(order.date)}
                </span>
              </p>
            </div>
            <div className={s.back} aria-hidden="true" />
          </div>
          <div className={s.head} data-part="head" aria-hidden="true">
            <div className={s.picture}>
              <Art design={order.design} />
            </div>
            <div className={s.back} data-outside="">
              <span>{to}</span>
            </div>
          </div>
        </div>

        <div className={s.pouch} data-part="pouch" aria-hidden="true">
          <svg className={s.pocket} viewBox="0 0 540 280" aria-hidden="true">
            <path className={s.sides} d="M0 0 270 168 540 0V280H0Z" />
            <path className={s.seam} d="M0 280 254 128Q270 118 286 128L540 280Z" />
          </svg>
          <div className={s.flap} data-part="flapDown">
            <svg viewBox="0 0 540 180" aria-hidden="true">
              <path d="M0 0H540L286 172Q270 183 254 172Z" />
            </svg>
          </div>
        </div>
      </div>

      <div className={s.front} data-part="front" aria-hidden="true">
        <span className={s.address}>{to}</span>
        <span className={s.stamp}>
          <Art design={order.design} />
        </span>
        <span className={s.sender}>{from ? `From ${from}` : SHOP.name}</span>
      </div>
    </div>
  );
}
