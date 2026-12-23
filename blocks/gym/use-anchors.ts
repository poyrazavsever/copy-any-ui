import { useEffect } from "react";

/** In-page links close the menu, glide to their section and move focus there. */
export function useAnchors(setMenu: (open: boolean) => void) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as Element).closest?.("a[href^='#']");
      const to = link && document.getElementById(link.getAttribute("href")?.slice(1) ?? "");
      if (!to) return;
      e.preventDefault();
      setMenu(false);
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      to.scrollIntoView({ behavior: still ? "auto" : "smooth" });
      history.replaceState(history.state, "", link.getAttribute("href"));
      if (!to.hasAttribute("tabindex")) to.setAttribute("tabindex", "-1");
      to.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [setMenu]);
}
