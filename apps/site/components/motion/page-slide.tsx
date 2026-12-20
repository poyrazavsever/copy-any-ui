import type { CSSProperties, ReactNode } from "react";

/**
 * A page of results that slides in from the side it came from: Next brings the new page in
 * from the right, Previous from the left, a short distance with a fade, so the reader feels
 * the direction without the table flying across the screen. Pass a new `pageKey` for each
 * page (and for the loading state in between). `PageSkeleton` holds the rows' exact height
 * while the page loads, so the footer under the table doesn't move. Works in server
 * components. With reduced motion the page only fades.
 */
const css = `
@keyframes drape-page-in { from { opacity: 0; transform: translateX(var(--page-from)); } }
@keyframes drape-page-fade { from { opacity: 0; } }
@keyframes drape-skeleton { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
.drape-page { animation: drape-page-in var(--dui-duration-slow, 400ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)) both; }
.drape-page[data-dir="next"] { --page-from: 1.5rem; }
.drape-page[data-dir="prev"] { --page-from: -1.5rem; }
.drape-page[data-dir="none"] { animation-name: drape-page-fade; }
.drape-skeleton-bar { display: block; height: 0.625rem; border-radius: 9999px; background: var(--muted, #e5e5e5);
  animation: drape-skeleton calc(var(--dui-duration-slow, 400ms) * 3.5) var(--dui-ease-in-out, ease-in-out) infinite;
  animation-delay: calc(var(--row, 0) * var(--dui-stagger, 40ms) * 2); }
@media (prefers-reduced-motion: reduce) {
  .drape-page { animation-name: drape-page-fade; }
  .drape-skeleton-bar { animation: none; }
}
`;

export type PageDirection = "next" | "prev" | "none";

interface PageSlideProps {
  pageKey: string | number;
  direction: PageDirection;
  children: ReactNode;
  /** "tbody" when the page is the body of a real table. */
  as?: "div" | "tbody";
  className?: string;
}

export function PageSlide({
  pageKey,
  direction,
  children,
  as: Tag = "div",
  className = "",
}: PageSlideProps) {
  return (
    <Tag key={pageKey} className={`drape-page ${className}`} data-dir={direction}>
      <style href="drapeui-page-slide" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}

interface PageSkeletonProps {
  rows: number;
  /** Width of each bar, one per column, e.g. ["60%", "80%", "40%"]. */
  widths: string[];
  /** The class for each row, matching the real rows' height, padding and grid. */
  rowClassName: string;
  /** Classes per column, e.g. to right-align a number column's bar. */
  cellClassNames?: string[];
  /**
   * "tbody" renders table rows for use inside a real table; it is hidden from screen readers,
   * so announce the loading somewhere else (`aria-busy` on the table and a live message).
   */
  as?: "div" | "tbody";
  className?: string;
}

export function PageSkeleton({
  rows,
  widths,
  rowClassName,
  cellClassNames = [],
  as = "div",
  className = "",
}: PageSkeletonProps) {
  const table = as === "tbody";
  const Row = table ? "tr" : "div";
  const Cell = table ? "td" : "span";
  const body = Array.from({ length: rows }, (_, r) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: placeholder rows have no identity
    <Row key={r} aria-hidden className={rowClassName} style={{ "--row": r } as CSSProperties}>
      {widths.map((w, c) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: placeholder cells have no identity
        <Cell key={c} className={`flex items-center ${cellClassNames[c] ?? ""}`}>
          {/* Vary each bar a little so the rows don't look stamped. */}
          <span
            className="drape-skeleton-bar"
            style={{ width: `calc(${w} - ${((r * 7 + c * 13) % 5) * 6}%)` }}
          />
        </Cell>
      ))}
    </Row>
  ));
  const style = (
    <style href="drapeui-page-slide" precedence="drapeui">
      {css}
    </style>
  );
  return table ? (
    <tbody aria-hidden className={className}>
      {style}
      {body}
    </tbody>
  ) : (
    <div role="status" aria-label="Loading page" className={className}>
      {style}
      {body}
    </div>
  );
}
