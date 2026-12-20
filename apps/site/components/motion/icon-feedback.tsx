import { type CSSProperties, useId } from "react";

/**
 * Icons that answer an action: a heart that fills from the bottom like a glass and throws
 * out a ring of sparks, a bell that swings with its clapper a beat behind, a badge that
 * pops its new number, checks that draw themselves (a success ring, a checkbox, message
 * ticks), a copy mark whose sheets stack into a check, a bin that opens its lid for the
 * file falling in, and a download arrow that sinks into a tray that fills.
 *
 * Each is a 24×24 inline SVG coloured with `currentColor`; accent colours come from
 * `--icon-like`, `--icon-ok`, `--icon-read` and `--icon-badge`. One-off animations (bell,
 * success, bin) replay when their `ring`/`run` number changes. Put them inside a real
 * button with a label. With reduced motion they show their end state at once.
 */
const css = `
.dfi { overflow: visible; flex: none; }
.dfi * { transform-box: view-box; }

/* heart */
@keyframes dfi-pop { 0% { transform: none; } 25% { transform: scale(0.8); } 60% { transform: scale(1.16); } 100% { transform: none; } }
@keyframes dfi-slosh { from { transform: translateX(-6px); } to { transform: none; } }
@keyframes dfi-ring { 0% { transform: scale(0.3); opacity: 0.9; stroke-width: 3; } 100% { transform: scale(1.25); opacity: 0; stroke-width: 0.5; } }
@keyframes dfi-spark { 0% { transform: scale(0.55); opacity: 0; } 30% { opacity: 1; } 100% { transform: scale(1.15); opacity: 0; } }
.dfi-heart { transition: color var(--dui-duration-base, 220ms); }
.dfi-heart[data-liked="true"] { color: var(--icon-like, oklch(0.63 0.22 18)); }
.dfi-heart .pop { transform-origin: 12px 13px; }
.dfi-heart .rise { transform: translateY(19px); transition: transform var(--dui-duration-base, 220ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.dfi-heart[data-liked="true"] .rise { transform: none; transition-duration: calc(var(--dui-duration-slow, 360ms) * 1.3); }
.dfi-heart[data-liked="true"] .wave { animation: dfi-slosh calc(var(--dui-duration-slow, 360ms) * 1.3) linear; }
.dfi-heart[data-liked="true"] .pop { animation: dfi-pop calc(var(--dui-duration-slow, 360ms) * 1.2) var(--dui-ease-out, ease-out); }
.dfi-heart :is(.ring, .spark) { transform-origin: 12px 12.5px; opacity: 0; }
.dfi-heart[data-liked="true"] .ring { animation: dfi-ring 520ms 60ms var(--dui-ease-out, ease-out) both; }
.dfi-heart[data-liked="true"] .spark { animation: dfi-spark 560ms 120ms var(--dui-ease-out, ease-out) both; }

/* bell */
@keyframes dfi-swing { 0%, 100% { transform: none; } 12% { transform: rotate(18deg); } 28% { transform: rotate(-15deg); } 44% { transform: rotate(10deg); } 60% { transform: rotate(-6deg); } 76% { transform: rotate(3deg); } }
@keyframes dfi-clap { 0%, 100% { transform: none; } 16% { transform: translateX(-2.2px); } 32% { transform: translateX(2px); } 48% { transform: translateX(-1.4px); } 64% { transform: translateX(0.8px); } }
.dfi-bell .swing { transform-origin: 12px 3px; }
.dfi-bell[data-ringing="true"] .swing { animation: dfi-swing 900ms ease-in-out; }
.dfi-bell[data-ringing="true"] .clapper { animation: dfi-clap 900ms 50ms ease-in-out; }

/* badge */
@keyframes dfi-badge-in { 0% { transform: translateY(45%) scale(0.4); opacity: 0; } 70% { transform: translateY(-8%) scale(1.12); opacity: 1; } 100% { transform: none; } }
.dfi-badge { position: absolute; top: -0.2rem; right: -0.25rem; display: grid; place-items: center; min-width: 1.15rem; height: 1.15rem; padding: 0 0.3rem;
  border-radius: 9999px; background: var(--icon-badge, oklch(0.6 0.22 27)); color: white; font-size: 0.68rem; font-weight: 700; line-height: 1;
  box-shadow: 0 0 0 2px var(--badge-ring, var(--card)); pointer-events: none; font-variant-numeric: tabular-nums;
  transition: transform var(--dui-duration-base, 220ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)), opacity var(--dui-duration-base, 220ms); }
.dfi-badge[data-empty="true"] { transform: scale(0); opacity: 0; }
.dfi-badge > span { animation: dfi-badge-in 420ms cubic-bezier(0.34, 1.4, 0.64, 1); }

/* drawing checks */
@keyframes dfi-draw { from { stroke-dashoffset: 1; } }
@keyframes dfi-bump { 0%, 100% { transform: none; } 50% { transform: scale(1.1); } }
@keyframes dfi-disc { from { transform: scale(0); opacity: 0; } }
.dfi-success { color: var(--icon-ok, oklch(0.6 0.15 150)); }
.dfi-success :is(.circle, .tick) { stroke-dasharray: 1 2; }
.dfi-success .circle { animation: dfi-draw 520ms var(--dui-ease-out, ease-out) both; }
.dfi-success .tick { animation: dfi-draw 320ms 420ms var(--dui-ease-out, ease-out) both; }
.dfi-success .all { transform-origin: 12px 12px; animation: dfi-bump 360ms 680ms var(--dui-ease-out, ease-out); }
.dfi-success .disc { transform-origin: 12px 12px; opacity: 0.14; animation: dfi-disc 420ms 420ms cubic-bezier(0.34, 1.4, 0.64, 1) both; }

.dfi-box .fill { transform-origin: 12px 12px; transform: scale(0.4); opacity: 0;
  transition: transform var(--dui-duration-base, 220ms) cubic-bezier(0.34, 1.4, 0.64, 1), opacity var(--dui-duration-fast, 150ms); }
.dfi-box .tick { stroke: var(--icon-on-fill, var(--background)); stroke-dasharray: 1 2; stroke-dashoffset: 1; transition: stroke-dashoffset var(--dui-duration-fast, 150ms) var(--dui-ease-out, ease-out); }
.dfi-box[data-checked="true"] .fill { transform: none; opacity: 1; }
.dfi-box[data-checked="true"] .tick { stroke-dashoffset: 0; transition-duration: var(--dui-duration-slow, 360ms); transition-delay: 80ms; }

@keyframes dfi-hand { to { transform: rotate(360deg); } }
.dfi-ticks { transition: color var(--dui-duration-slow, 360ms); }
.dfi-ticks[data-state="read"] { color: var(--icon-read, oklch(0.6 0.16 245)); }
.dfi-ticks .clock { transform-origin: 12px 12px; transition: transform var(--dui-duration-base, 220ms), opacity var(--dui-duration-base, 220ms); }
.dfi-ticks .hand { transform-origin: 12px 12px; animation: dfi-hand 1.2s linear infinite; }
.dfi-ticks:not([data-state="sending"]) .clock { transform: scale(0.4); opacity: 0; }
.dfi-ticks :is(.t1, .t2) { stroke-dasharray: 1 2; stroke-dashoffset: 1; transition: stroke-dashoffset var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out); }
.dfi-ticks:not([data-state="sending"]) .t1 { stroke-dashoffset: 0; transition-delay: 120ms; }
.dfi-ticks[data-state="read"] .t2 { stroke-dashoffset: 0; }

/* copy → check */
.dfi-copy { transition: color var(--dui-duration-base, 220ms); }
.dfi-copy[data-copied="true"] { color: var(--icon-ok, oklch(0.6 0.15 150)); }
.dfi-copy :is(.rear, .front) { transform-origin: 14.75px 14.75px; transition: transform var(--dui-duration-base, 220ms) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)), opacity var(--dui-duration-base, 220ms); }
.dfi-copy .front { transition-delay: 60ms; }
.dfi-copy .tick { stroke-dasharray: 1 2; stroke-dashoffset: 1; transition: stroke-dashoffset var(--dui-duration-fast, 150ms); }
.dfi-copy[data-copied="true"] .rear { transform: translate(5.5px, 5.5px); opacity: 0; transition-delay: 0s; }
.dfi-copy[data-copied="true"] .front { transform: scale(0.45); opacity: 0; transition-delay: 90ms; }
.dfi-copy[data-copied="true"] .tick { stroke-dashoffset: 0; transition-duration: var(--dui-duration-slow, 360ms); transition-delay: 200ms; }
.dfi-copy[data-copied="false"] :is(.rear, .front) { transition-delay: 120ms; }

/* bin */
@keyframes dfi-lid { 0% { transform: none; } 22%, 66% { transform: translateY(-0.5px) rotate(-72deg); } 82% { transform: rotate(5deg); } 100% { transform: none; } }
@keyframes dfi-fall { 0% { transform: translateY(-3px); opacity: 0; } 22% { transform: translateY(-3px); opacity: 1; } 64% { transform: translateY(17px); opacity: 1; } 100% { transform: translateY(17px); opacity: 0; } }
@keyframes dfi-wobble { 0%, 74%, 100% { transform: none; } 84% { transform: rotate(-5deg); } 92% { transform: rotate(3deg); } }
.dfi-bin .lid { transform-origin: 3.5px 6px; }
.dfi-bin .can { transform-origin: 12px 21.5px; }
.dfi-bin .item { opacity: 0; }
.dfi-bin[data-run="true"] .lid { animation: dfi-lid 950ms var(--dui-ease-out, ease-out); }
.dfi-bin[data-run="true"] .item { animation: dfi-fall 950ms cubic-bezier(0.55, 0, 0.8, 0.4); }
.dfi-bin[data-run="true"] .body { animation: dfi-wobble 950ms ease-in-out; }

/* download */
@keyframes dfi-sink { from { transform: translateY(-13px); } to { transform: translateY(13px); } }
@keyframes dfi-settle { 0%, 100% { transform: none; } 40% { transform: translateY(1.5px); } }
.dfi-dl { transition: color var(--dui-duration-base, 220ms); }
.dfi-dl[data-state="done"] { color: var(--icon-ok, oklch(0.6 0.15 150)); }
.dfi-dl .arrow { transition: opacity var(--dui-duration-fast, 150ms); }
.dfi-dl[data-state="busy"] .arrow { animation: dfi-sink 800ms cubic-bezier(0.5, 0, 0.9, 0.6) infinite; }
.dfi-dl[data-state="done"] .arrow { opacity: 0; }
.dfi-dl .fill { transform-origin: 6px 17px; transform: scaleX(var(--p, 0)); transition: transform var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out); }
.dfi-dl .tick { stroke-dasharray: 1 2; stroke-dashoffset: 1; }
.dfi-dl[data-state="done"] .tick { stroke-dashoffset: 0; transition: stroke-dashoffset var(--dui-duration-slow, 360ms) 120ms var(--dui-ease-out, ease-out); }
.dfi-dl[data-state="done"] .tray { animation: dfi-settle 360ms var(--dui-ease-out, ease-out); }

@media (prefers-reduced-motion: reduce) {
  .dfi, .dfi *, .dfi-badge, .dfi-badge * { transition-duration: 0s !important; transition-delay: 0s !important; animation: none !important; }
  .dfi-dl[data-state="busy"] .arrow { transform: translateY(2px); }
}
`;

const Style = () => (
  <style href="drapeui-icon-feedback" precedence="drapeui">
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

function useSvgId(prefix: string) {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

interface IconProps {
  size?: number;
  className?: string;
}

const HEART =
  "M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.8 3.7 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.9 1.2-1.8 2.8-2.9 4.8-2.9 3.5 0 5.6 3.3 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z";

const SPARKS = Array.from({ length: 8 }, (_, i) => {
  const a = ((i * 45 + 22.5) * Math.PI) / 180;
  const r = (n: number) => Math.round(n * 100) / 100;
  return {
    x1: r(12 + Math.cos(a) * 11.5),
    y1: r(12.5 + Math.sin(a) * 11.5),
    x2: r(12 + Math.cos(a) * 14),
    y2: r(12.5 + Math.sin(a) * 14),
  };
});

/** A heart that fills from the bottom with a slosh, squashes and pops, and sends out sparks. */
export function HeartIcon({ liked, size = 24, className }: IconProps & { liked: boolean }) {
  const clip = useSvgId("dfi-heart");
  return (
    <>
      <Style />
      <svg
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        className={`dfi dfi-heart ${className ?? ""}`}
        data-liked={liked}
      >
        <clipPath id={clip}>
          <path d={HEART} />
        </clipPath>
        <circle className="ring" cx="12" cy="12.5" r="10.5" />
        {SPARKS.map((s, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed ring of sparks
          <line key={i} className="spark" {...s} />
        ))}
        <g className="pop">
          <g clipPath={`url(#${clip})`}>
            <g className="rise">
              <path
                className="wave"
                fill="currentColor"
                stroke="none"
                d="M-6 4q3-1.6 6 0t6 0 6 0 6 0 6 0 6 0V24H-6z"
              />
            </g>
          </g>
          <path d={HEART} />
        </g>
      </svg>
    </>
  );
}

/** A bell that swings from its top with the clapper a beat behind. Rings each time `ring` goes up. */
export function BellIcon({ ring, size = 24, className }: IconProps & { ring: number }) {
  return (
    <>
      <Style />
      <svg
        key={ring}
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        className={`dfi dfi-bell ${className ?? ""}`}
        data-ringing={ring > 0}
      >
        <g className="swing">
          <path d="M6 9a6 6 0 0 1 12 0c0 6.2 2.6 8 2.6 8H3.4S6 15.2 6 9z" />
          <path d="M12 3V2.5" />
        </g>
        <path className="clapper" d="M10.2 20.2a2 2 0 0 0 3.6 0" />
      </svg>
    </>
  );
}

/** A count bubble for an icon button: the new number pops up from below; at 0 it shrinks away. */
export function IconBadge({ count, max = 9 }: { count: number; max?: number }) {
  return (
    <span aria-hidden className="dfi-badge" data-empty={count === 0}>
      <Style />
      <span key={count}>{count > max ? `${max}+` : count || ""}</span>
    </span>
  );
}

/** A ring that draws itself, then the tick, then a small bump. Remount (change `key`) to replay. */
export function SuccessCheckIcon({ size = 24, className }: IconProps) {
  return (
    <>
      <Style />
      <svg
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        className={`dfi dfi-success ${className ?? ""}`}
      >
        <circle className="disc" cx="12" cy="12" r="9" fill="currentColor" stroke="none" />
        <g className="all">
          <path className="circle" pathLength={1} d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z" />
          <path className="tick" pathLength={1} d="M8 12.4l2.8 2.8 5.4-5.6" />
        </g>
      </svg>
    </>
  );
}

/** A checkbox whose fill springs in and whose tick draws. */
export function CheckboxIcon({ checked, size = 24, className }: IconProps & { checked: boolean }) {
  return (
    <>
      <Style />
      <svg
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        className={`dfi dfi-box ${className ?? ""}`}
        data-checked={checked}
      >
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
        <rect
          className="fill"
          x="3.5"
          y="3.5"
          width="17"
          height="17"
          rx="4.5"
          fill="currentColor"
        />
        <path className="tick" pathLength={1} d="M8 12.3l2.7 2.7L16.2 9.4" strokeWidth={2} />
      </svg>
    </>
  );
}

/** Message status: a turning clock while sending, one tick when sent, a second tick and colour when read. */
export function TicksIcon({
  state,
  size = 24,
  className,
}: IconProps & { state: "sending" | "sent" | "read" }) {
  return (
    <>
      <Style />
      <svg
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        className={`dfi dfi-ticks ${className ?? ""}`}
        data-state={state}
      >
        <g className="clock">
          <circle cx="12" cy="12" r="6.5" />
          <path className="hand" d="M12 12V8.5" />
        </g>
        <path className="t1" pathLength={1} d="M2.5 12.5l4 4 8.5-9" />
        <path className="t2" pathLength={1} d="M11 16.5l8.5-9" />
      </svg>
    </>
  );
}

/** Two sheets: on copy the back one slides onto the front, both shrink away and a tick draws. */
export function CopyCheckIcon({ copied, size = 24, className }: IconProps & { copied: boolean }) {
  return (
    <>
      <Style />
      <svg
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        className={`dfi dfi-copy ${className ?? ""}`}
        data-copied={copied}
      >
        <path className="rear" d="M15.5 5.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2h.5" />
        <rect className="front" x="8.5" y="8.5" width="12.5" height="12.5" rx="2" />
        <path className="tick" pathLength={1} d="M6.5 12.5l3.6 3.6 7.6-8" />
      </svg>
    </>
  );
}

/** A bin that lifts its lid, takes a falling page and wobbles shut. Plays each time `run` goes up. */
export function TrashIcon({ run, size = 24, className }: IconProps & { run: number }) {
  const clip = useSvgId("dfi-bin");
  return (
    <>
      <Style />
      <svg
        key={run}
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        className={`dfi dfi-bin ${className ?? ""}`}
        data-run={run > 0}
      >
        <clipPath id={clip}>
          <rect x="0" y="-14" width="24" height="19.6" />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          <path className="item" d="M9.6-8h3.4l1.6 1.6V-1H9.6z" />
        </g>
        <g className="body">
          <g className="lid">
            <path d="M3.5 6h17" />
            <path d="M9 6V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6" />
          </g>
          <g className="can">
            <path d="M5.5 6l.9 13.6a2 2 0 0 0 2 1.9h7.2a2 2 0 0 0 2-1.9L18.5 6" />
            <path d="M10 10.5v6.5M14 10.5v6.5" />
          </g>
        </g>
      </svg>
    </>
  );
}

/**
 * A download mark: while `state` is busy the arrow keeps sinking into the tray and the tray
 * fills to `progress` (0–1); when done the arrow is gone, the tray settles and a tick draws.
 */
export function DownloadIcon({
  state,
  progress = 0,
  size = 24,
  className,
}: IconProps & { state: "idle" | "busy" | "done"; progress?: number }) {
  const clip = useSvgId("dfi-dl");
  const p = state === "done" ? 1 : state === "idle" ? 0 : Math.max(0, Math.min(1, progress));
  return (
    <>
      <Style />
      <svg
        {...svgProps}
        aria-hidden
        width={size}
        height={size}
        className={`dfi dfi-dl ${className ?? ""}`}
        data-state={state}
        style={{ "--p": p.toFixed(3) } as CSSProperties}
      >
        <clipPath id={clip}>
          <rect x="0" y="0.5" width="24" height="16" />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          <g className="arrow">
            <path d="M12 4v10.5M7.5 10l4.5 4.5 4.5-4.5" />
          </g>
        </g>
        <path className="tick" pathLength={1} d="M8.6 9.2l2.4 2.4 4.6-4.9" />
        <g className="tray">
          <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
          <rect
            className="fill"
            x="6"
            y="16.6"
            width="12"
            height="1.6"
            rx="0.8"
            fill="currentColor"
            stroke="none"
          />
        </g>
      </svg>
    </>
  );
}
