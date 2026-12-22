import type { ReactNode } from "react";

/**
 * Full-screen sections that settle into place when scrolling stops. Pure CSS scroll snap
 * on a scrolling container, `proximity` by default so long sections can still be read
 * and nothing traps the reader.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-snap { height: 100dvh; overflow-y: auto; scroll-snap-type: y var(--snap-strictness, proximity); }
.drape-snap > * { scroll-snap-align: start; min-height: 100dvh; }
@media (prefers-reduced-motion: no-preference) {
  .drape-snap { scroll-behavior: smooth; }
}
}
`;

export function SnapSections({
  children,
  mandatory = false,
  className = "",
}: {
  children: ReactNode;
  /** Always land on a section. Only for short sections that fit one screen. */
  mandatory?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`drape-snap ${className}`}
      style={mandatory ? ({ "--snap-strictness": "mandatory" } as React.CSSProperties) : undefined}
    >
      <style href="drapeui-snap" precedence="drapeui">
        {css}
      </style>
      {children}
    </div>
  );
}
