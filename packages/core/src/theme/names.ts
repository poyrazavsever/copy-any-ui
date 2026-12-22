/**
 * Token names that DESIGN.md files use for each shadcn role, most specific first.
 *
 * Collected from the naming in real DESIGN.md files (the `primary` / `ink` / `canvas` /
 * `hairline` family is near universal). Names are compared after normalising: lower case,
 * dots and underscores become dashes, a leading `color-` is dropped.
 */
export const NAMES = {
  background: [
    "background",
    "canvas",
    "bg",
    "base",
    "page",
    "surface-base",
    "canvas-base",
    "backdrop",
  ],
  foreground: [
    "foreground",
    "ink",
    "text",
    "on-canvas",
    "on-background",
    "on-surface",
    "text-primary",
    "ink-primary",
    "body-strong",
    "ink-strong",
    "ink-deep",
    "ink-black",
    "body",
    "ink-body",
    "charcoal",
  ],
  card: ["card", "surface-card", "surface", "surface-elevated", "surface-raised", "surface-1"],
  popover: ["popover", "surface-overlay", "surface-elevated", "surface-raised"],
  primary: ["primary", "brand", "brand-primary", "action", "accent"],
  primaryForeground: ["primary-foreground", "on-primary", "on-brand"],
  secondary: [
    "secondary",
    "surface-soft",
    "canvas-soft",
    "surface-muted",
    "surface-subtle",
    "surface-2",
    "surface-strong",
    "surface-chip",
  ],
  secondaryForeground: ["secondary-foreground", "on-secondary"],
  muted: [
    "muted-surface",
    "surface-muted",
    "canvas-soft",
    "surface-soft",
    "surface-subtle",
    "surface-2",
  ],
  mutedForeground: [
    "muted-foreground",
    "ink-muted",
    "text-muted",
    "ink-subtle",
    "ink-soft",
    "ink-secondary",
    "text-secondary",
    "muted",
    "mute",
    "ink-mute",
    "body",
    "slate",
    "steel",
    "stone",
    "ash",
    "graphite",
  ],
  accent: [
    "accent-surface",
    "surface-hover",
    "hover",
    "primary-tint",
    "primary-soft",
    "primary-subtle",
    "accent-soft",
    "surface-strong",
    "surface-soft",
    "canvas-soft",
  ],
  destructive: [
    "destructive",
    "error",
    "danger",
    "semantic-error",
    "critical",
    "accent-red",
    "red",
  ],
  border: [
    "border",
    "hairline",
    "divider",
    "outline",
    "stroke",
    "hairline-soft",
    "border-subtle",
    "line",
  ],
  input: ["input", "input-border", "hairline-strong", "border-strong", "outline-strong"],
  ring: ["ring", "focus", "focus-ring", "outline-focus"],
  sidebar: ["sidebar", "surface-sidebar", "nav", "surface-nav"],
} as const;

/** Names a light design uses for its dark counterparts, and the other way round. */
export const OPPOSITE_NAMES = {
  dark: {
    background: [
      "background-dark",
      "canvas-dark",
      "surface-dark",
      "inverse-canvas",
      "canvas-inverse",
      "surface-black",
      "dark",
    ],
    foreground: [
      "foreground-dark",
      "on-dark",
      "inverse-ink",
      "ink-inverse",
      "text-inverse",
      "on-inverse",
    ],
    card: ["card-dark", "surface-dark-elevated", "surface-dark-raised"],
    mutedForeground: ["muted-foreground-dark", "on-dark-muted", "on-dark-mute", "on-dark-soft"],
    border: ["border-dark", "hairline-dark"],
    input: ["input-dark", "input-border-dark", "hairline-strong-dark", "border-strong-dark"],
    primary: ["primary-dark"],
    primaryForeground: ["primary-foreground-dark", "on-primary-dark"],
    destructive: ["destructive-dark", "error-dark", "danger-dark"],
  },
  light: {
    background: [
      "background-light",
      "canvas-light",
      "surface-light",
      "inverse-canvas",
      "canvas-inverse",
      "paper",
    ],
    foreground: ["foreground-light", "on-light", "inverse-ink", "ink-inverse", "text-inverse"],
    card: ["card-light", "surface-light-elevated"],
    mutedForeground: ["muted-foreground-light", "on-light-muted"],
    border: ["border-light", "hairline-light"],
    input: ["input-light", "input-border-light", "hairline-strong-light", "border-strong-light"],
    primary: ["primary-light"],
    primaryForeground: ["primary-foreground-light", "on-primary-light"],
    destructive: ["destructive-light", "error-light", "danger-light"],
  },
} as const;

/** Colours worth trying as chart series after `primary`. */
export const CHART_HINT = /^(accent|brand|success|warning|info|link|semantic-|chart)/;

export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[._\s]+/g, "-")
    .replace(/^colou?rs?-/, "");
}
