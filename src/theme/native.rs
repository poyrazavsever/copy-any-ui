//! Themes for React Native. There is no stylesheet on a phone, so the whole design becomes one
//! module of plain values: colours for both modes, text styles, spacing, motion and ready-made
//! styles for buttons, fields, cards and badges.

use super::kits::KitId;
use super::{COLOR_VARS, ModeTheme, Theme};
use crate::color::{BLACK, Oklch, WHITE, best_text, to_rgb};
use crate::components::{Kind, Plan, Style};
use crate::fonts::{Choice, FontPlan, Loader};
use crate::js::{num, parse_float, round, round_to};
use crate::lint::{Dimension, Typography};
use crate::motion::{MotionTheme, Preset};
use crate::{NAME, ResolvedDesign};
use std::collections::BTreeSet;

/// Smaller than this is hard to hit with a thumb.
pub(crate) const TOUCH: f64 = 44.0;
/// Page titles made for a desktop are brought down to what fits a phone.
const LARGEST_TITLE: f64 = 40.0;

/// The colours of a NativeWind app, for the `presets` of its tailwind.config.js.
pub const NATIVEWIND_PRESET: &str = include_str!("nativewind-preset.js");
pub const NATIVEWIND_PRESET_FILE: &str = "copy-any-ui.preset.js";

pub struct NativeInput<'a> {
    pub theme: &'a Theme,
    pub motion: &'a MotionTheme,
    pub fonts: &'a FontPlan,
    pub components: &'a Plan,
    pub design: &'a ResolvedDesign,
    pub kit: KitId,
    pub loader: Loader,
    pub typescript: bool,
}

/// The Google Fonts package Expo loads a font from. Other open fonts have no files a phone reads.
fn package(choice: &Choice) -> Option<String> {
    let font =
        choice.font.filter(|font| font.google && !font.family.starts_with(|c: char| c.is_ascii_digit()))?;
    Some(format!("@expo-google-fonts/{}", font.id))
}

/// The packages the theme file imports.
pub fn native_packages(plan: &FontPlan) -> Vec<String> {
    let mut packages: Vec<String> = Vec::new();
    for name in [&plan.sans, &plan.heading, &plan.mono].into_iter().filter_map(package) {
        if !packages.contains(&name) {
            packages.push(name);
        }
    }
    if !packages.is_empty() {
        packages.push("expo-font".into());
    }
    packages
}

/// `600SemiBold`, as Expo's font packages name their files.
fn weight_name(weight: f64) -> String {
    let step = (round(weight / 100.0)).clamp(1.0, 9.0) as usize;
    let names =
        ["Thin", "ExtraLight", "Light", "Regular", "Medium", "SemiBold", "Bold", "ExtraBold", "Black"];
    format!("{}{}", step * 100, names[step - 1])
}

/// Collects the font files a theme uses while its styles are written.
struct Fonts<'a> {
    plan: &'a FontPlan,
    loader: Loader,
    files: BTreeSet<(String, String, String)>,
}

impl Fonts<'_> {
    /// The style for a font at a weight. A phone finds each weight of a loaded font by a name of
    /// its own; its system font takes `fontWeight`.
    fn style(&mut self, choice: &Choice, weight: f64) -> String {
        if self.loader != Loader::None
            && let (Some(package), Some(font)) = (package(choice), choice.font)
        {
            let nearest = font
                .weights
                .iter()
                .copied()
                .reduce(|best, w| if (w - weight).abs() < (best - weight).abs() { w } else { best });
            let file = weight_name(nearest.unwrap_or(400.0));
            let family: String = font.family.chars().filter(char::is_ascii_alphanumeric).collect();
            let name = format!("{family}_{file}");
            self.files.insert((name.clone(), package, file));
            return format!("fontFamily: \"{name}\"");
        }
        let weight = num(round(weight / 100.0).clamp(1.0, 9.0) * 100.0);
        if choice.role == crate::fonts::Role::Mono {
            return format!(
                "fontFamily: Platform.OS === \"ios\" ? \"Menlo\" : \"monospace\", fontWeight: \"{weight}\""
            );
        }
        format!("fontWeight: \"{weight}\"")
    }
}

fn hex(color: Oklch) -> String {
    let [r, g, b] = to_rgb(color);
    format!("#{r:02X}{g:02X}{b:02X}")
}

/// `card-foreground` as `cardForeground`.
fn camel(name: &str) -> String {
    let mut out = String::new();
    for (i, part) in name.split('-').enumerate() {
        let (head, tail) = part.split_at(part.len().min(1));
        out.push_str(&if i == 0 { head.to_string() } else { head.to_uppercase() });
        out.push_str(tail);
    }
    out
}

/// The roles a phone app has a use for: there is no sidebar on one.
fn roles() -> impl Iterator<Item = &'static str> {
    COLOR_VARS.into_iter().filter(|name| !name.starts_with("sidebar"))
}

fn colors(mode: &ModeTheme) -> String {
    let mut out = String::new();
    for role in roles() {
        out.push_str(&format!("  {}: \"{}\",\n", camel(role), hex(mode.color(role))));
        if role == "destructive" {
            let on = best_text(mode.color(role), &[WHITE, BLACK]);
            out.push_str(&format!("  destructiveForeground: \"{}\",\n", hex(on)));
        }
    }
    out
}

/// px for a line height or letter spacing, which may be relative to the text size.
fn relative(value: &Dimension, size: f64) -> Option<f64> {
    match value.unit.as_str() {
        "" => Some(value.value * size),
        "em" => Some(value.value * size),
        "%" => Some(value.value / 100.0 * size),
        _ => value.px(),
    }
}

struct Text {
    size: f64,
    line_height: f64,
    letter_spacing: f64,
    weight: f64,
}

impl Text {
    /// A token at `size`, or the defaults for text of that kind.
    fn of(token: Option<&Typography>, size: f64, line: f64, weight: f64) -> Self {
        let own = token.and_then(|t| t.font_size.as_ref()?.px()).unwrap_or(size);
        let scale = size / own;
        let ratio = |value: Option<&Dimension>| value.and_then(|v| relative(v, own));
        let height = ratio(token.and_then(|t| t.line_height.as_ref())).map(|px| px * scale);
        let height = height.filter(|px| *px >= size).unwrap_or(size * line.max(1.0));
        let spacing = ratio(token.and_then(|t| t.letter_spacing.as_ref())).unwrap_or(0.0) * scale;
        Text {
            size: round(size),
            line_height: round(height),
            letter_spacing: round_to(spacing, 2),
            weight: token.and_then(|t| t.font_weight).filter(|w| *w > 0.0).unwrap_or(weight),
        }
    }

    fn render(&self, font: &str) -> String {
        let spacing = match self.letter_spacing {
            0.0 => String::new(),
            px => format!(", letterSpacing: {}", num(px)),
        };
        format!("{{ {font}, fontSize: {}, lineHeight: {}{spacing} }}", num(self.size), num(self.line_height))
    }
}

/// A named typography token and its size in px.
type Sized<'a> = (String, f64, &'a Typography);

/// Six text styles from the design's typography tokens, at sizes that fit a phone.
fn text_styles(design: &ResolvedDesign, fonts: &mut Fonts) -> String {
    let tokens: Vec<Sized> = design
        .system
        .typography
        .iter()
        .filter_map(|(name, t)| {
            let px = t.font_size.as_ref()?.px().filter(|px| *px > 0.0 && *px <= 200.0)?;
            Some((name.to_lowercase(), px, t))
        })
        .collect();
    let mono = re!(r"mono|code");
    let named = |pattern: &regex::Regex, sizes: std::ops::RangeInclusive<f64>| {
        let mut fits: Vec<_> = tokens
            .iter()
            .filter(|(name, px, _)| pattern.is_match(name) && !mono.is_match(name) && sizes.contains(px))
            .collect();
        let usual =
            fits.iter().position(|(name, ..)| re!(r"(^|-)(md|m|base|regular|default)$").is_match(name));
        fits.sort_by(|a, b| a.1.total_cmp(&b.1));
        match usual {
            Some(_) => {
                fits.into_iter().find(|(name, ..)| re!(r"(^|-)(md|m|base|regular|default)$").is_match(name))
            }
            None => fits.get(fits.len().saturating_sub(1) / 2).copied(),
        }
    };
    let mut headings: Vec<_> = tokens
        .iter()
        .filter(|(name, px, _)| {
            re!(r"^(display|headline|heading|title|h[1-6]\b|hero)").is_match(name) && *px >= 16.0
        })
        .collect();
    headings.sort_by(|a, b| b.1.total_cmp(&a.1));

    let lead = headings.first();
    let display = lead.map_or(34.0, |(_, px, _)| px.clamp(28.0, LARGEST_TITLE));
    // The next steps down: the design's own where it has one that fits, else in proportion.
    let step = |max: f64, usual: f64| {
        let own = headings.iter().find(|(_, px, _)| *px <= max);
        own.map_or((usual, lead), |own| (own.1.max(17.0), Some(own)))
    };
    let (title, title_token) = step(display * 0.85, display * 0.7);
    let (heading, heading_token) = step(title * 0.9, (title * 0.8).max(17.0));

    let body = named(re!(r"^(body|text|paragraph|copy|base)"), 14.0..=20.0);
    let label = named(re!(r"^(label|button|ui|nav|link)"), 12.0..=17.0);
    let caption = named(re!(r"^(caption|meta|small|footnote|overline|label|body)"), 11.0..=13.0);
    let code = tokens.iter().find(|(name, px, _)| mono.is_match(name) && (11.0..=17.0).contains(px));

    let plan = fonts.plan;
    let size = |token: Option<&Sized>, usual: f64| token.map_or(usual, |t| t.1);
    let regular = |mut text: Text| {
        text.weight = text.weight.min(500.0);
        text
    };
    let rows = [
        ("display", Text::of(lead.map(|t| t.2), display, 1.1, 700.0), &plan.heading),
        ("title", Text::of(title_token.map(|t| t.2), title, 1.2, 700.0), &plan.heading),
        ("heading", Text::of(heading_token.map(|t| t.2), heading, 1.3, 600.0), &plan.heading),
        ("body", regular(Text::of(body.map(|t| t.2), size(body, 16.0), 1.5, 400.0)), &plan.sans),
        ("label", Text::of(label.map(|t| t.2), size(label, 14.0), 1.3, 600.0), &plan.sans),
        ("caption", Text::of(caption.map(|t| t.2), size(caption, 12.0).max(12.0), 1.35, 400.0), &plan.sans),
        ("code", Text::of(code.map(|t| t.2), size(code, 14.0), 1.5, 400.0), &plan.mono),
    ];
    rows.iter()
        .map(|(name, text, choice)| {
            format!("  {name}: {},\n", text.render(&fonts.style(choice, text.weight)))
        })
        .collect()
}

fn radii(theme: &Theme, design: &ResolvedDesign) -> [(&'static str, f64); 5] {
    let base = theme.radius.rem * 16.0;
    let own = |name: &str, usual: f64| {
        design.system.rounded.get(name).and_then(Dimension::px).filter(|px| *px >= 0.0).unwrap_or(usual)
    };
    [
        ("sm", own("sm", (base - 4.0).max(0.0))),
        ("md", own("md", (base - 2.0).max(0.0))),
        ("lg", own("lg", base)),
        ("xl", own("xl", if base == 0.0 { 0.0 } else { base + 4.0 })),
        ("full", 9999.0),
    ]
}

fn spacing(design: &ResolvedDesign) -> Vec<(String, f64)> {
    let steps = [("xs", 4.0), ("sm", 8.0), ("md", 16.0), ("lg", 24.0), ("xl", 32.0), ("2xl", 48.0)];
    let own = |name: &str| design.system.spacing.get(name).and_then(Dimension::px).filter(|px| *px > 0.0);
    let mixed: Vec<f64> = steps.iter().map(|(name, usual)| own(name).unwrap_or(*usual)).collect();
    // A design with a scale of its own may not fit between the usual steps; then those give way.
    let grows = mixed.windows(2).all(|pair| pair[0] < pair[1]);
    let keep = |(name, usual): &(&str, f64), px: f64| match (grows, own(name)) {
        (true, _) => Some(px),
        (false, Some(px)) => Some(px),
        (false, None) if steps.iter().all(|(n, _)| own(n).is_none()) => Some(*usual),
        _ => None,
    };
    steps
        .iter()
        .zip(&mixed)
        .filter_map(|(step, px)| Some((step.0.to_string(), round(keep(step, *px)?))))
        .collect()
}

/// `boxShadow` takes the CSS syntax, but only px lengths and sRGB colours. Theme variables become
/// this theme's colours.
fn shadow(css: &str) -> Option<String> {
    if css == "none" {
        return None;
    }
    let css = re!(r"(-?[0-9]*\.?[0-9]+)rem")
        .replace_all(css, |m: &regex::Captures| format!("{}px", num(round_to(parse_float(&m[1]) * 16.0, 2))));
    let mut known = true;
    let css = re!(r"var\(--([0-9A-Za-z_-]+)\)").replace_all(&css, |m: &regex::Captures| {
        known &= roles().any(|role| role == &m[1]);
        format!("${{c.{}}}", camel(&m[1]))
    });
    let unread = re!(r"oklch|oklab|color-mix|color\(|lab\(|lch\(|calc|var\(|[0-9]em\b").is_match(&css);
    (known && !unread).then(|| if css.contains("${") { format!("`{css}`") } else { format!("\"{css}\"") })
}

fn px_of(text: &str) -> Option<f64> {
    let parts = re!(r"^(-?[0-9]*\.?[0-9]+)(px|rem|em)?$").captures(text.trim())?;
    let scale = if matches!(parts.get(2).map(|m| m.as_str()), Some("rem" | "em")) { 16.0 } else { 1.0 };
    Some(parse_float(&parts[1]) * scale)
}

/// Vertical and horizontal padding from a CSS shorthand.
fn paddings(css: Option<&str>) -> Option<(f64, f64)> {
    let mut parts = css?.split_whitespace().map(px_of);
    let first = parts.next()??;
    Some((first, parts.next().flatten().unwrap_or(first)))
}

/// Styles for the parts every app has, from the design's component tokens.
fn parts(plan: &Plan, radii: &[(&str, f64); 5]) -> String {
    let empty = Style::default();
    let of = |kind: Kind| plan.iter().find(|(k, _)| *k == kind).map_or(&empty, |(_, style)| style);
    let radius = |style: &Style, usual: f64| style.radius.as_deref().and_then(px_of).unwrap_or(usual);
    let edge = |style: &Style, usual: f64, role: &str| {
        let width = style.border_width.unwrap_or(usual);
        if width == 0.0 {
            return String::new();
        }
        let named = style.border_color.as_deref();
        let own = named.and_then(|css| css.strip_prefix("var(--")?.strip_suffix(')'));
        let color = match (own.filter(|name| roles().any(|role| role == *name)), named) {
            (Some(role), _) => format!("c.{}", camel(role)),
            (None, Some(hex)) if hex.starts_with('#') => format!("\"{hex}\""),
            _ => format!("c.{role}"),
        };
        format!("    borderWidth: {},\n    borderColor: {color},\n", num(width))
    };
    let shade = |style: &Style| {
        let css = style.shadow.as_deref().and_then(shadow);
        css.map_or(String::new(), |css| format!("    boxShadow: {css},\n"))
    };
    let (button, input, card, badge) = (of(Kind::Button), of(Kind::Input), of(Kind::Card), of(Kind::Badge));
    let inline = |style: &Style, usual: f64| style.padding_inline.as_deref().and_then(px_of).unwrap_or(usual);
    let height = |style: &Style| num(style.height.unwrap_or(TOUCH).max(TOUCH));
    let (badge_y, badge_x) = paddings(badge.padding.as_deref()).unwrap_or((3.0, 10.0));
    let (card_y, card_x) = paddings(card.padding.as_deref()).unwrap_or((16.0, 16.0));
    let card_padding = if card_y == card_x {
        format!("    padding: {},\n", num(card_y))
    } else {
        format!("    paddingVertical: {},\n    paddingHorizontal: {},\n", num(card_y), num(card_x))
    };

    let mut out = String::new();
    out.push_str(&format!(
        "  button: {{\n    minHeight: {},\n    paddingHorizontal: {},\n    borderRadius: {},\n{}{}    alignItems: \"center\",\n    justifyContent: \"center\",\n    backgroundColor: c.primary,\n  }},\n  buttonText: {{ ...text.label, color: c.primaryForeground }},\n",
        height(button),
        num(inline(button, 18.0)),
        num(radius(button, radii[1].1)),
        edge(button, 0.0, "border"),
        shade(button),
    ));
    out.push_str(&format!(
        "  input: {{\n    ...text.body,\n    lineHeight: undefined,\n    minHeight: {},\n    paddingHorizontal: {},\n    borderRadius: {},\n{}    color: c.foreground,\n    backgroundColor: c.card,\n  }},\n",
        height(input),
        num(inline(input, 14.0)),
        num(radius(input, radii[1].1)),
        edge(input, 1.0, "input"),
    ));
    out.push_str(&format!(
        "  card: {{\n{card_padding}    borderRadius: {},\n{}{}    backgroundColor: c.card,\n  }},\n",
        num(radius(card, radii[2].1)),
        edge(card, 1.0, "border"),
        shade(card),
    ));
    out.push_str(&format!(
        "  badge: {{\n    paddingVertical: {},\n    paddingHorizontal: {},\n    borderRadius: {},\n{}    alignSelf: \"flex-start\",\n    backgroundColor: c.secondary,\n  }},\n  badgeText: {{ ...text.caption, color: c.secondaryForeground }},\n",
        num(badge_y),
        num(badge_x),
        num(radius(badge, radii[0].1)),
        edge(badge, 0.0, "border"),
    ));
    out
}

/// The four numbers `Easing.bezier` takes.
fn bezier(css: &str, usual: [f64; 4]) -> String {
    let own = css.strip_prefix("cubic-bezier(").and_then(|s| s.strip_suffix(')')).and_then(|body| {
        let numbers: Vec<f64> = body.split(',').filter_map(|n| n.trim().parse().ok()).collect();
        <[f64; 4]>::try_from(numbers).ok()
    });
    let curve = own.unwrap_or(match css {
        "linear" => [0.0, 0.0, 1.0, 1.0],
        "ease" => [0.25, 0.1, 0.25, 1.0],
        "ease-in" => [0.42, 0.0, 1.0, 1.0],
        "ease-out" => [0.0, 0.0, 0.58, 1.0],
        "ease-in-out" => [0.42, 0.0, 0.58, 1.0],
        _ => usual,
    });
    format!("[{}]", curve.map(num).join(", "))
}

fn motion(motion: &MotionTheme) -> String {
    let v = &motion.values;
    let ratio = match motion.preset {
        Preset::Calm => 1.0,
        Preset::Lively => 0.75,
        Preset::Springy => 0.55,
    };
    // The same spring the web themes sample: settled to 0.5% when the slow duration is over.
    let omega = libm::log(200.0) / ratio / (v.duration_slow / 1000.0);
    format!(
        "  fast: {},\n  base: {},\n  slow: {},\n  easeOut: {},\n  easeInOut: {},\n  spring: {{ mass: 1, stiffness: {}, damping: {} }},\n  pressScale: {},\n  enterDistance: {},\n  stagger: {},\n",
        num(v.duration_fast),
        num(v.duration_base),
        num(v.duration_slow),
        bezier(&v.ease_out, [0.16, 1.0, 0.3, 1.0]),
        bezier(&v.ease_in_out, [0.65, 0.0, 0.35, 1.0]),
        num(round(omega * omega)),
        num(round_to(2.0 * ratio * omega, 1)),
        num(v.press_scale),
        num(v.enter_distance),
        num(v.stagger),
    )
}

/// React Native Paper's colour names, by the role that carries each.
const PAPER: [(&str, &str); 26] = [
    ("primary", "primary"),
    ("onPrimary", "primaryForeground"),
    ("primaryContainer", "accent"),
    ("onPrimaryContainer", "accentForeground"),
    ("secondary", "primary"),
    ("onSecondary", "primaryForeground"),
    ("secondaryContainer", "secondary"),
    ("onSecondaryContainer", "secondaryForeground"),
    ("tertiary", "chart2"),
    ("background", "background"),
    ("onBackground", "foreground"),
    ("surface", "card"),
    ("onSurface", "cardForeground"),
    ("surfaceVariant", "muted"),
    ("onSurfaceVariant", "mutedForeground"),
    ("outline", "input"),
    ("outlineVariant", "border"),
    ("error", "destructive"),
    ("onError", "destructiveForeground"),
    ("errorContainer", "destructive"),
    ("onErrorContainer", "destructiveForeground"),
    ("inverseSurface", "foreground"),
    ("inverseOnSurface", "background"),
    ("inversePrimary", "background"),
    ("surfaceDisabled", "muted"),
    ("onSurfaceDisabled", "mutedForeground"),
];

/// The theme module.
pub fn render_native(input: &NativeInput) -> String {
    let NativeInput { theme, design, .. } = input;
    let ts = |code: &'static str| if input.typescript { code } else { "" };
    let mut fonts = Fonts { plan: input.fonts, loader: input.loader, files: BTreeSet::new() };
    let radii = radii(theme, design);
    let text = text_styles(design, &mut fonts);
    let weights = [("regular", 400.0), ("medium", 500.0), ("semibold", 600.0), ("bold", 700.0)]
        .map(|(name, weight)| format!("  {name}: {{ {} }},\n", fonts.style(&input.fonts.sans, weight)))
        .concat();

    let title =
        theme.name.as_ref().map_or("a DESIGN.md".into(), |name| format!("\"{}\"", name.replace("*/", "")));
    let mut out = format!(
        "/* {} theme generated by {NAME} from {title}. Change the DESIGN.md and run {NAME} apply again. */\n",
        input.kit.label()
    );
    let platform = if text.contains("Platform.") { "Platform, " } else { "" };
    out.push_str(&format!("import {{ {platform}useColorScheme }} from \"react-native\";\n"));
    for (name, package, file) in &fonts.files {
        out.push_str(&format!("import {{ {name} }} from \"{package}/{file}\";\n"));
    }
    if fonts.files.is_empty() {
        out.push_str("\n/** The design uses the phone's own font, or one that can't be loaded here: nothing to load. */\nexport const fontFiles = {};\n");
    } else {
        let names: String = fonts.files.iter().map(|(name, ..)| format!("  {name},\n")).collect();
        out.push_str(&format!(
            "\n/** Load these once, in your root layout: `const [ready] = useFonts(fontFiles)` from expo-font. */\nexport const fontFiles = {{\n{names}}};\n"
        ));
    }
    out.push_str(&format!("\nconst light = {{\n{}}};\n", colors(&theme.light)));
    out.push_str(&format!("\nconst dark{} = {{\n{}}};\n", ts(": typeof light"), colors(&theme.dark)));
    out.push_str("\nexport const colors = { light, dark };\n");
    out.push_str(ts("export type Colors = typeof light;\n"));

    let steps = |list: &mut dyn Iterator<Item = (String, f64)>| {
        list.map(|(name, px)| {
            let key =
                if name.starts_with(|c: char| c.is_ascii_digit()) { format!("\"{name}\"") } else { name };
            format!("  {key}: {},\n", num(px))
        })
        .collect::<String>()
    };
    let radii_text = steps(&mut radii.iter().map(|(name, px)| (name.to_string(), *px)));
    out.push_str(&format!("\nexport const radius = {{\n{radii_text}}};\n"));
    out.push_str(&format!("\nexport const spacing = {{\n{}}};\n", steps(&mut spacing(design).into_iter())));
    out.push_str(&format!(
        "\n/** The body font at each weight, for a word that stands out. */\nexport const fonts = {{\n{weights}}}{};\n",
        ts(" as const")
    ));
    out.push_str(&format!("\nexport const text = {{\n{text}}}{};\n", ts(" as const")));
    out.push_str(&format!(
        "\n/** Durations in ms. The curves are for `Easing.bezier(...motion.easeOut)`, the spring for `withSpring`. */\nexport const motion = {{\n{}}}{};\n",
        self::motion(input.motion),
        ts(" as const")
    ));
    out.push_str(&format!(
        "\n/** Ready-made styles: `<View style={{parts.card}}>`. */\nconst parts = (c{}) => ({{\n{}}}{});\n",
        ts(": Colors"),
        parts(input.components, &radii),
        ts(" as const")
    ));
    out.push_str(
        "\nconst themes = {\n  light: { dark: false, colors: light, parts: parts(light), radius, spacing, fonts, text, motion },\n  dark: { dark: true, colors: dark, parts: parts(dark), radius, spacing, fonts, text, motion },\n};\n\n/** The theme in the mode the phone is in. */\nexport function useTheme() {\n  return useColorScheme() === \"dark\" ? themes.dark : themes.light;\n}\n",
    );
    out.push_str(&format!(
        "\nconst bars = (c{}) => ({{\n  primary: c.primary,\n  background: c.background,\n  card: c.card,\n  text: c.foreground,\n  border: c.border,\n  notification: c.destructive,\n}});\n\n/** For React Navigation and Expo Router: `{{ ...DefaultTheme, colors: navigation.light }}`. */\nexport const navigation = {{ light: bars(light), dark: bars(dark) }};\n",
        ts(": Colors")
    ));
    if input.kit == KitId::Paper {
        let names: String = PAPER.iter().map(|(name, role)| format!("  {name}: c.{role},\n")).collect();
        out.push_str(&format!(
            "\nconst paperColors = (c{}) => ({{\n{names}}});\n\n/** For React Native Paper: `{{ ...MD3LightTheme, roundness: paper.roundness, colors: {{ ...MD3LightTheme.colors, ...paper.light }} }}`. */\nexport const paper = {{\n  light: paperColors(light),\n  dark: paperColors(dark),\n  roundness: {},\n}};\n",
            ts(": Colors"),
            // Paper's buttons are round at five times this.
            num(round_to(radii[1].1 / 5.0, 2).min(20.0))
        ));
    }
    out
}

/// `210 40% 98%`, the form NativeWind apps keep their colours in.
pub fn hsl_channels(color: Oklch) -> String {
    let [r, g, b] = to_rgb(color).map(|v| f64::from(v) / 255.0);
    let (max, min) = (r.max(g).max(b), r.min(g).min(b));
    let (l, d) = ((max + min) / 2.0, max - min);
    if d == 0.0 {
        return format!("0 0% {}%", num(round_to(l * 100.0, 1)));
    }
    let s = d / (1.0 - (2.0 * l - 1.0).abs());
    let h = if max == r {
        ((g - b) / d).rem_euclid(6.0)
    } else if max == g {
        (b - r) / d + 2.0
    } else {
        (r - g) / d + 4.0
    };
    format!(
        "{} {}% {}%",
        num(round_to(h * 60.0, 1)),
        num(round_to(s * 100.0, 1)),
        num(round_to(l * 100.0, 1))
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::color::parse_hex;
    use crate::components::map_components;
    use crate::fonts::map_fonts;
    use crate::motion::map_motion;
    use crate::{map_theme, resolve_design};

    fn render(tokens: &str, kit: KitId, loader: Loader) -> String {
        let design = resolve_design(&format!("---\ncolors:\n  primary: \"#1e4e79\"\n{tokens}\n---\n"), None);
        render_native(&NativeInput {
            theme: &map_theme(&design.system),
            motion: &map_motion(&design),
            fonts: &map_fonts(&design),
            components: &map_components(&design),
            design: &design,
            kit,
            loader,
            typescript: true,
        })
    }

    #[test]
    fn writes_colours_a_phone_reads() {
        let out = render("", KitId::ReactNative, Loader::Expo);
        assert!(out.contains("primary: \"#1E4E79\""), "{out}");
        assert!(!out.contains("oklch") && !out.contains("sidebar"));
        assert!(out.contains("export const fontFiles = {};"));
        assert!(!out.contains("export const paper"));
        assert!(render("", KitId::Paper, Loader::Expo).contains("export const paper"));
    }

    #[test]
    fn loads_each_weight_by_its_own_name() {
        let tokens = "typography:\n  display:\n    fontFamily: IBM Plex Mono\n    fontSize: 72px\n    fontWeight: 700\n    lineHeight: 1\n    letterSpacing: -0.02em\n  body:\n    fontFamily: Inter\n    fontSize: 17px\n    lineHeight: 1.5";
        let out = render(tokens, KitId::ReactNative, Loader::Expo);
        assert!(out.contains("import { Inter_400Regular } from \"@expo-google-fonts/inter/400Regular\";"));
        assert!(
            out.contains(
                "display: { fontFamily: \"IBMPlexMono_700Bold\", fontSize: 40, lineHeight: 40, letterSpacing: -0.8 }"
            ),
            "{out}"
        );
        assert!(out.contains("body: { fontFamily: \"Inter_400Regular\", fontSize: 17, lineHeight: 26 }"));
        let plain = render(tokens, KitId::ReactNative, Loader::None);
        assert!(!plain.contains("@expo-google-fonts") && plain.contains("semibold: { fontWeight: \"600\" }"));
    }

    #[test]
    fn turns_component_tokens_into_styles() {
        let tokens = "components:\n  button:\n    height: 36px\n    rounded: 9999px\n  card:\n    padding: 1.5rem\n    borderWidth: 2px\n    borderColor: var(--foreground)\n    shadow: 4px 4px 0 var(--foreground)";
        let out = render(tokens, KitId::ReactNative, Loader::Expo);
        assert!(out.contains("minHeight: 44") && out.contains("borderRadius: 9999"), "{out}");
        assert!(out.contains("padding: 24") && out.contains("borderColor: c.foreground"));
        assert!(out.contains("boxShadow: `4px 4px 0 ${c.foreground}`"));
        assert_eq!(shadow("0 1px 2px oklch(0 0 0 / 10%)"), None);
        assert_eq!(shadow("0 1px 0.5rem rgba(0,0,0,.1)").as_deref(), Some("\"0 1px 8px rgba(0,0,0,.1)\""));
    }

    #[test]
    fn writes_hsl_channels() {
        assert_eq!(hsl_channels(parse_hex("#ffffff").unwrap()), "0 0% 100%");
        assert_eq!(hsl_channels(parse_hex("#ff0000").unwrap()), "0 100% 50%");
    }
}
