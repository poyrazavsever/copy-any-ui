import type { ReactNode } from "react";
import { BACKGROUNDS } from "./background/patterns";
import { BUTTONS } from "./button/patterns";
import { CARDS } from "./card/patterns";
import { CURSORS } from "./cursor/patterns";
import { HOVERS } from "./hover/patterns";
import { LOADING } from "./loading/patterns";
import { STYLES } from "./styles/patterns";
import { TEXTS } from "./text/patterns";

interface Pattern {
  slug: string;
  title: string;
  hint: string;
  render: () => ReactNode;
}

/**
 * The topics whose demos work in a modal. Scroll, entrance and page-transition demos need the
 * page itself (its scroll, its first paint, its navigation), so they always open as a page.
 */
export const MODAL_PATTERNS: Record<string, Pattern[]> = {
  button: BUTTONS,
  text: TEXTS,
  card: CARDS,
  hover: HOVERS,
  loading: LOADING,
  background: BACKGROUNDS,
  cursor: CURSORS,
  styles: STYLES,
};
