//! What the linter needs from the Markdown around the tokens: YAML blocks, `##` sections,
//! `@file` references and the anchors other files can point to.

use pulldown_cmark::{CodeBlockKind, Event, HeadingLevel, Parser, Tag, TagEnd};
use std::collections::{HashMap, HashSet};

pub struct Document {
    pub blocks: Vec<YamlBlock>,
    /// The headings of `##` sections, in order.
    pub sections: Vec<String>,
    /// The text of each `##` section with its heading line; the part before the first has none.
    pub parts: Vec<Section>,
    pub references: Vec<Reference>,
}

#[derive(Clone, Debug)]
pub struct Section {
    pub heading: String,
    pub content: String,
}

pub struct YamlBlock {
    pub yaml: String,
    pub name: String,
    /// The line of the file the YAML starts on, counted from 1.
    pub line: usize,
}

/// `@path/to/file.ext#fragment`, written as inline code.
pub struct Reference {
    pub raw: String,
    pub path: String,
    pub fragment: Option<String>,
    pub section: Option<String>,
}

/// The front matter's YAML and where the Markdown after it starts.
fn front_matter(content: &str) -> Option<(&str, usize)> {
    let mut at = 0;
    let mut start = None;
    for line in content.split_inclusive('\n') {
        let fence = line.trim_end_matches(['\r', '\n', ' ', '\t']) == "---";
        match start {
            None if fence => start = Some(at + line.len()),
            None => return None,
            Some(from) if fence => return Some((&content[from..at], at + line.len())),
            Some(_) => {}
        }
        at += line.len();
    }
    None
}

/// Calls back for each heading, fenced block, piece of inline code and HTML, in order.
fn walk(content: &str, mut on: impl FnMut(Node, usize)) {
    let mut heading: Option<(HeadingLevel, String, usize)> = None;
    let mut code: Option<(String, String, usize)> = None;
    let mut html: Option<String> = None;
    for (event, range) in Parser::new(content).into_offset_iter() {
        match event {
            Event::Start(Tag::Heading { level, .. }) => heading = Some((level, String::new(), range.start)),
            Event::End(TagEnd::Heading(_)) => {
                if let Some((level, text, at)) = heading.take() {
                    on(Node::Heading(level == HeadingLevel::H2, text.trim().to_string()), at);
                }
            }
            Event::Start(Tag::CodeBlock(kind)) => {
                let info = match kind {
                    CodeBlockKind::Fenced(info) => info.to_string(),
                    CodeBlockKind::Indented => String::new(),
                };
                code = Some((info, String::new(), range.start));
            }
            Event::End(TagEnd::CodeBlock) => {
                if let Some((info, text, at)) = code.take() {
                    on(Node::Fence(info, text), at);
                }
            }
            Event::Start(Tag::HtmlBlock) => html = Some(String::new()),
            Event::End(TagEnd::HtmlBlock) => on(Node::Html(html.take().unwrap_or_default()), range.start),
            Event::Html(text) => match &mut html {
                Some(html) => html.push_str(&text),
                None => on(Node::Html(text.to_string()), range.start),
            },
            Event::InlineHtml(text) => {
                if let Some((_, heading, _)) = &mut heading {
                    heading.push_str(&text);
                }
                on(Node::Html(text.to_string()), range.start);
            }
            Event::Code(text) => {
                if let Some((_, heading, _)) = &mut heading {
                    heading.push_str(&text);
                }
                on(Node::Code(text.to_string()), range.start);
            }
            Event::Text(text) => {
                if let Some((_, _, _)) = &heading {
                    heading.as_mut().unwrap().1.push_str(&text);
                } else if let Some((_, code, _)) = &mut code {
                    code.push_str(&text);
                }
            }
            Event::SoftBreak => {
                if let Some((_, heading, _)) = &mut heading {
                    heading.push('\n');
                }
            }
            _ => {}
        }
    }
}

enum Node {
    /// Whether it opens a `##` section, and its text.
    Heading(bool, String),
    Fence(String, String),
    Code(String),
    Html(String),
}

pub fn read(content: &str) -> Document {
    let mut doc =
        Document { blocks: Vec::new(), sections: Vec::new(), parts: Vec::new(), references: Vec::new() };
    let mut body = 0;
    if let Some((yaml, after)) = front_matter(content) {
        doc.blocks.push(YamlBlock { yaml: yaml.into(), name: "frontmatter".into(), line: 2 });
        body = after;
    }

    let line_of = |at: usize| content[..at].matches('\n').count() + 1;
    let line_start = |at: usize| content[..at].rfind('\n').map_or(0, |i| i + 1);
    let mut starts = Vec::new();
    let mut fences = 0;
    walk(&content[body..], |node, at| match node {
        Node::Heading(true, text) if !text.is_empty() => {
            starts.push(line_start(body + at));
            doc.sections.push(text);
        }
        Node::Fence(info, text) => {
            if matches!(info.split_whitespace().next(), Some("yaml" | "yml")) {
                fences += 1;
                doc.blocks.push(YamlBlock {
                    yaml: text,
                    name: format!("code block {fences}"),
                    line: line_of(body + at) + 1,
                });
            }
        }
        Node::Code(text) => {
            if let Some(mut reference) = parse_reference(&text) {
                reference.section = doc.sections.last().cloned();
                doc.references.push(reference);
            }
        }
        _ => {}
    });

    // A section runs to the line before the next one.
    let part = |heading: &str, from: usize, to: usize| Section {
        heading: heading.into(),
        content: content[from..to]
            .strip_suffix('\n')
            .filter(|_| to < content.len())
            .unwrap_or(&content[from..to])
            .into(),
    };
    let first = starts.first().copied().unwrap_or(content.len());
    if first > 0 || starts.is_empty() {
        doc.parts.push(part("", 0, first));
    }
    for (i, heading) in doc.sections.iter().enumerate() {
        doc.parts.push(part(heading, starts[i], starts.get(i + 1).copied().unwrap_or(content.len())));
    }
    doc
}

fn parse_reference(text: &str) -> Option<Reference> {
    let rest = text.strip_prefix('@')?;
    if text.contains(|c: char| c.is_whitespace() || c == '\\') {
        return None;
    }
    let (path, fragment) = match rest.split_once('#') {
        Some((_, fragment)) if fragment.is_empty() || fragment.contains('#') => return None,
        Some((path, fragment)) => (path, Some(fragment.to_string())),
        None => (rest, None),
    };
    let base = path.rsplit('/').next()?;
    let (stem, ext) = base.rsplit_once('.')?;
    let named = stem.bytes().any(|b| b != b'.');
    let has_type =
        ext.starts_with(|c: char| c.is_ascii_alphabetic()) && ext.bytes().all(|b| b.is_ascii_alphanumeric());
    (named && has_type).then(|| Reference { raw: text.into(), path: path.into(), fragment, section: None })
}

/// The anchors a Markdown file offers: GitHub's heading slugs and ids in its HTML.
pub fn markdown_anchors(content: &str) -> HashSet<String> {
    let body = front_matter(content).map_or(0, |(_, after)| after);
    let mut anchors = HashSet::new();
    let mut seen: HashMap<String, usize> = HashMap::new();
    walk(&content[body..], |node, _| match node {
        Node::Heading(_, text) => {
            let slug = re!(r"[^\p{L}\p{N}_ -]").replace_all(&text.to_lowercase(), "").replace(' ', "-");
            if slug.is_empty() {
                return;
            }
            let count = seen.entry(slug.clone()).or_default();
            let suffix = if *count == 0 { String::new() } else { format!("-{count}") };
            *count += 1;
            anchors.insert(format!("{}{suffix}", re!(r"-+").replace_all(&slug, "-")));
            anchors.insert(format!("{slug}{suffix}"));
        }
        Node::Html(html) => anchors.extend(ids(&html)),
        _ => {}
    });
    anchors
}

/// The anchors of an HTML file: its ids, and `<!-- COMPONENT: name -->` markers.
pub fn html_anchors(content: &str) -> HashSet<String> {
    let mut anchors: HashSet<String> = ids(content).collect();
    let markers = re!(r"<!--\s*COMPONENT:\s*(\S+?)\s*-->").captures_iter(content);
    anchors.extend(markers.map(|m| m[1].to_string()));
    anchors
}

/// Ids of the tags in some HTML, leaving out comments, scripts and styles.
fn ids(html: &str) -> impl Iterator<Item = String> {
    let skipped =
        re!(r"(?is)<!--.*?(?:-->|$)|(<script\b[^>]*>).*?(?:</script|$)|(<style\b[^>]*>).*?(?:</style|$)");
    let html = skipped.replace_all(html, "$1$2").into_owned();
    let tags = re!(r#"<[a-zA-Z](?:[^>"']|"[^"]*"|'[^']*')*>"#);
    let id = re!(r#"(?i)[\s/"']id\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s"'>]+))"#);
    let found: Vec<String> = tags
        .find_iter(&html)
        .filter_map(|tag| id.captures(tag.as_str()))
        .filter_map(|m| m.get(1).or(m.get(2)).or(m.get(3)).map(|v| v.as_str().to_string()))
        .collect();
    found.into_iter()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn splits_a_design_into_tokens_and_sections() {
        let doc = read(
            "---\nname: X\n---\nIntro\n\n## Overview\n\nCalm.\n\n```yaml\ncolors: {}\n```\n\n## Motion & more\nSee `@docs/a.md#x`.\n",
        );
        let yaml: Vec<_> = doc.blocks.iter().map(|b| (b.name.as_str(), b.yaml.as_str(), b.line)).collect();
        assert_eq!(yaml, [("frontmatter", "name: X\n", 2), ("code block 1", "colors: {}\n", 11)]);
        assert_eq!(doc.sections, ["Overview", "Motion & more"]);
        assert!(doc.parts[1].content.starts_with("## Overview\n\nCalm."));
        assert_eq!(doc.parts[2].content, "## Motion & more\nSee `@docs/a.md#x`.\n");
        let reference = &doc.references[0];
        assert_eq!((reference.path.as_str(), reference.fragment.as_deref()), ("docs/a.md", Some("x")));
        assert_eq!(reference.section.as_deref(), Some("Motion & more"));
    }

    #[test]
    fn only_files_are_references() {
        for text in ["@media", "@scope/pkg", "@a b.md", "@.md", "@a.md#", "plain.md"] {
            assert!(parse_reference(text).is_none(), "{text}");
        }
    }

    #[test]
    fn finds_anchors() {
        let anchors = markdown_anchors("# Hello, World\n\n## A & B\n\n## A & B\n\n<a id=\"here\"></a>\n");
        for anchor in ["hello-world", "a--b", "a-b", "a--b-1", "here"] {
            assert!(anchors.contains(anchor), "{anchor}");
        }
        let html =
            html_anchors("<!-- COMPONENT: card --><div class=x id='main'><script>\"<p id=no>\"</script>");
        assert_eq!(html, HashSet::from(["card".to_string(), "main".to_string()]));
    }
}
