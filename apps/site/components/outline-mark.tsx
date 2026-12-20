/**
 * The drapeui mark drawn as an outline, to sit beside the outlined wordmark in the footer.
 * Same shapes as public/brand/icon.svg: the tile, the drape and its eyes. Hovering the group
 * around it sweeps a fill in from the left, like OutlineFill does for the letters.
 */
const DRAPE =
  "M500 188C592 184 652 142 716 86C702 164 726 216 756 266C808 350 828 446 828 548V760C828 806 790 830 752 806C716 784 684 786 662 818C634 858 584 858 556 818C534 788 490 788 468 818C440 858 390 858 362 818C340 786 308 784 272 806C234 830 196 806 196 760V548C196 348 314 198 500 188Z";

function Shapes() {
  return (
    <>
      <rect x="12" y="12" width="1000" height="1000" rx="224" />
      <path d={DRAPE} />
      <ellipse cx="430" cy="566" rx="54" ry="82" />
      <ellipse cx="614" cy="566" rx="54" ry="82" />
    </>
  );
}

export function OutlineMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1024 1024" aria-hidden className={`drape-outline-mark ${className}`}>
      <style>{`
        .drape-outline-mark .stroke { fill: none; stroke: var(--outline-color, currentColor); stroke-width: 1.5px; vector-effect: non-scaling-stroke; }
        .drape-outline-mark .fill { clip-path: inset(0 100% 0 0); transition: clip-path calc(var(--dui-duration-slow, 320ms) * 1.4) var(--dui-ease-in-out, ease-in-out); }
        .drape-outline-mark .fill rect { fill: var(--outline-fill, var(--primary)); }
        .drape-outline-mark .fill path { fill: #fff; }
        .drape-outline-mark .fill ellipse { fill: var(--ink, #02050c); }
        @media (hover: hover) { .group:hover .drape-outline-mark .fill { clip-path: inset(0 0 0 0); } }
        .group:focus-within .drape-outline-mark .fill { clip-path: inset(0 0 0 0); }
      `}</style>
      <g className="stroke">
        <Shapes />
      </g>
      <g className="fill">
        <Shapes />
      </g>
    </svg>
  );
}
