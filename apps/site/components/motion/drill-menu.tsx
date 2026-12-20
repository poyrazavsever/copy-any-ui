"use client";

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useMenuNav } from "./use-menu-nav";

/**
 * A menu whose submenus slide in from the side inside the same box, instead of opening a
 * second flyout that can fall off a small screen. Pick "Move to" and its list slides in from
 * the right while the main list slides a little to the left and fades; the back row at the
 * top (or the Left arrow) slides them back. The box's bottom edge glides to the new list's
 * height with a clip, so nothing below jumps. Right arrow opens a submenu, Left goes back.
 * With reduced motion the lists swap with a fade.
 */
const css = `
.drape-drill { position: absolute; z-index: 30; top: calc(100% + 6px); width: 15rem; max-width: calc(100vw - 3rem);
  filter: drop-shadow(0 0 0.6px color-mix(in oklab, var(--foreground, #000) 30%, transparent)) drop-shadow(0 12px 20px rgb(0 0 0 / 0.14));
  transform-origin: top right; transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), visibility 0s; }
.drape-drill[data-closed] { opacity: 0; transform: scale(0.96) translateY(-4px); visibility: hidden; pointer-events: none;
  transition: opacity var(--dui-duration-fast, 120ms) linear, transform var(--dui-duration-fast, 120ms) var(--dui-ease-out, ease-out), visibility 0s linear var(--dui-duration-fast, 120ms); }
.drape-drill:focus { outline: none; }
.drape-drill__box { display: grid; overflow: hidden; background: var(--popover, #fff); color: var(--popover-foreground, #000);
  clip-path: inset(0 0 var(--cut, 0px) 0 round 12px); transition: clip-path var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out); }
.drape-drill__panel { grid-area: 1 / 1; align-self: start; padding: 4px;
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out), opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-drill__panel[data-pos="left"] { transform: translateX(-30%); opacity: 0; pointer-events: none; }
.drape-drill__panel[data-pos="right"] { transform: translateX(100%); opacity: 0; pointer-events: none;
  animation: drape-drill-out var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) both; }
@keyframes drape-drill-out { from { transform: none; opacity: 1; } }
@keyframes drape-drill-in { from { transform: translateX(100%); opacity: 0.4; } }
.drape-drill__panel[data-enter] { animation: drape-drill-in var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) both; }
@media (prefers-reduced-motion: reduce) {
  .drape-drill, .drape-drill[data-closed] { transform: none; }
  .drape-drill__box { transition: none; }
  .drape-drill__panel, .drape-drill__panel[data-pos] { transform: none !important; }
  .drape-drill__panel[data-enter] { animation-name: drape-drill-fade; }
  .drape-drill__panel[data-pos="right"] { animation: none; }
  @keyframes drape-drill-fade { from { opacity: 0; } }
}
`;

export interface DrillItem {
  label: string;
  icon?: ReactNode;
  /** Shown on the right, e.g. a shortcut or a count. */
  meta?: string;
  danger?: boolean;
  children?: DrillItem[];
  onSelect?: () => void;
}

interface DrillMenuProps {
  trigger: ReactNode;
  /** The button's accessible name (the trigger may be just an icon). */
  label: string;
  items: DrillItem[];
  align?: "start" | "end";
  triggerClassName?: string;
}

const chevron = (dir: "left" | "right") => (
  <svg
    aria-hidden
    viewBox="0 0 16 16"
    className="size-4 shrink-0 text-muted-foreground"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
  >
    <path
      d={dir === "right" ? "m6 4 4 4-4 4" : "m10 4-4 4 4 4"}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function DrillMenu({
  trigger,
  label,
  items,
  align = "end",
  triggerClassName = "",
}: DrillMenuProps) {
  const id = useId();
  const [path, setPath] = useState<number[]>([]);
  const [leaving, setLeaving] = useState<{
    depth: number;
    title?: string;
    items: DrillItem[];
  } | null>(null);
  const [cut, setCut] = useState(0);
  const [entered, setEntered] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  // The lists along the path: root, then each opened submenu.
  const levels: { title?: string; items: DrillItem[] }[] = [{ items }];
  for (const i of path) {
    const parent = levels[levels.length - 1]?.items[i];
    if (parent?.children) levels.push({ title: parent.label, items: parent.children });
  }
  const depth = levels.length - 1;
  const current = levels[depth] ?? { items };
  // In a submenu the first row is "back".
  const rows =
    depth > 0 ? [{ label: current.title ?? "Back" } as DrillItem, ...current.items] : current.items;

  const enter = (i: number) => {
    setLeaving(null);
    setEntered(depth + 1);
    setPath((p) => [...p, i]);
    // Land on the first real item, not the back row.
    nav.focusAfterRender(1);
  };
  const back = () => {
    if (depth === 0) return;
    setLeaving({ depth, title: current.title, items: current.items });
    setEntered(-1);
    const from = path[path.length - 1] ?? 0;
    setPath((p) => p.slice(0, -1));
    nav.focusAfterRender(depth - 1 > 0 ? from + 1 : from);
  };

  const nav = useMenuNav({
    count: rows.length,
    labels: rows.map((r) => r.label),
    onSelect: (i) => {
      if (depth > 0 && i === 0) {
        back();
        return false;
      }
      const item = rows[i];
      if (item?.children) {
        enter(depth > 0 ? i - 1 : i);
        return false;
      }
      item?.onSelect?.();
      return undefined;
    },
    // Back to the main list once the menu has faded out, not while it's still visible.
    onClose: () => {
      setTimeout(() => {
        setPath([]);
        setLeaving(null);
        setEntered(-1);
      }, 160);
    },
  });

  // Remove the list that slid away once it's out of sight.
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => setLeaving(null), 400);
    return () => clearTimeout(t);
  }, [leaving]);

  // Clip the box to the current list's height; the clip glides when it changes.
  useLayoutEffect(() => {
    const box = boxRef.current;
    const panel = panelRefs.current[depth];
    if (!box || !panel) return;
    setCut(Math.max(0, box.offsetHeight - panel.offsetHeight));
  });

  const renderRow = (item: DrillItem, i: number, live: boolean, isBack: boolean) => {
    const content = (
      <>
        {isBack
          ? chevron("left")
          : item.icon && (
              <span
                aria-hidden
                className="grid size-4 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4"
              >
                {item.icon}
              </span>
            )}
        <span className={`min-w-0 flex-1 truncate ${isBack ? "font-medium" : ""}`}>
          {item.label}
        </span>
        {item.meta && <span className="text-xs text-muted-foreground">{item.meta}</span>}
        {item.children && chevron("right")}
      </>
    );
    const cls = `flex cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none ${
      item.danger ? "text-destructive data-active:bg-destructive/10" : "data-active:bg-accent"
    } ${isBack ? "mb-1" : ""}`;
    if (!live)
      return (
        <div key={item.label} className={cls}>
          {content}
        </div>
      );
    return (
      <div
        key={item.label}
        {...nav.getItemProps(i)}
        tabIndex={-1}
        role="menuitem"
        aria-haspopup={item.children ? "menu" : undefined}
        aria-label={isBack ? `Back from ${item.label}` : undefined}
        className={cls}
      >
        {content}
      </div>
    );
  };

  const panel = (
    lv: { title?: string; items: DrillItem[] },
    d: number,
    pos: "left" | "center" | "right",
  ) => {
    const live = pos === "center";
    const list = d > 0 ? [{ label: lv.title ?? "Back" } as DrillItem, ...lv.items] : lv.items;
    return (
      <div
        key={pos === "right" ? `leave-${d}` : d}
        ref={(el) => {
          if (pos !== "right") panelRefs.current[d] = el;
        }}
        className="drape-drill__panel"
        data-pos={pos}
        data-enter={live && d === entered ? "" : undefined}
        aria-hidden={live ? undefined : true}
        inert={!live}
      >
        {list.map((item, i) => (
          <div key={item.label}>
            {d > 0 && i === 1 && <div className="-mx-1 mb-1 h-px bg-border" />}
            {renderRow(item, i, live, d > 0 && i === 0)}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div ref={nav.rootRef} className="relative inline-block">
      <style href="drapeui-drill-menu" precedence="drapeui">
        {css}
      </style>
      <button
        ref={(el) => {
          nav.triggerRef.current = el;
        }}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={nav.open}
        aria-controls={`${id}-menu`}
        className={triggerClassName}
        onClick={(e) => (nav.open ? nav.close() : nav.openMenu(e.detail === 0 ? "first" : "menu"))}
        onKeyDown={nav.onTriggerKeyDown}
      >
        {trigger}
      </button>
      <div
        ref={nav.menuRef}
        id={`${id}-menu`}
        role="menu"
        aria-label={depth > 0 ? current.title : label}
        tabIndex={-1}
        inert={!nav.open}
        data-closed={nav.open ? undefined : ""}
        className="drape-drill"
        style={align === "end" ? { right: 0 } : { left: 0, transformOrigin: "top left" }}
        onPointerLeave={nav.onMenuPointerLeave}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" && nav.active >= 0 && rows[nav.active]?.children) {
            e.preventDefault();
            enter(depth > 0 ? nav.active - 1 : nav.active);
          } else if ((e.key === "ArrowLeft" || e.key === "Backspace") && depth > 0) {
            e.preventDefault();
            back();
          } else nav.onMenuKeyDown(e);
        }}
      >
        <div
          ref={boxRef}
          className="drape-drill__box"
          style={{ "--cut": `${cut}px` } as CSSProperties}
        >
          {levels.map((lv, d) => panel(lv, d, d === depth ? "center" : "left"))}
          {leaving && panel(leaving, leaving.depth, "right")}
        </div>
      </div>
    </div>
  );
}
