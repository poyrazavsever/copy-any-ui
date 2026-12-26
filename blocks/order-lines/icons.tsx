import type { Parcel } from "./data";

/* Four flat silhouettes, one colour each. */
const art: Record<Parcel["id"], React.ReactNode> = {
  lamp: (
    <>
      <path d="M27 5 45 23 38 30 20 12Z" />
      <path d="M36 27a6 6 0 0 1-9-1l-3-4 8-8 4 3a6 6 0 0 1 0 10Z" opacity=".45" />
      <path
        d="M22 13 9 27 21 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <path d="M10 40h24v4H10Z" />
    </>
  ),
  boots: (
    <>
      <path d="M14 5h15v20c0 3 3 4 7 5 6 1 8 4 8 9H14Z" />
      <path d="M13 41h32v4H13Z" opacity=".45" />
      <path d="M21 12h8v2.6h-8ZM21 18h8v2.6h-8Z" fill="var(--sec-bg)" />
    </>
  ),
  coffee: (
    <>
      <path d="M12 14h26l2 31H10Z" />
      <path d="M13 5h24v7H13Z" opacity=".45" />
      <path
        d="M25 21c6 0 8 5 8 9s-3 9-8 9-8-5-8-9 2-9 8-9Zm1 2c-3 4 3 9-2 14"
        fill="none"
        stroke="var(--sec-bg)"
        strokeWidth="2.4"
      />
    </>
  ),
  coat: (
    <>
      <path d="M18 6h14l11 9-4 14-5-2v18H16V27l-5 2-4-14Z" />
      <path d="M18 6h14l-7 8Z" opacity=".45" />
      <path d="M24 17h2.6v28H24Z" fill="var(--sec-bg)" />
    </>
  ),
};

export function Thing({ id, className }: { id: Parcel["id"]; className: string }) {
  return (
    <svg viewBox="0 0 50 50" className={className} fill="currentColor" aria-hidden="true">
      {art[id]}
    </svg>
  );
}
