"use client";

import s from "./barber-kids.module.css";
import { useShop } from "./shop";

/** Opens the calendar on a day that has a quiet hour. */
export function QuietLink() {
  const { setDay } = useShop();
  return (
    <button
      type="button"
      className={s.quietLink}
      onClick={() => {
        setDay("Wednesday");
        // After a booking the calendar is gone, then the section itself will do.
        const target = document.getElementById("when") ?? document.getElementById("book");
        target?.scrollIntoView();
        target?.querySelector<HTMLInputElement>("input:checked")?.focus({ preventScroll: true });
      }}
    >
      See quiet times on Wednesday
    </button>
  );
}
