/** One shoe sole seen from above, toes up, about 92 units long, centred on 0 0. The left one is the mirror. */
export const FORE =
  "M-3-46C10-47 19-34 20-18C21-5 15 6 12 14C10 19-9 20-12 14C-16 4-20-6-19-20C-18-35-12-45-3-46Z";
export const HEEL = "M-10 24C-4 21 6 21 11 24C15 31 14 46 0 46C-14 46-15 31-10 24Z";

export function Sole({ left }: { left?: boolean }) {
  return (
    <g transform={left ? "scale(-1 1)" : undefined}>
      <path d={FORE} data-part="fore" />
      <path d={HEEL} data-part="heel" />
    </g>
  );
}
