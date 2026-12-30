import type { ReactNode } from "react";
import type { Shape } from "./week";

const red = "var(--sec-accent)";
const deep = "var(--sec-fg)";
const sky = "var(--sec-sky)";
const leaf = "var(--sec-leaf)";
const yolk = "var(--sec-yolk)";

/** Every ingredient is one flat sign in a 40 by 40 box. */
const SIGNS: Record<Shape, ReactNode> = {
  aubergine: (
    <>
      <path d="M20 5c7 0 9 6 11 14 3 11-3 19-11 19S6 30 9 19C11 11 13 5 20 5Z" fill={deep} />
      <path d="M11 11c2-7 5-9 9-9s7 2 9 9l-5-2-4 5-4-5Z" fill={leaf} />
    </>
  ),
  bean: (
    <path
      d="M12 5c9-3 12 4 13 8 1 3 3 4 6 5 7 2 8 11 2 16-8 6-21 2-26-9C3 16 5 7 12 5Z"
      fill={sky}
    />
  ),
  carrot: (
    <>
      <path
        d="M13 11c4-2 10-2 14 0 3 2 2 5 1 8l-6 18c-1 3-3 3-4 0l-6-18c-1-3-2-6 1-8Z"
        fill={red}
      />
      <path d="M20 12C13 10 10 6 11 1c5 0 8 3 9 7 1-4 4-7 9-7 1 5-2 9-9 11Z" fill={leaf} />
    </>
  ),
  cheese: (
    <>
      <path d="M3 34V22L34 6c2 4 3 8 3 12v16Z" fill={yolk} />
      <circle cx="13" cy="27" r="3.5" fill="var(--sec-bg)" />
      <circle cx="26" cy="21" r="4.5" fill="var(--sec-bg)" />
    </>
  ),
  courgette: (
    <g transform="rotate(-45 20 20)">
      <rect x="0" y="12" width="35" height="16" rx="8" fill={leaf} />
      <rect x="33" y="16" width="8" height="8" rx="2" fill={deep} />
    </g>
  ),
  egg: (
    <>
      <path d="M20 2c9 0 15 13 15 21a15 15 0 0 1-30 0C5 15 11 2 20 2Z" fill={sky} />
      <circle cx="20" cy="23" r="8" fill={yolk} />
    </>
  ),
  fish: (
    <>
      <path d="M1 20C7 9 20 7 29 18l10-9v22l-10-9C20 33 7 31 1 20Z" fill={sky} />
      <circle cx="10" cy="18" r="2" fill={deep} />
    </>
  ),
  leaf: <path d="M4 36C1 15 13 3 37 3c0 24-12 36-33 33Z" fill={leaf} />,
  lemon: (
    <>
      <path d="M1 11h38a19 19 0 0 1-38 0Z" fill={yolk} />
      <path
        d="M18.500 14v11.500A14.500 14.500 0 0 1 6 14ZM21.500 14v11.500A14.500 14.500 0 0 0 34 14Z"
        fill="var(--sec-bg)"
      />
    </>
  ),
  meat: (
    <>
      <path d="M8 5C20-1 37 6 38 20c1 12-10 19-21 16C8 34 9 27 5 22 0 16 1 8 8 5Z" fill={red} />
      <circle cx="14" cy="14" r="5" fill="var(--sec-bg)" />
    </>
  ),
  mushroom: (
    <>
      <path d="M14 20h12l2 14c0 3-2 4-4 4h-8c-2 0-4-1-4-4Z" fill={sky} />
      <path d="M1 22C1 10 9 2 20 2s19 8 19 20Z" fill={deep} />
    </>
  ),
  onion: (
    <>
      <circle cx="20" cy="20" r="16.500" fill="none" stroke={sky} strokeWidth="5" />
      <circle cx="20" cy="20" r="7.500" fill="none" stroke={sky} strokeWidth="5" />
    </>
  ),
  pasta: (
    <g transform="rotate(-45 20 20)" fill={yolk}>
      <rect x="2" y="3" width="36" height="9" rx="1" />
      <rect x="2" y="15.500" width="36" height="9" rx="1" />
      <rect x="2" y="28" width="36" height="9" rx="1" />
    </g>
  ),
  peas: (
    <g fill={leaf}>
      <circle cx="20" cy="10" r="9" />
      <circle cx="10" cy="28" r="9" />
      <circle cx="30" cy="28" r="9" />
    </g>
  ),
  potato: (
    <path d="M9 9C17 1 33 3 37 14c4 10-3 21-16 22C8 37 1 30 2 21c1-6 3-8 7-12Z" fill={yolk} />
  ),
  rice: (
    <g fill={sky}>
      <rect x="3" y="4" width="10" height="22" rx="5" transform="rotate(-20 8 15)" />
      <rect x="25" y="2" width="10" height="22" rx="5" transform="rotate(24 30 13)" />
      <rect x="15" y="17" width="10" height="22" rx="5" transform="rotate(80 20 28)" />
    </g>
  ),
  tomato: (
    <>
      <circle cx="20" cy="22" r="17" fill={red} />
      <path d="m20 2 3 6 8-1-5 6 3 6-9-3-9 3 3-6-5-6 8 1Z" fill={leaf} />
    </>
  ),
};

export const shapeNames = Object.keys(SIGNS) as Shape[];

export function Sign({
  shape,
  x,
  y,
  size,
}: {
  shape: Shape;
  x?: number;
  y?: number;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      x={x}
      y={y}
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      {SIGNS[shape]}
    </svg>
  );
}

export const STROKE = "M0 13C24 7 62 5 99 2l1 7C70 10 32 14 1 20Z";

/** The bowl from above, with the day's soup in it. */
export const SOUP_FILL = { tomato: red, green: leaf, yellow: yolk };
export function Bowl({
  colour,
  x,
  y,
  size,
}: {
  colour: keyof typeof SOUP_FILL;
  x?: number;
  y?: number;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 400 400"
      x={x}
      y={y}
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="200" cy="200" r="200" fill="var(--sec-bg)" />
      <circle cx="200" cy="200" r="154" fill={SOUP_FILL[colour]} />
      <path
        d="M96 128c46 44 98-26 144 14"
        fill="none"
        stroke="var(--sec-bg)"
        strokeWidth="15"
        strokeLinecap="round"
      />
      <path d="M118 226c-3-30 14-46 48-46 0 32-16 50-48 46Z" fill={deep} />
      <path d="M186 256c10-28 32-36 62-22-12 30-34 38-62 22Z" fill={deep} />
    </svg>
  );
}
