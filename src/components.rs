//! Component tokens for shadcn/ui. Rules target its `data-slot` attributes and are written
//! outside any `@layer`, so they win over Tailwind utilities without touching component files.

use crate::ResolvedDesign;
use crate::js::{num, parse_float, round};
use crate::lint::{Dimension, Value, Yaml};
use indexmap::IndexMap;
use std::rc::Rc;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    Button,
    Input,
    Card,
    Badge,
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct Style {
    /// Height in px.
    pub height: Option<f64>,
    pub padding_inline: Option<String>,
    /// Full padding (cards use it for their spacing).
    pub padding: Option<String>,
    pub radius: Option<String>,
    /// A CSS box-shadow, or `none`. Not in the DESIGN.md format.
    pub shadow: Option<String>,
    /// Border or ring width in px. Not in the DESIGN.md format.
    pub border_width: Option<f64>,
    /// Border or ring colour. Not in the DESIGN.md format.
    pub border_color: Option<String>,
    pub font_weight: Option<f64>,
    pub letter_spacing: Option<String>,
}

pub type Plan = Vec<(Kind, Style)>;

type Properties = IndexMap<String, Rc<Value>>;

pub fn map_components(design: &ResolvedDesign) -> Plan {
    // Token names per kind, most specific first.
    let kinds = [
        (
            Kind::Button,
            vec![re!(r"^button(-primary|-default)?$"), re!(r"^btn(-primary)?$"), re!(r"^button-")],
        ),
        (
            Kind::Input,
            vec![re!(r"^(input|text-?field|text-input|field)$"), re!(r"^(input|text-?field|field)-")],
        ),
        (Kind::Card, vec![re!(r"^card$"), re!(r"^card-")]),
        (Kind::Badge, vec![re!(r"^(badge|chip|tag|pill)$"), re!(r"^(badge|chip|tag|pill)-")]),
    ];
    let components = &design.system.components;
    kinds
        .into_iter()
        .filter_map(|(kind, names)| {
            let named = |pattern: &&regex::Regex| {
                components.iter().find(|(name, _)| pattern.is_match(&name.to_lowercase()))
            };
            let (_, component) = names.iter().find_map(named)?;
            let style = read(&component.properties, kind);
            (style != Style::default()).then_some((kind, style))
        })
        .collect()
}

fn px(value: &Value) -> Option<f64> {
    match value {
        Value::Dimension(size) => size.px(),
        Value::Raw(Yaml::Num(n)) => Some(*n),
        Value::Raw(Yaml::Str(text)) => {
            let parts = re!(r"^(-?[0-9]*\.?[0-9]+)(px|rem|em)?$").captures(text.trim())?;
            let scale =
                if matches!(parts.get(2).map(|m| m.as_str()), Some("rem" | "em")) { 16.0 } else { 1.0 };
            Some(parse_float(&parts[1]) * scale)
        }
        _ => None,
    }
}

fn is_length(text: &str) -> bool {
    re!(r"^[0-9.\sA-Za-z%-]+$").is_match(text.trim())
}

/// Anything that could break out of a declaration is refused.
fn safe_shadow(text: &str) -> Option<String> {
    let text = text.trim();
    re!(r"^[0-9A-Za-z_\s.,()#%/-]+$").is_match(text).then(|| text.to_string())
}

fn read(props: &Properties, kind: Kind) -> Style {
    let mut style = Style::default();
    let get = |name: &str| props.get(name).map(Rc::as_ref).filter(|v| !matches!(v, Value::Raw(Yaml::Null)));
    let text = |name: &str| match get(name) {
        Some(Value::Raw(Yaml::Str(text))) => Some(text.trim()),
        _ => None,
    };

    style.height = get("height").and_then(px).filter(|h| (16.0..=96.0).contains(h) && kind != Kind::Card);

    let parts: Vec<String> = match get("padding") {
        Some(Value::Dimension(size)) => vec![size.to_string()],
        Some(Value::Raw(Yaml::Str(text))) => text.split_whitespace().map(String::from).collect(),
        _ => Vec::new(),
    };
    if !parts.is_empty() && parts.iter().all(|p| is_length(p)) {
        if matches!(kind, Kind::Button | Kind::Input) {
            style.padding_inline = parts.get(1).or(parts.first()).cloned();
        } else {
            style.padding = Some(parts.join(" "));
        }
    }

    style.radius = get("rounded")
        .and_then(px)
        .filter(|r| *r >= 0.0)
        .map(|r| if r >= 48.0 { "9999px".into() } else { format!("{}px", num(r)) });
    style.shadow = ["shadow", "boxShadow", "elevation"]
        .into_iter()
        .find(|name| get(name).is_some())
        .and_then(text)
        .and_then(safe_shadow);
    style.border_width = get("borderWidth").and_then(px).filter(|w| (0.0..=8.0).contains(w));
    // A colour token, or a theme variable such as `var(--foreground)` that follows light and dark mode.
    style.border_color = match get("borderColor") {
        Some(Value::Color(color)) => Some(color.hex.clone()),
        _ => text("borderColor").filter(|t| re!(r"^var\(--[0-9A-Za-z_-]+\)$").is_match(t)).map(String::from),
    };

    if matches!(kind, Kind::Button | Kind::Badge) {
        match get("typography") {
            Some(Value::Typography(t)) => {
                style.font_weight = t.font_weight;
                style.letter_spacing = t.letter_spacing.as_ref().map(Dimension::to_string);
            }
            Some(Value::Raw(t)) => {
                style.font_weight = t.get("fontWeight").and_then(Yaml::as_num);
                style.letter_spacing = t
                    .get("letterSpacing")
                    .and_then(|v| {
                        v.as_num().map(|n| format!("{}px", num(n))).or(v.as_str().map(String::from))
                    })
                    .filter(|text| is_length(text))
                    .map(|text| text.trim().to_string());
            }
            _ => {}
        }
    }
    style
}

/// Heights of the project's button sizes, read from its component variants.
#[derive(Debug, PartialEq)]
pub struct ButtonSizes {
    /// The default size's class, e.g. `h-8`.
    pub default: String,
    /// Every size class with its Tailwind spacing units, e.g. `h-7` and 7.
    pub classes: IndexMap<String, f64>,
}

pub fn read_button_sizes(source: &str) -> Option<ButtonSizes> {
    let block = re!(r"\bsize:\s*\{([\s\S]*?)\n\s*\},?\s*\n").captures(source)?;
    let variant = re!(r#"["']?([0-9A-Za-z_-]+)["']?\s*:\s*["'`]([^"'`]*)["'`]"#);
    let class = re!(r"(?:^|\s)((?:h|size)-([0-9]+(?:\.[0-9]+)?))(?:\s|$)");
    let mut classes = IndexMap::new();
    let mut default = None;
    for entry in variant.captures_iter(&block[1]) {
        let Some(found) = class.captures(entry.get(2)?.as_str()) else { continue };
        classes.insert(found[1].to_string(), parse_float(&found[2]));
        if &entry[1] == "default" {
            default = Some(found[1].to_string());
        }
    }
    Some(ButtonSizes { default: default?, classes })
}

struct Sheet(Vec<String>);

impl Sheet {
    fn rule(&mut self, selector: &str, declarations: impl IntoIterator<Item = Option<String>>) {
        let body: Vec<String> = declarations.into_iter().flatten().map(|d| format!("  {d};")).collect();
        if !body.is_empty() {
            self.0.push(format!("{selector} {{\n{}\n}}", body.join("\n")));
        }
    }

    fn border(&mut self, selector: &str, s: &Style) {
        let color = |name: &str| s.border_color.as_ref().map(|c| format!("{name}: {c}"));
        let width = s.border_width.map(num);
        self.rule(selector, [width.as_ref().map(|w| format!("border-width: {w}px")), color("border-color")]);
        // Some shadcn styles draw the outline as a 1px ring instead of a border.
        let ring: Vec<String> =
            selector.split(", ").map(|part| format!("{part}[class~=\"ring-1\"]")).collect();
        let shadow = width.map(|w| match w.as_str() {
            "0" => "--tw-ring-shadow: 0 0 #0000".to_string(),
            w => format!("--tw-ring-shadow: 0 0 0 {w}px var(--tw-ring-color, currentcolor)"),
        });
        self.rule(&ring.join(", "), [shadow, color("--tw-ring-color")]);
    }
}

/// Tailwind composes rings and shadows into one box-shadow; keep its parts, swap the shadow.
fn shadow(s: &Style) -> Option<String> {
    let value = s.shadow.as_deref()?;
    let value = if value == "none" { "0 0 #0000" } else { value };
    Some(format!(
        "box-shadow: var(--tw-inset-shadow, 0 0 #0000), var(--tw-inset-ring-shadow, 0 0 #0000), var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), {value}"
    ))
}

fn declare(name: &str, value: &Option<String>) -> Option<String> {
    value.as_ref().map(|v| format!("{name}: {v}"))
}

pub fn render_component_css(plan: &Plan, button_sizes: Option<&ButtonSizes>) -> String {
    let mut css = Sheet(Vec::new());
    for (kind, s) in plan {
        let radius = declare("border-radius", &s.radius);
        let weight = s.font_weight.filter(|w| *w != 0.0).map(|w| format!("font-weight: {}", num(w)));
        let spacing = declare("letter-spacing", &s.letter_spacing);
        let height = s.height.map(|h| format!("height: {}px", num(h)));
        let inline = declare("padding-inline", &s.padding_inline);
        match kind {
            Kind::Button => {
                css.rule("[data-slot=\"button\"]", [radius, weight, spacing]);
                // Depth goes on solid and outlined buttons; ghost and link buttons stay flat.
                let solid = "[data-slot=\"button\"].bg-primary, [data-slot=\"button\"].bg-secondary, [data-slot=\"button\"].border-border";
                css.rule(solid, [shadow(s)]);
                css.border(solid, s);
                let Some(sizes) = button_sizes else { continue };
                let Some(height) = s.height else {
                    css.rule(&format!("[data-slot=\"button\"].{}", sizes.default), [inline]);
                    continue;
                };
                let base = sizes.classes[&sizes.default];
                for (class, units) in &sizes.classes {
                    let h = num(round(height * units / base));
                    let square = class.starts_with("size-");
                    css.rule(
                        &format!("[data-slot=\"button\"].{}", class.replace('.', "\\.")),
                        [
                            Some(format!("height: {h}px")),
                            square.then(|| format!("width: {h}px")),
                            inline.clone().filter(|_| !square && *units >= base),
                        ],
                    );
                }
            }
            Kind::Input => {
                css.rule(
                    "[data-slot=\"input\"], [data-slot=\"select-trigger\"]:not([data-size=\"sm\"])",
                    [height, inline, radius.clone(), shadow(s)],
                );
                css.rule("[data-slot=\"textarea\"]", [radius, shadow(s)]);
                css.border(
                    "[data-slot=\"input\"], [data-slot=\"textarea\"], [data-slot=\"select-trigger\"]",
                    s,
                );
            }
            Kind::Card => {
                css.rule("[data-slot=\"card\"]", [radius, shadow(s)]);
                let first = s.padding.as_deref().and_then(|p| p.split(' ').next());
                css.rule(
                    "[data-slot=\"card\"]:not([data-size=\"sm\"])",
                    [first.map(|p| format!("--card-spacing: {p}"))],
                );
                css.border("[data-slot=\"card\"]", s);
            }
            Kind::Badge => {
                let padding = declare("padding", &s.padding);
                css.rule("[data-slot=\"badge\"]", [radius, padding, height, weight, spacing, shadow(s)]);
                css.border("[data-slot=\"badge\"]", s);
            }
        }
    }
    if css.0.is_empty() {
        return String::new();
    }
    format!(
        "/* Components: sizes, corners and depth from the design's component tokens */\n{}\n",
        css.0.join("\n")
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::resolve_design;

    fn plan(components: &str) -> Plan {
        let design = format!(
            "---\ncolors:\n  primary: \"#123456\"\ntypography:\n  label:\n    fontFamily: Inter\n    fontWeight: 700\n    letterSpacing: 0.02em\nrounded:\n  pill: 999px\ncomponents:\n{components}\n---\n"
        );
        map_components(&resolve_design(&design, None))
    }

    const BUTTON: &str = "  button-primary:\n    height: 44px\n    padding: 12px 20px\n    rounded: \"{rounded.pill}\"\n    typography: \"{typography.label}\"\n    shadow: \"0 4px 0 #000000\"\n    borderWidth: 2px\n    borderColor: var(--foreground)";

    #[test]
    fn reads_a_button() {
        let plan = plan(BUTTON);
        assert_eq!(
            plan,
            [(
                Kind::Button,
                Style {
                    height: Some(44.0),
                    padding_inline: Some("20px".into()),
                    radius: Some("9999px".into()),
                    shadow: Some("0 4px 0 #000000".into()),
                    border_width: Some(2.0),
                    border_color: Some("var(--foreground)".into()),
                    font_weight: Some(700.0),
                    letter_spacing: Some("0.02em".into()),
                    padding: None,
                }
            )]
        );
    }

    #[test]
    fn refuses_values_that_break_out_of_the_css() {
        assert!(plan("  card:\n    shadow: \"0 0 1px red; } body { display: none\"").is_empty());
        assert!(plan("  card:\n    borderColor: \"red; }\"").is_empty());
    }

    #[test]
    fn scales_every_button_size() {
        let source = "variants: {\n  size: {\n    default:\n      \"h-8 gap-1.5 px-2.5\",\n    sm: \"h-7 px-2\",\n    icon: \"size-8\",\n  },\n},\n";
        let sizes = read_button_sizes(source).unwrap();
        assert_eq!(sizes.default, "h-8");
        let css = render_component_css(&plan(BUTTON), Some(&sizes));
        assert!(css.contains("[data-slot=\"button\"].h-8 {\n  height: 44px;\n  padding-inline: 20px;\n}"));
        assert!(css.contains("[data-slot=\"button\"].h-7 {\n  height: 39px;\n}"));
        assert!(css.contains("[data-slot=\"button\"].size-8 {\n  height: 44px;\n  width: 44px;\n}"));
        assert!(css.contains("--tw-ring-shadow: 0 0 0 2px"));
        assert!(read_button_sizes("nothing here").is_none());
    }

    #[test]
    fn writes_nothing_without_tokens() {
        assert_eq!(render_component_css(&plan("  hero:\n    padding: 8px"), None), "");
    }
}
