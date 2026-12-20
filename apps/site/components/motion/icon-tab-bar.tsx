"use client";

import { type CSSProperties, type ReactNode, useRef } from "react";

/**
 * A floating tab bar where a pill slides under the chosen tab and the chosen icon acts out
 * its own small move as it's picked: the house roof hops, the compass needle spins past
 * north and settles, the bookmark drops and stretches, the profile nods. The other icons
 * stay still. It's a real tablist (arrow keys, Home and End move and select). With reduced
 * motion the pill jumps and the icons don't move.
 */
const css = `
.dtb { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); padding: 0.35rem; border-radius: 1.4rem;
  background: var(--tab-bar-bg, oklch(0.2 0.01 260)); color: var(--tab-bar-fg, oklch(0.72 0.01 260)); box-shadow: 0 10px 30px -12px rgb(0 0 0 / 0.45); }
.dtb-pill { position: absolute; top: 0.35rem; bottom: 0.35rem; left: 0.35rem; width: calc((100% - 0.7rem) / var(--n)); border-radius: 1.05rem;
  background: var(--tab-bar-pill, oklch(1 0 0 / 0.12)); transform: translateX(calc(var(--i) * 100%));
  transition: transform calc(var(--dui-duration-slow, 360ms) * 1.1) cubic-bezier(0.34, 1.3, 0.64, 1); }
.dtb-tab { position: relative; display: grid; justify-items: center; gap: 0.15rem; padding: 0.5rem 0.25rem 0.4rem; border: 0; border-radius: 1.05rem; background: none;
  color: inherit; font-size: 0.66rem; font-weight: 600; letter-spacing: 0.01em; cursor: pointer; transition: color var(--dui-duration-base, 220ms); }
.dtb-tab[aria-selected="true"] { color: var(--tab-bar-active, white); }
@media (hover: hover) { .dtb-tab:not([aria-selected="true"]):hover { color: var(--tab-bar-hover, oklch(0.88 0.01 260)); } }
.dtb-tab:focus-visible { outline: 2px solid var(--ring); outline-offset: -2px; }
.dtb-tab svg { width: 1.45rem; height: 1.45rem; overflow: visible; }
.dtb-tab svg * { transform-box: view-box; }
@keyframes dtb-roof { 0%, 100% { transform: none; } 35% { transform: translateY(-3.5px); } 65% { transform: translateY(0.6px); } 82% { transform: translateY(-0.8px); } }
@keyframes dtb-house { 0%, 100% { transform: none; } 30% { transform: scale(1.06, 0.9); } 60% { transform: scale(0.97, 1.04); } }
@keyframes dtb-needle { 0% { transform: none; } 65% { transform: rotate(410deg); } 82% { transform: rotate(350deg); } 100% { transform: rotate(360deg); } }
@keyframes dtb-mark { 0% { transform: scaleY(0.55); } 55% { transform: scaleY(1.12); } 78% { transform: scaleY(0.96); } 100% { transform: none; } }
@keyframes dtb-nod { 0%, 100% { transform: none; } 25% { transform: translateY(1.8px) rotate(-6deg); } 50% { transform: translateY(-0.6px); } 72% { transform: translateY(1.2px) rotate(4deg); } }
@keyframes dtb-shoulders { 0%, 100% { transform: none; } 25% { transform: translateY(0.6px); } 72% { transform: translateY(0.4px); } }
.dtb .roof { transform-origin: 12px 11px; }
.dtb .house { transform-origin: 12px 20.5px; }
.dtb .needle { transform-origin: 12px 12px; }
.dtb .mark { transform-origin: 12px 3.5px; }
.dtb .head { transform-origin: 12px 11px; }
.dtb .fillable { fill: currentColor; fill-opacity: 0; transition: fill-opacity var(--dui-duration-slow, 360ms); }
.dtb-tab[aria-selected="true"] .fillable { fill-opacity: 0.2; }
.dtb-tab[aria-selected="true"] .roof { animation: dtb-roof 620ms var(--dui-ease-out, ease-out); }
.dtb-tab[aria-selected="true"] .house { animation: dtb-house 620ms var(--dui-ease-out, ease-out); }
.dtb-tab[aria-selected="true"] .needle { animation: dtb-needle 1s cubic-bezier(0.3, 0.7, 0.3, 1); }
.dtb-tab[aria-selected="true"] .mark { animation: dtb-mark 560ms var(--dui-ease-out, ease-out); }
.dtb-tab[aria-selected="true"] .head { animation: dtb-nod 760ms ease-in-out; }
.dtb-tab[aria-selected="true"] .shoulders { animation: dtb-shoulders 760ms ease-in-out; }
@media (prefers-reduced-motion: reduce) {
  .dtb-pill, .dtb .fillable { transition: none; }
  .dtb-tab svg * { animation: none !important; }
}
`;

export type TabIconName = "home" | "explore" | "saved" | "profile";

const ICONS: Record<TabIconName, ReactNode> = {
  home: (
    <>
      <path
        className="house fillable"
        d="M5.5 10v9a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-9"
      />
      <path className="roof" d="M3 11.5 12 4l9 7.5" />
      <path className="house" d="M10 20.5v-5h4v5" />
    </>
  ),
  explore: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path className="needle fillable" d="M15.6 8.4 13.3 13.3 8.4 15.6l2.3-4.9z" />
    </>
  ),
  saved: (
    <path
      className="mark fillable"
      d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.4-6.5 4.4v-16a1 1 0 0 1 1-1z"
    />
  ),
  profile: (
    <>
      <circle className="head fillable" cx="12" cy="8" r="3.8" />
      <path className="shoulders" d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </>
  ),
};

export interface IconTabBarItem {
  id: string;
  label: string;
  icon: TabIconName;
}

export function IconTabBar({
  tabs,
  value,
  onValueChange,
  panelId,
  label,
  className,
  style,
}: {
  tabs: IconTabBarItem[];
  value: string;
  onValueChange: (id: string) => void;
  /** The id of the panel the tabs control. */
  panelId: string;
  /** Accessible name of the tab list. */
  label: string;
  className?: string;
  style?: CSSProperties;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(
    0,
    tabs.findIndex((t) => t.id === value),
  );
  const go = (i: number) => {
    const next = (i + tabs.length) % tabs.length;
    onValueChange(tabs[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label={label}
      className={`dtb ${className ?? ""}`}
      style={{ ...style, "--i": index, "--n": tabs.length } as CSSProperties}
      onKeyDown={(e) => {
        const keys: Record<string, number> = {
          ArrowRight: index + 1,
          ArrowLeft: index - 1,
          Home: 0,
          End: tabs.length - 1,
        };
        if (e.key in keys) {
          e.preventDefault();
          go(keys[e.key]);
        }
      }}
    >
      <style href="drapeui-icon-tab-bar" precedence="drapeui">
        {css}
      </style>
      <span aria-hidden className="dtb-pill" />
      {tabs.map((t, i) => (
        <button
          key={t.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="tab"
          id={`${panelId}-tab-${t.id}`}
          aria-selected={i === index}
          aria-controls={panelId}
          tabIndex={i === index ? 0 : -1}
          className="dtb-tab"
          onClick={() => onValueChange(t.id)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            {ICONS[t.icon]}
          </svg>
          {t.label}
        </button>
      ))}
    </div>
  );
}
