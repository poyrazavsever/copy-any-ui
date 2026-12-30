//! Token names that DESIGN.md files use for each role, most specific first.
//!
//! Collected from the naming in real DESIGN.md files (the `primary` / `ink` / `canvas` /
//! `hairline` family is near universal).

type List = &'static [&'static str];

pub struct Names {
    pub background: List,
    pub foreground: List,
    pub card: List,
    pub popover: List,
    pub primary: List,
    pub primary_foreground: List,
    pub secondary: List,
    pub secondary_foreground: List,
    pub muted: List,
    pub muted_foreground: List,
    pub accent: List,
    pub destructive: List,
    pub border: List,
    pub input: List,
    pub ring: List,
    pub sidebar: List,
}

/// The mode the design describes.
pub const BASE: Names = Names {
    background: &["background", "canvas", "bg", "base", "page", "surface-base", "canvas-base", "backdrop"],
    foreground: &[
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
    card: &["card", "surface-card", "surface", "surface-elevated", "surface-raised", "surface-1"],
    popover: &["popover", "surface-overlay", "surface-elevated", "surface-raised"],
    primary: &["primary", "brand", "brand-primary", "action", "accent"],
    primary_foreground: &["primary-foreground", "on-primary", "on-brand"],
    secondary: &[
        "secondary",
        "surface-soft",
        "canvas-soft",
        "surface-muted",
        "surface-subtle",
        "surface-2",
        "surface-strong",
        "surface-chip",
    ],
    secondary_foreground: &["secondary-foreground", "on-secondary"],
    muted: &["muted-surface", "surface-muted", "canvas-soft", "surface-soft", "surface-subtle", "surface-2"],
    muted_foreground: &[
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
    accent: &[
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
    destructive: &["destructive", "error", "danger", "semantic-error", "critical", "accent-red", "red"],
    border: &["border", "hairline", "divider", "outline", "stroke", "hairline-soft", "border-subtle", "line"],
    input: &[
        "input",
        "input-border",
        "hairline-input",
        "field-border",
        "hairline-field",
        "hairline-strong",
        "border-strong",
        "outline-strong",
    ],
    ring: &["ring", "focus", "focus-ring", "outline-focus"],
    sidebar: &["sidebar", "surface-sidebar", "nav", "surface-nav"],
};

/// What a light design calls its dark counterparts.
pub const DARK: Names = Names {
    background: &[
        "background-dark",
        "canvas-dark",
        "surface-dark",
        "inverse-canvas",
        "canvas-inverse",
        "surface-black",
        "dark",
    ],
    foreground: &["foreground-dark", "on-dark", "inverse-ink", "ink-inverse", "text-inverse", "on-inverse"],
    card: &["card-dark", "surface-dark-elevated", "surface-dark-raised"],
    popover: &[],
    primary: &["primary-dark"],
    primary_foreground: &["primary-foreground-dark", "on-primary-dark"],
    secondary: &[],
    secondary_foreground: &[],
    muted: &[],
    muted_foreground: &[
        "muted-foreground-dark",
        "on-dark-muted",
        "on-dark-mute",
        "on-dark-soft",
        "ink-inverse-muted",
        "inverse-ink-muted",
    ],
    accent: &[],
    destructive: &["destructive-dark", "error-dark", "danger-dark"],
    border: &["border-dark", "hairline-dark", "divider-dark", "hairline-on-dark"],
    input: &["input-dark", "input-border-dark", "hairline-strong-dark", "border-strong-dark"],
    ring: &[],
    sidebar: &[],
};

/// What a dark design calls its light counterparts.
pub const LIGHT: Names = Names {
    background: &[
        "background-light",
        "canvas-light",
        "surface-light",
        "inverse-canvas",
        "canvas-inverse",
        "paper",
    ],
    foreground: &["foreground-light", "on-light", "inverse-ink", "ink-inverse", "text-inverse"],
    card: &["card-light", "surface-light-elevated"],
    popover: &[],
    primary: &["primary-light"],
    primary_foreground: &["primary-foreground-light", "on-primary-light"],
    secondary: &[],
    secondary_foreground: &[],
    muted: &[],
    muted_foreground: &["muted-foreground-light", "on-light-muted"],
    accent: &[],
    destructive: &["destructive-light", "error-light", "danger-light"],
    border: &["border-light", "hairline-light", "hairline-on-light"],
    input: &["input-light", "input-border-light", "hairline-strong-light", "border-strong-light"],
    ring: &[],
    sidebar: &[],
};

/// Colours worth trying as chart series after `primary`.
pub fn is_chart_hint(name: &str) -> bool {
    re!(r"^(accent|brand|success|warning|info|link|semantic-|chart)").is_match(name)
}

/// Lower case, with dots and underscores as dashes and a leading `color-` dropped.
pub fn normalize(name: &str) -> String {
    let dashed = re!(r"[._\s]+").replace_all(&name.to_lowercase(), "-").into_owned();
    re!(r"^colou?rs?-").replace(&dashed, "").into_owned()
}
