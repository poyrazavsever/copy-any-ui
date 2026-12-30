//! From a design's tokens to one set of readable roles, for light and dark mode.
//!
//! Every variable is taken from a token when the design names one, derived from the design's
//! own colours when it doesn't, and nudged in lightness only where needed to meet WCAG AA.

pub mod kits;
mod names;
pub mod native;

use crate::color::{
    BLACK, Oklch, WHITE, best_text, contrast, mix, parse_hex, repair_contrast, to_css, to_gamut,
};
use crate::js::{num, round_to};
use crate::lint::{DesignSystem, Dimension, Value};
use indexmap::IndexMap;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Mode {
    Light,
    Dark,
}

impl Mode {
    pub const BOTH: [Mode; 2] = [Mode::Light, Mode::Dark];

    pub fn name(self) -> &'static str {
        match self {
            Mode::Light => "light",
            Mode::Dark => "dark",
        }
    }

    fn other(self) -> Mode {
        match self {
            Mode::Light => Mode::Dark,
            Mode::Dark => Mode::Light,
        }
    }
}

/// The roles of a theme, by the names shadcn/ui gives them in its `globals.css`.
pub const COLOR_VARS: [&str; 31] = [
    "background",
    "foreground",
    "card",
    "card-foreground",
    "popover",
    "popover-foreground",
    "primary",
    "primary-foreground",
    "secondary",
    "secondary-foreground",
    "muted",
    "muted-foreground",
    "accent",
    "accent-foreground",
    "destructive",
    "border",
    "input",
    "ring",
    "chart-1",
    "chart-2",
    "chart-3",
    "chart-4",
    "chart-5",
    "sidebar",
    "sidebar-foreground",
    "sidebar-primary",
    "sidebar-primary-foreground",
    "sidebar-accent",
    "sidebar-accent-foreground",
    "sidebar-border",
    "sidebar-ring",
];
const CHARTS: [&str; 5] = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"];

/// Where a value came from, so every line that is written can be explained.
#[derive(Clone, Debug, PartialEq)]
pub enum Source {
    Token(String),
    Derived(String),
    Default,
}

#[derive(Clone, Debug)]
pub struct Entry {
    pub color: Oklch,
    pub css: String,
    pub source: Source,
    /// Set when the value was changed to meet a contrast minimum.
    pub adjusted: Option<Adjusted>,
}

#[derive(Clone, Debug)]
pub struct Adjusted {
    pub before: String,
    pub against: &'static str,
    pub ratio: f64,
    pub min: f64,
}

/// One mode's roles, in the order they were settled.
#[derive(Clone, Debug, Default)]
pub struct ModeTheme(IndexMap<&'static str, Entry>);

impl ModeTheme {
    pub fn get(&self, name: &str) -> &Entry {
        &self.0[name]
    }

    pub fn css(&self, name: &str) -> &str {
        &self.get(name).css
    }

    pub fn color(&self, name: &str) -> Oklch {
        self.get(name).color
    }

    /// The roles whose colour was changed to meet a contrast minimum.
    pub fn adjusted(&self) -> impl Iterator<Item = (&'static str, &Entry, &Adjusted)> {
        self.0.iter().filter_map(|(name, entry)| Some((*name, entry, entry.adjusted.as_ref()?)))
    }
}

#[derive(Clone, Debug)]
pub struct Theme {
    pub name: Option<String>,
    /// The mode the DESIGN.md itself describes; the other one is derived.
    pub base: Mode,
    pub light: ModeTheme,
    pub dark: ModeTheme,
    pub radius: Radius,
}

#[derive(Clone, Debug)]
pub struct Radius {
    pub rem: f64,
    pub source: Source,
}

impl Radius {
    pub fn css(&self) -> String {
        format!("{}rem", num(self.rem))
    }
}

impl Theme {
    pub fn mode(&self, mode: Mode) -> &ModeTheme {
        match mode {
            Mode::Light => &self.light,
            Mode::Dark => &self.dark,
        }
    }

    /// Roles changed to meet a contrast minimum, across both modes.
    pub fn adjusted(&self) -> usize {
        Mode::BOTH.iter().map(|m| self.mode(*m).adjusted().count()).sum()
    }
}

/// Contrast minimums (WCAG 2.2 AA): text 4.5:1, focus rings and chart marks 3:1.
const TEXT: f64 = 4.5;
const GRAPHIC: f64 = 3.0;
/// Past this a field's edge reads as a heavy frame, which a design can still ask for per component.
const FIELD_LINE_MAX: f64 = 7.0;

/// Lightness targets for a derived mode, close to shadcn/ui's own neutral theme.
fn target(mode: Mode, name: &str) -> f64 {
    let (light, dark) = match name {
        "background" => (0.99, 0.16),
        "foreground" => (0.18, 0.97),
        "card" => (1.0, 0.205),
        "secondary" | "muted" => (0.965, 0.27),
        "accent" => (0.955, 0.285),
        "muted-foreground" => (0.52, 0.72),
        "border" => (0.915, 0.3),
        "input" => (0.9, 0.33),
        _ => (0.98, 0.2),
    };
    if mode == Mode::Light { light } else { dark }
}

fn default_destructive(mode: Mode) -> Oklch {
    match mode {
        Mode::Light => Oklch::new(0.577, 0.245, 27.325),
        Mode::Dark => Oklch::new(0.704, 0.191, 22.216),
    }
}

struct Token {
    path: String,
    color: Oklch,
}

impl Token {
    fn value(&self) -> Colored {
        (self.color, Source::Token(self.path.clone()))
    }
}

type Tokens = IndexMap<String, Token>;
type Colored = (Oklch, Source);

fn derived(from: impl Into<String>) -> Source {
    Source::Derived(from.into())
}

/// Map a resolved DESIGN.md onto the theme roles, for both light and dark mode.
pub fn map_theme(system: &DesignSystem) -> Theme {
    let mut tokens = Tokens::new();
    for (name, color) in &system.colors {
        if let Some(color) = parse_hex(&color.hex) {
            tokens
                .entry(names::normalize(name))
                .or_insert_with(|| Token { path: format!("colors.{name}"), color });
        }
    }
    let lightness = |names| pick(&tokens, names, |_| true).map(|t| t.color.l);
    let base = match (lightness(names::BASE.background), lightness(names::BASE.foreground)) {
        (Some(background), _) if background < 0.5 => Mode::Dark,
        (None, Some(foreground)) if foreground > 0.6 => Mode::Dark,
        _ => Mode::Light,
    };
    let own = build_base(&tokens, base);
    let opposite = build_opposite(&tokens, &own, base.other());
    let (light, dark) = if base == Mode::Light { (own, opposite) } else { (opposite, own) };
    Theme { name: system.name.clone(), base, light, dark, radius: map_radius(system) }
}

fn pick<'a>(tokens: &'a Tokens, names: &[&str], accept: impl Fn(Oklch) -> bool) -> Option<&'a Token> {
    names.iter().filter_map(|name| tokens.get(*name)).find(|token| accept(token.color))
}

impl ModeTheme {
    fn set(&mut self, name: &'static str, (color, source): Colored) -> Oklch {
        let color = to_gamut(color);
        self.0.insert(name, Entry { color, css: to_css(color), source, adjusted: None });
        color
    }

    fn copy(&mut self, name: &'static str, of: &str) {
        let entry = self.get(of).clone();
        self.0.insert(name, entry);
    }

    /// Make `name` readable against every role in `against`, keeping its hue.
    fn fix(&mut self, name: &'static str, against: &[&'static str], min: f64) -> Oklch {
        let entry = self.get(name).clone();
        let mut fixed = None;
        for _ in 0..2 {
            for bg in against {
                let color = fixed.unwrap_or(entry.color);
                fixed = repair_contrast(color, self.color(bg), min).or(fixed);
            }
        }
        let Some(color) = fixed else { return entry.color };
        let mut worst = (against[0], f64::INFINITY);
        for bg in against {
            let ratio = contrast(entry.color, self.color(bg));
            if ratio < worst.1 {
                worst = (bg, ratio);
            }
        }
        let adjusted = Adjusted { before: entry.css, against: worst.0, ratio: round_to(worst.1, 2), min };
        self.0.insert(
            name,
            Entry { color, css: to_css(color), source: entry.source, adjusted: Some(adjusted) },
        );
        color
    }

    /// Text on the surfaces that carry the page's own text colour.
    fn text_on(&mut self, name: &'static str, surface: &'static str) {
        self.copy(name, "foreground");
        self.fix(name, &[surface], TEXT);
    }

    fn sidebar_rest(&mut self) {
        self.text_on("sidebar-foreground", "sidebar");
        self.copy("sidebar-primary", "primary");
        self.copy("sidebar-primary-foreground", "primary-foreground");
        self.copy("sidebar-accent", "accent");
        self.copy("sidebar-accent-foreground", "accent-foreground");
        self.copy("sidebar-border", "border");
        self.copy("sidebar-ring", "ring");
    }
}

fn build_base(tokens: &Tokens, mode: Mode) -> ModeTheme {
    let names = &names::BASE;
    let any = |_| true;
    let find = |list, accept: &dyn Fn(Oklch) -> bool| pick(tokens, list, accept).map(Token::value);
    let neutral = |l| Oklch::new(l, 0.0, 0.0);
    let mut t = ModeTheme::default();

    let bg = find(names.background, &any)
        .unwrap_or_else(|| (neutral(target(mode, "background")), Source::Default));
    let bg = t.set("background", bg);
    let surface = |c| contrast(c, bg) < 1.5;
    let text = |c| contrast(c, bg) >= 3.0;
    let line = |c| contrast(c, bg) > 1.02 && contrast(c, bg) < 3.0;
    // A field's edge is how people find it, so unlike other lines it may be 3:1 or stronger.
    let field_line = |c| contrast(c, bg) > 1.02 && contrast(c, bg) < FIELD_LINE_MAX;

    let fg = find(names.foreground, &text)
        .unwrap_or_else(|| (best_text(bg, &[neutral(0.145), neutral(0.985)]), Source::Default));
    // Mixes start from the design's own text colour, before any contrast repair.
    let fg = t.set("foreground", fg);
    t.fix("foreground", &["background"], TEXT);

    let card = t.set("card", find(names.card, &surface).unwrap_or_else(|| (bg, derived("background"))));
    t.set("popover", find(names.popover, &surface).unwrap_or_else(|| (card, derived("card"))));
    t.copy("card-foreground", "foreground");
    t.copy("popover-foreground", "foreground");
    t.fix("card-foreground", &["card"], TEXT);
    t.fix("popover-foreground", &["popover"], TEXT);

    let readable = t.color("foreground");
    let primary =
        t.set("primary", find(names.primary, &any).unwrap_or_else(|| (readable, derived("foreground"))));
    let on_primary = find(names.primary_foreground, &any)
        .unwrap_or_else(|| (best_text(primary, &[WHITE, BLACK, bg, fg]), derived("primary")));
    t.set("primary-foreground", on_primary);
    t.fix("primary-foreground", &["primary"], TEXT);

    let soft = |amount| (mix(bg, fg, amount), derived("background and foreground"));
    let secondary = t.set("secondary", find(names.secondary, &surface).unwrap_or_else(|| soft(0.05)));
    let on_secondary = find(names.secondary_foreground, &any).unwrap_or_else(|| (fg, derived("foreground")));
    t.set("secondary-foreground", on_secondary);
    t.fix("secondary-foreground", &["secondary"], TEXT);

    let like_secondary = || (secondary, derived("secondary"));
    t.set("muted", find(names.muted, &surface).unwrap_or_else(like_secondary));
    let quiet = find(names.muted_foreground, &text)
        .unwrap_or_else(|| (mix(fg, bg, 0.45), derived("foreground and background")));
    t.set("muted-foreground", quiet);
    t.fix("muted-foreground", &["background", "muted", "card"], TEXT);

    t.set("accent", find(names.accent, &surface).unwrap_or_else(like_secondary));
    t.text_on("accent-foreground", "accent");

    let destructive =
        find(names.destructive, &any).unwrap_or_else(|| (default_destructive(mode), Source::Default));
    t.set("destructive", destructive);
    t.fix("destructive", &["background"], TEXT);

    let border = t.set("border", find(names.border, &line).unwrap_or_else(|| soft(0.12)));
    t.set("input", find(names.input, &field_line).unwrap_or_else(|| (border, derived("border"))));
    t.set("ring", find(names.ring, &any).unwrap_or_else(|| (primary, derived("primary"))));
    t.fix("ring", &["background"], GRAPHIC);

    set_charts(&mut t, tokens, primary);

    let sidebar = find(names.sidebar, &surface).unwrap_or_else(|| match mode {
        Mode::Light => soft(0.02),
        Mode::Dark => (card, derived("card")),
    });
    t.set("sidebar", sidebar);
    t.sidebar_rest();
    t
}

fn build_opposite(tokens: &Tokens, base: &ModeTheme, mode: Mode) -> ModeTheme {
    let names = if mode == Mode::Dark { &names::DARK } else { &names::LIGHT };
    let find = |list, accept: &dyn Fn(Oklch) -> bool| pick(tokens, list, accept).map(Token::value);
    let from = |name: &str| derived(format!("{} {name}", mode.other().name()));
    // The base colour moved to this mode's lightness, with its hue and a little of its chroma.
    let tone = |name: &str, max_chroma: f64| {
        let color = base.color(name);
        let l = target(mode, if name == "popover" { "card" } else { name });
        (to_gamut(Oklch::new(l, color.c.min(max_chroma), color.h)), from(name))
    };
    let mut t = ModeTheme::default();

    let is_mode = |c: Oklch| if mode == Mode::Dark { c.l < 0.4 } else { c.l > 0.8 };
    let bg =
        t.set("background", find(names.background, &is_mode).unwrap_or_else(|| tone("background", 0.02)));
    let text = |c| contrast(c, bg) >= 3.0;
    let surface = |c| contrast(c, bg) < 1.5;
    let line = |c| contrast(c, bg) > 1.02 && contrast(c, bg) < 3.0;
    let field_line = |c| contrast(c, bg) > 1.02 && contrast(c, bg) < FIELD_LINE_MAX;

    t.set("foreground", find(names.foreground, &text).unwrap_or_else(|| tone("foreground", 0.02)));
    let fg = t.fix("foreground", &["background"], TEXT);

    t.set("card", find(names.card, &surface).unwrap_or_else(|| tone("card", 0.02)));
    t.set("popover", tone("popover", 0.02));
    t.copy("card-foreground", "foreground");
    t.copy("popover-foreground", "foreground");
    t.fix("card-foreground", &["card"], TEXT);
    t.fix("popover-foreground", &["popover"], TEXT);

    // A design can name its own primary for this mode (`primary-dark`); otherwise the base one is
    // kept and only nudged if it disappears into the background.
    let own_primary = find(names.primary, &|_| true);
    let has_own = own_primary.is_some();
    t.set("primary", own_primary.unwrap_or_else(|| (base.color("primary"), from("primary"))));
    let primary = t.fix("primary", &["background"], GRAPHIC);
    let on_primary = has_own.then(|| find(names.primary_foreground, &|_| true)).flatten();
    let on_primary =
        on_primary.unwrap_or_else(|| (best_text(primary, &[WHITE, BLACK, bg]), from("primary-foreground")));
    t.set("primary-foreground", on_primary);
    t.fix("primary-foreground", &["primary"], TEXT);
    // Base colours that were the primary follow this mode's primary.
    let was_primary = |name: &str| has_own && base.css(name) == base.css("primary");

    // Quiet surfaces keep the other mode's hue, unless this mode's own background is clearly
    // another colour: a cool grey card on an aubergine page looks like a mistake.
    let own_background = matches!(t.get("background").source, Source::Token(_)) && bg.c > 0.03;
    let quiet = |name: &str, amount: f64, max_chroma: f64| {
        if own_background && hue_gap(base.color(name), bg) > 45.0 {
            (mix(bg, fg, amount), derived("background and foreground"))
        } else {
            tone(name, max_chroma)
        }
    };
    t.set("secondary", quiet("secondary", 0.1, 0.03));
    t.text_on("secondary-foreground", "secondary");
    t.set("muted", quiet("muted", 0.1, 0.03));
    let muted = find(names.muted_foreground, &text).unwrap_or_else(|| tone("muted-foreground", 0.03));
    t.set("muted-foreground", muted);
    t.fix("muted-foreground", &["background", "muted", "card"], TEXT);
    t.set("accent", quiet("accent", 0.13, 0.05));
    t.text_on("accent-foreground", "accent");

    let destructive = find(names.destructive, &|_| true)
        .unwrap_or_else(|| (base.color("destructive"), from("destructive")));
    t.set("destructive", destructive);
    t.fix("destructive", &["background"], TEXT);

    t.set("border", find(names.border, &line).unwrap_or_else(|| tone("border", 0.02)));
    t.set("input", find(names.input, &field_line).unwrap_or_else(|| tone("input", 0.02)));
    for name in ["ring"].into_iter().chain(CHARTS) {
        if was_primary(name) {
            t.copy(name, "primary");
        } else {
            t.set(name, (base.color(name), from(name)));
        }
        t.fix(name, &["background"], GRAPHIC);
    }

    t.set("sidebar", tone("sidebar", 0.02));
    t.sidebar_rest();
    t
}

/// How far two hues are apart, 0–180.
fn hue_gap(a: Oklch, b: Oklch) -> f64 {
    ((a.h - b.h + 540.0) % 360.0 - 180.0).abs()
}

/// Chart series: named chart tokens, then distinct brand and status colours, then hue steps.
fn set_charts(t: &mut ModeTheme, tokens: &Tokens, primary: Oklch) {
    let mut chosen: Vec<Colored> =
        CHARTS.iter().filter_map(|name| tokens.get(*name)).map(Token::value).collect();
    let distinct = |c: Oklch, chosen: &[Colored]| {
        c.c > 0.04 && chosen.iter().all(|(o, _)| hue_gap(c, *o) > 25.0 || (c.l - o.l).abs() > 0.2)
    };

    if chosen.is_empty() {
        let source = pick(tokens, names::BASE.primary, |_| true)
            .map_or_else(|| derived("primary"), |token| Source::Token(token.path.clone()));
        chosen.push((primary, source));
        for (name, token) in tokens {
            if chosen.len() < 5 && names::is_chart_hint(name) && distinct(token.color, &chosen) {
                chosen.push(token.value());
            }
        }
    }
    let seed = Oklch::new(primary.l.clamp(0.5, 0.75), primary.c.max(0.12), primary.h);
    for step in 1..12 {
        if chosen.len() >= 5 {
            break;
        }
        let candidate = to_gamut(Oklch { h: (seed.h + f64::from(step) * 72.0) % 360.0, ..seed });
        if step >= 5 || distinct(candidate, &chosen) {
            chosen.push((candidate, derived("primary hue")));
        }
    }
    for (name, value) in CHARTS.into_iter().zip(chosen) {
        t.set(name, value);
        t.fix(name, &["background"], GRAPHIC);
    }
}

/// The base radius: shadcn/ui rounds buttons and inputs 2px less, small parts 4px less.
fn map_radius(system: &DesignSystem) -> Radius {
    let button = |name: &str| {
        let value = system.components.get(name)?.properties.get("rounded")?;
        match value.as_ref() {
            Value::Dimension(size) => Some((format!("components.{name}.rounded"), size, 2.0)),
            _ => None,
        }
    };
    let step =
        |(name, offset): (&str, f64)| Some((format!("rounded.{name}"), system.rounded.get(name)?, offset));
    let steps = [("md", 2.0), ("DEFAULT", 2.0), ("default", 2.0), ("base", 2.0), ("lg", 0.0), ("sm", 4.0)];
    ["button-primary", "button"]
        .into_iter()
        .filter_map(button)
        .chain(steps.into_iter().filter_map(step))
        .filter_map(|(token, size, offset)| Some((token, Dimension::px(size)?, offset)))
        // Pills (999px, 9999px) describe a shape, not the base radius; cards would turn into capsules.
        .find(|(_, px, _)| *px < 48.0)
        .map(|(token, px, offset)| Radius {
            rem: round_to((px + offset) / 16.0, 4),
            source: Source::Token(token),
        })
        .unwrap_or(Radius { rem: 0.625, source: Source::Default })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::resolve_design;

    fn theme(colors: &str) -> Theme {
        let file = format!(
            "---\nversion: alpha\nname: Test\ncolors:\n  primary: \"#533afd\"\n  canvas: \"#ffffff\"\n  ink: \"#0d253d\"\n{colors}---\n\n## Overview\nA test.\n"
        );
        map_theme(&resolve_design(&file, None).system)
    }

    #[test]
    fn takes_the_field_border_from_its_own_token() {
        for name in ["hairline-input", "field-border", "hairline-field"] {
            let theme = theme(&format!(
                "  hairline: \"#e3e8ee\"\n  hairline-strong: \"#c3c9d1\"\n  {name}: \"#a8c3de\"\n"
            ))
            .light;
            assert_eq!(theme.get("input").source, Source::Token(format!("colors.{name}")));
            assert_eq!(theme.get("border").source, Source::Token("colors.hairline".into()));
        }
    }

    #[test]
    fn takes_the_dark_border_from_divider_dark() {
        let theme = theme("  hairline: \"#e3e8ee\"\n  divider-dark: \"#1f2937\"\n");
        assert_eq!(theme.dark.get("border").source, Source::Token("colors.divider-dark".into()));
        assert_eq!(theme.light.get("border").source, Source::Token("colors.hairline".into()));
    }

    #[test]
    fn takes_the_dark_border_from_hairline_on_dark() {
        let theme = theme("  hairline: \"#e3e8ee\"\n  hairline-on-dark: \"#2b3139\"\n");
        assert_eq!(theme.dark.get("border").source, Source::Token("colors.hairline-on-dark".into()));
        assert_eq!(theme.light.get("border").source, Source::Token("colors.hairline".into()));
    }

    #[test]
    fn takes_the_light_border_of_a_dark_design_from_hairline_on_light() {
        let file = "---\nversion: alpha\nname: Test\ncolors:\n  primary: \"#da291c\"\n  canvas: \"#181818\"\n  ink: \"#ffffff\"\n  hairline: \"#303030\"\n  hairline-on-light: \"#d2d2d2\"\n---\n\n## Overview\nA test.\n";
        let theme = map_theme(&resolve_design(file, None).system);
        assert_eq!(theme.light.get("border").source, Source::Token("colors.hairline-on-light".into()));
        assert_eq!(theme.dark.get("border").source, Source::Token("colors.hairline".into()));
    }

    #[test]
    fn takes_dark_muted_text_from_inverse_muted_ink() {
        for name in ["ink-inverse-muted", "inverse-ink-muted"] {
            let theme = theme(&format!("  {name}: \"#babec4\"\n"));
            assert_eq!(theme.dark.get("muted-foreground").source, Source::Token(format!("colors.{name}")));
        }
    }
}
