"use client";

import { type CSSProperties, Fragment, type ReactNode, useId } from "react";
import { useMenuNav } from "./use-menu-nav";

/**
 * A dropdown menu that grows out of its button: it scales up from the corner it hangs from,
 * so it reads as coming from the button, and its items arrive one after another a beat
 * apart. Closing is quicker than opening and runs the other way. "drop" is the quieter
 * version: the menu falls a few pixels into place and the items come together. Keyboard,
 * typeahead and outside-click come from `useMenuNav`. With reduced motion it only fades.
 */
const css = `
.drape-pop { position: absolute; z-index: 30; top: calc(100% + 6px); left: 0; min-width: 13rem; transform-origin: top left;
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out),
    transform var(--dui-duration-base, 200ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)), visibility 0s; }
.drape-pop[data-align="end"] { left: auto; right: 0; transform-origin: top right; }
.drape-pop[data-closed] { opacity: 0; transform: scale(0.9); visibility: hidden; pointer-events: none;
  transition: opacity var(--dui-duration-fast, 120ms) var(--dui-ease-out, ease-out), transform var(--dui-duration-fast, 120ms) var(--dui-ease-out, ease-out),
    visibility 0s linear var(--dui-duration-fast, 120ms); }
.drape-pop[data-motion="drop"][data-closed] { transform: translateY(-6px); }
.drape-pop:focus { outline: none; }
.drape-pop[data-motion="grow"] .drape-pop__item { transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
  transition-delay: calc(var(--i, 0) * var(--dui-stagger, 40ms) * 0.7 + 30ms); }
.drape-pop[data-motion="grow"][data-closed] .drape-pop__item { opacity: 0; transform: translateY(-4px); transition-delay: 0s; }
@media (prefers-reduced-motion: reduce) {
  .drape-pop, .drape-pop[data-closed] { transform: none !important; }
  .drape-pop .drape-pop__item { transform: none !important; transition-delay: 0s !important; }
}
`;

export interface MenuPopItem {
  label: string;
  icon?: ReactNode;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  /** Set to make it a radio item (one of a set); true marks the chosen one. */
  checked?: boolean;
  /** A small heading that starts a new group above this item. */
  section?: string;
  /** Start a new group with a divider above this item. */
  divider?: boolean;
  onSelect?: () => void;
}

interface MenuPopProps {
  /** What the button shows. */
  trigger: ReactNode;
  /** The menu's accessible name. */
  label: string;
  items: MenuPopItem[];
  align?: "start" | "end";
  motion?: "grow" | "drop";
  triggerClassName?: string;
  menuClassName?: string;
  /** Extra content drawn at the start of every item, e.g. a check for radio items. */
  renderMark?: (item: MenuPopItem) => ReactNode;
}

export function MenuPop({
  trigger,
  label,
  items,
  align = "start",
  motion = "grow",
  triggerClassName = "",
  menuClassName = "",
  renderMark,
}: MenuPopProps) {
  const id = useId();
  const nav = useMenuNav({
    count: items.length,
    labels: items.map((i) => i.label),
    isDisabled: (i) => !!items[i]?.disabled,
    onSelect: (i) => {
      items[i]?.onSelect?.();
      return undefined;
    },
  });

  return (
    <div ref={nav.rootRef} className="relative inline-block">
      <style href="drapeui-menu-pop" precedence="drapeui">
        {css}
      </style>
      <button
        ref={(el) => {
          nav.triggerRef.current = el;
        }}
        type="button"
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
        aria-label={label}
        tabIndex={-1}
        inert={!nav.open}
        data-closed={nav.open ? undefined : ""}
        data-align={align}
        data-motion={motion}
        onKeyDown={nav.onMenuKeyDown}
        onPointerLeave={nav.onMenuPointerLeave}
        className={`drape-pop rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg shadow-black/10 ${menuClassName}`}
      >
        {items.map((item, i) => (
          <Fragment key={item.label}>
            {(item.divider || item.section) && i > 0 && (
              <hr
                className="drape-pop__item -mx-1 my-1 border-border"
                style={{ "--i": i } as CSSProperties}
              />
            )}
            {item.section && (
              <div
                aria-hidden
                className="drape-pop__item px-2.5 pt-1.5 pb-1 text-xs font-medium text-muted-foreground"
                style={{ "--i": i } as CSSProperties}
              >
                {item.section}
              </div>
            )}
            <div
              {...nav.getItemProps(i)}
              tabIndex={-1}
              {...(item.checked === undefined
                ? { role: "menuitem" }
                : { role: "menuitemradio", "aria-checked": item.checked })}
              style={{ "--i": i } as CSSProperties}
              className={`drape-pop__item group/item flex cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none aria-disabled:opacity-45 ${
                item.danger
                  ? "text-destructive data-active:bg-destructive/10"
                  : "data-active:bg-accent"
              }`}
            >
              {renderMark?.(item)}
              {item.icon && (
                <span
                  aria-hidden
                  className="grid size-4 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4 group-data-active/item:text-current"
                >
                  {item.icon}
                </span>
              )}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.shortcut && (
                <kbd className="ml-3 font-sans text-xs tracking-wide text-muted-foreground">
                  {item.shortcut}
                </kbd>
              )}
              {item.checked && (
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  className="size-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
