/** A closed safety pin: one wire with a coil at the right end and a cap at the left. */
export function Pin({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 160 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M24 12H128A12 12 0 1 1 128 36A7 7 0 1 1 134 24" />
      <path d="M128 36H24" />
      <path d="M26 6H18A14 18 0 0 0 18 42H26Z" fill="currentColor" />
    </svg>
  );
}
