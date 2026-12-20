"use client";

/** Reloads the page, motion choice included, so the entrance plays again. */
export function Replay() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="rounded-full border px-3 py-1 font-medium"
    >
      Replay ↻
    </button>
  );
}
