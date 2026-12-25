/** Two small one-colour prints for the margins of the sheet. */

const rings = Array.from({ length: 17 }, (_, i) => 5 + i * 8);

/** Two sets of rings laid over each other, like two loudspeakers in one room. */
export function Rings({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 300 100"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
    >
      {[104, 196].map((x) => (
        <g key={x}>
          {rings.map((r) => (
            <circle key={r} cx={x} cy="50" r={r} />
          ))}
        </g>
      ))}
    </svg>
  );
}

/** One bar of a drum pattern as a strip of black and white. */
const tape = Array.from({ length: 50 }, (_, i) => {
  const hit = Math.exp(-(i % 16) * 0.2) + 0.55 * Math.exp(-((i + 6) % 10) * 0.35);
  const high = Math.min(1, 0.06 + hit * 0.8) * 84;
  return `M${i * 6 + 3} ${(50 - high / 2).toFixed(1)}v${high.toFixed(1)}`;
}).join("");

export function Tape({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 300 100"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.6"
    >
      <path d={tape} />
    </svg>
  );
}
