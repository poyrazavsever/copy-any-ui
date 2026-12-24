import type { ReactNode } from "react";

export type MarkName = "leaf" | "wave" | "book" | "wheel" | "cross" | "star";

const shapes: Record<MarkName, ReactNode> = {
  leaf: <path d="M12 21V11M12 14C6 14 4 10 4 5c5 0 8 3 8 9Zm0-3c0-5 3-7 8-7 0 5-3 7-8 7Z" />,
  wave: <path d="M3 8c3 0 3 2 6 2s3-2 6-2 3 2 6 2M3 15c3 0 3 2 6 2s3-2 6-2 3 2 6 2" />,
  book: <path d="M12 6v14M12 6C10 4 7 4 3 4v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2Z" />,
  wheel: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
    </>
  ),
  cross: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" />,
  star: (
    <path d="M12 2c.8 6.500 3.500 9.200 10 10-6.500.8-9.200 3.500-10 10-.8-6.500-3.500-9.200-10-10 6.500-.8 9.200-3.500 10-10Z" />
  ),
};

/** The drawn sign of a client. */
export function Mark({ name, className }: { name: MarkName; className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {shapes[name]}
      </svg>
    </span>
  );
}
