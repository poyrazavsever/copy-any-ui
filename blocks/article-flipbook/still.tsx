import s from "./article-flipbook.module.css";
import { drawing, H, level, PAGES, REST, type Shape, W, WATER } from "./dive";
import { BOX, bend, outline, STEP } from "./sheets";

/** A drawing as SVG paths; the colours come from the block. */
export function Drawing({ shapes }: { shapes: Shape[] }) {
  return shapes.map((p, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: the order of the paint is the identity
    <path key={i} className={s[p.tone]} d={p.d} />
  ));
}

const rest = Array.from({ length: PAGES - REST - 1 }, (_, i) => {
  const x = W + (i + 1) * STEP;
  return { x, page: REST + 1 + i, top: (i + 1) * 0.35 };
});
const wide = W + (PAGES - REST - 1) * STEP;

/** The book at rest, drawn on the server. The canvas lays the same picture over it. */
export function Still() {
  const turned = Array.from({ length: REST }, (_, i) => bend(i, 1));
  return (
    <svg
      className={s.still}
      viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="flip-crease" x1="0" x2="1">
          <stop className={s.shade} offset="0" stopOpacity="0.34" />
          <stop className={s.shade} offset="1" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="flip-back" x1="1" x2="0">
          <stop className={s.shade} offset="0" stopOpacity="0.3" />
          <stop className={s.shade} offset="1" stopOpacity="0.02" />
        </linearGradient>
        <clipPath id="flip-page">
          <path d={`M0 0H${W}V${H}H0Z`} />
        </clipPath>
      </defs>
      <g transform={`rotate(-4 ${W / 2} ${H / 2})`}>
        <rect className={s.cast} x="-10" y="26" width={wide + 20} height={H} rx="6" />
        <rect className={s.ink} x="-18" y="-9" width={wide + 34} height={H + 18} rx="7" />
        {rest.map((e, i) => (
          <g key={e.page}>
            <rect
              className={i % 2 ? s.edge : s.paper}
              x={e.x - STEP}
              y={e.top}
              width={STEP + 0.4}
              height={H - e.top * 2}
            />
            <rect
              className={i % 2 ? s.hotEdge : s.hot}
              x={e.x - STEP}
              y={level(e.page, W)}
              width={STEP + 0.4}
              height={H - e.top - level(e.page, W)}
            />
          </g>
        ))}
        <g clipPath="url(#flip-page)">
          <rect className={s.paper} width={W} height={H} />
          <Drawing shapes={drawing(REST)} />
          <text className={s.folio} x={W - 34} y={WATER + 164} textAnchor="end">
            {REST + 1}
          </text>
          <rect width="230" height={H} fill="url(#flip-crease)" />
        </g>
        {turned.map((slices, i) => (
          <g key={slices[1].x}>
            <path className={s.back} d={outline(slices)} />
            {i > REST - 4 && <path d={outline(slices)} fill="url(#flip-back)" />}
          </g>
        ))}
      </g>
    </svg>
  );
}
