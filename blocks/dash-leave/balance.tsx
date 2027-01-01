import { X } from "lucide-react";
import { type CSSProperties, useEffect, useState } from "react";
import s from "./dash-leave.module.css";
import { balanceOf, kinds, type Leave, ME, person, rangeText, TODAY, workDays } from "./data";

/** Follows a number one step at a time, so that the dots leave one after another. */
function useSteps(target: number) {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (value === target) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = setTimeout(
      () => setValue(calm ? target : value + Math.sign(target - value)),
      calm ? 0 : 130,
    );
    return () => clearTimeout(wait);
  }, [value, target]);
  return value;
}

export function Balance({
  who,
  leaves,
  onShow,
  onCancel,
}: {
  who: string;
  leaves: Leave[];
  onShow: (day: number) => void;
  onCancel: (leave: Leave) => void;
}) {
  const { name, allowance } = person(who);
  const { used, asked } = balanceOf(who, leaves);
  const gone = useSteps(used);
  const left = allowance - gone;
  const waiting = Math.min(left, asked + Math.max(0, used - gone));
  const mine = leaves.filter((l) => l.who === who).sort((a, b) => a.from - b.from);
  const next = mine.filter((l) => l.to >= TODAY);

  return (
    <section className={s.balance} aria-label="Balance">
      <h2>{name}</h2>
      <p className={s.left}>
        <b>{left}</b>
        <span>
          of {allowance} days left
          {asked > 0 && <em>{asked} of them asked for</em>}
        </span>
      </p>
      <div className={s.dots} aria-hidden="true">
        {Array.from({ length: allowance }, (_, i) => i).map((i) => (
          <i
            key={i}
            data-dot={i >= left ? "gone" : i >= left - waiting ? "asked" : "left"}
            style={{ "--i": i } as CSSProperties}
          />
        ))}
      </div>
      <ul className={s.plans}>
        {next.map((l) => (
          <li key={l.id} data-kind={l.kind} data-asked={l.state === "asked" || undefined}>
            <button type="button" onClick={() => onShow(l.from)}>
              <i aria-hidden="true" />
              <span>{rangeText(l.from, l.to)}</span>
              <span>
                {kinds[l.kind]}, {workDays(l.from, l.to)}
              </span>
            </button>
            {who === ME && l.from > TODAY && (
              <button
                type="button"
                className={s.cancel}
                aria-label={`Take back ${rangeText(l.from, l.to)}`}
                onClick={() => onCancel(l)}
              >
                <X aria-hidden />
              </button>
            )}
          </li>
        ))}
        {next.length === 0 && <li className={s.none}>Nothing planned after today.</li>}
      </ul>
    </section>
  );
}
