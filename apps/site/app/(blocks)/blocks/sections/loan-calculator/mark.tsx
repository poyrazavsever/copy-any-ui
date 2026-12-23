/** The lender's mark: a round window with a stair climbing through it. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 400" fill="none" aria-hidden="true">
      <circle cx="200" cy="200" r="178" stroke="currentColor" strokeWidth="44" />
      <path
        d="M44 262c62 0 100-26 100-82 0-52 28-78 78-78h26v282M248 306c0-62 42-100 122-100"
        stroke="currentColor"
        strokeWidth="44"
      />
    </svg>
  );
}
