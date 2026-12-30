//! The fonts a design asks for, matched to openly licensed ones.

pub mod scale;

use crate::js::parse_float;
use crate::{NAME, ResolvedDesign};
use std::collections::HashMap;
use std::sync::LazyLock;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Category {
    Sans,
    Serif,
    Mono,
    /// Display and handwriting fonts, which take the fallbacks of the text they stand in for.
    Other,
}

impl Category {
    fn fallback(self) -> &'static str {
        match self {
            Category::Serif => "ui-serif, Georgia, serif",
            Category::Mono => "ui-monospace, SFMono-Regular, Menlo, monospace",
            _ => "ui-sans-serif, system-ui, sans-serif",
        }
    }
}

#[derive(Debug, PartialEq)]
pub struct CatalogFont {
    pub family: &'static str,
    /// Fontsource package id, as in `@fontsource/<id>`.
    pub id: &'static str,
    pub category: Category,
    pub variable: bool,
    pub google: bool,
    pub weights: Vec<f64>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Role {
    Sans,
    Heading,
    Mono,
}

impl Role {
    pub fn name(self) -> &'static str {
        match self {
            Role::Sans => "sans",
            Role::Heading => "heading",
            Role::Mono => "mono",
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Match {
    /// The requested font is openly licensed and used as is.
    Exact,
    /// A proprietary font replaced with a close open one.
    Substitute,
    /// An unknown font replaced with a neutral open one of the same kind.
    Fallback,
    /// The design asks for the platform font, or for nothing; nothing is loaded.
    System,
}

#[derive(Clone, Debug)]
pub struct Choice {
    pub role: Role,
    /// The family the design asked for, when it named one.
    pub requested: Option<String>,
    pub matched: Match,
    /// The open font that will be loaded; none for the system font.
    pub font: Option<&'static CatalogFont>,
    /// The weights the design uses for this role, snapped to what the font has.
    pub weights: Vec<f64>,
    /// CSS `font-family` value, with fallbacks.
    pub stack: String,
    /// The typography token the role was read from.
    pub token: Option<String>,
}

impl Choice {
    pub fn family(&self) -> Option<&'static str> {
        self.font.map(|font| font.family)
    }
}

#[derive(Debug)]
pub struct FontPlan {
    pub sans: Choice,
    pub heading: Choice,
    pub mono: Choice,
}

fn rows(text: &'static str) -> impl Iterator<Item = &'static str> {
    text.lines().filter(|line| !line.is_empty() && !line.starts_with('#'))
}

/// Openly licensed fonts by lower-case family name, from Fontsource.
static CATALOG: LazyLock<HashMap<String, CatalogFont>> = LazyLock::new(|| {
    rows(include_str!("catalog.txt"))
        .map(|line| {
            let mut fields = line.split('|');
            let mut next = || fields.next().unwrap_or_default();
            let font = CatalogFont {
                family: next(),
                id: next(),
                category: match next() {
                    "r" => Category::Serif,
                    "m" => Category::Mono,
                    "d" | "h" => Category::Other,
                    _ => Category::Sans,
                },
                variable: next() == "v",
                google: next() == "g",
                weights: next().split(',').map(parse_float).collect(),
            };
            (font.family.to_lowercase(), font)
        })
        .collect()
});

static SUBSTITUTES: LazyLock<HashMap<&'static str, &'static str>> =
    LazyLock::new(|| rows(include_str!("substitutes.txt")).filter_map(|line| line.split_once('|')).collect());

fn is_generic(name: &str) -> bool {
    matches!(
        name,
        "system-ui"
            | "-apple-system"
            | "blinkmacsystemfont"
            | "ui-sans-serif"
            | "ui-serif"
            | "ui-monospace"
            | "ui-rounded"
            | "sans-serif"
            | "serif"
            | "monospace"
            | "cursive"
            | "fantasy"
            | "inherit"
            | "initial"
    )
}

/// The open stand-in for a font, trying its name without suffixes such as "VF" or "Pro".
fn substitute_for(name: &str) -> Option<&'static CatalogFont> {
    let mut key = re!(r#"[\s_'"-]+"#).replace_all(&name.to_lowercase(), "").into_owned();
    for _ in 0..3 {
        if let Some(found) = SUBSTITUTES.get(key.as_str()) {
            return CATALOG.get(&found.to_lowercase());
        }
        let suffix = re!(
            r"(variable|vf|var|std|web|pro|display|disp|text|latin|regular|reg|book|medium|bold|light|[0-9]+)$"
        );
        key.truncate(suffix.find(&key)?.start());
    }
    None
}

/// Split a CSS font-family list into names, dropping quotes.
fn parse_stack(value: &str) -> Vec<&str> {
    let unquote = |part: &'_ str| -> usize { usize::from(part.starts_with(['\'', '"'])) };
    value
        .split(',')
        .map(str::trim)
        .map(|part| &part[unquote(part)..])
        .map(|part| part.strip_suffix(['\'', '"']).unwrap_or(part))
        .filter(|part| !part.is_empty())
        .collect()
}

fn category_of(stack: &[&str], role: Role) -> Category {
    let all = stack.join(" ").to_lowercase();
    if re!(r"mono|code|consolas|menlo|courier").is_match(&all) {
        return Category::Mono;
    }
    let serif = stack.iter().any(|s| matches!(s.to_lowercase().as_str(), "serif" | "ui-serif"));
    if serif || re!(r"\bserif\b").is_match(&all) && !all.contains("sans") {
        return Category::Serif;
    }
    if role == Role::Mono { Category::Mono } else { Category::Sans }
}

/// Choose the open font for a CSS font-family list.
pub fn match_font(value: Option<&str>, role: Role) -> Choice {
    let stack = value.map(parse_stack).unwrap_or_default();
    let category = category_of(&stack, role);
    let requested = stack.iter().copied().find(|s| !is_generic(&s.to_lowercase()));
    let system = || Choice {
        role,
        requested: None,
        matched: Match::System,
        font: None,
        weights: Vec::new(),
        stack: category.fallback().into(),
        token: None,
    };
    let choice = |font: &'static CatalogFont, matched| {
        let kind = if font.category == Category::Serif || font.category == Category::Mono {
            font.category
        } else {
            category
        };
        Choice {
            requested: requested.map(String::from),
            matched,
            font: Some(font),
            stack: format!("{}, {}", quote(font.family), kind.fallback()),
            ..system()
        }
    };

    for name in &stack {
        let lower = name.to_lowercase();
        if is_generic(&lower) {
            // The design names the platform font before any real one: respect that.
            if *name == stack[0] {
                return system();
            }
            break;
        }
        let bare = re!(r"\s+(variable|vf)$").replace(&lower, "");
        if let Some(font) = CATALOG.get(&lower).or_else(|| CATALOG.get(bare.as_ref())) {
            // A later name in the design's own stack counts as a stand-in for the font it asked for.
            return choice(font, if Some(*name) == requested { Match::Exact } else { Match::Substitute });
        }
        if let Some(font) = substitute_for(name) {
            return choice(font, Match::Substitute);
        }
    }

    let neutral = match category {
        Category::Serif => "source serif 4",
        Category::Mono => "jetbrains mono",
        _ => "inter",
    };
    match CATALOG.get(neutral) {
        Some(font) if requested.is_some() => choice(font, Match::Fallback),
        _ => system(),
    }
}

fn quote(family: &str) -> String {
    if re!(r"^[a-zA-Z-]+$").is_match(family) { family.into() } else { format!("\"{family}\"") }
}

/// Pick body, heading and code fonts from a design's typography tokens and map each to an
/// openly licensed font. A heading font the same as the body font is not loaded twice.
pub fn map_fonts(design: &ResolvedDesign) -> FontPlan {
    struct Token<'a> {
        name: &'a str,
        key: String,
        family: Option<&'a str>,
        weight: Option<f64>,
    }
    let tokens: Vec<Token> = design
        .system
        .typography
        .iter()
        .map(|(name, t)| Token {
            name,
            key: name.to_lowercase(),
            family: t.font_family.as_deref().filter(|f| !f.is_empty()),
            weight: t.font_weight,
        })
        .collect();
    let is_mono = re!(r"(mono|code)");
    let most_common = |accept: &dyn Fn(&str) -> bool| {
        let mut counts: Vec<(&str, usize)> = Vec::new();
        for family in tokens.iter().filter(|t| accept(&t.key)).filter_map(|t| t.family) {
            match counts.iter_mut().find(|(f, _)| *f == family) {
                Some((_, n)) => *n += 1,
                None => counts.push((family, 1)),
            }
        }
        counts.into_iter().reduce(|best, next| if next.1 > best.1 { next } else { best }).map(|(f, _)| f)
    };
    let body = re!(r"^(body|text|paragraph|base|copy|ui|label)");
    let title = re!(r"^(display|headline|heading|title|h[1-3]\b|hero)");
    let sans = most_common(&|key| body.is_match(key)).or_else(|| most_common(&|key| !is_mono.is_match(key)));
    let heading = most_common(&|key| title.is_match(key)).or(sans);
    let mono = most_common(&|key| is_mono.is_match(key));

    let build = |role, family: Option<&str>| {
        let mut choice = match_font(family, role);
        let used: Vec<&Token> = tokens.iter().filter(|t| t.family == family).collect();
        choice.token = used.first().map(|t| format!("typography.{}", t.name));
        if let Some(font) = choice.font {
            // shadcn/ui itself uses 400, 500 and 600, so those load whatever the design lists;
            // otherwise browsers fake the bold and it looks smeared.
            let ui: &[f64] = if role == Role::Heading { &[] } else { &[400.0, 500.0, 600.0] };
            let wanted = ui.iter().copied().chain(used.iter().filter_map(|t| t.weight));
            choice.weights = wanted.map(|w| nearest(&font.weights, w)).collect();
            choice.weights.sort_by(f64::total_cmp);
            choice.weights.dedup();
        }
        choice
    };
    let body = build(Role::Sans, sans);
    let heading = if heading == sans {
        Choice { role: Role::Heading, ..body.clone() }
    } else {
        build(Role::Heading, heading)
    };
    FontPlan { sans: body, heading, mono: build(Role::Mono, mono) }
}

fn nearest(options: &[f64], target: f64) -> f64 {
    let closer = |best: f64, w: f64| if (w - target).abs() < (best - target).abs() { w } else { best };
    options.iter().copied().reduce(closer).unwrap_or(target)
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Loader {
    /// Self-hosted through npm, which keeps visitors' requests on your own domain.
    Fontsource,
    Google,
    /// The font files of `@expo-google-fonts`, bundled with a React Native app.
    Expo,
    None,
}

pub struct FontCss {
    /// npm packages to install (Fontsource only).
    pub packages: Vec<String>,
    /// `@import` lines; they must come first in the stylesheet.
    pub imports: Vec<String>,
    pub css: String,
}

pub fn render_font_css(plan: &FontPlan, loader: Loader, tailwind: bool) -> FontCss {
    let mut fonts: Vec<(&CatalogFont, &Choice)> = Vec::new();
    for choice in [&plan.sans, &plan.heading, &plan.mono] {
        if let Some(font) = choice.font
            && !fonts.iter().any(|(f, _)| f.id == font.id)
        {
            fonts.push((font, choice));
        }
    }
    let mut packages = Vec::new();
    let mut imports = Vec::new();
    match loader {
        Loader::Fontsource => {
            for (font, choice) in &fonts {
                if font.variable {
                    let package = format!("@fontsource-variable/{}", font.id);
                    imports.push(format!("@import \"{package}\";"));
                    packages.push(package);
                } else {
                    let package = format!("@fontsource/{}", font.id);
                    imports.extend(choice.weights.iter().map(|w| format!("@import \"{package}/{w}.css\";")));
                    packages.push(package);
                }
            }
        }
        Loader::Google => {
            let families: Vec<String> = fonts
                .iter()
                .filter(|(font, _)| font.google)
                .map(|(font, choice)| {
                    let weights: Vec<String> = choice.weights.iter().map(f64::to_string).collect();
                    format!("family={}:wght@{}", query(font.family), weights.join(";"))
                })
                .collect();
            if !families.is_empty() {
                imports.push(format!(
                    "@import url(\"https://fonts.googleapis.com/css2?{}&display=swap\");",
                    families.join("&")
                ));
            }
        }
        Loader::Expo | Loader::None => {}
    }

    // Fontsource registers variable fonts as "<Family> Variable".
    let stack = |choice: &Choice| match choice.font {
        Some(font) if loader == Loader::Fontsource && font.variable => {
            choice.stack.replacen(&quote(font.family), &format!("\"{} Variable\"", font.family), 1)
        }
        _ => choice.stack.clone(),
    };
    let variables = format!(
        "  --font-sans: {};\n  --font-heading: {};\n  --font-mono: {};\n",
        stack(&plan.sans),
        stack(&plan.heading),
        stack(&plan.mono)
    );
    let differs = plan.heading.family() != plan.sans.family();
    let mut css = format!("/* Fonts by {NAME}. {}", describe(&plan.sans));
    if differs {
        css.push_str(&format!(" Headings: {}", describe(&plan.heading)));
    }
    css.push_str(" */\n");
    if tailwind {
        css.push_str(&format!("@theme {{\n{variables}}}\n\n"));
    }
    // next/font and similar loaders set these variables with a class on <html>, which beats
    // Tailwind's theme layer. One more selector than a class keeps the design's fonts.
    css.push_str(&format!("html:root {{\n{variables}}}\n"));
    if differs || plan.heading.matched != plan.sans.matched {
        css.push_str(if tailwind {
            "\n@layer base {\n  h1, h2, h3, h4 {\n    font-family: var(--font-heading);\n  }\n}\n"
        } else {
            "\nh1, h2, h3, h4 {\n  font-family: var(--font-heading);\n}\n"
        });
    }
    FontCss { packages, imports, css }
}

/// A family name inside a Google Fonts address.
fn query(family: &str) -> String {
    let encode = |b: u8| match b {
        b' ' => "+".into(),
        b if b.is_ascii_alphanumeric() || b"-_.!~*'()".contains(&b) => (b as char).to_string(),
        b => format!("%{b:02X}"),
    };
    family.bytes().map(encode).collect()
}

fn describe(choice: &Choice) -> String {
    let asked = choice.requested.as_deref().unwrap_or_default().replace("*/", "");
    let family = choice.family().unwrap_or_default();
    match choice.matched {
        Match::Exact => format!("{family}."),
        Match::Substitute => format!("{family}, an open stand-in for {asked}."),
        Match::Fallback => format!("{family}, since {asked} isn't openly licensed."),
        Match::System => "The platform's own font.".into(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::resolve_design;

    fn plan(typography: &str) -> FontPlan {
        let source = format!("---\ncolors:\n  primary: \"#123456\"\ntypography:\n{typography}\n---\n");
        map_fonts(&resolve_design(&source, None))
    }

    fn matched(stack: &str) -> (Match, Option<&'static str>) {
        let choice = match_font(Some(stack), Role::Sans);
        (choice.matched, choice.family())
    }

    #[test]
    fn finds_open_fonts() {
        assert_eq!(matched("Inter, sans-serif"), (Match::Exact, Some("Inter")));
        assert_eq!(matched("'Inter Variable'"), (Match::Exact, Some("Inter")));
        assert_eq!(matched("Söhne, Helvetica"), (Match::Substitute, Some("Inter")));
        assert_eq!(matched("Circular Std Book"), (Match::Substitute, Some("DM Sans")));
        assert_eq!(matched("Canela, serif"), (Match::Substitute, Some("Fraunces")));
        assert_eq!(matched("Nobody Sans"), (Match::Fallback, Some("Inter")));
        assert_eq!(matched("Nobody, Georgia, serif"), (Match::Substitute, Some("Source Serif 4")));
        assert_eq!(matched("system-ui, Inter"), (Match::System, None));
    }

    #[test]
    fn every_stand_in_is_in_the_catalogue() {
        for family in SUBSTITUTES.values() {
            assert!(CATALOG.contains_key(&family.to_lowercase()), "{family}");
        }
        assert!(CATALOG.len() > 2000);
    }

    #[test]
    fn plans_body_heading_and_code_fonts() {
        let plan = plan(
            "  body:\n    fontFamily: Nunito Sans\n    fontWeight: 400\n  display:\n    fontFamily: Canela\n    fontWeight: 650\n  code:\n    fontFamily: Berkeley Mono",
        );
        assert_eq!(plan.sans.family(), Some("Nunito Sans"));
        assert_eq!(plan.heading.family(), Some("Fraunces"));
        assert_eq!(plan.mono.family(), Some("JetBrains Mono"));
        assert_eq!(plan.sans.weights, [400.0, 500.0, 600.0]);
        assert_eq!(plan.heading.token.as_deref(), Some("typography.display"));
        let out = render_font_css(&plan, Loader::Fontsource, true);
        assert_eq!(out.packages[0], "@fontsource-variable/nunito-sans");
        assert!(out.css.contains("--font-sans: \"Nunito Sans Variable\", ui-sans-serif"));
        assert!(out.css.contains("h1, h2, h3, h4 {"));
        let google = render_font_css(&plan, Loader::Google, false);
        assert!(google.imports[0].contains("family=Nunito+Sans:wght@400;500;600&family=Fraunces"));
        assert!(!google.css.contains("@theme"));
        assert!(render_font_css(&plan, Loader::None, true).imports.is_empty());
    }

    #[test]
    fn loads_nothing_without_typography() {
        let plan = plan("  body:\n    fontSize: 16px");
        assert_eq!(plan.sans.matched, Match::System);
        assert!(render_font_css(&plan, Loader::Fontsource, true).packages.is_empty());
    }
}
