//! Colour in the terminal, only where a person is looking.

use std::io::IsTerminal;
use std::sync::LazyLock;

static ENABLED: LazyLock<bool> = LazyLock::new(|| {
    let set = |name: &str| std::env::var_os(name).is_some_and(|v| !v.is_empty());
    if set("NO_COLOR") {
        return false;
    }
    if set("FORCE_COLOR") {
        return true;
    }
    #[cfg(windows)]
    if anstyle_query::windows::enable_ansi_colors() == Some(false) {
        return false;
    }
    std::io::stdout().is_terminal() && std::env::var("TERM").as_deref() != Ok("dumb")
});

fn paint(open: u8, close: u8, text: &str) -> String {
    if *ENABLED { format!("\x1b[{open}m{text}\x1b[{close}m") } else { text.into() }
}

pub fn bold(text: impl AsRef<str>) -> String {
    paint(1, 22, text.as_ref())
}
pub fn dim(text: impl AsRef<str>) -> String {
    paint(2, 22, text.as_ref())
}
pub fn red(text: impl AsRef<str>) -> String {
    paint(31, 39, text.as_ref())
}
pub fn green(text: impl AsRef<str>) -> String {
    paint(32, 39, text.as_ref())
}
pub fn yellow(text: impl AsRef<str>) -> String {
    paint(33, 39, text.as_ref())
}
pub fn cyan(text: impl AsRef<str>) -> String {
    paint(36, 39, text.as_ref())
}
