//! What the terminal says after `apply` and `lint`.

use crate::apply::Applied;
use crate::components::Kind;
use crate::fonts::{Choice, Loader, Match};
use crate::install::install_command;
use crate::js::num;
use crate::lint::{Finding, Severity};
use crate::term::{bold, dim, green, red, yellow};
use crate::theme::Mode;
use crate::theme::kits::KitId;
use crate::theme::native::TOUCH;
use crate::{NAME, ResolvedDesign};

fn plural(n: usize, word: &str) -> String {
    format!("{n} {word}{}", if n == 1 { "" } else { "s" })
}

/// The report of an apply. `installing` when the missing font packages are about to be installed.
pub fn summarize(r: &Applied, dry_run: bool, installing: bool) -> String {
    let name = bold(r.design.name().unwrap_or("the design"));
    let file = bold(&r.file);
    let kit = r.project.kit;
    let mut lines = vec![match (dry_run, r.after != r.before) {
        (true, true) => format!("Would apply {name} to {file}"),
        (true, false) => format!("{file} already wears {name}. Nothing would change."),
        (false, true) => format!("{} Applied {name} to {file}", green("✓")),
        (false, false) => format!("{} {file} already wears {name}. Nothing to change.", green("✓")),
    }];
    let mut row = |label: &str, text: String| lines.push(format!("  {}  {text}", dim(format!("{label:7}"))));

    row("For", kit.label().into());
    let repairs = &r.design.repairs;
    if !repairs.is_empty() {
        let mut kinds: Vec<String> = Vec::new();
        for repair in repairs {
            let kind = re!(r"^[0-9A-Za-z_.-]+: ").replace(&repair.message, "").into_owned();
            if !kinds.contains(&kind) {
                kinds.push(kind);
            }
        }
        let what = plural(repairs.len(), "small mistake");
        row("File", format!("fixed {what} {}", dim(format!("({})", kinds.join(", ")))));
    }

    let adjusted = r.theme.adjusted();
    let contrast =
        if adjusted == 0 { "all pairs readable".into() } else { format!("{adjusted} adjusted for contrast") };
    row("Colours", format!("light and dark · radius {} · {contrast}", r.theme.radius.css()));
    if adjusted > 0 {
        let modes: Vec<String> = Mode::BOTH
            .iter()
            .filter_map(|mode| {
                let names: Vec<&str> = r.theme.mode(*mode).adjusted().map(|(name, ..)| name).collect();
                (!names.is_empty()).then(|| format!("{}: {}", mode.name(), names.join(", ")))
            })
            .collect();
        row("", dim(modes.join(" · ")));
    }
    if kit != KitId::Nativewind {
        row("Motion", format!("{} {}", r.motion.preset.name(), dim(format!("({})", r.motion.reason))));
    }

    let mut fonts = vec![font(&r.fonts.sans)];
    if r.fonts.heading.family() != r.fonts.sans.family() {
        fonts.push(format!("headings {}", font(&r.fonts.heading)));
    }
    if r.fonts.mono.font.is_some() {
        fonts.push(format!("code {}", font(&r.fonts.mono)));
    }
    if r.font_loader == Loader::Expo {
        // Only Google's fonts come as files a phone can load.
        for choice in [&r.fonts.sans, &r.fonts.heading, &r.fonts.mono] {
            if let Some(font) = choice.font.filter(|font| !font.google)
                && !fonts.iter().any(|text| text.contains("system font instead"))
            {
                fonts.push(format!("system font instead of {}, which isn't on Google Fonts", font.family));
            }
        }
    }
    let loader = match r.font_loader {
        Loader::Fontsource => "self-hosted",
        Loader::Google => "Google Fonts",
        Loader::Expo => "bundled with the app",
        Loader::None => "not loaded",
    };
    row("Fonts", format!("{} {}", fonts.join(" · "), dim(format!("· {loader}"))));
    if let Some(text) = type_line(r).filter(|_| kit.tailwind()) {
        row("Type", text);
    }
    if let Some(text) = parts_line(r).filter(|_| kit == KitId::Shadcn || kit.is_module()) {
        row("Parts", text);
    }

    if let Some(note) = kit.note() {
        lines.push(format!("\n  {note}"));
    }
    if kit.is_module() {
        lines.push(format!(
            "\n  Use it:  const {{ colors, text, parts }} = useTheme();  {}",
            dim(format!("from {}", r.file))
        ));
        if r.after.contains("@expo-google-fonts") {
            lines.push(
                "  Fonts:   const [ready] = useFonts(fontFiles);  in the root layout, from expo-font".into(),
            );
        }
    }
    if let Some(extra) = &r.extra {
        lines.push(format!(
            "\n  Add the colour names to tailwind.config.js:\n  presets: [require(\"nativewind/preset\"), require(\"./{extra}\")]"
        ));
    }
    if !kit.tailwind() && !kit.is_native() && kit != KitId::Css && r.before.is_empty() {
        lines.push(format!("\n  Import {file} after {}'s own CSS.", kit.label()));
    }
    if !r.missing_packages.is_empty() {
        let command = bold(install_command(&r.project.root, &r.missing_packages));
        match r.font_loader {
            Loader::Google => lines.push(format!(
                "\n  To self-host the fonts instead: {command}\n  then run {NAME} apply again."
            )),
            Loader::Fontsource | Loader::Expo if dry_run => {
                lines.push(format!("\n  Would install the fonts: {command}"))
            }
            Loader::Fontsource | Loader::Expo if !installing => {
                lines.push(format!("\n  Install the fonts before you build: {command}"));
            }
            _ => {}
        }
    }
    lines.join("\n")
}

fn font(choice: &Choice) -> String {
    match (choice.family(), choice.matched) {
        (None, _) => "system font".into(),
        (Some(family), Match::Exact) => family.into(),
        (Some(family), _) => {
            format!("{family} {}", dim(format!("(for {})", choice.requested.as_deref().unwrap_or_default())))
        }
    }
}

/// "body 17px · headings 700, -0.02em"
fn type_line(r: &Applied) -> Option<String> {
    let mut parts = Vec::new();
    if let Some(size) = r.type_scale.get("base").and_then(|s| s.size) {
        parts.push(format!("body {}px", num(size * 16.0)));
    }
    let heading = r.type_scale.values().find(|s| s.inherited || s.weight.is_some() && s.size.is_some());
    if let Some(s) = heading {
        let traits: Vec<String> = s.weight.map(num).into_iter().chain(s.letter_spacing.clone()).collect();
        if !traits.is_empty() {
            parts.push(format!("headings {}", traits.join(", ")));
        }
    }
    (!parts.is_empty()).then(|| parts.join(" · "))
}

/// "buttons 44px, pill · cards shadow, no border · inputs 44px"
fn parts_line(r: &Applied) -> Option<String> {
    let module = r.project.kit.is_module();
    let part = |(kind, s): &(Kind, crate::components::Style)| {
        let label = match kind {
            Kind::Button => "buttons",
            Kind::Input => "inputs",
            Kind::Card => "cards",
            Kind::Badge => "badges",
        };
        let traits: Vec<String> = [
            s.height.map(|h| format!("{}px", num(if module { h.max(TOUCH) } else { h }))),
            (s.radius.as_deref() == Some("9999px")).then(|| "pill".into()),
            s.shadow.as_ref().map(|shadow| if shadow == "none" { "flat" } else { "shadow" }.into()),
            s.border_width
                .map(|w| if w == 0.0 { "no border".into() } else { format!("{}px border", num(w)) }),
            s.padding
                .as_ref()
                .filter(|_| *kind == Kind::Card)
                .map(|p| format!("padding {}", p.split(' ').next().unwrap_or(p))),
        ]
        .into_iter()
        .flatten()
        .collect();
        (!traits.is_empty()).then(|| format!("{label} {}", traits.join(", ")))
    };
    let parts: Vec<String> = r.components.iter().filter_map(part).collect();
    (!parts.is_empty()).then(|| parts.join(" · "))
}

/// The report of a lint: errors first, each with the token it is about.
pub fn format_lint(design: &ResolvedDesign, label: &str) -> String {
    let name = match design.name() {
        Some(name) => format!("{name} {}", dim(format!("({label})"))),
        None => label.into(),
    };
    let counts = format!(
        "{}, {}",
        plural(design.count(Severity::Error), "error"),
        plural(design.count(Severity::Warning), "warning")
    );
    let mut lines = vec![if design.valid() {
        format!("{} {} can be applied · {counts}", green("✓"), bold(name))
    } else {
        format!("{} {} can't be applied yet · {counts}", red("✗"), bold(name))
    }];
    for (severity, mark) in
        [(Severity::Error, red("✗")), (Severity::Warning, yellow("!")), (Severity::Info, dim("·"))]
    {
        let group = design.findings.iter().filter(|f| f.severity == severity);
        let group: Vec<String> = group.map(|f| format!("  {mark} {}", finding(f))).collect();
        if !group.is_empty() {
            lines.push(String::new());
            lines.extend(group);
        }
    }
    let fixed = |message: &str| dim(format!("fixed before reading: {message}"));
    lines.extend(design.repairs.iter().map(|r| format!("  {} {}", dim("·"), fixed(&r.message))));
    lines.join("\n")
}

pub(crate) fn finding(f: &Finding) -> String {
    let message = f.message.lines().next().unwrap_or_default().trim();
    match &f.path {
        Some(path) => format!("{}  {message}", dim(path)),
        None => message.into(),
    }
}
