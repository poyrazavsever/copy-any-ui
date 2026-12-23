use crate::lint::{self, DesignSystem, Finding, Section, Severity};
use crate::repair::{Repair, repair_design};
use std::path::Path;

/// A DESIGN.md, read and checked.
pub struct ResolvedDesign {
    /// Every token resolved to a typed value.
    pub system: DesignSystem,
    pub findings: Vec<Finding>,
    /// The prose sections (`## Overview`, `## Motion` …), used to read the design's character.
    pub sections: Vec<Section>,
    /// Small mistakes fixed before reading the file, such as `letterSpacing: 0`.
    pub repairs: Vec<Repair>,
}

impl ResolvedDesign {
    pub fn name(&self) -> Option<&str> {
        self.system.name.as_deref()
    }

    pub fn count(&self, severity: Severity) -> usize {
        self.findings.iter().filter(|f| f.severity == severity).count()
    }

    /// `false` when the file has errors that would make the applied theme wrong.
    pub fn valid(&self) -> bool {
        self.count(Severity::Error) == 0
    }
}

/// Parse and check a DESIGN.md. `file` is its path on disk, used to follow `@file` references.
pub fn resolve_design(source: &str, file: Option<&Path>) -> ResolvedDesign {
    let repaired = repair_design(source);
    let report = lint::lint(&repaired.content, file);
    let mut findings = report.findings;
    // Applying an empty design would silently replace the app's theme with defaults.
    if report.system.colors.is_empty() {
        let message = match &report.unreadable {
            Some(why) => format!("The token block couldn't be read, so no colours were found. {why}"),
            None => {
                "No colour tokens found. A DESIGN.md needs a `colors:` block in its YAML front matter.".into()
            }
        };
        let rule = Some("no-colors".into());
        findings.insert(0, Finding { severity: Severity::Error, path: None, message, rule });
    }
    ResolvedDesign { system: report.system, findings, sections: report.sections, repairs: repaired.repairs }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::lint::Value;

    const HARBOR: &str = include_str!("../tests/fixtures/harbor.md");
    const BROKEN: &str = include_str!("../tests/fixtures/broken-ref.md");

    #[test]
    fn resolves_tokens_into_typed_values() {
        let design = resolve_design(HARBOR, None);
        assert!(design.valid());
        assert_eq!(design.name(), Some("Harbor"));
        assert_eq!(design.system.colors["primary"].hex, "#1e4e79");
        assert_eq!(design.system.rounded["md"].to_string(), "12px");
        assert_eq!(design.system.typography["body-md"].font_family.as_deref(), Some("Nunito Sans"));
        assert_eq!(design.system.motion["enter"].duration.as_deref(), Some("240ms"));
    }

    #[test]
    fn follows_references_inside_components() {
        let design = resolve_design(HARBOR, None);
        let button = &design.system.components["button-primary"];
        assert!(button.unresolved.is_empty());
        assert!(matches!(*button.properties["backgroundColor"], Value::Color(_)));
    }

    #[test]
    fn marks_broken_files_invalid() {
        assert!(!resolve_design(BROKEN, None).valid());
    }

    #[test]
    fn says_where_broken_yaml_is() {
        let design = resolve_design(
            "---\nname: Bad\ncolors:\n  primary: \"#112233\n  canvas: [unclosed\n---\n\n## Overview\n\nx\n",
            None,
        );
        assert!(!design.valid());
        assert!(re!(r"couldn't be read.*line \d+").is_match(&design.findings[0].message));
        let twice = resolve_design("---\ncolors:\n  a: red\n  a: blue\n---\n", None);
        assert!(twice.findings[0].message.contains("\"a\" is defined twice at line 4"));
    }

    #[test]
    fn explains_a_file_without_tokens() {
        let design = resolve_design("# Just prose\n\nNo tokens here.\n", None);
        assert!(design.findings[0].message.contains("No YAML content found"));
    }

    #[test]
    fn checks_file_references() {
        let dir = tempfile::tempdir().unwrap();
        let file = dir.path().join("DESIGN.md");
        std::fs::write(dir.path().join("voice.md"), "# Tone\n").unwrap();
        let source = "---\ncolors:\n  primary: red\n---\n## Overview\n`@voice.md#tone` `@voice.md#gone` `@no.md` `@../up.md`\n";
        std::fs::write(&file, source).unwrap();
        let design = resolve_design(source, Some(&file));
        let about: Vec<_> = design
            .findings
            .iter()
            .filter(|f| f.rule.as_deref() == Some("broken-ref"))
            .map(|f| (f.severity, f.message.as_str()))
            .collect();
        assert_eq!(
            about,
            [
                (Severity::Warning, "External reference `@voice.md#gone` has no matching anchor `#gone`."),
                (Severity::Warning, "External reference `@no.md` does not exist."),
                (Severity::Error, "External reference `@../up.md` resolves outside the DESIGN.md directory."),
            ]
        );
    }
}
