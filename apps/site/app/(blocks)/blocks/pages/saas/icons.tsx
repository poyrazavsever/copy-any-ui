/** Single-stroke icons, one loose line each. */
type Props = { className?: string };
const line = {
  viewBox: "0 0 64 64",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 4.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export const People = (p: Props) => (
  <svg {...line} {...p} aria-hidden="true">
    <path d="M42 57c-22 5-37-6-36-26C7 14 18 6 33 6c16 0 26 11 25 27-1 9-5 16-11 20-1-9-6-15-15-15S18 44 17 52M32 38c-6 0-10-4-10-10s4-10 10-10 10 4 10 10-4 10-10 10" />
  </svg>
);
export const Mail = (p: Props) => (
  <svg {...line} {...p} aria-hidden="true">
    <path d="M56 40V22c0-8-4-12-12-12H20C12 10 8 14 8 22v20c0 8 4 12 12 12h24c7 0 11-3 12-9M10 18l15 14c5 4 9 4 14 0l15-14M10 48l13-14M54 48 41 34" />
  </svg>
);
export const Bill = (p: Props) => (
  <svg {...line} {...p} aria-hidden="true">
    <path d="M50 30V14c0-4-2-7-6-7H20c-5 0-8 3-8 8v41l8-5 7 6 7-6 6 4M22 20h17M22 31h10M58 38l-12 15-7-7" />
  </svg>
);
export const Lock = (p: Props) => (
  <svg {...line} {...p} aria-hidden="true">
    <path d="M18 28V20C18 11 24 6 32 6s13 5 14 12M18 28h28c6 0 9 3 9 9v11c0 6-3 9-9 9H18c-6 0-9-3-9-9V37c0-6 3-9 9-9ZM24 42h.1M32 42h.1M40 42h.1" />
  </svg>
);
export const Sheet = (p: Props) => (
  <svg {...line} {...p} aria-hidden="true">
    <path d="M10 14c0-4 2-6 6-6h32c4 0 6 2 6 6v36c0 4-2 6-6 6H16c-4 0-6-2-6-6V14ZM10 23h44M27 23v32M10 39h44" />
  </svg>
);
export const Envelope = (p: Props) => (
  <svg {...line} {...p} aria-hidden="true">
    <path d="M8 26v24c0 4 2 6 6 6h36c4 0 6-2 6-6V26L32 8 8 26ZM8 27l24 17 24-17M27 22c0-4 9-5 9 0M25 30h12" />
  </svg>
);
export const Key = (p: Props) => (
  <svg {...line} {...p} aria-hidden="true">
    <path d="M30 34 53 11M46 18l8 8M39 25l6 6M20 56c-7 0-12-5-12-12s5-12 12-12 12 5 12 12-5 12-12 12Z" />
  </svg>
);
