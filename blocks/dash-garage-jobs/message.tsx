import { useRef } from "react";
import s from "./dash-garage-jobs.module.css";
import { type Car, clock, first, NOW, pounds, price, totalOf } from "./jobs";

type Props = {
  car: Car;
  late: boolean;
  /** The time we would promise with the extra work in, and the one without it when we run late. */
  withExtra: number;
  moved: number;
  onAnswer: (answer: "sent" | "yes" | "no") => void;
  onMove: () => void;
};

export function Message({ car, late, withExtra, moved, onAnswer, onMove }: Props) {
  const head = useRef<HTMLHeadingElement>(null);
  const name = first(car.owner);
  const { extra } = car;
  const asks = car.place.at === "lift" && extra && ["open", "sent"].includes(extra.answer);
  // The pressed button goes away, so the focus moves to the heading.
  const act = (f: () => void) => () => {
    f();
    head.current?.focus({ preventScroll: true });
  };

  let text = "";
  if (car.doneAt)
    text = `Hello ${name}, ${car.plate} is ready. The total is ${pounds(totalOf(car))}. We are here until 17:00.`;
  else if (asks)
    text = `Hello ${name}. ${extra.why} That is ${pounds(price(extra))} more, ${pounds(totalOf(car) + price(extra))} in all, ${
      withExtra > car.promised
        ? `ready at ${clock(withExtra)} instead of ${clock(car.promised)}`
        : `and still ready at ${clock(car.promised)}`
    }. Shall we do it?`;
  else if (late)
    text = `Hello ${name}, we are running behind with ${car.plate}. It will be ready at ${clock(moved)}, not ${clock(car.promised)}. Sorry for the wait.`;

  return (
    <section className={s.message} aria-labelledby="garage-message">
      <h2 id="garage-message" ref={head} tabIndex={-1}>
        {asks ? `Ask ${name}` : `Message to ${name}`}
      </h2>
      {text ? (
        <p className={s.bubble}>{text}</p>
      ) : (
        <p className={s.quiet}>
          {car.was
            ? `${name} knows about the new time, ${clock(car.promised)}.`
            : `Nothing to send. The car is on time for ${clock(car.promised)}.`}
        </p>
      )}
      {asks && extra.answer === "open" && (
        <button type="button" className={s.dark} onClick={act(() => onAnswer("sent"))}>
          Send to {name}
        </button>
      )}
      {asks && extra.answer === "sent" && (
        <>
          <p className={s.small}>
            Sent at {clock(NOW)}. What did {name} say?
          </p>
          <div className={s.pair}>
            <button type="button" className={s.dark} onClick={act(() => onAnswer("yes"))}>
              Yes, do it
            </button>
            <button type="button" className={s.plain} onClick={act(() => onAnswer("no"))}>
              No, leave it
            </button>
          </div>
        </>
      )}
      {!asks && !car.doneAt && late && (
        <button type="button" className={s.dark} onClick={act(onMove)}>
          Send the new time
        </button>
      )}
    </section>
  );
}
