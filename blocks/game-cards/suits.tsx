import type { Suit } from "./rules";

const shapes: Record<Suit, string> = {
  kite: "M0-48 34-10 0 38-34-10ZM0 38q14 6 4 14m0-8 16-6-2 14ZM4 44l-16-2 6 13Z",
  bell: "M0-50a8 8 0 0 1 7 13Q25-32 27-6 28 20 38 30H-38Q-28 20-27-6-25-32-7-37A8 8 0 0 1 0-50ZM-14 36H14Q12 50 0 50T-14 36Z",
  leaf: "M0-50Q40-18 32 14 26 34 4 36V50H-4V36Q-26 34-32 14-40-18 0-50Z",
  key: "M0-50a25 25 0 0 1 6 49V22H24V32H6V38H18V48H6V50H-6V-1A25 25 0 0 1 0-50Zm0 15a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z",
};

export function SuitMark({ suit }: { suit: Suit }) {
  return (
    <svg viewBox="-50 -56 100 112" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d={shapes[suit]} />
    </svg>
  );
}
