"use client";

import { type CSSProperties, useEffect, useId, useRef } from "react";

/**
 * Icons that change into their other state instead of being swapped for another icon:
 * a menu folds into a cross or a back arrow, play pulls apart into pause, a magnifier
 * unwinds into a close mark, the sun pulls in its rays and becomes the moon, an eye
 * closes behind a slash. Each icon is a 24×24 inline SVG whose parts move with CSS
 * transforms and stroke drawing (play/pause interpolates its points with
 * requestAnimationFrame), so they stay crisp at any size and colour with `currentColor`.
 * They're decoration: put them inside a real button that carries the label and
 * `aria-pressed` / `aria-expanded`. With reduced motion every state swaps at once.
 */
const css = `
.dti { overflow: visible; flex: none; }
.dti * { transform-box: view-box; }
.dti-menu :is(g, line) { transition: transform var(--dui-duration-base, 220ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)), opacity var(--dui-duration-base, 220ms); }
/* cross: the outer lines meet in the middle first, then turn. Closing runs the other way round. */
.dti-menu[data-variant="cross"] :is(.mt, .mb) { transition-delay: var(--dui-duration-base, 220ms); }
.dti-menu[data-variant="cross"] .rt { transform-origin: 12px 6px; }
.dti-menu[data-variant="cross"] .rb { transform-origin: 12px 18px; }
.dti-menu[data-variant="cross"] .mm { transform-origin: 12px 12px; }
.dti-menu[data-variant="cross"][data-open="true"] .mt { transform: translateY(6px); transition-delay: 0s; }
.dti-menu[data-variant="cross"][data-open="true"] .mb { transform: translateY(-6px); transition-delay: 0s; }
.dti-menu[data-variant="cross"][data-open="true"] .rt { transform: rotate(45deg); transition-delay: var(--dui-duration-base, 220ms); }
.dti-menu[data-variant="cross"][data-open="true"] .rb { transform: rotate(-45deg); transition-delay: var(--dui-duration-base, 220ms); }
.dti-menu[data-open="true"] .mm { transform: scaleX(0); opacity: 0; }
/* arrow: the outer lines fold down to the left end and become the arrowhead. */
.dti-menu[data-variant="arrow"] .rt { transform-origin: 4px 6px; }
.dti-menu[data-variant="arrow"] .rb { transform-origin: 4px 18px; }
.dti-menu[data-variant="arrow"] .mm { transform-origin: 20px 12px; }
.dti-menu[data-variant="arrow"] :is(.rt, .rb) { transition-duration: var(--dui-duration-slow, 360ms); }
.dti-menu[data-variant="arrow"][data-open="true"] .rt { transform: translate(1px, 6px) rotate(-45deg) scaleX(0.5); }
.dti-menu[data-variant="arrow"][data-open="true"] .rb { transform: translate(1px, -6px) rotate(45deg) scaleX(0.5); }
.dti-menu[data-variant="arrow"][data-open="true"] .mm { transform: scaleX(0.94); opacity: 1; }
/* spin: two lines cross while the whole mark makes a half turn. */
.dti-menu[data-variant="spin"] .sp { transform-origin: 12px 12px; transition-duration: calc(var(--dui-duration-slow, 360ms) * 1.4); }
.dti-menu[data-variant="spin"] .rt { transform-origin: 12px 9px; }
.dti-menu[data-variant="spin"] .rb { transform-origin: 12px 15px; }
.dti-menu[data-variant="spin"][data-open="true"] .sp { transform: rotate(180deg); }
.dti-menu[data-variant="spin"][data-open="true"] .rt { transform: translateY(3px) rotate(45deg) scaleX(0.9); }
.dti-menu[data-variant="spin"][data-open="true"] .rb { transform: translateY(-3px) rotate(-45deg) scaleX(0.9); }

/* search ↔ close: the ring unwinds, the handle slides up the diagonal into one stroke of the X, the other stroke draws. */
.dti-search path { transition: stroke-dashoffset var(--dui-duration-slow, 360ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)), stroke-dasharray var(--dui-duration-slow, 360ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.dti-search .ring { stroke-dasharray: 1 2; stroke-dashoffset: 0; }
.dti-search .handle { stroke-dasharray: 0.34 2; stroke-dashoffset: -0.66; }
.dti-search .cross { stroke-dasharray: 1 2; stroke-dashoffset: 1; transition-delay: 0s; }
.dti-search[data-open="true"] .ring { stroke-dashoffset: -1; }
.dti-search[data-open="true"] .handle { stroke-dasharray: 0.86 2; stroke-dashoffset: 0; }
.dti-search[data-open="true"] .cross { stroke-dashoffset: 0; transition-delay: calc(var(--dui-duration-base, 220ms) * 0.6); }

/* sun ↔ moon */
.dti-theme .turn { transform-origin: 12px 12px; transition: transform calc(var(--dui-duration-slow, 360ms) * 1.5) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.dti-theme .body { transform-origin: 12px 12px; transition: transform var(--dui-duration-slow, 360ms) cubic-bezier(0.34, 1.4, 0.64, 1); }
.dti-theme .cut { transform: translate(8px, -8px); transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.dti-theme .ray { transform-origin: 12px 12px; transition: transform var(--dui-duration-base, 220ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)), opacity var(--dui-duration-base, 220ms);
  transition-delay: calc(var(--i) * 25ms + 120ms); }
.dti-theme[data-dark="true"] .turn { transform: rotate(-40deg); }
.dti-theme[data-dark="true"] .body { transform: scale(1.8); transition-delay: 90ms; }
.dti-theme[data-dark="true"] .cut { transform: none; transition-delay: 90ms; }
.dti-theme[data-dark="true"] .ray { transform: scale(0.3); opacity: 0; transition-delay: calc(var(--i) * 25ms); }

/* eye ↔ eye with a slash */
@keyframes dti-eye-open { 0% { transform: scaleY(0.1); } 100% { transform: none; } }
@keyframes dti-eye-blink { 0%, 94%, 100% { transform: none; } 97% { transform: scaleY(0.1); } }
.dti-eye .lid { transform-origin: 12px 12px; transition: transform var(--dui-duration-base, 220ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.dti-eye .pupil { transform-origin: 12px 12px; transition: transform var(--dui-duration-base, 220ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.dti-eye :is(.slash, .gap) { stroke-dasharray: 1 2; stroke-dashoffset: 0; transition: stroke-dashoffset var(--dui-duration-slow, 360ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.dti-eye[data-visible="true"] :is(.slash, .gap) { stroke-dashoffset: 1; transition-duration: var(--dui-duration-base, 220ms); }
.dti-eye[data-visible="true"] .lid { animation: dti-eye-open var(--dui-duration-slow, 360ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)), dti-eye-blink 5s 1.5s ease-in-out infinite; }
.dti-eye[data-visible="false"] .lid { transform: scaleY(0.82); }
.dti-eye[data-visible="false"] .pupil { transform: scale(0.75); }

@media (prefers-reduced-motion: reduce) {
  .dti, .dti * { transition-duration: 0s !important; transition-delay: 0s !important; animation: none !important; }
}
`;

const Style = () => (
  <style href="drapeui-icon-toggles" precedence="drapeui">
    {css}
  </style>
);

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** A useId that's safe inside url(#…). */
function useSvgId(prefix: string) {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

interface IconProps {
  /** Rendered size in px (the drawing is 24×24). */
  size?: number;
  className?: string;
}

/**
 * Three lines that become a cross (`cross`: meet, then turn), a back arrow (`arrow`: the
 * outer lines fold into its head) or, with two lines, a cross that spins in (`spin`).
 */
export function MenuIcon({
  open,
  variant = "cross",
  size = 24,
  className,
}: IconProps & { open: boolean; variant?: "cross" | "arrow" | "spin" }) {
  return (
    <>
      <Style />
      <svg
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        className={`dti dti-menu ${className ?? ""}`}
        data-open={open}
        data-variant={variant}
      >
        {variant === "spin" ? (
          <g className="sp">
            <line className="rt" x1="4" y1="9" x2="20" y2="9" />
            <line className="rb" x1="4" y1="15" x2="20" y2="15" />
          </g>
        ) : (
          <>
            <g className="mt">
              <line className="rt" x1="4" y1="6" x2="20" y2="6" />
            </g>
            <line className="mm" x1="4" y1="12" x2="20" y2="12" />
            <g className="mb">
              <line className="rb" x1="4" y1="18" x2="20" y2="18" />
            </g>
          </>
        )}
      </svg>
    </>
  );
}

// Play is a triangle cut into two halves; pause is two bars. Each half moves to a bar.
const PLAY: number[][] = [
  [7, 4.5, 13.25, 8.25, 13.25, 15.75, 7, 19.5],
  [13.25, 8.25, 19.5, 12, 19.5, 12, 13.25, 15.75],
];
const PAUSE: number[][] = [
  [6, 5, 10, 5, 10, 19, 6, 19],
  [14, 5, 18, 5, 18, 19, 14, 19],
];
const points = (half: number, t: number) =>
  PLAY[half].map((v, i) => (v + (PAUSE[half][i] - v) * t).toFixed(2)).join(" ");

/** Play pulls apart into pause and back: the triangle's two halves each become a bar. */
export function PlayPauseIcon({ playing, size = 24, className }: IconProps & { playing: boolean }) {
  const left = useRef<SVGPolygonElement>(null);
  const right = useRef<SVGPolygonElement>(null);
  const initial = useRef(playing ? 1 : 0);
  const t = useRef(initial.current);

  useEffect(() => {
    const target = playing ? 1 : 0;
    const paint = () => {
      left.current?.setAttribute("points", points(0, t.current));
      right.current?.setAttribute("points", points(1, t.current));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t.current = target;
      paint();
      return;
    }
    const from = t.current;
    const start = performance.now();
    const duration = 280;
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      t.current = from + (target - from) * (1 - (1 - k) ** 3);
      paint();
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  return (
    <>
      <Style />
      <svg
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        fill="currentColor"
        strokeWidth={1.5}
        className={`dti ${className ?? ""}`}
      >
        <polygon ref={left} points={points(0, initial.current)} />
        <polygon ref={right} points={points(1, initial.current)} />
      </svg>
    </>
  );
}

/** A magnifier that unwinds into a close mark: its handle becomes one stroke of the X. */
export function SearchCloseIcon({ open, size = 24, className }: IconProps & { open: boolean }) {
  return (
    <>
      <Style />
      <svg
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        className={`dti dti-search ${className ?? ""}`}
        data-open={open}
      >
        <path className="ring" pathLength={1} d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z" />
        <path className="handle" pathLength={1} d="M6 6L20 20" />
        <path className="cross" pathLength={1} d="M18 6L6 18" />
      </svg>
    </>
  );
}

const RAYS = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  const r = (n: number) => Math.round(n * 100) / 100;
  return {
    x1: r(12 + Math.cos(a) * 7.2),
    y1: r(12 + Math.sin(a) * 7.2),
    x2: r(12 + Math.cos(a) * 9.6),
    y2: r(12 + Math.sin(a) * 9.6),
  };
});

/** A sun whose rays pull in one by one while its disc swells and a shadow cuts the crescent. */
export function ThemeIcon({ dark, size = 24, className }: IconProps & { dark: boolean }) {
  const mask = useSvgId("dti-moon");
  return (
    <>
      <Style />
      <svg
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        className={`dti dti-theme ${className ?? ""}`}
        data-dark={dark}
      >
        <mask id={mask} maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32">
          <rect x="-4" y="-4" width="32" height="32" fill="white" />
          <circle className="cut" cx="17" cy="7.5" r="5.6" fill="black" stroke="none" />
        </mask>
        <g className="turn">
          <circle
            className="body"
            cx="12"
            cy="12"
            r="4.1"
            fill="currentColor"
            stroke="none"
            mask={`url(#${mask})`}
          />
          {RAYS.map((r, i) => (
            <line
              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed ring of rays
              key={i}
              className="ray"
              style={{ "--i": i } as CSSProperties}
              {...r}
            />
          ))}
        </g>
      </svg>
    </>
  );
}

/** An eye that opens with a blink (and blinks now and then), or closes a little behind a slash. */
export function EyeIcon({ visible, size = 24, className }: IconProps & { visible: boolean }) {
  const mask = useSvgId("dti-eye");
  return (
    <>
      <Style />
      <svg
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        className={`dti dti-eye ${className ?? ""}`}
        data-visible={visible}
      >
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="white" />
          <path className="gap" pathLength={1} d="M4 4L20 20" stroke="black" strokeWidth={4.5} />
        </mask>
        <g mask={`url(#${mask})`}>
          <g className="lid">
            <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
            <circle className="pupil" cx="12" cy="12" r="2.8" />
          </g>
        </g>
        <path className="slash" pathLength={1} d="M4 4L20 20" />
      </svg>
    </>
  );
}
