//! Finding a DESIGN.md: a file, a link, or a name from the gallery.

use crate::error::{Error, Result};
use crate::{files, http, js};
use std::path::{Path, PathBuf};

/// DESIGN.md files are small; anything bigger is almost certainly the wrong file.
const MAX_BYTES: usize = 1024 * 1024;

const AWESOME: &str = "https://raw.githubusercontent.com/VoltAgent/awesome-design-md/main/design-md";

#[derive(Clone, Debug, PartialEq)]
pub enum Source {
    File(PathBuf),
    Url(String),
    /// A design from this project's own gallery.
    Gallery(String),
    /// `awesome/linear.app`: a design from VoltAgent/awesome-design-md.
    Awesome(String),
}

/// Decide what the design someone typed points to.
///
/// - `https://…` is a link.
/// - A path that exists, or anything with a slash or a `.md` ending, is a file.
/// - A bare lowercase name such as `harbor` is a gallery design.
/// - `awesome/<name>` is a design from awesome-design-md, unless a file has that path.
pub fn parse_source(input: &str, cwd: &Path) -> Result<Source> {
    let value = input.trim();
    if value.is_empty() {
        return Err(Error::new("No design given. Pass a file, a URL or a gallery name."));
    }
    let lower = value.to_lowercase();
    if lower.starts_with("https://") {
        return Ok(Source::Url(value.into()));
    }
    if lower.starts_with("http://") {
        return Err(Error::new(format!("Only https URLs are supported: {value}")));
    }

    let path = files::resolve(cwd, value);
    let exists = path.exists();
    if let Some(name) = re!(r"^awesome[/:]([a-z0-9][a-z0-9.-]{0,63})$").captures(value)
        && !exists
    {
        return Ok(Source::Awesome(name[1].to_string()));
    }
    if exists || value.contains(['/', '\\']) || lower.ends_with(".md") {
        return Ok(Source::File(path));
    }
    if re!(r"^[a-z0-9][a-z0-9-]{0,63}$").is_match(value) {
        return Ok(Source::Gallery(value.into()));
    }
    Err(Error::new(format!(
        "Couldn't tell what \"{value}\" is. Pass a path to a DESIGN.md, an https URL, or a gallery name like \"harbor\"."
    )))
}

/// Read a DESIGN.md from a file, a link or the gallery.
pub fn load_design(input: &str, cwd: &Path) -> Result<(Source, String)> {
    let source = parse_source(input, cwd)?;
    let content = match &source {
        Source::File(path) => read_file(path)?,
        Source::Url(url) => fetch(url, || format!("Nothing found at {url}"))?,
        Source::Gallery(name) => fetch(&format!("{}/designs/{name}/DESIGN.md", http::home()), || {
            format!("There's no \"{name}\" design in the gallery yet.")
        })?,
        Source::Awesome(name) => fetch(&format!("{AWESOME}/{name}/DESIGN.md"), || {
            format!(
                "There's no \"{name}\" design in awesome-design-md. See https://github.com/VoltAgent/awesome-design-md/tree/main/design-md"
            )
        })?,
    };
    Ok((source, content))
}

fn read_file(path: &Path) -> Result<String> {
    let info = std::fs::metadata(path)
        .map_err(|_| Error::new(format!("Couldn't find a DESIGN.md at {}", path.display())))?;
    if !info.is_file() {
        return Err(Error::new(format!("{} is not a file.", path.display())));
    }
    check_size(&path.display().to_string(), info.len() as usize)?;
    files::read(path)
}

fn fetch(url: &str, missing: impl Fn() -> String) -> Result<String> {
    let response = http::get(url)?;
    match response.status {
        200..=299 => {}
        404 => return Err(Error::new(missing())),
        status => return Err(Error::new(format!("Couldn't download {url} (HTTP {status})."))),
    }
    check_size(url, response.body.len())?;
    Ok(String::from_utf8_lossy(&response.body).into_owned())
}

fn check_size(place: &str, bytes: usize) -> Result<()> {
    if bytes <= MAX_BYTES {
        return Ok(());
    }
    let kb = js::round(bytes as f64 / 1024.0);
    Err(Error::new(format!(
        "{place} is {kb} KB. A DESIGN.md is usually under 100 KB; is this the right file?"
    )))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn fixtures() -> PathBuf {
        Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures")
    }

    fn parse(input: &str) -> Result<Source> {
        parse_source(input, &fixtures())
    }

    #[test]
    fn tells_sources_apart() {
        assert_eq!(parse("awesome/linear.app").unwrap(), Source::Awesome("linear.app".into()));
        assert_eq!(parse("awesome:linear.app").unwrap(), Source::Awesome("linear.app".into()));
        assert_eq!(parse("https://a.b/DESIGN.md").unwrap(), Source::Url("https://a.b/DESIGN.md".into()));
        assert_eq!(parse("harbor").unwrap(), Source::Gallery("harbor".into()));
        for file in ["elsewhere/linear.app", "./DESIGN.md", "DESIGN.md", "harbor.md", "next-app"] {
            assert!(matches!(parse(file).unwrap(), Source::File(_)), "{file}");
        }
    }

    #[test]
    fn refuses_what_it_cannot_place() {
        for (input, reason) in
            [("  ", "No design"), ("Not A Name!", "Couldn't tell"), ("http://a.b/c.md", "Only https")]
        {
            assert!(parse(input).unwrap_err().to_string().contains(reason), "{input}");
        }
    }

    #[test]
    fn reads_files_of_a_sane_size() {
        assert!(load_design("harbor.md", &fixtures()).unwrap().1.contains("name: Harbor"));
        assert!(load_design("missing.md", &fixtures()).unwrap_err().to_string().contains("Couldn't find"));
        let dir = tempfile::tempdir().unwrap();
        std::fs::write(dir.path().join("big.md"), "x".repeat(MAX_BYTES + 1)).unwrap();
        assert!(load_design("big.md", dir.path()).unwrap_err().to_string().contains("1024 KB"));
    }
}
