//! The tokens of a DESIGN.md with every value typed and every `{reference}` followed.

use super::css_color::{self, Color};
use super::yaml::Yaml;
use super::{Finding, Severity};
use crate::js::{num, parse_float};
use indexmap::IndexMap;
use std::collections::HashSet;
use std::rc::Rc;

const MAX_NESTING: usize = 20;
const MAX_REFERENCES: usize = 10;

pub const SCHEMA_KEYS: [&str; 10] = [
    "version",
    "name",
    "description",
    "omitted",
    "colors",
    "typography",
    "rounded",
    "spacing",
    "motion",
    "components",
];
const TYPOGRAPHY_PROPS: [&str; 7] =
    ["fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "fontFeature", "fontVariation"];
const MOTION_PROPS: [&str; 3] = ["duration", "delay", "timingFunction"];
const CSS_UNITS: &str = " px cm mm in pt pc em rem ex ch cap ic lh rlh vh vw vmin vmax dvh dvw dvmin dvmax svh svw svmin svmax lvh lvw lvmin lvmax cqw cqh cqi cqb cqmin cqmax % ";

#[derive(Clone, Debug, PartialEq)]
pub struct Dimension {
    pub value: f64,
    /// `px`, `rem`, …, or nothing for a bare line height.
    pub unit: String,
}

impl Dimension {
    /// In pixels, when the unit has a fixed size.
    pub fn px(&self) -> Option<f64> {
        match self.unit.as_str() {
            "px" => Some(self.value),
            "rem" | "em" => Some(self.value * 16.0),
            _ => None,
        }
    }
}

impl std::fmt::Display for Dimension {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{}{}", num(self.value), self.unit)
    }
}

#[derive(Clone, Debug, Default)]
pub struct Typography {
    pub font_family: Option<String>,
    pub font_weight: Option<f64>,
    pub font_size: Option<Dimension>,
    pub line_height: Option<Dimension>,
    pub letter_spacing: Option<Dimension>,
}

#[derive(Clone, Debug, Default)]
pub struct Motion {
    pub duration: Option<String>,
    pub delay: Option<String>,
    pub timing_function: Option<String>,
}

#[derive(Debug)]
pub enum Value {
    Color(Color),
    Dimension(Dimension),
    Typography(Typography),
    Motion(Motion),
    /// Anything else, as it was written.
    Raw(Yaml),
}

#[derive(Debug, Default)]
pub struct Component {
    pub properties: IndexMap<String, Rc<Value>>,
    pub unresolved: Vec<String>,
}

#[derive(Debug, Default)]
pub struct DesignSystem {
    pub name: Option<String>,
    pub description: Option<String>,
    pub colors: IndexMap<String, Color>,
    pub typography: IndexMap<String, Typography>,
    pub rounded: IndexMap<String, Dimension>,
    pub spacing: IndexMap<String, Dimension>,
    pub motion: IndexMap<String, Motion>,
    pub components: IndexMap<String, Component>,
    /// Every token by its full path, for finding what a component refers to.
    pub(super) symbols: IndexMap<String, Rc<Value>>,
    /// Section names the design leaves out on purpose.
    pub(super) omitted: Vec<String>,
    /// Top-level keys the format doesn't know.
    pub(super) unknown: Vec<(String, Yaml)>,
}

pub fn is_reference(text: &str) -> bool {
    re!(r"^\{[a-zA-Z0-9._-]+\}$").is_match(text)
}

fn dimension(text: &str) -> Option<Dimension> {
    if text.len() > 64 {
        return None;
    }
    let parts = re!(r"^(-?[0-9]*\.?[0-9]+)([a-zA-Z%]+)$").captures(text)?;
    CSS_UNITS
        .contains(&format!(" {} ", &parts[2]))
        .then(|| Dimension { value: parse_float(&parts[1]), unit: parts[2].to_string() })
}

fn error(findings: &mut Vec<Finding>, path: String, message: String) {
    findings.push(Finding::new(Severity::Error, Some(path), message));
}

/// Build the design system from the merged token blocks.
pub fn build(raw: &Yaml, findings: &mut Vec<Finding>) -> DesignSystem {
    let text = |key: &str| raw.get(key).and_then(Yaml::as_str).map(str::to_string);
    let mut system =
        DesignSystem { name: text("name"), description: text("description"), ..DesignSystem::default() };
    if let Some(Yaml::Seq(items)) = raw.get("omitted") {
        system.omitted = items
            .iter()
            .filter_map(|item| item.as_str().or_else(|| item.get("section")?.as_str()))
            .map(str::to_string)
            .collect();
    }

    colors(raw, &mut system, findings);
    typography(raw, &mut system, findings);
    lengths(raw, "rounded", &mut system, findings);
    lengths(raw, "spacing", &mut system, findings);
    for (name, props) in raw.get("motion").map(Yaml::entries).unwrap_or_default() {
        let path = format!("motion.{name}");
        if props.is_map() {
            let motion = read_motion(props, &path, findings);
            system.symbols.insert(path, Rc::new(Value::Motion(motion.clone())));
            system.motion.insert(name, motion);
        } else {
            system.symbols.insert(path, Rc::new(Value::Raw(props.clone())));
        }
    }
    follow_references(&mut system);
    components(raw, &mut system, findings);

    system.unknown = raw
        .entries()
        .into_iter()
        .filter(|(key, _)| !SCHEMA_KEYS.contains(&key.as_str()))
        .map(|(key, value)| (key, value.clone()))
        .collect();
    system
}

fn colors(raw: &Yaml, system: &mut DesignSystem, findings: &mut Vec<Finding>) {
    for (name, value) in leaves(raw, "colors", findings) {
        let path = format!("colors.{name}");
        let text = value.as_str();
        if text.is_some_and(is_reference) {
            system.symbols.insert(path, Rc::new(Value::Raw(value)));
        } else if let Some(color) = text.and_then(css_color::parse) {
            system.symbols.insert(path, Rc::new(Value::Color(color.clone())));
            system.colors.insert(name, color);
        } else {
            error(
                findings,
                path.clone(),
                format!(
                    "'{value}' is not a valid color. Expected a CSS color value (e.g., #ffffff, rgb(0 0 0), oklch(0.5 0.2 240))."
                ),
            );
            system.symbols.insert(path, Rc::new(Value::Raw(value)));
        }
    }
}

fn typography(raw: &Yaml, system: &mut DesignSystem, findings: &mut Vec<Finding>) {
    let mut found = Vec::new();
    walk_typography(raw.get("typography"), "", 0, &mut found, findings);
    let mut guard = Guard::new("typography");
    for (name, props) in found {
        if guard.taken(&name, findings) {
            continue;
        }
        let path = format!("typography.{name}");
        let style = read_typography(props, &path, findings);
        system.symbols.insert(path, Rc::new(Value::Typography(style.clone())));
        system.typography.insert(name, style);
    }
}

/// The `rounded` and `spacing` scales.
fn lengths(raw: &Yaml, kind: &'static str, system: &mut DesignSystem, findings: &mut Vec<Finding>) {
    for (name, value) in leaves(raw, kind, findings) {
        let path = format!("{kind}.{name}");
        let size = value.as_str().and_then(dimension);
        if kind == "rounded" {
            let Some(text) = value.as_str() else { continue };
            match &size {
                Some(size) => fixed_unit(size, text, &path, findings),
                None if !is_reference(text) => {
                    error(findings, path.clone(), format!("'{text}' is not a valid dimension."));
                }
                None => {}
            }
        }
        match size {
            Some(size) => {
                system.symbols.insert(path, Rc::new(Value::Dimension(size.clone())));
                let scale = if kind == "rounded" { &mut system.rounded } else { &mut system.spacing };
                scale.insert(name, size);
            }
            None => {
                system.symbols.insert(path, Rc::new(Value::Raw(value)));
            }
        }
    }
}

fn fixed_unit(size: &Dimension, text: &str, path: &str, findings: &mut Vec<Finding>) {
    if size.px().is_none() {
        let unit = &size.unit;
        error(
            findings,
            path.into(),
            format!("'{text}' has an invalid unit '{unit}'. Only px, rem, and em are allowed."),
        );
    }
}

/// Tokens that point at another token take its value.
fn follow_references(system: &mut DesignSystem) {
    for index in 0..system.symbols.len() {
        let (key, target) = match system.symbols.get_index(index) {
            Some((key, value)) => match value.as_ref() {
                Value::Raw(Yaml::Str(text)) if is_reference(text) => {
                    (key.clone(), text[1..text.len() - 1].to_string())
                }
                _ => continue,
            },
            None => continue,
        };
        let Some(value) = resolve(&system.symbols, &target) else { continue };
        let Some((kind, name)) = key.split_once('.') else { continue };
        match (kind, value.as_ref()) {
            ("colors", Value::Color(color)) => {
                system.colors.insert(name.into(), color.clone());
            }
            ("rounded", Value::Dimension(size)) => {
                system.rounded.insert(name.into(), size.clone());
            }
            ("spacing", Value::Dimension(size)) => {
                system.spacing.insert(name.into(), size.clone());
            }
            _ => continue,
        }
        system.symbols.insert(key, value);
    }
}

fn resolve(symbols: &IndexMap<String, Rc<Value>>, path: &str) -> Option<Rc<Value>> {
    let mut path = path.to_string();
    let mut visited = HashSet::new();
    for _ in 0..=MAX_REFERENCES {
        if !visited.insert(path.clone()) {
            return None;
        }
        let value = symbols.get(&path)?;
        match value.as_ref() {
            Value::Raw(Yaml::Str(text)) if is_reference(text) => path = text[1..text.len() - 1].to_string(),
            Value::Raw(Yaml::Null) => return None,
            _ => return Some(value.clone()),
        }
    }
    None
}

fn components(raw: &Yaml, system: &mut DesignSystem, findings: &mut Vec<Finding>) {
    for (name, props) in raw.get("components").map(Yaml::entries).unwrap_or_default() {
        if *props == Yaml::Null {
            error(findings, format!("components.{name}"), format!("'{name}' has no properties."));
            continue;
        }
        let mut component = Component::default();
        for (prop, value) in props.entries() {
            let raw = || Rc::new(Value::Raw(value.clone()));
            let typed = match value.as_str() {
                Some(text) if is_reference(text) => resolve(&system.symbols, &text[1..text.len() - 1])
                    .unwrap_or_else(|| {
                        component.unresolved.push(text.to_string());
                        raw()
                    }),
                Some(text) => css_color::parse(text)
                    .map(Value::Color)
                    .or_else(|| dimension(text).map(Value::Dimension))
                    .map_or_else(raw, Rc::new),
                None => raw(),
            };
            component.properties.insert(prop, typed);
        }
        system.components.insert(name, component);
    }
}

/// Catches two tokens that end up with the same name once groups are flattened.
struct Guard {
    category: &'static str,
    names: HashSet<String>,
    flat: HashSet<String>,
}

impl Guard {
    fn new(category: &'static str) -> Self {
        Self { category, names: HashSet::new(), flat: HashSet::new() }
    }

    fn taken(&mut self, name: &str, findings: &mut Vec<Finding>) -> bool {
        let category = self.category;
        let flat = name.replace('.', "-");
        let message = if self.names.contains(name) {
            format!("Duplicate token path '{category}.{name}' detected.")
        } else if self.flat.contains(&flat) {
            format!("Grouped {category} token flattens to '{flat}', which is already defined.")
        } else {
            self.names.insert(name.into());
            self.flat.insert(flat);
            return false;
        };
        error(findings, format!("{category}.{name}"), message);
        true
    }
}

/// Every token of a category by its dotted name, groups flattened.
fn leaves(raw: &Yaml, category: &'static str, findings: &mut Vec<Finding>) -> Vec<(String, Yaml)> {
    fn walk(node: &Yaml, prefix: &str, depth: usize, out: &mut Vec<(String, Yaml)>) -> bool {
        if depth > MAX_NESTING {
            return false;
        }
        node.entries().into_iter().fold(true, |ok, (key, value)| {
            let path = join(prefix, &key);
            if value.is_map() {
                walk(value, &path, depth + 1, out) && ok
            } else {
                out.push((path, value.clone()));
                ok
            }
        })
    }
    let mut out = Vec::new();
    if let Some(node) = raw.get(category)
        && !walk(node, "", 0, &mut out)
    {
        too_deep(category, findings);
    }
    let mut guard = Guard::new(category);
    out.retain(|(name, _)| !guard.taken(name, findings));
    out
}

fn too_deep(category: &str, findings: &mut Vec<Finding>) {
    if !findings.iter().any(|f| f.path.as_deref() == Some(category) && f.message.contains("nesting depth")) {
        error(
            findings,
            category.into(),
            format!("Token nesting depth exceeds maximum allowed depth of {MAX_NESTING}."),
        );
    }
}

fn join(prefix: &str, key: &str) -> String {
    if prefix.is_empty() { key.into() } else { format!("{prefix}.{key}") }
}

fn walk_typography<'a>(
    node: Option<&'a Yaml>,
    prefix: &str,
    depth: usize,
    out: &mut Vec<(String, &'a Yaml)>,
    findings: &mut Vec<Finding>,
) {
    if depth > MAX_NESTING {
        return too_deep("typography", findings);
    }
    for (key, value) in node.map(Yaml::entries).unwrap_or_default() {
        let name = join(prefix, &key);
        let path = format!("typography.{name}");
        let entries = value.entries();
        let known = entries.iter().any(|(key, _)| TYPOGRAPHY_PROPS.contains(&key.as_str()));
        let nested = entries.iter().any(|(_, child)| child.is_map());
        if !value.is_map() {
            let kind = value.kind();
            let message = format!(
                "Invalid typography entry at '{path}': expected a token object or group, got {kind}."
            );
            error(findings, path, message);
        } else if entries.is_empty() {
            let message = format!(
                "Empty typography entry at '{path}'. Expected typography properties or nested tokens."
            );
            error(findings, path, message);
        } else if known && nested {
            let message = format!(
                "'{path}' mixes typography properties and nested objects; entries must be either a typography token or a group of tokens."
            );
            error(findings, path, message);
        } else if nested {
            walk_typography(Some(value), &name, depth + 1, out, findings);
        } else {
            out.push((name, value));
        }
    }
}

fn read_typography(props: &Yaml, path: &str, findings: &mut Vec<Finding>) -> Typography {
    let mut style = Typography::default();
    if let Some(family) = props.get("fontFamily").and_then(Yaml::as_str) {
        if css_color::parse(family).is_some() {
            error(
                findings,
                format!("{path}.fontFamily"),
                format!("'{family}' appears to be a color, not a valid font family."),
            );
        }
        style.font_family = Some(family.into());
    }
    if let Some(weight) = props.get("fontWeight") {
        style.font_weight = match weight {
            Yaml::Num(n) => Some(*n),
            Yaml::Str(text) if !text.contains(|c: char| c.is_alphabetic()) => text.trim().parse().ok(),
            _ => None,
        };
        if style.font_weight.is_none() {
            error(
                findings,
                format!("{path}.fontWeight"),
                format!("'{weight}' is not a valid font weight. Expected a number."),
            );
        }
    }
    let mut length = |prop: &str| {
        let bare_allowed = prop == "lineHeight";
        let path = format!("{path}.{prop}");
        match props.get(prop)? {
            Yaml::Num(n) if bare_allowed => Some(Dimension { value: *n, unit: String::new() }),
            Yaml::Num(n) => {
                let n = num(*n);
                error(
                    findings,
                    path,
                    format!("'{n}' is not a valid dimension. Include a unit (px, rem, or em)."),
                );
                None
            }
            Yaml::Str(text) => {
                if let Some(size) = dimension(text) {
                    fixed_unit(&size, text, &path, findings);
                    return Some(size);
                }
                if bare_allowed && re!(r"^[0-9]*\.?[0-9]+$").is_match(text) {
                    return Some(Dimension { value: parse_float(text), unit: String::new() });
                }
                if !is_reference(text) {
                    error(findings, path, format!("'{text}' is not a valid dimension."));
                }
                None
            }
            _ => None,
        }
    };
    style.font_size = length("fontSize");
    style.line_height = length("lineHeight");
    style.letter_spacing = length("letterSpacing");
    unknown_props(props, path, "typography", &TYPOGRAPHY_PROPS, findings);
    style
}

fn unknown_props(props: &Yaml, path: &str, kind: &str, known: &[&str], findings: &mut Vec<Finding>) {
    for (key, _) in props.entries() {
        if !known.contains(&key.as_str()) {
            let valid = known.join(", ");
            findings.push(Finding::new(
                Severity::Warning,
                Some(format!("{path}.{key}")),
                format!("'{key}' is not a recognized {kind} property. Valid properties: {valid}."),
            ));
        }
    }
}

fn read_motion(props: &Yaml, path: &str, findings: &mut Vec<Finding>) -> Motion {
    let mut read = |key: &str, valid: &regex::Regex, problem: &str| {
        let text = props.get(key)?.to_string();
        let matches = if key == "timingFunction" && text.starts_with("linear(") {
            crate::motion::is_linear_easing(&text)
        } else {
            valid.is_match(&text)
        };
        if matches {
            return Some(text);
        }
        error(findings, format!("{path}.{key}"), format!("'{text}' is not a valid {problem}."));
        None
    };
    let time = re!(r"^[0-9]+(\.[0-9]+)?ms$");
    let easing = re!(r"^(linear|ease|ease-in|ease-out|ease-in-out|steps\(.+\)|cubic-bezier\(.+\))$");
    let motion = Motion {
        duration: read("duration", time, "ms duration (e.g., 100ms, 250ms)"),
        delay: read("delay", time, "ms duration (e.g., 100ms, 250ms)"),
        timing_function: read(
            "timingFunction",
            easing,
            "timing function (expected linear, ease, ease-in, ease-out, ease-in-out, linear(...), steps(...), or cubic-bezier(...))",
        ),
    };
    unknown_props(props, path, "motion", &MOTION_PROPS, findings);
    motion
}
