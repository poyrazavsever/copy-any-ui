//! The checks a parsed design goes through.

use super::markdown::{self, Reference};
use super::model::{DesignSystem, SCHEMA_KEYS, Value};
use super::yaml::Yaml;
use super::{Finding, Severity};
use crate::files;
use crate::js::to_fixed;
use std::collections::HashSet;
use std::path::{Path, PathBuf};
use std::rc::Rc;

const SECTION_ORDER: [&str; 10] = [
    "Overview",
    "Colors",
    "Typography",
    "Layout",
    "Elevation & Depth",
    "Shapes",
    "Motion & Micro-interaction",
    "Voice & Content Strategy",
    "Components",
    "Do's and Don'ts",
];
const COMPONENT_PROPS: [&str; 8] =
    ["backgroundColor", "textColor", "typography", "rounded", "padding", "size", "height", "width"];

pub fn run(
    system: &DesignSystem,
    sections: &[String],
    references: &[Reference],
    file: Option<&Path>,
    out: &mut Vec<Finding>,
) {
    broken_references(system, out);
    external_references(references, file, out);
    missing_primary(system, out);
    contrast(system, out);
    orphaned_tokens(system, out);
    summary(system, out);
    missing_sections(system, out);
    section_order(sections, out);
    unknown_keys(system, out);
    omitted(system, out);
}

fn add(out: &mut Vec<Finding>, rule: &str, severity: Severity, path: Option<String>, message: String) {
    out.push(Finding { rule: Some(rule.into()), ..Finding::new(severity, path, message) });
}

fn broken_references(system: &DesignSystem, out: &mut Vec<Finding>) {
    for (name, component) in &system.components {
        for reference in &component.unresolved {
            let message = format!("Reference {reference} does not resolve to any defined token.");
            add(out, "broken-ref", Severity::Error, Some(format!("components.{name}")), message);
        }
        for prop in component.properties.keys().filter(|p| !COMPONENT_PROPS.contains(&p.as_str())) {
            let valid = COMPONENT_PROPS.join(", ");
            let message =
                format!("'{prop}' is not a recognized component sub-token. Valid sub-tokens: {valid}.");
            add(out, "broken-ref", Severity::Warning, Some(format!("components.{name}.{prop}")), message);
        }
    }
}

/// How many Markdown files a chain of references may lead through.
const MAX_FILES: usize = 32;

/// `@file` references have to stay next to the DESIGN.md and lead somewhere.
pub fn external_references(references: &[Reference], file: Option<&Path>, out: &mut Vec<Finding>) {
    let root = file.and_then(Path::parent).map(|dir| dir.canonicalize().unwrap_or_else(|_| dir.into()));
    let mut visited: HashSet<PathBuf> = file.and_then(|f| f.canonicalize().ok()).into_iter().collect();
    check_references(references, root.as_deref(), None, &mut visited, out);
}

fn check_references(
    references: &[Reference],
    root: Option<&Path>,
    source: Option<&str>,
    visited: &mut HashSet<PathBuf>,
    out: &mut Vec<Finding>,
) {
    for reference in references {
        let raw = &reference.raw;
        let path = match (source, &reference.section) {
            (Some(source), Some(section)) => Some(format!("{source}#{section}")),
            (Some(source), None) => Some(source.into()),
            (None, section) => section.clone(),
        };
        let mut report = |severity, problem: &str| {
            let message = format!("External reference `{raw}` {problem}.");
            add(out, "broken-ref", severity, path.clone(), message);
        };
        let outside = "resolves outside the DESIGN.md directory";
        let relative = files::normalize(Path::new(&reference.path)).to_string_lossy().replace('\\', "/");
        if reference.path.starts_with('/')
            || re!(r"^[a-zA-Z]:").is_match(&reference.path)
            || relative.starts_with("..")
        {
            report(Severity::Error, outside);
            continue;
        }
        let Some(root) = root else { continue };
        let Ok(target) = root.join(&relative).canonicalize() else {
            report(Severity::Warning, "does not exist");
            continue;
        };
        if !target.starts_with(root) {
            report(Severity::Error, outside);
            continue;
        }
        if !target.is_file() {
            report(Severity::Warning, "does not exist");
            continue;
        }
        let ext = target.extension().map(|e| e.to_string_lossy().to_lowercase()).unwrap_or_default();
        let is_markdown = matches!(ext.as_str(), "md" | "markdown");
        let read = || std::fs::read_to_string(&target).unwrap_or_default();
        if let Some(fragment) = &reference.fragment {
            let anchors = match ext.as_str() {
                "md" | "markdown" => Some(markdown::markdown_anchors(&read())),
                "html" | "htm" => Some(markdown::html_anchors(&read())),
                _ => None,
            };
            match anchors {
                Some(anchors) if anchors.contains(fragment) => {}
                Some(_) => report(Severity::Warning, &format!("has no matching anchor `#{fragment}`")),
                None => report(
                    Severity::Info,
                    &format!("fragment `#{fragment}` is not checked for this file type"),
                ),
            }
        }
        if is_markdown && visited.len() < MAX_FILES && visited.insert(target.clone()) {
            let nested = markdown::read(&read()).references;
            check_references(&nested, Some(root), Some(&relative), visited, out);
        }
    }
}

fn missing_primary(system: &DesignSystem, out: &mut Vec<Finding>) {
    let has_primary = system.colors.keys().any(|name| name.split('.').any(|part| part == "primary"));
    if !system.colors.is_empty() && !has_primary {
        let message = "No 'primary' color defined. The agent will auto-generate key colors, reducing your control over the palette.";
        add(out, "missing-primary", Severity::Warning, Some("colors".into()), message.into());
    }
}

fn contrast(system: &DesignSystem, out: &mut Vec<Finding>) {
    for (name, component) in &system.components {
        let color = |prop: &str| match component.properties.get(prop)?.as_ref() {
            Value::Color(color) => Some(color),
            _ => None,
        };
        let (Some(bg), Some(text)) = (color("backgroundColor"), color("textColor")) else { continue };
        let (light, dark) = (bg.luminance.max(text.luminance), bg.luminance.min(text.luminance));
        let ratio = (light + 0.05) / (dark + 0.05);
        if ratio < 4.5 {
            let message = format!(
                "textColor ({}) on backgroundColor ({}) has contrast ratio {}:1, below WCAG AA minimum of 4.5:1.",
                text.hex,
                bg.hex,
                to_fixed(ratio, 2)
            );
            add(out, "contrast-ratio", Severity::Warning, Some(format!("components.{name}")), message);
        }
    }
}

/// `on-primary-container` and `primary` belong to one family.
fn color_family(name: &str) -> &str {
    let name = name.strip_prefix("on-").unwrap_or(name);
    let name = name.strip_prefix("inverse-").unwrap_or(name);
    let name = name.strip_prefix("on-").unwrap_or(name);
    let name = name.split_once("-container").map_or(name, |(head, _)| head);
    let name = name.split_once("-fixed").map_or(name, |(head, _)| head);
    ["-dim", "-bright", "-tint", "-variant"].iter().find_map(|end| name.strip_suffix(end)).unwrap_or(name)
}

const STANDARD_FAMILIES: [&str; 7] =
    ["primary", "secondary", "tertiary", "error", "surface", "background", "outline"];

fn orphaned_tokens(system: &DesignSystem, out: &mut Vec<Finding>) {
    if system.components.is_empty() {
        return;
    }
    let used: HashSet<*const Value> =
        system.components.values().flat_map(|c| c.properties.values()).map(Rc::as_ptr).collect();
    let referenced: HashSet<&str> = system
        .symbols
        .iter()
        .filter(|(_, value)| !matches!(value.as_ref(), Value::Raw(_)) && used.contains(&Rc::as_ptr(value)))
        .filter_map(|(path, _)| path.strip_prefix("colors."))
        .collect();
    let families: HashSet<&str> = referenced.iter().map(|name| color_family(name)).collect();
    for name in system.colors.keys() {
        let family = color_family(name);
        if referenced.contains(name.as_str())
            || families.contains(family)
            || STANDARD_FAMILIES.contains(&family)
        {
            continue;
        }
        let message = format!("'{name}' is defined but never referenced by any component.");
        add(out, "orphaned-tokens", Severity::Warning, Some(format!("colors.{name}")), message);
    }
}

fn summary(system: &DesignSystem, out: &mut Vec<Finding>) {
    let parts: Vec<String> = [
        (system.colors.len(), "color"),
        (system.typography.len(), "typography scale"),
        (system.rounded.len(), "rounding level"),
        (system.spacing.len(), "spacing token"),
        (system.motion.len(), "motion token"),
        (system.components.len(), "component"),
    ]
    .iter()
    .filter(|(count, _)| *count > 0)
    .map(|(count, what)| format!("{count} {what}{}", if *count == 1 { "" } else { "s" }))
    .collect();
    if !parts.is_empty() {
        let message = format!("Design system defines {}.", parts.join(", "));
        add(out, "token-summary", Severity::Info, None, message);
    }
}

fn missing_sections(system: &DesignSystem, out: &mut Vec<Finding>) {
    if system.colors.is_empty() {
        return;
    }
    let omitted = |name: &str| system.omitted.iter().any(|s| s.eq_ignore_ascii_case(name));
    for (name, empty, fallback) in [
        ("spacing", system.spacing.is_empty(), "Layout spacing will fall back to agent defaults."),
        ("rounded", system.rounded.is_empty(), "Corner rounding will fall back to agent defaults."),
    ] {
        if empty && !omitted(name) {
            let message = format!("No '{name}' section defined. {fallback}");
            add(out, "missing-sections", Severity::Info, Some(name.into()), message);
        }
    }
    if system.typography.is_empty() && !omitted("typography") {
        let message = "No typography tokens defined. Agents will use default font choices, reducing your control over the design system's typographic identity.";
        add(out, "missing-typography", Severity::Warning, Some("typography".into()), message.into());
    }
}

fn section_order(sections: &[String], out: &mut Vec<Finding>) {
    let known: Vec<usize> = sections
        .iter()
        .map(|heading| match heading.as_str() {
            "Brand & Style" => "Overview",
            "Layout & Spacing" => "Layout",
            "Elevation" => "Elevation & Depth",
            "Motion & Micro-interactions" | "Motion" => "Motion & Micro-interaction",
            other => other,
        })
        .filter_map(|heading| SECTION_ORDER.iter().position(|s| *s == heading))
        .collect();
    if let Some(pair) = known.windows(2).find(|pair| pair[0] > pair[1]) {
        let message = format!(
            "Section '{}' appears before '{}', which is out of order. Expected order: {}",
            SECTION_ORDER[pair[0]],
            SECTION_ORDER[pair[1]],
            SECTION_ORDER.join(", ")
        );
        add(out, "section-order", Severity::Warning, None, message);
    }
}

fn unknown_keys(system: &DesignSystem, out: &mut Vec<Finding>) {
    for (key, _) in &system.unknown {
        let lower = key.to_lowercase();
        let close = SCHEMA_KEYS.iter().map(|known| (distance(&lower, known), known)).min_by_key(|(d, _)| *d);
        if let Some((..=2, known)) = close {
            let message = format!("Unknown key \"{key}\" — did you mean \"{known}\"?");
            add(out, "unknown-key", Severity::Warning, Some(key.clone()), message);
        }
    }
    for (key, _) in system.unknown.iter().filter(|(_, value)| looks_like_tokens(value)) {
        let message = format!(
            "\"{key}\" looks like a design-token map but is not a recognized schema key (colors, typography, spacing, rounded, motion, components). It will be silently ignored by export commands. Rename it to a supported key or move its values under a recognized section."
        );
        add(out, "token-like-ignored", Severity::Warning, Some(key.clone()), message);
    }
}

/// How many letters have to change to turn one word into the other.
pub fn distance(a: &str, b: &str) -> usize {
    let b: Vec<char> = b.chars().collect();
    let mut row: Vec<usize> = (0..=b.len()).collect();
    for (i, ca) in a.chars().enumerate() {
        let mut corner = row[0];
        row[0] = i + 1;
        for (j, cb) in b.iter().enumerate() {
            let above = row[j + 1];
            row[j + 1] = if ca == *cb { corner } else { 1 + corner.min(above).min(row[j]) };
            corner = above;
        }
    }
    row[b.len()]
}

fn looks_like_tokens(value: &Yaml) -> bool {
    let Yaml::Map(entries) = value else { return false };
    entries.iter().any(|(key, value)| {
        matches!(key.as_str(), "fontFamily" | "fontSize" | "fontWeight" | "lineHeight" | "letterSpacing")
            || match value {
                Yaml::Str(text) => text.len() <= 64
                    && re!(
                        r"^(#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|-?[0-9]*\.?[0-9]+[a-zA-Z%]+)$"
                    )
                    .is_match(text),
                nested => looks_like_tokens(nested),
            }
    })
}

fn omitted(system: &DesignSystem, out: &mut Vec<Finding>) {
    for section in &system.omitted {
        let name = section.to_lowercase();
        let count = match name.as_str() {
            "colors" => system.colors.len(),
            "typography" => system.typography.len(),
            "spacing" => system.spacing.len(),
            "rounded" => system.rounded.len(),
            "motion" => system.motion.len(),
            "components" => system.components.len(),
            _ => {
                let message = format!("unknown section name '{section}' in omitted key");
                add(out, "unknown-omission", Severity::Warning, Some("omitted".into()), message);
                continue;
            }
        };
        if count > 0 {
            let message = format!(
                "{name} listed in omitted but {name} tokens are defined — omitted declaration has no effect"
            );
            add(out, "redundant-omission", Severity::Warning, Some("omitted".into()), message);
        } else {
            let message = format!("{name} intentionally omitted — no {name} tokens will be validated");
            add(out, "declared-omission", Severity::Info, Some(format!("omitted.{name}")), message);
        }
    }
}
