"use client";

import s from "./apartment-building.module.css";
import { pounds, statusWords } from "./flats";
import { useFlat } from "./home";

/** On phones the chosen flat and the booking stay under the thumb. */
export function Dock() {
  const { flat } = useFlat();
  return (
    <div className={s.dock}>
      <a href="#flats">
        <b>Flat {flat.id}</b>{" "}
        <span>{flat.status === "free" ? pounds(flat.price) : statusWords[flat.status]}</span>
      </a>
      <a className={s.button} href="#visit">
        Book a visit
      </a>
    </div>
  );
}
