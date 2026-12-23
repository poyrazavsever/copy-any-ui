//! Small, unambiguous mistakes that are common in DESIGN.md files written by hand or by tools.
//! A strict reader rejects them, but what the author meant is never in doubt, so they are fixed
//! before linting and the report says what was fixed.

#[derive(Clone, Debug, PartialEq)]
pub struct Repair {
    pub line: usize,
    pub message: String,
}

pub struct Repaired {
    pub content: String,
    pub repairs: Vec<Repair>,
}

/// A bare `0`, quoted or not, with an optional comment behind it.
fn is_zero(value: &str) -> Option<&str> {
    ["0", "\"0\"", "'0'"].iter().find_map(|zero| {
        let rest = value.strip_prefix(zero)?;
        let after = rest.trim_start();
        (after.is_empty() || after.starts_with('#')).then_some(rest)
    })
}

pub fn repair_design(content: &str) -> Repaired {
    let mut out = String::with_capacity(content.len());
    let mut repairs = Vec::new();
    let mut in_front_matter = false;
    let mut done = false;
    let mut section = String::new();

    for (index, full) in content.split_inclusive('\n').enumerate() {
        let line = full.strip_suffix('\n').unwrap_or(full);
        let line = line.strip_suffix('\r').unwrap_or(line);
        let ending = &full[line.len()..];
        let mut fixed = None;

        if !done && line.trim() == "---" {
            done = in_front_matter;
            in_front_matter = !in_front_matter;
        } else if in_front_matter {
            if let Some(top) = re!(r"^([0-9A-Za-z_-]+)\s*:").captures(line) {
                section = top[1].to_string();
            }
            fixed = repair_line(line, &section);
        }

        match fixed {
            Some((text, message)) => {
                out.push_str(&text);
                repairs.push(Repair { line: index + 1, message });
            }
            None => out.push_str(line),
        }
        out.push_str(ending);
    }
    Repaired { content: out, repairs }
}

fn repair_line(line: &str, section: &str) -> Option<(String, String)> {
    if let Some(entry) = re!(r"^(\s+)([0-9A-Za-z_-]+)(\s*:\s*)(.*)$").captures(line)
        && let Some(rest) = is_zero(&entry[4])
    {
        let key = &entry[2];
        let head = format!("{}{key}{}", &entry[1], &entry[3]);
        // Properties where a bare 0 can only mean zero length, or no time at all.
        if matches!(
            key,
            "letterSpacing"
                | "fontSize"
                | "rounded"
                | "padding"
                | "height"
                | "width"
                | "size"
                | "duration"
                | "delay"
        ) {
            let unit = if matches!(key, "duration" | "delay") { "ms" } else { "px" };
            return Some((format!("{head}0{unit}{rest}"), format!("{key}: 0 read as 0{unit}")));
        }
        if matches!(section, "rounded" | "spacing") {
            return Some((format!("{head}0px{rest}"), format!("{section}.{key}: 0 read as 0px")));
        }
    }
    // Front matter that is often prose with a colon in it.
    let prose = re!(r"^(name|description)(\s*:\s+)(.+)$").captures(line)?;
    let (key, sep, value) = (&prose[1], &prose[2], &prose[3]);
    if value.starts_with(['"', '\'', '|', '>']) || !re!(r":\s|\s#").is_match(value) {
        return None;
    }
    let quoted = serde_json::to_string(value.trim()).ok()?;
    Some((format!("{key}{sep}{quoted}"), format!("{key} quoted, because it contains a colon")))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::resolve_design;

    fn design(body: &str) -> String {
        format!(
            "---\nversion: alpha\nname: Test\n{body}\n---\n\n## Overview\nletterSpacing: 0 in prose stays as it is.\n"
        )
    }

    #[test]
    fn reads_a_bare_zero_as_a_zero_length() {
        let Repaired { content, repairs } = repair_design(&design(
            "colors:\n  primary: \"#123456\"\ntypography:\n  body:\n    fontFamily: Inter\n    letterSpacing: 0\n  label:\n    fontFamily: Inter\n    letterSpacing: \"0\"\nrounded:\n  none: 0\n  md: 8px\nmotion:\n  base:\n    delay: 0",
        ));
        assert!(content.contains("    letterSpacing: 0px\n  label:"));
        assert!(content.contains("    letterSpacing: 0px\nrounded:"));
        assert!(content.contains("  none: 0px\n"));
        assert!(content.contains("    delay: 0ms"));
        assert!(content.contains("letterSpacing: 0 in prose"));
        let messages: Vec<_> = repairs.iter().map(|r| r.message.as_str()).collect();
        assert_eq!(
            messages,
            [
                "letterSpacing: 0 read as 0px",
                "letterSpacing: 0 read as 0px",
                "rounded.none: 0 read as 0px",
                "delay: 0 read as 0ms"
            ]
        );
    }

    #[test]
    fn quotes_a_description_with_a_colon() {
        let Repaired { content, repairs } =
            repair_design(&design("description: Calm and clear. The canvas is off-white: soft on the eyes."));
        assert!(
            content.contains("description: \"Calm and clear. The canvas is off-white: soft on the eyes.\"")
        );
        assert_eq!(repairs.len(), 1);
    }

    #[test]
    fn leaves_a_valid_file_alone() {
        let file =
            design("description: \"Already: quoted\"\ntypography:\n  body:\n    letterSpacing: 0.01em")
                .replace('\n', "\r\n");
        let repaired = repair_design(&file);
        assert_eq!(repaired.content, file);
        assert!(repaired.repairs.is_empty());
    }

    #[test]
    fn makes_a_rejected_file_valid() {
        let design = resolve_design(
            &design(
                "colors:\n  primary: \"#123456\"\n  canvas: \"#ffffff\"\ntypography:\n  body:\n    fontFamily: Inter\n    fontSize: 16px\n    letterSpacing: 0\nrounded:\n  none: 0\ncomponents:\n  card:\n    rounded: \"{rounded.none}\"",
            ),
            None,
        );
        assert!(design.valid());
        assert_eq!(design.repairs.len(), 2);
    }
}
