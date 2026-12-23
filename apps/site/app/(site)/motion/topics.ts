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

export interface ReviewItem {
  topic: string;
  slug: string;
  title: string;
  hint: string;
  anti: boolean;
}

export interface Topic {
  key: string;
  name: string;
  guide: string;
  items: ReviewItem[];
}

const list = (key: string, patterns: { slug: string; title: string; hint: string }[]) =>
  patterns.map((p) => ({
    topic: key,
    slug: p.slug,
    title: p.title,
    hint: p.hint,
    anti: /anti-pattern/i.test(p.title),
  }));

/** Every lab in the order the guides were written. Server only: the patterns carry their demos. */
export const TOPICS: Topic[] = [
  { key: "scroll", name: "Scroll", guide: "scroll", items: list("scroll", SCROLLS) },
  { key: "entrance", name: "Entrance", guide: "entrance", items: list("entrance", ENTRANCES) },
  { key: "hover", name: "Hover", guide: "hover", items: list("hover", HOVERS) },
  { key: "button", name: "Buttons", guide: "button", items: list("button", BUTTONS) },
  { key: "text", name: "Text", guide: "text", items: list("text", TEXTS) },
  { key: "card", name: "Cards", guide: "card", items: list("card", CARDS) },
  {
    key: "background",
    name: "Backgrounds",
    guide: "background",
    items: list("background", BACKGROUNDS),
  },
  {
    key: "transition",
    name: "Page transitions",
    guide: "transition",
    items: list("transition", TRANSITIONS),
  },
  { key: "cursor", name: "Cursors", guide: "cursor", items: list("cursor", CURSORS) },
  { key: "loading", name: "Loading and state", guide: "loading", items: list("loading", LOADING) },
  { key: "styles", name: "Motion styles", guide: "styles", items: list("styles", STYLES) },
  { key: "loaders", name: "Loaders", guide: "loaders", items: list("loaders", LOADERS) },
  {
    key: "progress",
    name: "Progress",
    guide: "progress",
    items: list("progress", PROGRESS_PATTERNS),
  },
  {
    key: "accordion",
    name: "Accordions",
    guide: "accordion",
    items: list("accordion", ACCORDIONS),
  },
  {
    key: "dropdown",
    name: "Dropdowns and menus",
    guide: "dropdown",
    items: list("dropdown", DROPDOWNS),
  },
  { key: "slider", name: "Sliders and carousels", guide: "slider", items: list("slider", SLIDERS) },
  {
    key: "infographic",
    name: "Infographics",
    guide: "infographic",
    items: list("infographic", INFOGRAPHICS),
  },
  { key: "popup", name: "Popups and popovers", guide: "popup", items: list("popup", POPUPS) },
  { key: "table", name: "Tables", guide: "table", items: list("table", TABLES) },
  { key: "icon", name: "Animated icons", guide: "icon", items: list("icon", ICONS) },
];

/** Every live demo on the motion page. The deliberate bad examples don't count. */
export const DEMO_COUNT = TOPICS.reduce((n, t) => n + t.items.filter((i) => !i.anti).length, 0);
