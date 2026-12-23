//! YAML 1.2 values in the order they were written, on top of `yaml-rust2`'s event stream.

use crate::js;
use yaml_rust2::parser::{Event, MarkedEventReceiver, Parser};
use yaml_rust2::scanner::{Marker, TScalarStyle};

#[derive(Clone, Debug, PartialEq)]
pub enum Yaml {
    Null,
    Bool(bool),
    Num(f64),
    Str(String),
    Seq(Vec<Yaml>),
    Map(Vec<(String, Yaml)>),
}

pub struct YamlError {
    pub message: String,
    /// Counted from 1, inside the YAML itself.
    pub line: usize,
    pub column: usize,
}

impl Yaml {
    pub fn as_str(&self) -> Option<&str> {
        match self {
            Yaml::Str(s) => Some(s),
            _ => None,
        }
    }

    pub fn as_num(&self) -> Option<f64> {
        match self {
            Yaml::Num(n) => Some(*n),
            _ => None,
        }
    }

    pub fn is_map(&self) -> bool {
        matches!(self, Yaml::Map(_))
    }

    pub fn get(&self, key: &str) -> Option<&Yaml> {
        match self {
            Yaml::Map(entries) => entries.iter().find(|(k, _)| k == key).map(|(_, v)| v),
            _ => None,
        }
    }

    /// Named children: the entries of a map, or the items of a list by position.
    pub fn entries(&self) -> Vec<(String, &Yaml)> {
        match self {
            Yaml::Map(entries) => entries.iter().map(|(k, v)| (k.clone(), v)).collect(),
            Yaml::Seq(items) => items.iter().enumerate().map(|(i, v)| (i.to_string(), v)).collect(),
            _ => Vec::new(),
        }
    }

    pub fn kind(&self) -> &'static str {
        match self {
            Yaml::Null => "null",
            Yaml::Bool(_) => "boolean",
            Yaml::Num(_) => "number",
            Yaml::Str(_) => "string",
            Yaml::Seq(_) => "array",
            Yaml::Map(_) => "object",
        }
    }
}

impl std::fmt::Display for Yaml {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Yaml::Null => f.write_str("null"),
            Yaml::Bool(b) => write!(f, "{b}"),
            Yaml::Num(n) => f.write_str(&js::num(*n)),
            Yaml::Str(s) => f.write_str(s),
            Yaml::Seq(items) => {
                let items: Vec<_> = items.iter().map(Yaml::to_string).collect();
                f.write_str(&items.join(","))
            }
            Yaml::Map(_) => f.write_str("a group of values"),
        }
    }
}

/// A plain scalar's type, by YAML 1.2's core schema.
fn plain(text: &str) -> Yaml {
    match text {
        "" | "~" | "null" | "Null" | "NULL" => return Yaml::Null,
        "true" | "True" | "TRUE" => return Yaml::Bool(true),
        "false" | "False" | "FALSE" => return Yaml::Bool(false),
        ".nan" | ".NaN" | ".NAN" => return Yaml::Num(f64::NAN),
        _ => {}
    }
    let radix = |prefix: &str, radix: u32| {
        let digits = text.strip_prefix(prefix)?;
        u64::from_str_radix(digits, radix).ok().map(|n| Yaml::Num(n as f64))
    };
    if let Some(n) = radix("0x", 16).or_else(|| radix("0o", 8)) {
        return n;
    }
    let number = re!(r"^[-+]?(\.[0-9]+|[0-9]+(\.[0-9]*)?)([eE][-+]?[0-9]+)?$").is_match(text);
    match text.parse() {
        Ok(n) if number => Yaml::Num(n),
        _ => Yaml::Str(text.into()),
    }
}

enum Open {
    Seq(Vec<Yaml>, usize),
    Map(Vec<(String, Yaml)>, Option<String>, usize),
}

#[derive(Default)]
struct Builder {
    open: Vec<Open>,
    anchors: std::collections::HashMap<usize, Yaml>,
    root: Option<Yaml>,
    error: Option<YamlError>,
}

impl Builder {
    fn push(&mut self, value: Yaml, anchor: usize, mark: Marker) {
        if anchor > 0 {
            self.anchors.insert(anchor, value.clone());
        }
        match self.open.last_mut() {
            None => {
                self.root.get_or_insert(value);
            }
            Some(Open::Seq(items, _)) => items.push(value),
            Some(Open::Map(entries, key, _)) => match key.take() {
                Some(key) => entries.push((key, value)),
                None => {
                    let name = if value == Yaml::Null { String::new() } else { value.to_string() };
                    if entries.iter().any(|(k, _)| *k == name) && self.error.is_none() {
                        self.error = Some(YamlError {
                            message: format!("\"{name}\" is defined twice"),
                            line: mark.line(),
                            column: mark.col() + 1,
                        });
                    }
                    *key = Some(name);
                }
            },
        }
    }
}

impl MarkedEventReceiver for Builder {
    fn on_event(&mut self, event: Event, mark: Marker) {
        match event {
            Event::Scalar(text, style, anchor, tag) => {
                let as_text = tag.is_some_and(|t| t.suffix == "str");
                let value =
                    if style == TScalarStyle::Plain && !as_text { plain(&text) } else { Yaml::Str(text) };
                self.push(value, anchor, mark);
            }
            Event::SequenceStart(anchor, _) => self.open.push(Open::Seq(Vec::new(), anchor)),
            Event::MappingStart(anchor, _) => self.open.push(Open::Map(Vec::new(), None, anchor)),
            Event::SequenceEnd | Event::MappingEnd => match self.open.pop() {
                Some(Open::Seq(items, anchor)) => self.push(Yaml::Seq(items), anchor, mark),
                Some(Open::Map(mut entries, _, anchor)) => {
                    // Numbered steps (`100`, `200`) come first and in order, as scales are read.
                    entries.sort_by_key(|(key, _)| match key.parse::<u32>() {
                        Ok(n) if n.to_string() == *key => u64::from(n),
                        _ => u64::MAX,
                    });
                    self.push(Yaml::Map(entries), anchor, mark);
                }
                None => {}
            },
            Event::Alias(id) => {
                let value = self.anchors.get(&id).cloned().unwrap_or(Yaml::Null);
                self.push(value, 0, mark);
            }
            _ => {}
        }
    }
}

pub fn parse(text: &str) -> Result<Yaml, YamlError> {
    let mut builder = Builder::default();
    Parser::new(text.chars()).load(&mut builder, false).map_err(|e| YamlError {
        message: e.info().to_string(),
        line: e.marker().line(),
        column: e.marker().col() + 1,
    })?;
    match builder.error {
        Some(error) => Err(error),
        None => Ok(builder.root.unwrap_or(Yaml::Null)),
    }
}
