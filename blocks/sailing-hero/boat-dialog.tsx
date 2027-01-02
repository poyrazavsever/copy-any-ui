"use client";

import { X } from "lucide-react";
import { type Ref, useState } from "react";
import { type Offer, phone, pounds, type Search, weeks } from "./fleet";
import styles from "./sailing-hero.module.css";

type Props = { ref: Ref<HTMLDialogElement>; search: Search; offers: Offer[] };

/** The boats left for the search. Pick one, leave an email, and it is asked for. */
export function BoatDialog({ ref, search, offers }: Props) {
  const [pickedId, setPickedId] = useState("");
  const [sentTo, setSentTo] = useState("");
  const picked = offers.find((boat) => boat.id === pickedId) ?? offers[0];
  const crew = `${search.people} ${search.people === 1 ? "person" : "people"}`;

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="boats-title"
      onClose={() => setSentTo("")}
    >
      <form method="dialog" className={styles.closeForm}>
        <button type="submit" aria-label="Close">
          <X aria-hidden="true" size={22} strokeWidth={1.75} />
        </button>
      </form>

      <h2 id="boats-title">{weeks[search.week].label}</h2>
      <p>
        {crew}, {search.skipper ? "with a skipper" : "sailing yourselves"}. Prices are for the whole
        boat and the whole week{search.skipper ? ", skipper included" : ""}.
      </p>

      <div aria-live="polite">
        {sentTo && picked && (
          <p className={styles.sent}>
            <strong>{picked.name} is asked for.</strong> We will write to {sentTo} within a day to
            say if she is yours. Nothing is paid until then. In a hurry, call {phone.label}.
          </p>
        )}
      </div>

      {!sentTo && picked && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSentTo(String(new FormData(e.currentTarget).get("email")));
          }}
        >
          <fieldset className={styles.boats}>
            <legend className={styles.hidden}>Boats left</legend>
            {offers.map((boat) => (
              <label key={boat.id}>
                <input
                  type="radio"
                  name="boat"
                  value={boat.id}
                  checked={boat.id === picked.id}
                  onChange={() => setPickedId(boat.id)}
                />
                <span className={styles.boatName}>{boat.name}</span>
                <span className={styles.boatSize}>
                  {boat.feet} ft, {boat.berths} berths
                </span>
                <span className={styles.boatPrice}>{pounds(boat.total)}</span>
              </label>
            ))}
          </fieldset>
          {!search.skipper && (
            <p className={styles.note}>
              To sail without a skipper, one of you needs a coastal sailing certificate.
            </p>
          )}
          <div className={styles.ask}>
            <label htmlFor="sail-email">Your email</label>
            <input
              id="sail-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@harbour.example"
              required
            />
            <button type="submit" className={styles.go}>
              Ask for {picked.name}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
