//! Paths and files.

use crate::error::{Error, Result};
use std::path::{Component, Path, PathBuf};

/// Take `.` and `..` out of a path without looking at the disk.
pub fn normalize(path: &Path) -> PathBuf {
    let mut out = PathBuf::new();
    for part in path.components() {
        match part {
            Component::CurDir => {}
            Component::ParentDir => match out.components().next_back() {
                Some(Component::Normal(_)) => {
                    out.pop();
                }
                Some(Component::RootDir | Component::Prefix(_)) => {}
                _ => out.push(".."),
            },
            other => out.push(other),
        }
    }
    out
}

/// `path` as an absolute path, read from `base` when it is relative.
pub fn resolve(base: &Path, path: impl AsRef<Path>) -> PathBuf {
    let base = std::path::absolute(base).unwrap_or_else(|_| base.into());
    normalize(&base.join(path))
}

/// `path` as seen from `root`, with forward slashes.
pub fn relative(root: &Path, path: &Path) -> String {
    let (from, to): (Vec<_>, Vec<_>) = (root.components().collect(), path.components().collect());
    let shared = from.iter().zip(&to).take_while(|(a, b)| a == b).count();
    if shared == 0 {
        return slashes(path);
    }
    let up = std::iter::repeat_n("..".to_string(), from.len() - shared);
    let down = to[shared..].iter().map(|c| c.as_os_str().to_string_lossy().into_owned());
    up.chain(down).collect::<Vec<_>>().join("/")
}

pub fn slashes(path: &Path) -> String {
    path.to_string_lossy().replace('\\', "/")
}

pub fn read(path: &Path) -> Result<String> {
    let bytes = std::fs::read(path).map_err(|e| Error::file("read", path, e))?;
    Ok(String::from_utf8_lossy(&bytes).into_owned())
}

/// Write a file, making the folders it goes in.
pub fn write(path: &Path, content: impl AsRef<[u8]>) -> Result<()> {
    if let Some(dir) = path.parent() {
        std::fs::create_dir_all(dir).map_err(|e| Error::file("create", dir, e))?;
    }
    std::fs::write(path, content).map_err(|e| Error::file("write", path, e))
}

/// A JSON file, or nothing when it isn't there.
pub fn read_json(path: &Path) -> Result<Option<serde_json::Value>> {
    if !path.exists() {
        return Ok(None);
    }
    let text = read(path)?;
    serde_json::from_str(text.trim_start_matches('\u{feff}'))
        .map(Some)
        .map_err(|_| Error::new(format!("{} isn't valid JSON.", path.display())))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normalizes_and_relates_paths() {
        assert_eq!(normalize(Path::new("a/./b/../c")), Path::new("a/c"));
        assert_eq!(normalize(Path::new("a/../../c")), Path::new("../c"));
        let root = resolve(Path::new("/x/app"), ".");
        assert_eq!(relative(&root, &resolve(&root, "src/a.css")), "src/a.css");
        assert_eq!(relative(&root, &resolve(&root, "../ui/a.css")), "../ui/a.css");
    }
}
