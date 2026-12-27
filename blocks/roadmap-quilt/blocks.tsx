/* Ten quilt blocks on a square of 100: a ground and a few straight or round pieces in two more tones. */

export type Tone = "coral" | "cream" | "aqua" | "mustard" | "rose" | "indigo";
type Piece = [d: string, tone: 1 | 2];

const blocks = {
  wheel: [
    ["M0 0H50V50zM100 0V50H50zM100 100H50V50zM0 100V50H50z", 1],
    ["M50 50 25 25H50zM50 50 75 25V50zM50 50 75 75H50zM50 50 25 75V50z", 2],
  ],
  geese: [
    ["M0 33.3 50 0l50 33.3zM0 66.6l50-33.3 50 33.3z", 1],
    ["M0 100l50-33.4L100 100z", 2],
  ],
  nest: [
    ["M20 0H100V80H80V20H20z", 1],
    ["M40 40H60V100H0V80H40z", 2],
  ],
  moons: [
    ["M0 50a50 50 0 0 1 100 0z", 1],
    ["M25 50a25 25 0 0 0 50 0z", 2],
  ],
  peaks: [
    ["M0 50 25 15 50 50 75 15l25 35v25L75 40 50 75 25 40 0 75z", 1],
    ["M0 100 25 65l25 35 25-35 25 35z", 2],
  ],
  stairs: [
    ["M0 25H25V50H50V75H75V100H0z", 1],
    ["M50 0H100V50H75V25H50z", 2],
  ],
  star: [
    ["M50 0 65 35 100 50 65 65 50 100 35 65 0 50 35 35z", 1],
    ["M50 0V50H0L35 35zM50 100V50h50L65 65z", 2],
  ],
  bars: [
    ["M12.5 0H25V50H12.5zM37.5 0H50V50H37.5zM62.5 50H75V100H62.5zM87.5 50H100V100H87.5z", 1],
    ["M50 0H100V50H50z", 2],
  ],
  hour: [
    ["M0 0H100L50 50z", 1],
    ["M0 100 50 50l50 50z", 1],
    ["M50 26 74 50 50 74 26 50z", 2],
  ],
  cross: [
    ["M33 0H67V33H100V67H67V100H33V67H0V33H33z", 1],
    ["M50 33 67 50 50 67 33 50z", 2],
  ],
} satisfies Record<string, Piece[]>;

export type BlockName = keyof typeof blocks;

export function Block({ block, tones }: { block: BlockName; tones: [Tone, Tone, Tone] }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" style={{ fill: `var(--sec-${tones[0]})` }} />
      {(blocks[block] as Piece[]).map(([d, tone]) => (
        <path key={d} d={d} style={{ fill: `var(--sec-${tones[tone]})` }} />
      ))}
    </svg>
  );
}
