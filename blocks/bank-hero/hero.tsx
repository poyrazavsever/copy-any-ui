"use client";

import { useRef, useState } from "react";
import styles from "./bank-hero.module.css";
import { CardFan } from "./card-fan";
import { cards, firstPick } from "./cards";
import { OrderDialog } from "./order-dialog";
import { firstFan, pickFrom } from "./poses";

export function Hero() {
  const [fan, setFan] = useState(firstFan);
  const dialog = useRef<HTMLDialogElement>(null);
  const picked = cards.find((card) => card.id === fan.pile[0]) ?? cards[0];

  return (
    <main id="top" className={styles.main}>
      <h1 className={styles.title}>
        <span>Three cards.</span> <span>Plainly priced.</span>
      </h1>

      <div id="cards" className={styles.choice}>
        <CardFan fan={fan} />

        <fieldset className={styles.picker}>
          <legend className={styles.hidden}>Pick a card</legend>
          {cards.map((card) => (
            <label key={card.id} className={styles.option} data-card={card.id}>
              <input
                id={`card-${card.id}`}
                type="radio"
                name="bank-card"
                value={card.id}
                defaultChecked={card.id === firstPick}
                aria-labelledby={`name-${card.id}`}
                onChange={() => setFan((now) => pickFrom(now, card.id))}
              />
              <span id={`name-${card.id}`}>{card.name}</span>
            </label>
          ))}
        </fieldset>

        <div aria-live="polite" className={styles.sheet}>
          <p className={styles.about}>{picked.about}</p>
          <dl className={styles.facts}>
            {picked.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd className={styles.figure}>{fact.figure}</dd>
                <dd>{fact.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className={styles.action}>
        <p>
          Every account comes with one card. Change to another whenever you like and pay its fee
          from the next month.
        </p>
        <button type="button" className={styles.button} onClick={() => dialog.current?.showModal()}>
          Order the {picked.name} card
        </button>
      </div>

      <OrderDialog ref={dialog} card={picked} />
    </main>
  );
}
