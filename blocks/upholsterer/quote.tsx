"use client";

import { Minus, Plus } from "lucide-react";
import type { CSSProperties } from "react";
import { FABRICS, FILLINGS, MAX_METRES, MIN_METRES, PIECES, pounds, VAN } from "./data";
import { Cloth } from "./fabrics";
import { useShop } from "./shop";
import s from "./upholsterer.module.css";

const TICKS = Array.from({ length: MAX_METRES }, (_, i) => i + 1);

export function Quote() {
  const shop = useShop();
  const { fabric, piece, metres, setMetres, filling, sum } = shop;
  const step = (by: number) => setMetres(Math.min(MAX_METRES, Math.max(MIN_METRES, metres + by)));

  return (
    <section className={s.quote} id="quote" aria-labelledby="quote-title">
      <div className={s.quoteHead}>
        <h2 id="quote-title">Priced by the metre</h2>
        <div className={s.stepper}>
          <button type="button" onClick={() => step(-0.5)} disabled={metres <= MIN_METRES}>
            <Minus aria-hidden="true" />
            <span className={s.hidden}>Half a metre less</span>
          </button>
          <output aria-live="polite">{metres} m</output>
          <button type="button" onClick={() => step(0.5)} disabled={metres >= MAX_METRES}>
            <Plus aria-hidden="true" />
            <span className={s.hidden}>Half a metre more</span>
          </button>
        </div>
      </div>

      <div className={s.bolt} aria-hidden="true">
        <div
          className={s.boltCloth}
          style={{ "--cut": `${(100 * metres) / MAX_METRES}%` } as CSSProperties}
        >
          <Cloth fabric={fabric} />
        </div>
        <ol>
          {TICKS.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ol>
      </div>

      <div className={s.quoteBody}>
        <fieldset className={s.pieces}>
          <legend>What is it?</legend>
          {PIECES.map((p) => (
            <label key={p.id}>
              <input
                type="radio"
                name="piece"
                value={p.id}
                checked={p.id === piece.id}
                onChange={() => shop.setPiece(p.id)}
              />
              <b>{p.name}</b>
              <span>{p.metres} m</span>
              <span>{pounds(p.work)} work</span>
            </label>
          ))}
        </fieldset>

        <div className={s.choices}>
          <label className={s.field}>
            Cloth
            <select value={fabric.id} onChange={(e) => shop.setFabric(e.target.value)}>
              {FABRICS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.full}, {pounds(f.price)} a metre
                </option>
              ))}
            </select>
          </label>
          <fieldset className={s.fillings}>
            <legend>Filling</legend>
            {FILLINGS.map((f) => (
              <label key={f.id}>
                <input
                  type="radio"
                  name="filling"
                  value={f.id}
                  checked={f.id === filling}
                  onChange={() => shop.setFilling(f.id)}
                />
                <span>{f.name}</span>
                <span>{f.id === "keep" ? "£0" : pounds(piece[f.id])}</span>
              </label>
            ))}
          </fieldset>
          <p className={s.note}>
            Metres are for cloth 140 cm wide, with enough to match a stripe or a check.
          </p>
        </div>

        <div className={s.bill}>
          <dl>
            <div>
              <dt>
                {metres} m at {pounds(fabric.price)}
              </dt>
              <dd>{pounds(sum.cloth)}</dd>
            </div>
            <div>
              <dt>Work</dt>
              <dd>{pounds(piece.work)}</dd>
            </div>
            <div>
              <dt>Filling</dt>
              <dd>{pounds(sum.stuffing)}</dd>
            </div>
            <div>
              <dt>Van, there and back</dt>
              <dd>{pounds(VAN)}</dd>
            </div>
            <div className={s.total}>
              <dt>{piece.name}</dt>
              <dd aria-live="polite">{pounds(sum.total)}</dd>
            </div>
          </dl>
          <a className={s.button} href="#van">
            Choose a van day
          </a>
          <p className={s.note}>
            VAT included. We confirm the price once we have seen the frame, before any work starts.
          </p>
        </div>
      </div>
    </section>
  );
}
