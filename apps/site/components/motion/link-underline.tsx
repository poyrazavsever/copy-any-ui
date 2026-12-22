import type { AnchorHTMLAttributes, ReactNode } from "react";

/**
 * A text link whose underline draws in on hover and keyboard focus: from the left (and
 * out to the right as the pointer leaves), from the centre, or as a highlighter stroke
 * behind the words. Drawn with background gradients, so it wraps across lines and never
 * moves the text. Hover effects only apply on devices that can hover; on touch screens
 * the line is simply there, so a link still looks like a link.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-link-underline {
  text-decoration: none;
  background-repeat: no-repeat;
  background-image: linear-gradient(currentColor, currentColor);
  background-size: 0% var(--underline-thickness, 0.08em);
  background-position: 100% 100%;
  transition: background-size var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}
.drape-link-underline[data-style="center"] { background-position: 50% 100%; }
.drape-link-underline[data-style="marker"] {
  background-image: linear-gradient(var(--underline-marker, color-mix(in oklab, var(--primary) 25%, transparent)), var(--underline-marker, color-mix(in oklab, var(--primary) 25%, transparent)));
  background-size: 0% 40%;
  background-position: 0% 88%;
}
.drape-link-underline:focus-visible { outline: 2px solid var(--ring, currentColor); outline-offset: 3px; }
@media (hover: hover) {
  .drape-link-underline:hover { background-position: 0% 100%; }
  .drape-link-underline[data-style="center"]:hover { background-position: 50% 100%; }
  .drape-link-underline[data-style="marker"]:hover { background-position: 0% 88%; }
  .drape-link-underline:hover { background-size: 100% var(--underline-thickness, 0.08em); }
  .drape-link-underline[data-style="marker"]:hover { background-size: 100% 40%; }
}
.drape-link-underline:focus-visible { background-position: 0% 100%; background-size: 100% var(--underline-thickness, 0.08em); }
.drape-link-underline[data-style="center"]:focus-visible { background-position: 50% 100%; }
.drape-link-underline[data-style="marker"]:focus-visible { background-position: 0% 88%; background-size: 100% 40%; }
/* No hover on this device: show the line all the time. */
@media (hover: none) {
  .drape-link-underline { background-size: 100% var(--underline-thickness, 0.08em); }
  .drape-link-underline[data-style="marker"] { background-size: 100% 40%; }
}
@media (prefers-reduced-motion: reduce) {
  .drape-link-underline { transition: none; }
}
}
`;

interface LinkUnderlineProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
  /** "left" draws in from the left and out to the right, "center" grows from the middle, "marker" is a highlighter stroke. */
  variant?: "left" | "center" | "marker";
}

export function LinkUnderline({
  children,
  variant = "left",
  className = "",
  ...props
}: LinkUnderlineProps) {
  return (
    <a data-style={variant} className={`drape-link-underline ${className}`} {...props}>
      <style href="drapeui-link-underline" precedence="drapeui">
        {css}
      </style>
      {children}
    </a>
  );
}
