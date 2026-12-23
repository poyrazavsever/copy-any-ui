import s from "./booking.module.css";

const reel = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** A whole euro amount whose digits roll to their new value like an odometer. */
export function Rolling({ value }: { value: number }) {
  const text = value.toLocaleString("en-GB");
  return (
    <span className={s.rolling}>
      <span className={s.hidden}>€{text}</span>
      <span className={s.reels} aria-hidden="true">
        <span>€</span>
        {text.split("").map((ch, i) => {
          // Keys count from the right so units stay units when the amount gains a digit.
          const place = text.length - i;
          if (ch === ",") return <span key={place}>,</span>;
          return (
            <span key={place} className={s.reel}>
              <span
                className={s.strip}
                style={{
                  transform: `translateY(${Number(ch) * -10}%)`,
                  transitionDelay: `${(text.length - place) * 35}ms`,
                }}
              >
                {reel.map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
