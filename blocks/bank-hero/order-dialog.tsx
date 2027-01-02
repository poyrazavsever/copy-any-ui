"use client";

import { X } from "lucide-react";
import { type Ref, useState } from "react";
import styles from "./bank-hero.module.css";
import type { Card } from "./cards";

type Props = { ref: Ref<HTMLDialogElement>; card: Card };

export function OrderDialog({ ref, card }: Props) {
  const [sentTo, setSentTo] = useState("");
  const fee = card.facts[0];

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      data-card={card.id}
      aria-labelledby="order-title"
      onClose={() => setSentTo("")}
    >
      <form method="dialog" className={styles.closeForm}>
        <button type="submit" className={styles.close} aria-label="Close">
          <X aria-hidden="true" size={22} strokeWidth={2} />
        </button>
      </form>
      <h2 id="order-title" className={styles.orderTitle}>
        {sentTo ? "Check your email" : `Order the ${card.name} card`}
      </h2>
      <div aria-live="polite">
        {sentTo && (
          <p className={styles.orderText}>
            The next step is on its way to <strong>{sentTo}</strong>. Nothing is ordered until you
            confirm it there.
          </p>
        )}
      </div>
      {!sentTo && (
        <>
          <p className={styles.orderText}>
            {fee.figure} {fee.note}. We send you a link to open the account and check who you are.
          </p>
          <form
            className={styles.orderForm}
            onSubmit={(e) => {
              e.preventDefault();
              setSentTo(String(new FormData(e.currentTarget).get("email")));
            }}
          >
            <label htmlFor="order-email">Your email</label>
            <input
              id="order-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@home.example"
              required
            />
            <button type="submit" className={styles.button}>
              Send the link
            </button>
          </form>
        </>
      )}
    </dialog>
  );
}
