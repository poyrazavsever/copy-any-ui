//! Writing a theme into a stylesheet: one marked region for the theme, one for font imports.
//! Running again replaces the regions; the kit's own theme values are taken out so the design's
//! win, while anything else in those blocks is kept.

use std::collections::HashSet;

pub const REGION: (&str, &str) = ("/* copy-any-ui:start */", "/* copy-any-ui:end */");
const IMPORTS: (&str, &str) = ("/* copy-any-ui:imports:start */", "/* copy-any-ui:imports:end */");

/// The project was called drapeui up to 1.0; its regions are replaced like our own.
const OLD_REGION: (&str, &str) = ("/* drapeui:start */", "/* drapeui:end */");
const OLD_IMPORTS: (&str, &str) = ("/* drapeui:imports:start */", "/* drapeui:imports:end */");

#[derive(Default)]
pub struct ThemeCss {
    /// `@import` lines; placed with the stylesheet's other imports.
    pub imports: Vec<String>,
    /// Everything else: theme, motion, fonts.
    pub css: String,
    /// Custom properties the theme sets in `:root` and `.dark` (without `--`).
    pub variables: Vec<String>,
    /// Custom properties the theme sets in `@theme` (without `--`).
    pub theme_variables: Vec<String>,
}

const SLOT: &str = "\0theme\0";

/// The stylesheet with the theme in it.
pub fn write_theme(source: &str, theme: &ThemeCss) -> String {
    let mut content = source.trim_start_matches('\u{feff}').replace("\r\n", "\n");

    // 1. Earlier regions: the theme region leaves a slot, old imports go.
    for (marks, slot) in [(REGION, SLOT), (OLD_REGION, SLOT), (IMPORTS, ""), (OLD_IMPORTS, "")] {
        if let Some((start, end)) = find_region(&content, marks) {
            let slot = if content.contains(SLOT) { "" } else { slot };
            content.replace_range(start..end, slot);
        }
    }

    // 2. Take the values the theme sets out of the stylesheet's own :root, .dark and @theme
    //    blocks. The first block touched marks where the theme goes.
    let names: HashSet<&str> = theme.variables.iter().map(String::as_str).collect();
    let theme_names: HashSet<&str> = theme.theme_variables.iter().map(String::as_str).collect();
    let declaration = re!(r"(?m)^[ \t]*--([0-9A-Za-z_-]+)[ \t]*:[^;{}]*;[ \t]*\n?");
    let mut touched: Vec<(Block, String)> = Vec::new();
    for block in top_level_blocks(&content) {
        let own = match block.selector.as_str() {
            ":root" | ".dark" => &names,
            s if re!(r"^@theme\b").is_match(s) => &theme_names,
            _ => continue,
        };
        let body = &content[block.body..block.end];
        let kept = declaration.replace_all(body, |line: &regex::Captures| {
            if own.contains(&line[1]) { String::new() } else { line[0].to_string() }
        });
        if kept != body {
            touched.push((block, kept.into_owned()));
        }
    }
    let needs_slot = !content.contains(SLOT);
    for (i, (block, kept)) in touched.iter().enumerate().rev() {
        let slot = if needs_slot && i == 0 { SLOT } else { "" };
        if kept.trim().is_empty() {
            content.replace_range(block.start..=block.end, slot);
        } else {
            content.replace_range(block.body..=block.end, &format!("{kept}}}{slot}"));
        }
    }

    // 3. Write the theme region in the slot, or at the end of the file.
    if !content.contains(SLOT) {
        content = format!("{}{SLOT}", content.trim_end());
    }
    let region = format!("\n\n{}\n{}\n{}\n\n", REGION.0, theme.css.trim_end(), REGION.1);
    content = content.replacen(SLOT, &region, 1);

    // 4. Font imports go first, before @import "tailwindcss": Tailwind inlines its own imports,
    //    and a remote @import that ends up after any rule is dropped by browsers and bundlers.
    if !theme.imports.is_empty() {
        let charset = re!(r"^@charset[^;]*;\n?").find(&content).map_or(0, |m| m.end());
        content.insert_str(charset, &format!("{}\n{}\n{}\n", IMPORTS.0, theme.imports.join("\n"), IMPORTS.1));
    }

    let content = re!(r"\n{3,}").replace_all(&content, "\n\n");
    format!("{}\n", content.trim_start_matches('\n').trim_end())
}

/// The theme region that is already in a stylesheet.
pub fn current_region(css: &str) -> Option<&str> {
    [REGION, OLD_REGION]
        .into_iter()
        .find_map(|marks| find_region(css, marks))
        .map(|(start, end)| &css[start..end])
}

fn find_region(content: &str, (open, close): (&str, &str)) -> Option<(usize, usize)> {
    let start = content.find(open)?;
    let end = start + content[start..].find(close)? + close.len();
    Some((start, if content[end..].starts_with('\n') { end + 1 } else { end }))
}

struct Block {
    selector: String,
    start: usize,
    /// Where the body starts, after the opening brace.
    body: usize,
    /// Index of the closing brace.
    end: usize,
}

/// Top-level rule blocks, skipping comments and strings. Good enough for real stylesheets.
fn top_level_blocks(css: &str) -> Vec<Block> {
    let bytes = css.as_bytes();
    let after =
        |from: usize, needle: &str| css[from..].find(needle).map_or(css.len(), |i| from + i + needle.len());
    let mut blocks = Vec::new();
    let mut depth = 0usize;
    let mut segment = 0;
    let mut open: Option<Block> = None;
    let mut i = 0;
    while i < bytes.len() {
        match bytes[i] {
            b'/' if bytes.get(i + 1) == Some(&b'*') => {
                i = after(i + 2, "*/");
                if depth == 0 {
                    segment = i;
                }
                continue;
            }
            quote @ (b'"' | b'\'') => {
                i = after(i + 1, if quote == b'"' { "\"" } else { "'" });
                continue;
            }
            b'{' => {
                if depth == 0 {
                    let raw = &css[segment..i];
                    let start = segment + raw.len() - raw.trim_start().len();
                    open = Some(Block { selector: raw.trim().into(), start, body: i + 1, end: 0 });
                }
                depth += 1;
            }
            b'}' => {
                depth = depth.saturating_sub(1);
                if depth == 0
                    && let Some(block) = open.take()
                {
                    blocks.push(Block { end: i, ..block });
                    segment = i + 1;
                }
            }
            b';' if depth == 0 => segment = i + 1,
            _ => {}
        }
        i += 1;
    }
    blocks
}

#[cfg(test)]
mod tests {
    use super::*;

    const SHADCN: &str = include_str!("../tests/fixtures/next-app/app/globals.css");

    fn theme(css: &str, imports: &[&str]) -> ThemeCss {
        ThemeCss {
            css: css.into(),
            imports: imports.iter().map(|s| s.to_string()).collect(),
            variables: ["background", "foreground", "primary", "radius"].map(String::from).into(),
            theme_variables: Vec::new(),
        }
    }

    const RED: &str = ":root {\n  --background: red;\n}\n";

    #[test]
    fn replaces_theme_values_and_keeps_the_rest() {
        let content = write_theme(SHADCN, &theme(RED, &[]));
        assert!(!content.contains("oklch(0.145 0 0)"));
        assert!(!re!(r"(?m)^\.dark \{").is_match(&content));
        // A custom variable in the same block survives.
        assert!(content.contains("--brand-glow: oklch(0.8 0.1 200);"));
        assert!(content.contains("@theme inline {"));
        // The region takes the place of the theme blocks, before @layer base.
        let region = content.find(REGION.0).unwrap();
        assert!(region < content.find("@layer base").unwrap());
        assert!(region > content.find("--brand-glow").unwrap());
    }

    #[test]
    fn replaces_its_own_region_when_run_again() {
        let once = write_theme(SHADCN, &theme(RED, &["@import \"a\";"]));
        assert_eq!(write_theme(&once, &theme(RED, &["@import \"a\";"])), once);
        let twice = write_theme(&once, &theme(":root {\n  --background: blue;\n}\n", &["@import \"b\";"]));
        assert_eq!(twice.matches(REGION.0).count(), 1);
        assert_eq!(twice.matches(IMPORTS.0).count(), 1);
        assert!(twice.contains("blue") && !twice.contains("--background: red"));
        assert!(twice.contains("@import \"b\";") && !twice.contains("@import \"a\";"));
    }

    #[test]
    fn takes_over_a_region_drapeui_wrote() {
        let ours = write_theme(SHADCN, &theme(RED, &["@import \"a\";"]));
        let old = ours.replace("copy-any-ui:", "drapeui:");
        assert_eq!(write_theme(&old, &theme(RED, &["@import \"a\";"])), ours);
    }

    #[test]
    fn puts_font_imports_first() {
        let content = write_theme(SHADCN, &theme(RED, &["@import \"@fontsource-variable/inter\";"]));
        let lines: Vec<&str> = content.lines().take(4).collect();
        assert_eq!(
            lines,
            [IMPORTS.0, "@import \"@fontsource-variable/inter\";", IMPORTS.1, "@import \"tailwindcss\";"]
        );
        let charset = write_theme("@charset \"utf-8\";\nbody {}\n", &theme(RED, &["@import \"a\";"]));
        assert!(charset.starts_with("@charset \"utf-8\";\n/* copy-any-ui:imports:start */"));
    }

    #[test]
    fn appends_the_region_when_there_is_no_theme() {
        let content = write_theme("@import \"tailwindcss\";\n\nbody { margin: 0; }\n", &theme(RED, &[]));
        assert!(content.trim_end().ends_with(REGION.1));
        assert!(content.contains("body { margin: 0; }"));
    }

    #[test]
    fn handles_windows_line_endings_and_broken_css() {
        let content = write_theme(&SHADCN.replace('\n', "\r\n"), &theme(RED, &[]));
        assert!(!content.contains('\r'));
        assert_eq!(content.matches(REGION.0).count(), 1);
        for broken in ["", "/* open", "a { b: \"é", "}}} :root {"] {
            write_theme(broken, &theme(RED, &[]));
        }
    }
}
