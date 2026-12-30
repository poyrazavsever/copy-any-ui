//! The UI kits a design can dress. A design is resolved to one set of readable roles
//! (background, primary, border…); each kit here says which of its own variables carry them.

use super::native::hsl_channels;
use super::{COLOR_VARS, Mode, ModeTheme, Theme};
use crate::NAME;
use crate::color::{BLACK, Oklch, WHITE, best_text, contrast, ensure_contrast, mix, to_css, to_rgb};
use crate::js::{num, round_to};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum KitId {
    Shadcn,
    Tailwind,
    Daisyui,
    Heroui,
    NuxtUi,
    RadixThemes,
    Mantine,
    Mui,
    Chakra,
    Bootstrap,
    Css,
    Nativewind,
    Paper,
    ReactNative,
}

impl KitId {
    pub const ALL: [KitId; 14] = [
        KitId::Shadcn,
        KitId::Tailwind,
        KitId::Daisyui,
        KitId::Heroui,
        KitId::NuxtUi,
        KitId::RadixThemes,
        KitId::Mantine,
        KitId::Mui,
        KitId::Chakra,
        KitId::Bootstrap,
        KitId::Css,
        KitId::Nativewind,
        KitId::Paper,
        KitId::ReactNative,
    ];

    /// What `--for` takes.
    pub fn id(self) -> &'static str {
        match self {
            KitId::Shadcn => "shadcn",
            KitId::Tailwind => "tailwind",
            KitId::Daisyui => "daisyui",
            KitId::Heroui => "heroui",
            KitId::NuxtUi => "nuxt-ui",
            KitId::RadixThemes => "radix-themes",
            KitId::Mantine => "mantine",
            KitId::Mui => "mui",
            KitId::Chakra => "chakra",
            KitId::Bootstrap => "bootstrap",
            KitId::Css => "css",
            KitId::Nativewind => "nativewind",
            KitId::Paper => "react-native-paper",
            KitId::ReactNative => "react-native",
        }
    }

    pub fn parse(id: &str) -> Option<KitId> {
        Self::ALL.into_iter().find(|kit| kit.id() == id)
    }

    pub fn label(self) -> &'static str {
        match self {
            KitId::Shadcn => "shadcn/ui",
            KitId::Tailwind => "Tailwind CSS",
            KitId::Daisyui => "daisyUI",
            KitId::Heroui => "HeroUI",
            KitId::NuxtUi => "Nuxt UI",
            KitId::RadixThemes => "Radix Themes",
            KitId::Mantine => "Mantine",
            KitId::Mui => "MUI",
            KitId::Chakra => "Chakra UI",
            KitId::Bootstrap => "Bootstrap",
            KitId::Css => "plain CSS",
            KitId::Nativewind => "NativeWind",
            KitId::Paper => "React Native Paper",
            KitId::ReactNative => "React Native",
        }
    }

    /// Whether the kit's stylesheet is a Tailwind CSS v4 one.
    pub fn tailwind(self) -> bool {
        matches!(self, KitId::Shadcn | KitId::Tailwind | KitId::Daisyui | KitId::Heroui | KitId::NuxtUi)
    }

    /// Whether the theme is a module of its own instead of part of a stylesheet.
    pub fn is_module(self) -> bool {
        matches!(self, KitId::Paper | KitId::ReactNative)
    }

    /// Whether the kit is for phone apps.
    pub fn is_native(self) -> bool {
        self.is_module() || self == KitId::Nativewind
    }

    /// Any of these packages means the project uses the kit.
    pub fn packages(self) -> &'static [&'static str] {
        match self {
            KitId::Shadcn | KitId::Tailwind | KitId::Css => &[],
            KitId::Daisyui => &["daisyui"],
            KitId::Heroui => &["@heroui/react", "@heroui/styles"],
            KitId::NuxtUi => &["@nuxt/ui"],
            KitId::RadixThemes => &["@radix-ui/themes"],
            KitId::Mantine => &["@mantine/core"],
            KitId::Mui => &["@mui/material"],
            KitId::Chakra => &["@chakra-ui/react"],
            KitId::Bootstrap => &["bootstrap", "react-bootstrap", "bootstrap-vue-next"],
            KitId::Nativewind => &["nativewind"],
            KitId::Paper => &["react-native-paper"],
            KitId::ReactNative => &["react-native", "expo"],
        }
    }

    /// Something the user has to know for the theme to show.
    pub fn note(self) -> Option<&'static str> {
        match self {
            KitId::Mantine => Some(
                "copy-any-ui colours Mantine's default primaryColor, blue. Leave primaryColor unset in your theme.",
            ),
            KitId::Mui => Some(
                "MUI reads the theme from CSS variables, so turn them on: createTheme({ cssVariables: true }).",
            ),
            _ => None,
        }
    }
}

/// How the app switches to dark mode.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct DarkMode {
    /// Follow the system setting (`prefers-color-scheme`), unless the page picks a mode itself.
    pub media: bool,
    /// Extra selectors that mean dark, on top of the kit's own.
    pub selectors: Option<Vec<String>>,
}

#[derive(Debug)]
pub struct KitCss {
    pub css: String,
    /// Custom properties to take out of the stylesheet's own `:root` and `.dark` (without `--`).
    pub variables: Vec<String>,
    /// The same for its own `@theme` blocks.
    pub theme_variables: Vec<String>,
}

type Vars = Vec<(String, String)>;

/// Variables from `"name" => value` pairs.
macro_rules! vars {
    ($($name:expr => $value:expr),* $(,)?) => {
        vec![$((String::from($name), String::from($value))),*]
    };
}

/// Render a theme for a UI kit.
pub fn render_kit_css(theme: &Theme, kit: KitId, dark: &DarkMode) -> KitCss {
    let title =
        theme.name.as_ref().map_or("a DESIGN.md".into(), |name| format!("\"{}\"", name.replace("*/", "")));
    let head =
        format!("generated by {NAME} from {title}. Change the DESIGN.md and run {NAME} apply again. */");
    let mut variables: Vec<String> = Vec::new();
    let mut theme_variables: Vec<String> = Vec::new();
    let roles = || COLOR_VARS.iter().map(|v| v.to_string()).chain(["radius".to_string()]).collect();

    let css = match kit {
        KitId::Shadcn => {
            let colors = |mode: &ModeTheme| -> Vars {
                COLOR_VARS.iter().map(|v| (format!("--{v}"), mode.css(v).to_string())).collect()
            };
            let mut light = vars!["--radius" => theme.radius.css()];
            light.extend(colors(&theme.light));
            let css = [block(":root", &light), block(".dark", colors(&theme.dark))].join("\n\n");
            return KitCss { css: format!("/* Theme {head}\n{css}\n"), variables: roles(), theme_variables };
        }
        KitId::Tailwind => {
            variables = roles();
            let (css, names) = tailwind(theme, dark);
            theme_variables = names;
            css
        }
        KitId::Css => {
            variables = roles();
            plain_css(theme, dark)
        }
        KitId::Daisyui => daisyui(theme, dark),
        KitId::Heroui => {
            variables = ["background", "foreground", "accent", "accent-foreground", "radius"]
                .map(String::from)
                .into();
            heroui(theme)
        }
        KitId::NuxtUi => nuxt_ui(theme),
        KitId::RadixThemes => radix_themes(theme),
        KitId::Mantine => mantine(theme),
        KitId::Mui => mui(theme, dark),
        KitId::Chakra => chakra(theme),
        KitId::Bootstrap => bootstrap(theme),
        KitId::Nativewind => {
            variables = roles();
            nativewind(theme, dark)
        }
        // These get a module instead: see `native::render_native`.
        KitId::Paper | KitId::ReactNative => Vec::new(),
    };
    let css = format!("/* {} theme {head}\n{}\n", kit.label(), css.join("\n\n"));
    KitCss { css, variables, theme_variables }
}

/// A kit's dark mode, read from the stylesheet it's set up in.
pub fn detect_dark_mode(kit: KitId, stylesheet: &str) -> DarkMode {
    let css = re!(r"(?s)/\*.*?\*/").replace_all(stylesheet, "");
    let media = |media| DarkMode { media, selectors: None };
    match kit {
        KitId::Tailwind => {
            let Some(custom) = re!(r"@custom-variant\s+dark\b([^;{]*)").captures(&css) else {
                return media(true);
            };
            let mut selectors: Vec<String> = Vec::new();
            let dark = re!(r#"\.[0-9A-Za-z_-]*dark[0-9A-Za-z_-]*|\[[0-9A-Za-z_-]+\s*[~*^$|]?=\s*[^\]]+\]"#);
            for found in dark.find_iter(&custom[1]).map(|m| m.as_str().to_string()) {
                if !selectors.contains(&found) {
                    selectors.push(found);
                }
            }
            DarkMode { media: false, selectors: Some(selectors) }
        }
        KitId::Daisyui => {
            let themes = re!(r#"@plugin\s+["']daisyui["']\s*\{[^}]*?\bthemes\s*:\s*([^;}]+)"#).captures(&css);
            // With no themes listed daisyUI ships light and dark, and follows the system setting.
            let Some(themes) = themes else { return media(true) };
            match re!(r"([0-9A-Za-z_-]+)\s+--prefersdark").captures(&themes[1]) {
                Some(name) if &name[1] == "dark" => DarkMode { media: true, selectors: Some(vec![]) },
                Some(name) => {
                    DarkMode { media: true, selectors: Some(vec![format!("[data-theme=\"{}\"]", &name[1])]) }
                }
                None => media(false),
            }
        }
        _ => media(kit == KitId::Css),
    }
}

fn block(selector: &str, vars: impl AsRef<[(String, String)]>) -> String {
    let lines: Vec<String> =
        vars.as_ref().iter().map(|(name, value)| format!("  {name}: {value};")).collect();
    format!("{selector} {{\n{}\n}}", lines.join("\n"))
}

#[derive(Default)]
struct Selectors<'a> {
    light: &'a [&'a str],
    dark: &'a [&'a str],
    /// Selector for dark under `prefers-color-scheme`; none for apps that switch by class.
    media: Option<&'a str>,
}

/// The theme in both modes; `shared` goes in the light block, which holds for both.
fn modes(theme: &Theme, at: Selectors, shared: Vars, vars: impl Fn(Mode, &ModeTheme) -> Vars) -> Vec<String> {
    let mut light = shared;
    light.extend(vars(Mode::Light, &theme.light));
    let dark = vars(Mode::Dark, &theme.dark);
    let mut out = vec![block(&at.light.join(",\n"), &light)];
    if let Some(selector) = at.media {
        let inside = block(selector, &dark).replace('\n', "\n  ");
        out.push(format!("@media (prefers-color-scheme: dark) {{\n  {inside}\n}}"));
    }
    if !at.dark.is_empty() {
        out.push(block(&at.dark.join(",\n"), &dark));
    }
    out
}

/// A surface and the text on it.
fn pair(t: &ModeTheme, role: &str, surface: &str, text: &str) -> Vars {
    vars![surface => t.css(role), text => t.css(&format!("{role}-foreground"))]
}

/// Black or white, whichever reads better.
fn on(color: Oklch) -> Oklch {
    best_text(color, &[WHITE, BLACK])
}

fn faded(color: Oklch, alpha: f64) -> String {
    to_css(color.with_alpha(alpha))
}

/// The base radius times `n`.
fn size(theme: &Theme, n: f64) -> String {
    format!("{}rem", num(round_to(theme.radius.rem * n, 4)))
}

/// Buttons and fields sit 2px inside the base radius, as in shadcn/ui.
fn inner(theme: &Theme) -> String {
    format!("{}rem", num(round_to((theme.radius.rem - 0.125).max(0.0), 4)))
}

/// sRGB bytes, for kits that build translucent colours from raw channels.
fn channels(color: Oklch, between: &str) -> String {
    to_rgb(color).map(|v| v.to_string()).join(between)
}

fn role_vars(mode: Mode, t: &ModeTheme) -> Vars {
    let mut out = vars!["color-scheme" => mode.name()];
    out.extend(COLOR_VARS.iter().map(|v| (format!("--{v}"), t.css(v).to_string())));
    out
}

fn page_body() -> String {
    block(
        "html body",
        vars![
            "background-color" => "var(--background)",
            "color" => "var(--foreground)",
            "font-family" => "var(--font-sans)",
        ],
    )
}

fn tailwind(theme: &Theme, dark: &DarkMode) -> (Vec<String>, Vec<String>) {
    let mut mapped: Vars =
        COLOR_VARS.iter().map(|v| (format!("--color-{v}"), format!("var(--{v})"))).collect();
    mapped.extend(vars![
        "--radius-sm" => "calc(var(--radius) - 4px)",
        "--radius-md" => "calc(var(--radius) - 2px)",
        "--radius-lg" => "var(--radius)",
        "--radius-xl" => "calc(var(--radius) + 4px)",
    ]);
    let selectors: Vec<String> = match &dark.selectors {
        Some(selectors) => selectors.clone(),
        None if dark.media => Vec::new(),
        None => vec![".dark".into()],
    };
    let selectors: Vec<String> = selectors.into_iter().flat_map(|s| [format!("html{s}"), s]).collect();
    let selectors: Vec<&str> = selectors.iter().map(String::as_str).collect();
    let at = Selectors { light: &["html:root"], dark: &selectors, media: dark.media.then_some("html:root") };
    let mut css = modes(theme, at, vars!["--radius" => theme.radius.css()], role_vars);
    css.push(block("@theme inline", &mapped));
    css.push("@layer base {\n  * {\n    border-color: var(--border);\n  }\n}".into());
    css.push(page_body());
    let names = mapped.iter().map(|(name, _)| name[2..].to_string());
    (css, names.chain(["font-sans", "font-heading", "font-mono"].map(String::from)).collect())
}

fn plain_css(theme: &Theme, dark: &DarkMode) -> Vec<String> {
    let at = Selectors {
        light: &["html:root", "[data-theme=\"light\"]"],
        dark: &["html.dark", ".dark", "html[data-theme=\"dark\"]", "[data-theme=\"dark\"]"],
        media: dark.media.then_some("html:root:not(.light):not([data-theme=\"light\"])"),
    };
    let mut css = modes(theme, at, vars!["--radius" => theme.radius.css()], role_vars);
    css.push(page_body());
    css
}

/// NativeWind 4 is on Tailwind CSS v3, whose apps keep their colours as bare HSL channels.
fn nativewind(theme: &Theme, dark: &DarkMode) -> Vec<String> {
    let at = Selectors {
        light: &[":root"],
        dark: if dark.media { &[] } else { &[".dark:root"] },
        media: dark.media.then_some(":root"),
    };
    let radius = format!("{}px", num(round_to(theme.radius.rem * 16.0, 2)));
    modes(theme, at, vars!["--radius" => radius], |_, t| {
        let mut out: Vars = COLOR_VARS.iter().map(|v| (format!("--{v}"), hsl_channels(t.color(v)))).collect();
        out.extend(vars!["--destructive-foreground" => hsl_channels(on(t.color("destructive")))]);
        out
    })
}

fn daisyui(theme: &Theme, dark: &DarkMode) -> Vec<String> {
    let picked = |name: &str| format!(":root:has(input.theme-controller[value=\"{name}\"]:checked)");
    let mut selectors =
        vec!["html[data-theme=\"dark\"]".to_string(), "[data-theme=\"dark\"]".into(), picked("dark")];
    for selector in dark.selectors.iter().flatten() {
        selectors.push(selector.clone());
        if let Some(name) = re!(r#""([0-9A-Za-z_-]+)""#).captures(selector) {
            selectors.extend([format!("html{selector}"), picked(&name[1])]);
        }
    }
    let selectors: Vec<&str> = selectors.iter().map(String::as_str).collect();
    let at = Selectors {
        light: &[":root", "[data-theme=\"light\"]", &picked("light")],
        dark: &selectors,
        media: dark.media.then_some(":root:not([data-theme], :has(input.theme-controller:checked))"),
    };
    let shared = vars![
        "--radius-field" => inner(theme),
        "--radius-selector" => inner(theme),
        "--radius-box" => theme.radius.css(),
    ];
    modes(theme, at, shared, |mode, t| {
        let mut out = vars![
            "color-scheme" => mode.name(),
            "--color-base-100" => t.css("background"),
            "--color-base-200" => t.css("muted"),
            "--color-base-300" => t.css("border"),
            "--color-base-content" => t.css("foreground"),
        ];
        out.extend(pair(t, "primary", "--color-primary", "--color-primary-content"));
        out.extend(pair(t, "secondary", "--color-secondary", "--color-secondary-content"));
        out.extend(pair(t, "accent", "--color-accent", "--color-accent-content"));
        out.extend(vars![
            "--color-neutral" => t.css("foreground"),
            "--color-neutral-content" => t.css("background"),
            "--color-error" => t.css("destructive"),
            "--color-error-content" => to_css(on(t.color("destructive"))),
        ]);
        out
    })
}

fn heroui(theme: &Theme) -> Vec<String> {
    let at = Selectors {
        light: &[":root", ".light", "[data-theme=\"light\"]"],
        dark: &["html.dark", ".dark", "html[data-theme=\"dark\"]", "[data-theme=\"dark\"]"],
        media: None,
    };
    let shared = vars![
        // HeroUI rounds its cards at three times --radius.
        "--radius" => size(theme, 0.5),
        "--field-radius" => inner(theme),
        "--field-border-width" => "1px",
    ];
    modes(theme, at, shared, |mode, t| {
        let mut out = vars![
            "color-scheme" => mode.name(),
            "--background" => t.css("background"),
            "--foreground" => t.css("foreground"),
        ];
        out.extend(pair(t, "card", "--surface", "--surface-foreground"));
        out.extend(pair(t, "secondary", "--surface-secondary", "--surface-secondary-foreground"));
        out.extend(pair(t, "accent", "--surface-tertiary", "--surface-tertiary-foreground"));
        out.extend(pair(t, "popover", "--overlay", "--overlay-foreground"));
        out.extend(vars!["--muted" => t.css("muted-foreground")]);
        out.extend(pair(t, "secondary", "--default", "--default-foreground"));
        out.extend(pair(t, "primary", "--accent", "--accent-foreground"));
        out.extend(vars![
            "--danger" => t.css("destructive"),
            "--danger-foreground" => to_css(on(t.color("destructive"))),
        ]);
        out.extend(pair(t, "card", "--field-background", "--field-foreground"));
        out.extend(vars![
            "--field-placeholder" => t.css("muted-foreground"),
            "--field-border" => t.css("input"),
            "--segment" => t.css("background"),
            "--segment-foreground" => t.css("foreground"),
            "--border" => t.css("border"),
            "--separator" => t.css("border"),
            "--focus" => t.css("ring"),
        ]);
        out
    })
}

fn nuxt_ui(theme: &Theme) -> Vec<String> {
    let at = Selectors { light: &[":root", ".light"], dark: &["html.dark", ".dark"], media: None };
    // Its steps are multiples: rounded-md, on buttons and fields, is 1.5 times --ui-radius.
    let shared = vars!["--ui-radius" => format!("calc({} / 1.5)", inner(theme))];
    modes(theme, at, shared, |_, t| {
        // Nuxt UI has one inverted text colour for primary and neutral buttons alike. Use the
        // design's own when it reads on both; otherwise move the primary until the page colour does.
        let own = t.color("primary-foreground");
        let inverted = if contrast(own, t.color("foreground")) >= 4.5 { own } else { t.color("background") };
        let primary = ensure_contrast(t.color("primary"), inverted, 4.5);
        let mut out = vars![
            "--ui-primary" => to_css(primary),
            "--ui-error" => t.css("destructive"),
            "--ui-bg" => t.css("background"),
            "--ui-bg-muted" => t.css("muted"),
            "--ui-bg-elevated" => t.css("secondary"),
            "--ui-bg-accented" => t.css("accent"),
            "--ui-bg-inverted" => t.css("foreground"),
            "--ui-text" => t.css("foreground"),
            "--ui-text-highlighted" => t.css("foreground"),
            "--ui-text-toned" => t.css("secondary-foreground"),
            "--ui-text-muted" => t.css("muted-foreground"),
            "--ui-text-dimmed" => t.css("muted-foreground"),
            "--ui-text-inverted" => to_css(inverted),
            "--ui-border" => t.css("border"),
            "--ui-border-muted" => t.css("border"),
            "--ui-border-accented" => t.css("input"),
            "--ui-border-inverted" => t.css("foreground"),
        ];
        out.extend(super::CHARTS.iter().map(|name| (format!("--ui-{name}"), t.css(name).to_string())));
        out
    })
}

fn radix_themes(theme: &Theme) -> Vec<String> {
    let at = Selectors {
        light: &[".radix-themes.radix-themes"],
        dark: &[
            ":is(.dark, .dark-theme) .radix-themes.radix-themes:not(.light, .light-theme)",
            ".radix-themes.radix-themes:is(.dark, .dark-theme)",
        ],
        media: None,
    };
    let px = theme.radius.rem * 16.0;
    let steps = [0.375, 0.5, 0.75, 1.0, 1.5, 2.0].iter().enumerate();
    let mut shared: Vars = steps
        .map(|(i, n)| (format!("--radius-{}", i + 1), format!("{}px", num(round_to(px * n, 2)))))
        .collect();
    shared.extend(vars![
        "--default-font-family" => "var(--font-sans)",
        "--heading-font-family" => "var(--font-heading)",
        "--code-font-family" => "var(--font-mono)",
    ]);
    modes(theme, at, shared, |_, t| {
        let (bg, fg, primary) = (t.color("background"), t.color("foreground"), t.color("primary"));
        let gray = [
            bg,
            t.color("sidebar"),
            t.color("muted"),
            t.color("accent"),
            mix(t.color("accent"), t.color("border"), 0.5),
            t.color("border"),
            t.color("input"),
            mix(bg, fg, 0.35),
            mix(bg, fg, 0.5),
            mix(bg, fg, 0.56),
            t.color("muted-foreground"),
            fg,
        ];
        let mut accent = [0.02, 0.05, 0.1, 0.16, 0.22, 0.3, 0.42, 0.6].map(|n| mix(bg, primary, n)).to_vec();
        accent.extend([
            primary,
            mix(primary, fg, 0.12),
            ensure_contrast(primary, mix(bg, primary, 0.16), 4.5),
            ensure_contrast(mix(primary, fg, 0.7), bg, 7.0),
        ]);
        let scale = |name: &str, steps: &[Oklch], solid: Oklch| -> Vars {
            let shares = [2.0, 5.0, 10.0, 16.0, 22.0, 30.0, 42.0, 60.0];
            let step = |(i, color): (usize, &Oklch)| {
                let clear = shares.get(i).map_or_else(|| to_css(*color), |share| faded(solid, share / 100.0));
                [(format!("--{name}-{}", i + 1), to_css(*color)), (format!("--{name}-a{}", i + 1), clear)]
            };
            steps.iter().enumerate().flat_map(step).collect()
        };
        let mut out = vars![
            "--color-background" => t.css("background"),
            "--color-panel-solid" => t.css("card"),
            "--color-panel-translucent" => t.css("card"),
            "--color-surface" => t.css("card"),
        ];
        out.extend(scale("gray", &gray, fg));
        out.extend(vars!["--gray-contrast" => to_css(on(mix(bg, fg, 0.5)))]);
        out.extend(scale("accent", &accent, primary));
        out.extend(vars![
            "--accent-contrast" => t.css("primary-foreground"),
            "--accent-surface" => to_css(mix(bg, primary, 0.05)),
            "--accent-indicator" => t.css("primary"),
            "--accent-track" => t.css("primary"),
            "--focus-8" => t.css("ring"),
        ]);
        out
    })
}

fn mantine(theme: &Theme) -> Vec<String> {
    let at = Selectors {
        light: &["html:root[data-mantine-color-scheme=\"light\"]"],
        dark: &["html:root[data-mantine-color-scheme=\"dark\"]"],
        media: None,
    };
    let mut css = modes(theme, at, Vars::new(), |mode, t| {
        let (bg, fg, primary) = (t.color("background"), t.color("foreground"), t.color("primary"));
        let family = |name: &str| -> Vars {
            vars![
                format!("--mantine-{name}-filled") => t.css("primary"),
                format!("--mantine-{name}-filled-hover") => to_css(mix(primary, fg, 0.12)),
                format!("--mantine-{name}-light") => to_css(mix(bg, primary, 0.12)),
                format!("--mantine-{name}-light-hover") => to_css(mix(bg, primary, 0.2)),
                format!("--mantine-{name}-light-color")
                    => to_css(ensure_contrast(primary, mix(bg, primary, 0.2), 4.5)),
            ]
        };
        let link = to_css(ensure_contrast(primary, bg, 4.5));
        // Borders, stripes and tracks come straight from Mantine's gray and dark steps.
        let mut out = match mode {
            Mode::Light => vars![
                "--mantine-color-gray-0" => t.css("muted"),
                "--mantine-color-gray-1" => t.css("secondary"),
                "--mantine-color-gray-2" => t.css("accent"),
                "--mantine-color-gray-3" => t.css("border"),
                "--mantine-color-gray-4" => t.css("input"),
            ],
            Mode::Dark => vars![
                "--mantine-color-dark-4" => t.css("border"),
                "--mantine-color-dark-5" => t.css("accent"),
                "--mantine-color-dark-6" => t.css("card"),
                "--mantine-color-dark-7" => t.css("background"),
            ],
        };
        out.extend(vars![
            "--mantine-color-body" => t.css("background"),
            "--mantine-color-text" => t.css("foreground"),
            "--mantine-color-bright" => t.css("foreground"),
            "--mantine-color-dimmed" => t.css("muted-foreground"),
            "--mantine-color-placeholder" => t.css("muted-foreground"),
            "--mantine-color-anchor" => link.clone(),
            "--mantine-color-error" => t.css("destructive"),
            "--mantine-color-default" => t.css("card"),
            "--mantine-color-default-hover" => t.css("accent"),
            "--mantine-color-default-color" => t.css("card-foreground"),
            "--mantine-color-default-border" => t.css("input"),
        ]);
        out.extend(family("primary-color"));
        out.extend(vars!["--mantine-primary-color-contrast" => t.css("primary-foreground")]);
        out.extend(family("color-blue"));
        out.extend(vars![
            "--mantine-color-blue-text" => link.clone(),
            "--mantine-color-blue-outline" => link,
            "--mantine-color-blue-outline-hover" => faded(primary, 0.06),
        ]);
        out
    });
    css.push(block(
        "html:root",
        vars![
            "--mantine-radius-default" => inner(theme),
            "--mantine-radius-sm" => size(theme, 0.5),
            "--mantine-radius-md" => inner(theme),
            "--mantine-radius-lg" => size(theme, 1.25),
            "--mantine-font-family" => "var(--font-sans)",
            "--mantine-font-family-headings" => "var(--font-heading)",
            "--mantine-font-family-monospace" => "var(--font-mono)",
        ],
    ));
    // Mantine writes white text on filled parts, whatever the primary is. Parts in another
    // colour carry an inline background of their own and keep theirs.
    for (part, name) in [("Button", "button"), ("ActionIcon", "ai"), ("Badge", "badge")] {
        let root = format!(".mantine-{part}-root");
        css.push(format!(
            "{root}:not([style*=\"--{name}-bg:\"]),\n{root}[style*=\"--{name}-bg: var(--mantine-color-blue-filled)\"] {{\n  --{name}-color: var(--mantine-primary-color-contrast) !important;\n}}"
        ));
    }
    css.push(block(
        "html .mantine-Checkbox-icon",
        vars!["--checkbox-icon-color" => "var(--mantine-primary-color-contrast)"],
    ));
    css
}

fn mui(theme: &Theme, dark: &DarkMode) -> Vec<String> {
    let at = Selectors {
        light: &["html:root", ".light", "[data-mui-color-scheme=\"light\"]", "[data-light]"],
        dark: &[
            "html.dark",
            ".dark",
            "html[data-mui-color-scheme=\"dark\"]",
            "[data-mui-color-scheme=\"dark\"]",
            "html[data-dark]",
            "[data-dark]",
        ],
        media: dark.media.then_some("html:root:not(.light, [data-light], [data-mui-color-scheme=\"light\"])"),
    };
    let shared = vars!["--mui-shape-borderRadius" => inner(theme)];
    let mut css = modes(theme, at, shared, |mode, t| {
        let fg = t.color("foreground");
        let color = |name: &str, value: Oklch| -> Vars {
            vars![
                format!("--mui-palette-{name}") => to_css(value),
                format!("--mui-palette-{name}Channel") => channels(value, " "),
            ]
        };
        let mut out = vars!["color-scheme" => mode.name()];
        for (name, main, text) in [
            ("primary", t.color("primary"), t.color("primary-foreground")),
            ("secondary", t.color("chart-2"), on(t.color("chart-2"))),
            ("error", t.color("destructive"), on(t.color("destructive"))),
        ] {
            out.extend(color(&format!("{name}-main"), main));
            out.extend(color(&format!("{name}-light"), mix(main, t.color("background"), 0.25)));
            out.extend(color(&format!("{name}-dark"), mix(main, fg, 0.15)));
            out.extend(color(&format!("{name}-contrastText"), text));
        }
        out.extend(color("text-primary", fg));
        out.extend(color("text-secondary", t.color("muted-foreground")));
        out.extend(vars!["--mui-palette-text-disabled" => faded(fg, 0.45)]);
        out.extend(color("divider", t.color("border")));
        out.extend(color("background-default", t.color("background")));
        out.extend(color("background-paper", t.color("card")));
        out.extend(color("common-background", t.color("background")));
        out.extend(color("common-onBackground", fg));
        out.extend(color("action-active", t.color("muted-foreground")));
        out.extend(vars![
            "--mui-palette-action-hover" => faded(fg, 0.05),
            "--mui-palette-action-selected" => faded(fg, 0.1),
            "--mui-palette-action-disabled" => faded(fg, 0.38),
            "--mui-palette-action-disabledBackground" => faded(fg, 0.12),
            "--mui-palette-AppBar-defaultBg" => t.css("sidebar"),
            "--mui-palette-AppBar-darkBg" => t.css("sidebar"),
            "--mui-palette-AppBar-darkColor" => t.css("sidebar-foreground"),
        ]);
        out
    });
    css.push(block(
        "html body, html [class*=\"Mui\"]:not(.material-icons, [class*=\"MuiIcon-\"])",
        vars!["font-family" => "var(--font-sans)"],
    ));
    let headings: Vec<String> = (1..=6).map(|n| format!(".MuiTypography-h{n}")).collect();
    css.push(block(
        &format!("html :is({}).MuiTypography-root", headings.join(", ")),
        vars!["font-family" => "var(--font-heading)"],
    ));
    css
}

fn chakra(theme: &Theme) -> Vec<String> {
    let at = Selectors { light: &["html:root", ".light"], dark: &["html.dark", ".dark"], media: None };
    let shared = vars![
        "--chakra-radii-l1" => size(theme, 0.5),
        "--chakra-radii-l2" => inner(theme),
        "--chakra-radii-l3" => theme.radius.css(),
        "--chakra-fonts-body" => "var(--font-sans)",
        "--chakra-fonts-heading" => "var(--font-heading)",
        "--chakra-fonts-mono" => "var(--font-mono)",
    ];
    modes(theme, at, shared, |_, t| {
        let mut out = vars![
            "bg" => t.css("background"),
            "bg-subtle" => t.css("sidebar"),
            "bg-muted" => t.css("muted"),
            "bg-emphasized" => t.css("accent"),
            "bg-inverted" => t.css("foreground"),
            "bg-panel" => t.css("card"),
            "fg" => t.css("foreground"),
            "fg-muted" => t.css("muted-foreground"),
            "fg-subtle" => t.css("muted-foreground"),
            "fg-inverted" => t.css("background"),
            "fg-error" => t.css("destructive"),
            "border" => t.css("border"),
            "border-muted" => t.css("border"),
            "border-subtle" => t.css("border"),
            "border-emphasized" => t.css("input"),
            "border-inverted" => t.css("foreground"),
            "border-error" => t.css("destructive"),
            // Chakra's default colour palette is gray; carrying the primary there dresses every
            // component that doesn't ask for a palette of its own.
            "gray-solid" => t.css("primary"),
            "gray-contrast" => t.css("primary-foreground"),
            "gray-fg" => to_css(ensure_contrast(t.color("foreground"), t.color("accent"), 4.5)),
            "gray-subtle" => t.css("secondary"),
            "gray-muted" => t.css("accent"),
            "gray-emphasized" => to_css(mix(t.color("accent"), t.color("foreground"), 0.08)),
            "gray-border" => t.css("border"),
            "gray-focus-ring" => to_css(ensure_contrast(t.color("ring"), t.color("background"), 3.0)),
        ];
        for (name, _) in &mut out {
            name.insert_str(0, "--chakra-colors-");
        }
        out
    })
}

fn bootstrap(theme: &Theme) -> Vec<String> {
    let at = Selectors {
        light: &["html:root", "html [data-bs-theme=\"light\"]"],
        dark: &["html:root[data-bs-theme=\"dark\"]", "html [data-bs-theme=\"dark\"]"],
        media: None,
    };
    let shared = vars![
        "--bs-border-radius" => inner(theme),
        "--bs-border-radius-sm" => size(theme, 0.6),
        "--bs-border-radius-lg" => theme.radius.css(),
        "--bs-border-radius-xl" => size(theme, 1.5),
        "--bs-font-sans-serif" => "var(--font-sans)",
        "--bs-font-monospace" => "var(--font-mono)",
    ];
    let mut css = modes(theme, at, shared, bootstrap_vars);

    // Bootstrap compiles its theme colours into the components, so those need rules of their own.
    let mut rule = |selector: &str, vars: Vars| css.push(block(selector, &vars));
    rule(
        "html :is(h1, h2, h3, h4, h5, h6, .h1, .h2, .h3, .h4, .h5, .h6)",
        vars!["font-family" => "var(--font-heading)"],
    );
    let state = |state: &str, name: &str, fill: &str| {
        vars![
            format!("--bs-btn-{state}color") => format!("var(--bs-{name}-contrast)"),
            format!("--bs-btn-{state}bg") => fill,
            format!("--bs-btn-{state}border-color") => fill,
        ]
    };
    for (name, hover) in [
        ("primary", "var(--bs-primary-hover)"),
        ("secondary", "var(--bs-secondary-border-subtle)"),
        ("danger", "var(--bs-danger-hover)"),
    ] {
        let fill = format!("var(--bs-{name})");
        let states = [("", fill.as_str()), ("hover-", hover), ("active-", hover), ("disabled-", &fill)];
        rule(
            &format!(".btn.btn-{name}"),
            states.into_iter().flat_map(|(on, fill)| state(on, name, fill)).collect(),
        );
    }
    for (name, text) in [
        ("primary", "var(--bs-link-color)"),
        ("secondary", "var(--bs-body-color)"),
        ("danger", "var(--bs-danger)"),
    ] {
        let fill = format!("var(--bs-{name})");
        let mut vars = vars![
            "--bs-btn-color" => text,
            "--bs-btn-border-color" => if name == "secondary" { "var(--bs-input-border)" } else { text },
            "--bs-btn-disabled-color" => text,
            "--bs-btn-disabled-border-color" => text,
        ];
        vars.extend(state("hover-", name, &fill));
        vars.extend(state("active-", name, &fill));
        rule(&format!(".btn.btn-outline-{name}"), vars);
    }
    for name in ["primary", "secondary", "danger"] {
        rule(
            &format!(".text-bg-{name}.text-bg-{name}"),
            vars!["color" => format!("var(--bs-{name}-contrast) !important")],
        );
    }
    rule(
        "html :is(.form-control, .form-select, .form-check-input)",
        vars!["border-color" => "var(--bs-input-border)"],
    );
    rule(
        "html :is(.form-control, .form-select, .form-check-input):focus",
        vars![
            "border-color" => "var(--bs-ring)",
            "box-shadow" => "0 0 0 0.25rem var(--bs-focus-ring-color)",
        ],
    );
    rule(
        "html .form-check-input:is(:checked, :indeterminate)",
        vars!["background-color" => "var(--bs-primary)", "border-color" => "var(--bs-primary)"],
    );
    for thumb in ["-webkit-slider-thumb", "-moz-range-thumb"] {
        rule(&format!("html .form-range::{thumb}"), vars!["background-color" => "var(--bs-primary)"]);
    }
    rule(
        "html .nav-pills",
        vars![
            "--bs-nav-pills-link-active-bg" => "var(--bs-primary)",
            "--bs-nav-pills-link-active-color" => "var(--bs-primary-contrast)",
        ],
    );
    for part in ["pagination", "list-group"] {
        rule(
            &format!("html .{part}"),
            vars![
                format!("--bs-{part}-active-bg") => "var(--bs-primary)",
                format!("--bs-{part}-active-border-color") => "var(--bs-primary)",
                format!("--bs-{part}-active-color") => "var(--bs-primary-contrast)",
            ],
        );
    }
    rule(
        "html .dropdown-menu",
        vars![
            "--bs-dropdown-link-active-bg" => "var(--bs-primary)",
            "--bs-dropdown-link-active-color" => "var(--bs-primary-contrast)",
        ],
    );
    rule(
        "html :is(.progress, .progress-stacked)",
        vars![
            "--bs-progress-bar-bg" => "var(--bs-primary)",
            "--bs-progress-bar-color" => "var(--bs-primary-contrast)",
        ],
    );
    rule(
        "html .accordion",
        vars!["--bs-accordion-btn-focus-box-shadow" => "0 0 0 0.25rem var(--bs-focus-ring-color)"],
    );
    rule("html .card", vars!["--bs-card-bg" => "var(--bs-card-surface)"]);
    css
}

fn bootstrap_vars(mode: Mode, t: &ModeTheme) -> Vars {
    let (bg, fg) = (t.color("background"), t.color("foreground"));
    let rgb = |name: &str, value: Oklch| -> Vars {
        vars![
            format!("--bs-{name}") => to_css(value),
            format!("--bs-{name}-rgb") => channels(value, ", "),
        ]
    };
    let tint = |name: &str, color: Oklch| -> Vars {
        let mut out = rgb(name, color);
        let soft = mix(bg, color, 0.12);
        out.extend(vars![
            format!("--bs-{name}-bg-subtle") => to_css(soft),
            format!("--bs-{name}-border-subtle") => to_css(mix(bg, color, 0.35)),
            format!("--bs-{name}-text-emphasis") => to_css(ensure_contrast(mix(color, fg, 0.3), soft, 4.5)),
        ]);
        out
    };
    let (primary, destructive) = (t.color("primary"), t.color("destructive"));
    let link = ensure_contrast(primary, bg, 4.5);

    let mut out = vars!["color-scheme" => mode.name()];
    out.extend(rgb("body-bg", bg));
    out.extend(rgb("body-color", fg));
    out.extend(rgb("emphasis-color", fg));
    out.extend(rgb("secondary-color", t.color("muted-foreground")));
    out.extend(rgb("tertiary-color", t.color("muted-foreground")));
    out.extend(rgb("secondary-bg", t.color("secondary")));
    out.extend(rgb("tertiary-bg", t.color("muted")));
    out.extend(tint("primary", primary));
    out.extend(vars![
        "--bs-primary-contrast" => t.css("primary-foreground"),
        "--bs-primary-hover" => to_css(mix(primary, fg, 0.12)),
    ]);
    out.extend(tint("secondary", t.color("secondary")));
    out.extend(vars!["--bs-secondary-contrast" => t.css("secondary-foreground")]);
    out.extend(tint("danger", destructive));
    out.extend(vars![
        "--bs-danger-contrast" => to_css(on(destructive)),
        "--bs-danger-hover" => to_css(mix(destructive, fg, 0.12)),
    ]);
    out.extend(rgb("link-color", link));
    out.extend(rgb("link-hover-color", ensure_contrast(mix(link, fg, 0.25), bg, 4.5)));
    out.extend(vars![
        "--bs-border-color" => t.css("border"),
        "--bs-border-color-translucent" => t.css("border"),
        "--bs-card-surface" => t.css("card"),
        "--bs-input-border" => t.css("input"),
        "--bs-ring" => t.css("ring"),
        "--bs-focus-ring-color" => faded(t.color("ring"), 0.3),
        "--bs-form-invalid-color" => t.css("destructive"),
        "--bs-form-invalid-border-color" => t.css("destructive"),
    ]);
    out
}
