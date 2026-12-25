import { compose, shapes, THICK } from "./letters";

/** A word as a plain drawing, for the small mark and for the page before it wakes up. */
export function Mark({ word, className }: { word: string; className?: string }) {
  const { parts, wide } = compose(word);
  const top = 3 + THICK / 2;
  return (
    <svg
      className={className}
      viewBox={`0 ${-top} ${wide} ${4 + THICK}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={THICK}
      aria-hidden="true"
    >
      {parts.map((p, i) => (
        <path
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing
          key={i}
          d={shapes[p.kind]}
          transform={`translate(${p.x.toFixed(2)} ${-p.y}) rotate(${p.turn * -90})`}
          strokeLinecap={p.kind === "dot" ? "round" : undefined}
        />
      ))}
    </svg>
  );
}
