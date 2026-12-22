import type { ElementType, ReactNode } from "react";

/**
 * Text painted with a gradient of the theme's colours that drifts slowly through the
 * letters. Only the paint moves; the text never does. Keep it to a few words of display
 * type: every colour in the gradient has to pass contrast against the background.
 * With reduced motion the gradient holds still.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-gradient-text { to { background-position: 200% 50%; } }
.drape-gradient-text {
  background: linear-gradient(90deg, var(--gt-a, var(--primary)), var(--gt-b, var(--chart-2)), var(--gt-c, var(--chart-4)), var(--gt-a, var(--primary))) 0% 50% / 200% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent;
  animation: drape-gradient-text var(--gt-period, 8s) linear infinite;
}
@media (prefers-reduced-motion: reduce) { .drape-gradient-text { animation: none; } }
}
`;

export function GradientText({
  children,
  as: Tag = "span",
  period,
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  /** One full drift, as a CSS time. Slower reads calmer. */
  period?: string;
  className?: string;
}) {
  return (
    <Tag
      className={`drape-gradient-text ${className}`}
      style={period ? ({ "--gt-period": period } as React.CSSProperties) : undefined}
    >
      <style href="drapeui-gradient-text" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
