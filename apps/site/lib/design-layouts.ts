/**
 * How the site previews each design. A DESIGN.md sets tokens (colour, type, corners, motion); it
 * doesn't say where the navigation goes. So the preview picks a layout that suits the design's
 * character, and the same stock components are arranged five different ways.
 */
export type DemoLayout = "topbar" | "sidebar" | "bento" | "editorial" | "terminal";

export const LAYOUT_OF: Record<string, DemoLayout> = {
  citrus: "bento",
  dusk: "sidebar",
  harbor: "topbar",
  ledger: "sidebar",
  meadow: "bento",
  nightshift: "sidebar",
  notebook: "editorial",
  paper: "editorial",
  slate: "topbar",
  sorbet: "bento",
  terminal: "terminal",
};

export const layoutOf = (name: string): DemoLayout => LAYOUT_OF[name] ?? "topbar";

export const LAYOUT_LABEL: Record<DemoLayout, string> = {
  topbar: "Top navigation",
  sidebar: "Sidebar app",
  bento: "Bento grid",
  editorial: "Editorial",
  terminal: "Terminal",
};

/** Designs redone from a reference get a preview of their own; this names what it shows. */
const PREVIEW_LABEL: Record<string, string> = {
  citrus: "Event organiser",
  dusk: "Music app",
  harbor: "Support inbox",
  ledger: "Payments dashboard",
  meadow: "Campsite host",
  nightshift: "Issue tracker",
  slate: "CRM",
  sorbet: "Habit tracker",
  terminal: "Terminal app",
};

export const previewLabel = (name: string): string =>
  PREVIEW_LABEL[name] ?? LAYOUT_LABEL[layoutOf(name)];
