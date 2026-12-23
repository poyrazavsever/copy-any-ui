//! A design's typography tokens on Tailwind's text steps.

use crate::ResolvedDesign;
use crate::js::{num, round_to};
use indexmap::IndexMap;

/// Tailwind v4's text steps and their default sizes in px.
const STEPS: [(&str, f64); 13] = [
    ("xs", 12.0),
    ("sm", 14.0),
    ("base", 16.0),
    ("lg", 18.0),
    ("xl", 20.0),
    ("2xl", 24.0),
    ("3xl", 30.0),
    ("4xl", 36.0),
    ("5xl", 48.0),
    ("6xl", 60.0),
    ("7xl", 72.0),
    ("8xl", 96.0),
    ("9xl", 128.0),
];

#[derive(Clone, Debug, Default, PartialEq)]
pub struct TextStyle {
    /// Missing values keep Tailwind's default.
    pub size: Option<f64>,
    pub line_height: Option<String>,
    pub letter_spacing: Option<String>,
    pub weight: Option<f64>,
    /// Whether it carries the heading character instead of a token of its own.
    pub inherited: bool,
}

/// The steps a design sets, by name.
pub type TypeScale = IndexMap<&'static str, TextStyle>;

struct Token {
    name: String,
    px: f64,
    style: TextStyle,
}

/// Body text sets `text-base`, a label sets `text-sm`, and each heading token sets the step
/// nearest its size. Bigger steps that no token sets take the largest heading's line height,
/// letter spacing and weight, so every title in the app shares the design's heading character.
pub fn map_type_scale(design: &ResolvedDesign) -> TypeScale {
    let tokens: Vec<Token> = design
        .system
        .typography
        .iter()
        .filter_map(|(name, t)| {
            let px = t.font_size.as_ref()?.px().filter(|px| *px > 0.0 && *px <= 200.0)?;
            let style = TextStyle {
                size: Some(round_to(px / 16.0, 4)),
                line_height: t.line_height.as_ref().map(|l| l.to_string()),
                letter_spacing: t.letter_spacing.as_ref().map(|l| l.to_string()),
                weight: t.font_weight.filter(|w| *w != 0.0),
                inherited: false,
            };
            Some(Token { name: name.to_lowercase(), px, style })
        })
        .collect();

    let mut steps = TypeScale::new();
    let body = re!(r"^(body|text|paragraph|copy|base)");
    let small = re!(r"^(label|caption|small|meta|ui)");
    for (step, pattern, sizes) in [("base", body, 13.0..=22.0), ("sm", small, 11.0..=15.0)] {
        let fits = tokens.iter().filter(|t| pattern.is_match(&t.name) && sizes.contains(&t.px)).collect();
        if let Some(token) = middle(fits) {
            // Weight stays with the font, not the step: text-base is used for bold text too.
            steps.insert(step, TextStyle { weight: None, ..token.style.clone() });
        }
    }

    let heading = re!(r"^(display|headline|heading|title|h[1-6]\b|hero)");
    let mut headings: Vec<&Token> =
        tokens.iter().filter(|t| heading.is_match(&t.name) && t.px >= 18.0).collect();
    headings.sort_by(|a, b| b.px.total_cmp(&a.px));
    for token in &headings {
        if let Some(step) = nearest_step(token.px, &steps) {
            steps.insert(step, token.style.clone());
        }
    }

    if let Some(lead) = headings.first() {
        let style = TextStyle { size: None, inherited: true, ..lead.style.clone() };
        if style.line_height.is_some() || style.letter_spacing.is_some() || style.weight.is_some() {
            for (step, _) in &STEPS[5..] {
                steps.entry(step).or_insert_with(|| style.clone());
            }
        }
    }
    steps
}

/// Prefer a token named md / base / regular; otherwise the middle size.
fn middle(mut tokens: Vec<&Token>) -> Option<&Token> {
    let named = re!(r"(^|-)(md|m|base|regular|default)$");
    if let Some(token) = tokens.iter().find(|t| named.is_match(&t.name)) {
        return Some(token);
    }
    tokens.sort_by(|a, b| a.px.total_cmp(&b.px));
    tokens.get(tokens.len().saturating_sub(1) / 2).copied()
}

fn nearest_step(px: f64, taken: &TypeScale) -> Option<&'static str> {
    let free = STEPS[4..].iter().filter(|(step, _)| !taken.contains_key(step));
    let distances = free.map(|(step, size)| (*step, libm::log(px / size).abs()));
    let (step, distance) = distances.reduce(|best, next| if next.1 < best.1 { next } else { best })?;
    // More than ~25% away from every free step: leave the scale alone rather than distort it.
    (distance <= libm::log(1.25)).then_some(step)
}

pub fn render_type_scale_css(scale: &TypeScale) -> String {
    let mut lines = Vec::new();
    for (step, _) in STEPS {
        let Some(s) = scale.get(step) else { continue };
        let mut line = |suffix: &str, value: Option<String>| {
            if let Some(value) = value {
                lines.push(format!("  --text-{step}{suffix}: {value};\n"));
            }
        };
        line("", s.size.map(|size| format!("{}rem", num(size))));
        line("--line-height", s.line_height.clone());
        line("--letter-spacing", s.letter_spacing.clone());
        line("--font-weight", s.weight.map(num));
    }
    if lines.is_empty() {
        return String::new();
    }
    format!("/* Type scale */\n@theme {{\n{}}}\n", lines.concat())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::resolve_design;

    fn scale(typography: &str) -> TypeScale {
        let source = format!("---\ncolors:\n  primary: \"#123456\"\ntypography:\n{typography}\n---\n");
        map_type_scale(&resolve_design(&source, None))
    }

    #[test]
    fn sets_the_base_and_small_steps() {
        let steps = scale(
            "  body-md:\n    fontSize: 17px\n    fontWeight: 400\n    lineHeight: 1.6\n  label:\n    fontSize: 13px\n    fontWeight: 600",
        );
        assert_eq!(steps["base"].size, Some(1.0625));
        assert_eq!(steps["base"].line_height.as_deref(), Some("1.6"));
        assert_eq!(steps["base"].weight, None);
        assert_eq!(steps["sm"].size, Some(0.8125));
    }

    #[test]
    fn puts_headings_on_their_nearest_step_and_spreads_their_character() {
        let steps = scale(
            "  display-lg:\n    fontSize: 46px\n    fontWeight: 700\n    lineHeight: 1.05\n    letterSpacing: -0.03em\n  headline:\n    fontSize: 28px\n    fontWeight: 600",
        );
        assert_eq!((steps["5xl"].size, steps["5xl"].weight), (Some(2.875), Some(700.0)));
        assert_eq!((steps["3xl"].size, steps["3xl"].weight), (Some(1.75), Some(600.0)));
        assert!(steps["4xl"].inherited && steps["4xl"].size.is_none());
        assert_eq!(steps["4xl"].letter_spacing.as_deref(), Some("-0.03em"));
        assert!(!steps.contains_key("xl"));
    }

    #[test]
    fn leaves_sizes_far_from_any_step_alone() {
        let steps = scale("  display:\n    fontSize: 200px\n    fontWeight: 800");
        assert!(steps.values().all(|s| s.size.is_none()));
    }

    #[test]
    fn renders_theme_variables_or_nothing() {
        assert_eq!(
            render_type_scale_css(&scale("  body:\n    fontSize: 15px\n    lineHeight: 22px")),
            "/* Type scale */\n@theme {\n  --text-base: 0.9375rem;\n  --text-base--line-height: 22px;\n}\n"
        );
        assert_eq!(render_type_scale_css(&TypeScale::new()), "");
    }
}
