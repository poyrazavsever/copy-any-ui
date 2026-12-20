"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

/**
 * The keyboard and focus rules every dropdown menu shares, so each menu recipe only has to
 * draw itself. Arrow keys move, Home and End jump, Enter or Space picks, Escape closes and
 * hands focus back to the button, typing a letter jumps to the item that starts with it,
 * and a press anywhere outside closes the menu. Opened from the keyboard, focus lands on the
 * first item; opened with the mouse, it lands on the menu itself so nothing looks picked.
 */
export interface MenuNavOptions {
  /** How many items the menu has right now. */
  count: number;
  /** Item names, for jumping by typed letters. */
  labels?: string[];
  /** Items that can't be picked are skipped by the arrow keys. */
  isDisabled?: (index: number) => boolean;
  /** Called with the item's index when it's picked; return false to keep the menu open. */
  onSelect?: (index: number) => boolean | undefined;
  /** Called after the menu closes, for any reason. */
  onClose?: () => void;
}

/** Where focus goes once the menu has opened. */
export type MenuFocus = "first" | "last" | "menu" | number;

export function useMenuNav({ count, labels, isDisabled, onSelect, onClose }: MenuNavOptions) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const pendingFocus = useRef<MenuFocus | null>(null);
  const typed = useRef({ text: "", at: 0 });
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const enabled = useCallback((i: number) => !isDisabled?.(i), [isDisabled]);

  const focusItem = useCallback((i: number) => {
    setActive(i);
    itemRefs.current[i]?.focus({ preventScroll: true });
  }, []);

  const resolve = useCallback(
    (f: MenuFocus) => {
      if (typeof f === "number") return f;
      if (f === "menu") return -1;
      const order = [...Array(count).keys()];
      if (f === "last") order.reverse();
      return order.find(enabled) ?? -1;
    },
    [count, enabled],
  );

  // Focus once the menu is rendered open (it's inert while closed).
  useEffect(() => {
    if (!open || pendingFocus.current === null) return;
    const i = resolve(pendingFocus.current);
    pendingFocus.current = null;
    if (i >= 0) focusItem(i);
    else {
      setActive(-1);
      menuRef.current?.focus({ preventScroll: true });
    }
  });

  const openMenu = useCallback((focus: MenuFocus = "first") => {
    pendingFocus.current = focus;
    setOpen(true);
  }, []);

  /** Ask for focus on an item after the next render, e.g. after switching submenus. */
  const focusAfterRender = useCallback((focus: MenuFocus) => {
    pendingFocus.current = focus;
    setActive(-2);
  }, []);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    setActive(-1);
    if (returnFocus) triggerRef.current?.focus({ preventScroll: true });
    onCloseRef.current?.();
  }, []);

  const select = useCallback(
    (i: number) => {
      if (!enabled(i)) return;
      if (onSelect?.(i) === false) return;
      close();
    },
    [enabled, onSelect, close],
  );

  const move = useCallback(
    (from: number, step: 1 | -1) => {
      for (let n = 1; n <= count; n++) {
        const i = (((from + step * n) % count) + count) % count;
        if (enabled(i)) return focusItem(i);
      }
    },
    [count, enabled, focusItem],
  );

  // A press outside closes it, leaving focus where the person put it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, close]);

  const onMenuKeyDown = (e: KeyboardEvent) => {
    const k = e.key;
    if (k === "ArrowDown") move(active < 0 ? -1 : active, 1);
    else if (k === "ArrowUp") move(Math.max(active, 0), -1);
    else if (k === "Home") focusItem(resolve("first"));
    else if (k === "End") focusItem(resolve("last"));
    else if (k === "Enter" || k === " ") {
      if (active >= 0) select(active);
    } else if (k === "Escape") close();
    else if (k === "Tab") {
      close(false);
      return;
    } else if (k.length === 1 && labels && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const now = Date.now();
      typed.current.text =
        (now - typed.current.at > 600 ? "" : typed.current.text) + k.toLowerCase();
      typed.current.at = now;
      const q = typed.current.text;
      const start = q.length === 1 ? active + 1 : Math.max(active, 0);
      for (let n = 0; n < count; n++) {
        const i = (start + n) % count;
        if (enabled(i) && labels[i]?.toLowerCase().startsWith(q)) {
          focusItem(i);
          break;
        }
      }
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };

  const onTriggerKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") openMenu("first");
    else if (e.key === "ArrowUp") openMenu("last");
    else return;
    e.preventDefault();
  };

  const getItemProps = (i: number) => ({
    ref: (el: HTMLElement | null) => {
      itemRefs.current[i] = el;
    },
    tabIndex: -1,
    "data-active": active === i ? "" : undefined,
    "aria-disabled": isDisabled?.(i) || undefined,
    onPointerMove: (e: PointerEvent) => {
      if (e.pointerType === "mouse" && active !== i && enabled(i)) focusItem(i);
    },
    onClick: () => select(i),
  });

  /** Put on the menu: the pointer leaving it clears the highlight (moving between items doesn't). */
  const onMenuPointerLeave = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !open) return;
    setActive(-1);
    menuRef.current?.focus({ preventScroll: true });
  };

  return {
    open,
    active,
    rootRef,
    triggerRef,
    menuRef,
    itemRefs,
    openMenu,
    close,
    select,
    focusItem,
    focusAfterRender,
    onMenuKeyDown,
    onTriggerKeyDown,
    onMenuPointerLeave,
    getItemProps,
  };
}
