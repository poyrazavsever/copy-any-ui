//! Applying a design to a project.

use crate::components::{Plan, map_components, read_button_sizes, render_component_css};
use crate::error::{Error, Result};
use crate::fonts::scale::{TypeScale, map_type_scale, render_type_scale_css};
use crate::fonts::{FontPlan, Loader, map_fonts, render_font_css};
use crate::lint::Severity;
use crate::load::{Source, load_design};
use crate::motion::{MotionTheme, map_motion, render_motion_css};
use crate::project::{Project, find_project};
use crate::stylesheet::{ThemeCss, write_theme};
use crate::theme::kits::{KitId, detect_dark_mode, render_kit_css};
use crate::theme::native::{self, NativeInput, native_packages, render_native};
use crate::theme::{Theme, map_theme};
use crate::{NAME, ResolvedDesign, files, history, resolve_design};
use std::path::Path;

#[derive(Default)]
pub struct ApplyOptions<'a> {
    /// The UI kit to dress; worked out from the project when left out.
    pub kit: Option<KitId>,
    /// The stylesheet (or, for React Native, the theme file) to write to, relative to the project.
    pub css: Option<&'a str>,
    /// Whether dark mode follows the system setting, instead of what the project does.
    pub dark_follows_system: Option<bool>,
    /// By default fonts are self-hosted, or loaded from Google Fonts where there is no
    /// package.json to install them into.
    pub fonts: Option<Loader>,
    /// Compute everything without touching a file.
    pub dry_run: bool,
}

pub struct Applied {
    pub design: ResolvedDesign,
    pub project: Project,
    /// Stylesheet path relative to the project root.
    pub file: String,
    pub before: String,
    pub after: String,
    pub written: bool,
    pub theme: Theme,
    pub motion: MotionTheme,
    pub fonts: FontPlan,
    pub type_scale: TypeScale,
    pub components: Plan,
    pub font_loader: Loader,
    /// Fontsource packages the design needs that package.json doesn't have yet.
    pub missing_packages: Vec<String>,
    /// A second file the theme needs, relative to the project root.
    pub extra: Option<String>,
}

pub fn apply(input: &str, cwd: &Path, options: &ApplyOptions) -> Result<Applied> {
    let project = find_project(cwd, options.kit, options.css)?;
    let kit = project.kit;
    let (source, content) = load_design(input, cwd)?;
    let file = if let Source::File(path) = &source { Some(path.as_path()) } else { None };
    let design = resolve_design(&content, file);
    let name = design.name().unwrap_or(input).to_string();
    if !design.valid() {
        let findings = design.findings.into_iter().filter(|f| f.severity == Severity::Error).collect();
        return Err(Error::InvalidDesign { name, findings });
    }

    let theme = map_theme(&design.system);
    let motion = map_motion(&design);
    let fonts = map_fonts(&design);
    let type_scale = map_type_scale(&design);
    let components = map_components(&design);

    let packages = match kit {
        _ if kit.is_module() => native_packages(&fonts),
        // The classes carry the colours; which fonts an app loads is up to its own layout.
        KitId::Nativewind => Vec::new(),
        _ => render_font_css(&fonts, Loader::Fontsource, true).packages,
    };
    let missing_packages =
        packages.into_iter().filter(|package| !project.dependencies.contains(package)).collect();
    let font_loader = options.fonts.unwrap_or_else(|| {
        if kit.is_module() && project.dependencies.contains("expo") {
            Loader::Expo
        } else if kit.is_native() {
            Loader::None
        } else if project.root.join("package.json").exists() {
            Loader::Fontsource
        } else {
            Loader::Google
        }
    });
    if kit.is_native() != (font_loader == Loader::Expo) && font_loader != Loader::None {
        return Err(Error::new("A React Native app takes --fonts expo or none, and only it takes expo."));
    }
    if kit.is_module() && options.dark_follows_system.is_some() {
        return Err(Error::new(
            "--dark is for stylesheets. A React Native theme follows the phone's setting.",
        ));
    }
    let font_css = render_font_css(&fonts, font_loader, kit.tailwind());

    let is_new = !project.stylesheet.exists();
    let before = if is_new { String::new() } else { files::read(&project.stylesheet)? };
    let mut dark = detect_dark_mode(kit, &before);
    let mut extra = None;
    if kit == KitId::Nativewind {
        let names =
            ["tailwind.config.js", "tailwind.config.ts", "tailwind.config.cjs", "tailwind.config.mjs"];
        let config = names.iter().find_map(|name| files::read(&project.root.join(name)).ok());
        let config = config.unwrap_or_default();
        dark.media = !re!(r#"darkMode\s*:\s*\[?\s*["'](class|selector)"#).is_match(&config);
        // An app set up like shadcn/ui already names these colours in its config.
        if !config.contains("var(--background)") {
            extra = Some(native::NATIVEWIND_PRESET_FILE.to_string());
        }
    }
    dark.media = options.dark_follows_system.unwrap_or(dark.media);
    if kit.is_module() && !before.is_empty() && !before.contains(&format!("generated by {NAME}")) {
        return Err(Error::new(format!(
            "{} is there already and {NAME} didn't write it. Choose another file with --css <file>.",
            project.stylesheet.display()
        )));
    }
    let kit_css = render_kit_css(&theme, kit, &dark);

    let mut parts = vec![kit_css.css, render_motion_css(&motion, kit.tailwind()), font_css.css];
    // The type scale retunes Tailwind's text sizes; component rules aim at shadcn/ui's data-slot.
    if kit.tailwind() {
        parts.push(render_type_scale_css(&type_scale));
    }
    if kit == KitId::Nativewind {
        parts.truncate(1);
    }
    if kit == KitId::Shadcn {
        let button = project.button.as_ref().map(|path| files::read(path)).transpose()?;
        let sizes = button.and_then(|source| read_button_sizes(&source));
        parts.push(render_component_css(&components, sizes.as_ref()));
    }
    parts.retain(|part| !part.is_empty());
    let after = if kit.is_module() {
        let typescript = project.stylesheet.extension().is_some_and(|e| e == "ts" || e == "tsx");
        render_native(&NativeInput {
            theme: &theme,
            motion: &motion,
            fonts: &fonts,
            components: &components,
            design: &design,
            kit,
            loader: font_loader,
            typescript,
        })
    } else {
        write_theme(
            &before,
            &ThemeCss {
                imports: font_css.imports,
                css: parts.join("\n"),
                variables: kit_css.variables,
                theme_variables: kit_css.theme_variables,
            },
        )
    };

    let written = !options.dry_run && after != before;
    if written {
        if is_new {
            files::write(&project.stylesheet, "")?;
        }
        history::backup(&project.root, &project.stylesheet, &name)?;
        files::write(&project.stylesheet, &after)?;
    }
    if let Some(file) = extra.as_ref().filter(|_| !options.dry_run) {
        files::write(&project.root.join(file), native::NATIVEWIND_PRESET)?;
    }

    Ok(Applied {
        file: files::relative(&project.root, &project.stylesheet),
        design,
        project,
        before,
        after,
        written,
        theme,
        motion,
        fonts,
        type_scale,
        components,
        font_loader,
        missing_packages,
        extra,
    })
}
