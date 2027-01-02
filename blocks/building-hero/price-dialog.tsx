"use client";

import { X } from "lucide-react";
import { type Ref, useState } from "react";
import styles from "./building-hero.module.css";
import { firm, type Job } from "./jobs";

type Props = { ref: Ref<HTMLDialogElement>; job: Job };

export function PriceDialog({ ref, job }: Props) {
  const [sent, setSent] = useState<{ name: string; phone: string }>();

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="price-title"
      onClose={() => setSent(undefined)}
    >
      <form method="dialog" className={styles.closeForm}>
        <button type="submit" className={styles.close} aria-label="Close">
          <X aria-hidden="true" size={24} />
        </button>
      </form>

      <h2 id="price-title" className={styles.dialogTitle}>
        {job.ask}
      </h2>

      <div role="status">
        {sent && (
          <p className={styles.dialogText}>
            Thank you, {sent.name}. We will ring {sent.phone} to agree a day to come and measure.
          </p>
        )}
      </div>

      {!sent && (
        <>
          <p className={styles.dialogText}>
            The usual price is {job.price}. Yours comes in writing, after we have seen the place.
          </p>
          <form
            className={styles.form}
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              setSent({ name: String(data.get("name")), phone: String(data.get("phone")) });
            }}
          >
            <label htmlFor="price-name">Your name</label>
            <input id="price-name" name="name" autoComplete="name" required />
            <label htmlFor="price-phone">Phone</label>
            <input id="price-phone" name="phone" type="tel" autoComplete="tel" required />
            <label htmlFor="price-postcode">Postcode of the job</label>
            <input id="price-postcode" name="postcode" autoComplete="postal-code" required />
            <button type="submit" className={styles.button}>
              Ask for a visit
            </button>
          </form>
          <p className={styles.dialogText}>
            Or ring <a href={firm.tel}>{firm.phone}</a>.
          </p>
        </>
      )}
    </dialog>
  );
}
