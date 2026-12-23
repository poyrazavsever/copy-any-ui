//! Reads and checks DESIGN.md files, following the format and the reference linter of
//! <https://github.com/google-labs-code/design.md> (Apache-2.0, see NOTICE).

pub mod css_color;
mod markdown;
mod model;
mod rules;
mod yaml;

pub use css_color::Color;
pub use markdown::Section;
pub use model::{Component, DesignSystem, Dimension, Motion, Typography, Value};
pub use rules::distance;
pub use yaml::Yaml;

use std::path::Path;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Severity {
    Error,
    Warning,
    Info,
}

#[derive(Clone, Debug, PartialEq)]
pub struct Finding {
    pub severity: Severity,
    /// The token it is about, such as `components.button`.
    pub path: Option<String>,
    pub message: String,
    pub rule: Option<String>,
}

impl Finding {
    pub(crate) fn new(severity: Severity, path: Option<String>, message: String) -> Self {
        Self { severity, path, message, rule: None }
    }
}

pub struct Report {
    pub system: DesignSystem,
    pub findings: Vec<Finding>,
    pub sections: Vec<Section>,
    /// Why the token blocks couldn't be read, if they couldn't.
    pub unreadable: Option<String>,
}

/// Parse a DESIGN.md and list what is wrong with it. `file` lets `@file` references be checked.
pub fn lint(content: &str, file: Option<&Path>) -> Report {
    let doc = markdown::read(content);
    let mut findings = Vec::new();
    let mut unreadable = None;
    let system = match merge(&doc.blocks) {
        Ok(tokens) => {
            let system = model::build(&tokens, &mut findings);
            rules::run(&system, &doc.sections, &doc.references, file, &mut findings);
            system
        }
        Err(problem) => {
            findings.push(Finding::new(Severity::Warning, None, problem.message.clone()));
            unreadable = problem.unreadable.then_some(problem.message);
            rules::external_references(&doc.references, file, &mut findings);
            DesignSystem::default()
        }
    };
    Report { system, findings, sections: doc.parts, unreadable }
}

struct Problem {
    message: String,
    unreadable: bool,
}

/// All token blocks of the file as one map.
fn merge(blocks: &[markdown::YamlBlock]) -> Result<Yaml, Problem> {
    if blocks.is_empty() {
        return Err(Problem {
            message: "No YAML content found. Expected frontmatter (---) or fenced yaml code blocks.".into(),
            unreadable: true,
        });
    }
    let mut merged: Vec<(String, Yaml)> = Vec::new();
    let mut origin: Vec<&str> = Vec::new();
    for block in blocks {
        let tokens = yaml::parse(&block.yaml).map_err(|e| Problem {
            message: format!("{} at line {}, column {}", e.message, block.line + e.line - 1, e.column),
            unreadable: true,
        })?;
        for (key, value) in tokens.entries() {
            if let Some(i) = merged.iter().position(|(k, _)| *k == key) {
                let message = format!("Section '{key}' is defined in both {} and {}.", origin[i], block.name);
                return Err(Problem { message, unreadable: false });
            }
            merged.push((key, value.clone()));
            origin.push(&block.name);
        }
    }
    Ok(Yaml::Map(merged))
}
