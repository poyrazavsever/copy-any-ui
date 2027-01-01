import { X } from "lucide-react";
import { type RefObject, useEffect, useRef, useState } from "react";
import { type Cabin, EXTRAS, type Extra, type Filter, nightsOf, pounds, shortDay } from "./data";
import s from "./stay-search.module.css";

/** One cabin over the list. */
export function CabinSheet({
  cabin,
  filter,
  fits,
  photo,
  onClose,
}: {
  cabin: Cabin;
  filter: Filter;
  fits: boolean;
  photo: RefObject<HTMLImageElement | null>;
  onClose: () => void;
}) {
  const close = useRef<HTMLButtonElement>(null);
  const [asked, setAsked] = useState("");
  const nights = nightsOf(filter.from, filter.to);
  const stay = `${shortDay(filter.from)} to ${shortDay(filter.to)}`;

  useEffect(() => close.current?.focus({ preventScroll: true }), []);

  return (
    <section aria-label={cabin.name} className={s.cabin}>
      <img alt={cabin.alt} ref={photo} src={cabin.picture} />
      <button
        aria-label="Back to the list"
        className={s.close}
        onClick={onClose}
        ref={close}
        type="button"
      >
        <X aria-hidden="true" size={22} />
      </button>
      <div className={s.words}>
        <h2>{cabin.name}</h2>
        <p className={s.where}>{cabin.place}</p>
        <p>{cabin.text}</p>
        <dl>
          <div>
            <dt>Beds for</dt>
            <dd>{cabin.sleeps}</dd>
          </div>
          <div>
            <dt>To the water</dt>
            <dd>{cabin.water} m</dd>
          </div>
          {(Object.keys(EXTRAS) as Extra[]).map((e) => (
            <div key={e}>
              <dt>{EXTRAS[e]}</dt>
              <dd>{cabin.extras.includes(e) ? "Yes" : "No"}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={s.ask}>
        <p>
          <strong>{pounds(nights * cabin.price)}</strong>
          {nights} × {pounds(cabin.price)}
        </p>
        <button disabled={!fits || asked === stay} onClick={() => setAsked(stay)} type="button">
          {asked === stay
            ? "Asked. We write back today."
            : fits
              ? "Ask for these nights"
              : "Not free, or filtered out"}
        </button>
      </div>
    </section>
  );
}
