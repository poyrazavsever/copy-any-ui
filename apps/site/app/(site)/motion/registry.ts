import type { ReactNode } from "react";
import { ACCORDIONS } from "./accordion/patterns";
import { BACKGROUNDS } from "./background/patterns";
import { BUTTONS } from "./button/patterns";
import { CARDS } from "./card/patterns";
import { CURSORS } from "./cursor/patterns";
import { DROPDOWNS } from "./dropdown/patterns";
import { ENTRANCES } from "./entrance/patterns";
import { HOVERS } from "./hover/patterns";
import { ICONS } from "./icon/patterns";
import { INFOGRAPHICS } from "./infographic/patterns";
import { LOADERS } from "./loaders/patterns";
import { LOADING } from "./loading/patterns";
import { POPUPS } from "./popup/patterns";
import { PROGRESS_PATTERNS } from "./progress/patterns";
import { PATTERNS as SCROLLS } from "./scroll/patterns";
import { SLIDERS } from "./slider/patterns";
import { STYLES } from "./styles/patterns";
import { TABLES } from "./table/patterns";
import { TEXTS } from "./text/patterns";
import { TRANSITIONS } from "./transition/patterns";

interface Pattern {
  slug: string;
  title: string;
  hint: string;
  render: () => ReactNode;
}

/**
 * Every demo opens in the modal. Most render straight into it; the topics in FRAMED_TOPICS need
 * a window of their own (its scroll, its first paint, a reload), so the modal frames their page.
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
  scroll: SCROLLS,
  entrance: ENTRANCES,
  transition: TRANSITIONS,
  loaders: LOADERS,
  progress: PROGRESS_PATTERNS,
  accordion: ACCORDIONS,
  dropdown: DROPDOWNS,
  slider: SLIDERS,
  infographic: INFOGRAPHICS,
  popup: POPUPS,
  table: TABLES,
  icon: ICONS,
};
