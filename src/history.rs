//! Backups of the stylesheet, and going back to them.

use crate::NAME;
use crate::error::{Error, Result};
use crate::files;
use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

/// The folder in the project for backups and the history.
pub const FOLDER: &str = ".copy-any-ui";
/// The same folder when the project was called drapeui. Its backups can still be restored.
const OLD_FOLDER: &str = ".drapeui";

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Entry {
    /// Stylesheet path, relative to the project root.
    pub file: String,
    /// Copy of the stylesheet from before this apply, relative to the project root.
    pub backup: String,
    pub design: String,
    pub at: String,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct History {
    version: u32,
    #[serde(default)]
    pub entries: Vec<Entry>,
    /// Set once the user has been asked about .gitignore.
    #[serde(default)]
    pub gitignore_asked: bool,
}

pub fn read_history(root: &Path) -> Result<History> {
    let paths = [FOLDER, OLD_FOLDER].map(|folder| root.join(folder).join("history.json"));
    let Some(path) = paths.iter().find(|path| path.exists()) else {
        return Ok(History { version: 1, entries: Vec::new(), gitignore_asked: false });
    };
    serde_json::from_str(&files::read(path)?).map_err(|_| {
        Error::new(format!("{} is damaged. Delete it to start a fresh history.", path.display()))
    })
}

fn save(root: &Path, history: &History) -> Result<()> {
    let text = serde_json::to_string_pretty(history).map_err(|e| Error::new(e.to_string()))?;
    files::write(&root.join(FOLDER).join("history.json"), format!("{text}\n"))
}

fn copy(from: &Path, to: &Path) -> Result<()> {
    let content = std::fs::read(from).map_err(|e| Error::file("read", from, e))?;
    files::write(to, content)
}

/// Copy the stylesheet, byte for byte, before it changes.
pub fn backup(root: &Path, stylesheet: &Path, design: &str) -> Result<Entry> {
    let mut history = read_history(root)?;
    let at = timestamp(SystemTime::now());
    let stamp = at.replace([':', '.'], "-");
    let name = stylesheet.file_name().unwrap_or_default().to_string_lossy();
    let folder = root.join(FOLDER).join("backup");
    let candidates = std::iter::once(format!("{stamp}-{name}"))
        .chain((2..).map(|n| format!("{stamp}-{n}-{name}")))
        .map(|file| folder.join(file));
    let target: PathBuf = candidates.into_iter().find(|path| !path.exists()).unwrap_or_default();
    copy(stylesheet, &target)?;

    let entry = Entry {
        file: files::relative(root, stylesheet),
        backup: files::relative(root, &target),
        design: design.into(),
        at,
    };
    history.entries.push(entry.clone());
    save(root, &history)?;
    Ok(entry)
}

/// Restore the stylesheet from the latest backup and drop it from the history.
pub fn undo(root: &Path) -> Result<Entry> {
    let mut history = read_history(root)?;
    let Some(entry) = history.entries.pop() else {
        return Err(Error::new(format!(
            "Nothing to undo: there are no {NAME} backups left for this project."
        )));
    };
    let source = files::resolve(root, &entry.backup);
    if !source.exists() {
        return Err(Error::new(format!(
            "The backup {} is missing, so {} can't be restored.",
            entry.backup, entry.file
        )));
    }
    copy(&source, &files::resolve(root, &entry.file))?;
    save(root, &history)?;
    std::fs::remove_file(&source).map_err(|e| Error::file("remove", &source, e))?;
    Ok(entry)
}

/// Whether .gitignore already covers the backup folder.
pub fn is_ignored(root: &Path) -> bool {
    let ignored = files::read(&root.join(".gitignore")).unwrap_or_default();
    ignored.lines().any(|line| {
        let line = line.trim();
        let line = line.strip_prefix('/').unwrap_or(line);
        line.strip_prefix(FOLDER).is_some_and(|rest| matches!(rest, "" | "/" | "/*" | "/**"))
    })
}

pub fn add_to_gitignore(root: &Path) -> Result<()> {
    let path = root.join(".gitignore");
    let mut text = if path.exists() { files::read(&path)? } else { String::new() };
    if !text.is_empty() && !text.ends_with('\n') {
        text.push('\n');
    }
    files::write(&path, format!("{text}\n# {NAME} backups\n/{FOLDER}/\n"))
}

pub fn mark_gitignore_asked(root: &Path) -> Result<()> {
    let mut history = read_history(root)?;
    history.gitignore_asked = true;
    save(root, &history)
}

/// `2026-12-23T08:30:00.000Z`
fn timestamp(time: SystemTime) -> String {
    let since = time.duration_since(UNIX_EPOCH).unwrap_or(Duration::ZERO);
    let (days, rest) = (since.as_secs() / 86400, since.as_secs() % 86400);
    // Days to a calendar date, after Howard Hinnant's `civil_from_days`.
    let z = days + 719_468;
    let era = z / 146_097;
    let day_of_era = z % 146_097;
    let year_of_era = (day_of_era - day_of_era / 1460 + day_of_era / 36_524 - day_of_era / 146_096) / 365;
    let day_of_year = day_of_era - (365 * year_of_era + year_of_era / 4 - year_of_era / 100);
    let shifted = (5 * day_of_year + 2) / 153;
    let day = day_of_year - (153 * shifted + 2) / 5 + 1;
    let month = if shifted < 10 { shifted + 3 } else { shifted - 9 };
    let year = year_of_era + era * 400 + u64::from(month <= 2);
    let (hour, minute, second) = (rest / 3600, rest / 60 % 60, rest % 60);
    format!("{year:04}-{month:02}-{day:02}T{hour:02}:{minute:02}:{second:02}.{:03}Z", since.subsec_millis())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn writes_iso_dates() {
        let at = |secs, ms| timestamp(UNIX_EPOCH + Duration::from_secs(secs) + Duration::from_millis(ms));
        assert_eq!(at(0, 0), "1970-01-01T00:00:00.000Z");
        assert_eq!(at(951_782_399, 7), "2000-02-28T23:59:59.007Z");
        assert_eq!(at(1_798_070_400, 0), "2026-12-24T00:00:00.000Z");
    }

    #[test]
    fn knows_when_backups_are_ignored() {
        let dir = tempfile::tempdir().unwrap();
        assert!(!is_ignored(dir.path()));
        std::fs::write(dir.path().join(".gitignore"), "node_modules").unwrap();
        assert!(!is_ignored(dir.path()));
        add_to_gitignore(dir.path()).unwrap();
        assert!(is_ignored(dir.path()));
        let text = std::fs::read_to_string(dir.path().join(".gitignore")).unwrap();
        assert_eq!(text, "node_modules\n\n# copy-any-ui backups\n/.copy-any-ui/\n");
    }

    #[test]
    fn restores_a_backup_drapeui_took() {
        let dir = tempfile::tempdir().unwrap();
        let root = dir.path();
        files::write(&root.join(".drapeui/backup/a.css"), "before").unwrap();
        files::write(&root.join("a.css"), "after").unwrap();
        let entry = r#"{"file":"a.css","backup":".drapeui/backup/a.css","design":"Harbor","at":"x"}"#;
        let history = format!(r#"{{"version":1,"entries":[{entry}],"gitignoreAsked":true}}"#);
        files::write(&root.join(".drapeui/history.json"), history).unwrap();
        assert_eq!(undo(root).unwrap().design, "Harbor");
        assert_eq!(files::read(&root.join("a.css")).unwrap(), "before");
        let left = read_history(root).unwrap();
        assert!(left.entries.is_empty() && left.gitignore_asked);
    }
}
