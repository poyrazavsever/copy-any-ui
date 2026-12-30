//! Copy any design into your app.
//!
//! `copy-any-ui` reads a [DESIGN.md](https://github.com/google-labs-code/design.md) and turns it
//! into a theme for the UI kit a project already uses: colours for light and dark mode with
//! their contrast checked, corner radius, motion and fonts. A React Native app gets the same as
//! a file of plain values.
//!
//! ```
//! use copy_any_ui::{KitId, DarkMode, map_theme, render_kit_css, resolve_design};
//!
//! let design = resolve_design("---\ncolors:\n  primary: \"#1e4e79\"\n---\n", None);
//! let theme = map_theme(&design.system);
//! let css = render_kit_css(&theme, KitId::Daisyui, &DarkMode::default()).css;
//! assert!(css.contains("--color-primary: oklch("));
//! ```

/// A regular expression compiled once.
macro_rules! re {
    ($pattern:expr) => {{
        static RE: std::sync::LazyLock<regex::Regex> =
            std::sync::LazyLock::new(|| regex::Regex::new($pattern).expect("a valid pattern"));
        &*RE
    }};
}

pub mod add;
pub mod apply;
pub mod brief;
pub mod color;
pub mod components;
mod diff;
mod error;
mod explain;
mod files;
pub mod fonts;
pub mod history;
#[doc(hidden)]
pub mod http;
pub mod install;
pub mod js;
pub mod lint;
pub mod load;
pub mod motion;
pub mod project;
pub mod repair;
mod report;
mod resolve;
pub mod stylesheet;
pub mod term;
pub mod theme;

pub use apply::{Applied, ApplyOptions, apply};
pub use diff::unified_diff;
pub use error::{Error, Result};
pub use explain::explain;
pub use load::load_design;
pub use report::{format_lint, summarize};
pub use resolve::{ResolvedDesign, resolve_design};
pub use theme::kits::{DarkMode, KitId, render_kit_css};
pub use theme::map_theme;

/// The name of the program, as people type it.
pub const NAME: &str = "copy-any-ui";
