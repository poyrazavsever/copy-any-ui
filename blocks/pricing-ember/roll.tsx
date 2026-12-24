import s from "./pricing-ember.module.css";

const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** A number whose digits turn like counters. The real value sits next to it for screen readers. */
export function Roll({ value }: { value: string }) {
  const chars = [...value];
  return (
    <span className={s.roll} aria-hidden="true">
      {chars.map((char, i) => {
        const place = chars.length - i;
        return digits.includes(char) ? (
          <span key={place} className={s.wheel} data-one={char === "1" || undefined}>
            <span style={{ "--digit": char, "--order": place } as React.CSSProperties}>
              {digits.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={place}>{char}</span>
        );
      })}
    </span>
  );
}
