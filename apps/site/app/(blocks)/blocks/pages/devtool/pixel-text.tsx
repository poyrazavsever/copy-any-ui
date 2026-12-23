import { pixels } from "./glyphs";

/** A word in the page's own pixel alphabet, as one path. The words themselves come from the parent. */
export function PixelText({ text, className }: { text: string; className?: string }) {
  const { cells, width } = pixels(text);
  // Runs are merged per row so no hairlines show between neighbours.
  const d = cells.map(([x, y]) => `M${x} ${y}h1.02v1.02h-1.02z`).join("");
  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} 5`}
      width={width * 6}
      height={30}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
