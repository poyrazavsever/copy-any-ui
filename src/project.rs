//! Finding the stylesheet and the UI kit of a project.

use crate::NAME;
use crate::error::{Error, Result};
use crate::files::{self, read_json};
use crate::stylesheet::current_region;
use crate::theme::kits::KitId;
use std::collections::HashSet;
use std::path::{Path, PathBuf};

/// Where projects usually keep their main stylesheet, most common first.
const STYLESHEETS: [&str; 27] = [
    "app/globals.css",
    "src/app/globals.css",
    "src/index.css",
    "src/styles/globals.css",
    "styles/globals.css",
    "src/app.css",
    "app/app.css",
    "app/assets/css/main.css",
    "assets/css/main.css",
    "src/assets/css/main.css",
    "src/assets/main.css",
    "src/assets/index.css",
    "src/routes/layout.css",
    "src/styles/global.css",
    "src/styles/index.css",
    "src/style.css",
    "src/styles.css",
    "src/main.css",
    "resources/css/app.css",
    "css/style.css",
    "css/styles.css",
    "styles.css",
    "style.css",
    "index.css",
    "global.css",
    "src/global.css",
    "app/global.css",
];

#[derive(Debug)]
pub struct Project {
    pub root: PathBuf,
    /// The stylesheet the theme goes in.
    pub stylesheet: PathBuf,
    pub kit: KitId,
    /// Dependencies and devDependencies from package.json.
    pub dependencies: HashSet<String>,
    /// The project's shadcn button component, if there is one.
    pub button: Option<PathBuf>,
}

fn imports_tailwind(css: &str) -> bool {
    re!(r#"@import\s+(url\()?["'](tailwindcss(/[0-9A-Za-z_./-]+)?|@heroui/styles[0-9A-Za-z_./-]*)["']"#)
        .is_match(css)
}

/// Whether this is a phone app: React Native, and not a website that shares code with one.
pub fn is_native(dependencies: &HashSet<String>) -> bool {
    let has = |name: &str| dependencies.contains(name);
    (has("react-native") || has("expo")) && !has("next")
}

/// The kit of a phone app. NativeWind 5 is on Tailwind CSS v4, which keeps its theme differently,
/// so those apps get the theme file.
fn native_kit(root: &Path, dependencies: &HashSet<String>) -> KitId {
    let v3 = || {
        let file = find_stylesheet(root, None, Some(KitId::Nativewind)).ok()?;
        Some(is_tailwind_3(&files::read(&file).ok()?))
    };
    if dependencies.contains("nativewind") && v3() == Some(true) {
        KitId::Nativewind
    } else if dependencies.contains("react-native-paper") {
        KitId::Paper
    } else {
        KitId::ReactNative
    }
}

/// Where a phone app's theme module is, or goes: with the app's other constants, where Expo keeps
/// its colours.
fn find_module(root: &Path, option: Option<&str>) -> Result<PathBuf> {
    if let Some(option) = option {
        if !re!(r"\.(ts|tsx|js|jsx)$").is_match(option) {
            return Err(Error::new(format!(
                "For React Native, {NAME} writes a .ts or .js file, not {option}."
            )));
        }
        return Ok(files::resolve(root, option));
    }
    let name = if root.join("tsconfig.json").exists() { "design.ts" } else { "design.js" };
    let folders = ["src/constants", "constants", "src/theme", "theme"];
    let folder = folders.iter().find(|folder| root.join(folder).is_dir());
    let folder = folder.copied().unwrap_or(if root.join("src").is_dir() { "src" } else { "" });
    Ok(files::resolve(root, Path::new(folder).join(name)))
}

/// Look a project over. `kit` and `css` (relative to the project) skip the guessing.
pub fn find_project(cwd: &Path, kit: Option<KitId>, css: Option<&str>) -> Result<Project> {
    let root = files::resolve(cwd, ".");
    let dependencies = read_dependencies(&root);
    let by_package = kit.or_else(|| {
        if is_native(&dependencies) {
            return Some(native_kit(&root, &dependencies));
        }
        if root.join("components.json").exists() {
            return Some(KitId::Shadcn);
        }
        let mut kits = KitId::ALL.into_iter().filter(|kit| !kit.is_native());
        kits.find(|kit| kit.packages().iter().any(|p| dependencies.contains(*p)))
    });

    if let Some(kit) = by_package.filter(|kit| kit.is_module()) {
        let stylesheet = find_module(&root, css)?;
        return Ok(Project { root, stylesheet, kit, dependencies, button: None });
    }

    let stylesheet = find_stylesheet(&root, css, by_package)?;
    let content = if stylesheet.exists() { files::read(&stylesheet)? } else { String::new() };
    // A theme that is already there says which kit it was for, so --for is only needed once.
    let kit =
        kit.or_else(|| kit_of_theme(&content)).or(by_package).unwrap_or_else(|| kit_of_stylesheet(&content));

    if kit == KitId::Nativewind && !is_tailwind_3(&content) {
        return Err(Error::new(format!(
            "{} isn't a NativeWind 4 stylesheet (expected @tailwind base). To get the theme as a file of values instead, add --for react-native.",
            stylesheet.display()
        )));
    }
    if kit.tailwind() && !imports_tailwind(&content) {
        let path = stylesheet.display();
        return Err(Error::new(if is_tailwind_3(&content) {
            format!(
                "{path} uses Tailwind CSS v3. {NAME} needs Tailwind v4: https://tailwindcss.com/docs/upgrade-guide\nTo get the theme as plain CSS variables instead, add --for css."
            )
        } else {
            format!(
                "{path} doesn't import Tailwind CSS (expected @import \"tailwindcss\"). Is this the right file? Point to another one with --css <file>."
            )
        }));
    }
    let button = if kit == KitId::Shadcn { find_button(&root) } else { None };
    Ok(Project { root, stylesheet, kit, dependencies, button })
}

fn is_tailwind_3(css: &str) -> bool {
    re!(r"@tailwind\s+base").is_match(css)
}

/// The kit an earlier theme in the stylesheet was written for.
fn kit_of_theme(css: &str) -> Option<KitId> {
    let region = current_region(css)?;
    let label = re!(r"/\* (?:(.+?) t|T)heme generated by (?:copy-any-ui|drapeui)").captures(region)?;
    match label.get(1) {
        Some(label) => KitId::ALL.into_iter().find(|kit| kit.label() == label.as_str()),
        None => Some(KitId::Shadcn),
    }
}

/// No kit among the packages: shadcn/ui by its variables, then Tailwind, then plain CSS.
fn kit_of_stylesheet(css: &str) -> KitId {
    if !imports_tailwind(css) && !is_tailwind_3(css) {
        KitId::Css
    } else if re!(r"--primary-foreground\s*:").is_match(css) && re!(r"--card\s*:").is_match(css) {
        KitId::Shadcn
    } else {
        KitId::Tailwind
    }
}

fn find_stylesheet(root: &Path, option: Option<&str>, kit: Option<KitId>) -> Result<PathBuf> {
    // Only a kit that doesn't need Tailwind can start from a file that isn't there yet.
    let can_create = kit.is_some_and(|kit| !kit.tailwind() && kit != KitId::Nativewind);
    if let Some(option) = option {
        if !option.ends_with(".css") {
            return Err(Error::new(format!("--css takes a .css file, not {option}.")));
        }
        let stylesheet = files::resolve(root, option);
        if !stylesheet.exists() && !can_create {
            return Err(Error::new(format!("{option} doesn't exist in {}.", root.display())));
        }
        return Ok(stylesheet);
    }
    let config = read_json(&root.join("components.json"))?;
    let configured =
        config.as_ref().and_then(|c| c["tailwind"]["css"].as_str()).filter(|css| !css.is_empty());
    if let Some(css) = configured {
        let stylesheet = files::resolve(root, css);
        if !stylesheet.exists() {
            return Err(Error::new(format!("components.json points to {css}, but that file doesn't exist.")));
        }
        return Ok(stylesheet);
    }

    let mut found: Vec<PathBuf> =
        STYLESHEETS.iter().map(|path| files::resolve(root, path)).filter(|path| path.exists()).collect();
    // Several stylesheets: the one that brings in Tailwind is the main one.
    let main = found
        .iter()
        .position(|path| !can_create && files::read(path).is_ok_and(|css| imports_tailwind(&css)))
        .unwrap_or(0);
    if main < found.len() {
        return Ok(found.swap_remove(main));
    }
    let hint = if can_create {
        "Say where the theme should go, and import that file after the kit's own CSS: --css src/theme.css"
            .into()
    } else {
        format!("Run {NAME} from your project folder, or point to the file with --css <file>.")
    };
    Err(Error::new(format!("Couldn't find your stylesheet in {}.\n{hint}", root.display())))
}

/// shadcn's button variants, through components.json's `aliases.ui` or the usual folders.
fn find_button(root: &Path) -> Option<PathBuf> {
    let config = read_json(&root.join("components.json")).ok().flatten();
    let mut folders = Vec::new();
    if let Some(ui) = config.as_ref().and_then(|c| c["aliases"]["ui"].as_str()) {
        if let Some(path) = ui.strip_prefix("$lib/") {
            folders.push(format!("src/lib/{path}"));
        } else {
            let path = re!(r"^[@~#]/").replace(ui, "");
            folders.extend([path.to_string(), format!("src/{path}")]);
        }
    }
    folders.extend(["components/ui".into(), "src/components/ui".into(), "src/lib/components/ui".into()]);
    folders
        .into_iter()
        .flat_map(|f| {
            let folder = root.join(f);
            // Svelte's index.ts is a barrel; its size variants live in the component.
            ["button.tsx", "button/button.svelte", "button/index.ts"].map(|file| folder.join(file))
        })
        .find(|path| path.is_file())
}

pub(crate) fn dependencies_of(package: &serde_json::Value) -> HashSet<String> {
    ["dependencies", "devDependencies"]
        .iter()
        .filter_map(|key| package[*key].as_object())
        .flat_map(|group| group.keys().cloned())
        .collect()
}

fn read_dependencies(root: &Path) -> HashSet<String> {
    let package = read_json(&root.join("package.json")).ok().flatten();
    package.map(|p| dependencies_of(&p)).unwrap_or_default()
}
