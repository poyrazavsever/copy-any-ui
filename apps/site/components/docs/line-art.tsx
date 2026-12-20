/**
 * Quiet line drawings for the docs home cards, in the spirit of technical drawings. Each one
 * moves a little when its card is hovered or focused: the `group` on the card drives it.
 */
const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1,
  vectorEffect: "non-scaling-stroke" as const,
};

/** A gauge: the arc, its ticks, a needle that swings on hover. */
export function Gauge() {
  const ticks = [-70, -35, 0, 35, 70];
  return (
    <svg viewBox="0 0 400 180" className="h-full w-full" aria-hidden>
      <path d="M20 180 A180 180 0 0 1 380 180" {...stroke} strokeDasharray="4 6" opacity={0.35} />
      <path d="M20 180 A180 180 0 0 1 200 0" {...stroke} opacity={0.7} />
      {ticks.map((a) => (
        <line
          key={a}
          x1="200"
          y1="30"
          x2="200"
          y2="52"
          {...stroke}
          opacity={0.45}
          transform={`rotate(${a} 200 180)`}
        />
      ))}
      <g className="origin-[200px_180px] -rotate-45 transition-transform duration-700 ease-[var(--dui-ease-spring)] group-hover:rotate-12 group-focus-visible:rotate-12">
        <line x1="200" y1="180" x2="200" y2="40" {...stroke} strokeWidth={1.5} />
      </g>
      <circle cx="200" cy="180" r="6" {...stroke} />
    </svg>
  );
}

/** A rounded app icon in a construction grid, like an icon template. */
export function IconGrid() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
      <rect x="20" y="20" width="160" height="160" rx="44" {...stroke} opacity={0.8} />
      <circle cx="100" cy="100" r="80" {...stroke} opacity={0.3} />
      <circle cx="100" cy="100" r="48" {...stroke} opacity={0.3} />
      <circle
        cx="100"
        cy="100"
        r="24"
        {...stroke}
        className="origin-center transition-transform duration-500 group-hover:scale-150"
        opacity={0.5}
      />
      {[60, 100, 140].map((v) => (
        <g key={v} opacity={0.3}>
          <line x1={v} y1="20" x2={v} y2="180" {...stroke} />
          <line x1="20" y1={v} x2="180" y2={v} {...stroke} />
        </g>
      ))}
      <line x1="20" y1="20" x2="180" y2="180" {...stroke} opacity={0.25} />
      <line x1="180" y1="20" x2="20" y2="180" {...stroke} opacity={0.25} />
    </svg>
  );
}

/** A spring curve: overshoots, settles. It draws itself again on hover. */
export function Spring() {
  return (
    <svg viewBox="0 0 300 160" className="h-full w-full" aria-hidden>
      <line x1="10" y1="40" x2="290" y2="40" {...stroke} strokeDasharray="3 5" opacity={0.35} />
      <line x1="10" y1="150" x2="290" y2="150" {...stroke} opacity={0.3} />
      <line x1="10" y1="10" x2="10" y2="150" {...stroke} opacity={0.3} />
      <path
        d="M10 150 C 60 150, 70 10, 110 18 S 150 62, 175 46 S 215 36, 235 41 S 270 40, 290 40"
        {...stroke}
        strokeWidth={1.5}
        pathLength={1}
        className="[stroke-dasharray:1] [stroke-dashoffset:0] transition-[stroke-dashoffset] duration-0 group-hover:animate-[doc-draw_1.2s_var(--dui-ease-out)_both]"
      />
    </svg>
  );
}

/** A wire sphere, turning slowly on hover. */
export function Globe() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
      <circle cx="100" cy="100" r="80" {...stroke} opacity={0.8} />
      <g className="origin-center transition-transform duration-1000 group-hover:rotate-[30deg]">
        {[20, 45, 65, 80].map((rx) => (
          <ellipse key={rx} cx="100" cy="100" rx={rx} ry="80" {...stroke} opacity={0.35} />
        ))}
      </g>
      {[-55, -28, 0, 28, 55].map((dy) => (
        <ellipse
          key={dy}
          cx="100"
          cy={100 + dy}
          rx={Math.sqrt(80 * 80 - dy * dy)}
          ry={8}
          {...stroke}
          opacity={0.3}
        />
      ))}
    </svg>
  );
}

/** A terminal window with a caret. */
export function Terminal() {
  return (
    <svg viewBox="0 0 240 160" className="h-full w-full" aria-hidden>
      <rect x="10" y="10" width="220" height="140" rx="12" {...stroke} opacity={0.8} />
      <line x1="10" y1="36" x2="230" y2="36" {...stroke} opacity={0.35} />
      {[26, 40, 54].map((x) => (
        <circle key={x} cx={x} cy="23" r="4" {...stroke} opacity={0.5} />
      ))}
      <path d="M30 62 l12 10 l-12 10" {...stroke} strokeWidth={1.5} />
      <line x1="52" y1="82" x2="130" y2="82" {...stroke} opacity={0.5} />
      <line x1="30" y1="102" x2="170" y2="102" {...stroke} opacity={0.3} />
      <line x1="30" y1="118" x2="110" y2="118" {...stroke} opacity={0.3} />
      <rect
        x="136"
        y="74"
        width="8"
        height="14"
        fill="currentColor"
        className="animate-[doc-blink_1.1s_steps(1)_infinite] opacity-60"
      />
    </svg>
  );
}

/** An isometric cube, the package. */
export function Cube() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
      <g className="transition-transform duration-500 group-hover:-translate-y-2">
        <path d="M100 30 L165 65 L100 100 L35 65 Z" {...stroke} opacity={0.8} />
        <path d="M35 65 L35 135 L100 170 L100 100" {...stroke} opacity={0.8} />
        <path d="M165 65 L165 135 L100 170" {...stroke} opacity={0.8} />
        <path d="M67 47 L132 82 L132 152" {...stroke} strokeDasharray="3 5" opacity={0.35} />
      </g>
      <ellipse cx="100" cy="182" rx="60" ry="8" {...stroke} opacity={0.25} />
    </svg>
  );
}
