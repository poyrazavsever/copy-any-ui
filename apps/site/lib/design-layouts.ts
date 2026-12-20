/**
 * How the site previews each design. A DESIGN.md sets tokens (colour, type, corners, motion); it
 * doesn't say where the navigation goes. So the preview picks a layout that suits the design's
 * character, and the same stock components are arranged five different ways.
 */
export type DemoLayout = "topbar" | "sidebar" | "bento" | "editorial" | "terminal";

export const LAYOUT_OF: Record<string, DemoLayout> = {
  blockprint: "bento",
  citrus: "bento",
  dusk: "sidebar",
  frost: "topbar",
  gauge: "bento",
  harbor: "topbar",
  ledger: "sidebar",
  meadow: "bento",
  nightshift: "sidebar",
  notebook: "editorial",
  paper: "editorial",
  slate: "topbar",
  sorbet: "bento",
  sundown: "topbar",
  terminal: "terminal",
  tidepool: "bento",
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
  blockprint: "Money app",
  citrus: "Event organiser",
  dusk: "Music app",
  frost: "Smart home",
  gauge: "Weather station",
  ribbon: "Typewriter hero",
  broadsheet: "Newspaper hero",
  sprout: "Feature section",
  strata: "Customer stories",
  kern: "Type tool hero",
  lattice: "About section",
  orbit: "Studio hero",
  parcel: "Waitlist hero",
  viaduct: "Footer",
  folio: "Product showcase",
  harbor: "Support inbox",
  ledger: "Payments dashboard",
  meadow: "Campsite host",
  nightshift: "Issue tracker",
  slate: "CRM",
  sorbet: "Habit tracker",
  sundown: "Car companion",
  terminal: "Terminal app",
  tidepool: "Training tracker",
  dewpoint: "Habit coach hero",
  potluck: "Mascot hero",
  marginalia: "Notes agent hero",
  splitflap: "World clock hero",
  larch: "Pricing",
  chorus: "Testimonials",
  murmur: "FAQ chat",
  gouache: "Sign-up",
  bezier: "404 page",
  brass: "Checkout",
  voltage: "Chart showcase",
  cassette: "Music player",
  docket: "Week calendar",
  dispatch: "Blog index",
  rolodex: "Onboarding",
  roster: "Team section",
  tumbler: "Focus timer",
  scatter: "Photo wall",
  joinery: "Product page",
  tally: "Invoice paid",
  rsvp: "Events list",
  fernleaf: "Settings window",
  chime: "Notification stack",
  fieldbook: "Locations map",
};

export const previewLabel = (name: string): string =>
  PREVIEW_LABEL[name] ?? LAYOUT_LABEL[layoutOf(name)];
