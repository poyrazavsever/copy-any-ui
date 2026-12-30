//! What a coding agent needs to rebuild a block in a project that isn't Next.js.

use crate::add::Block;
use crate::{NAME, history};
use std::collections::HashSet;
use std::path::Path;

/// The name of the brief, next to the block's source.
pub const FILE: &str = "AGENT.md";

/// Where a block's source waits for the agent, relative to the project.
pub fn folder(slug: &str) -> String {
    format!("{}/blocks/{slug}", history::FOLDER)
}

/// The framework a project is written in, as well as its files tell. More specific ones come
/// first, since a Nuxt app has Vue in it and an Astro site may have React.
pub fn find_stack(root: &Path, dependencies: &HashSet<String>) -> &'static str {
    let by_package = [
        ("next", "Next.js"),
        ("expo", "React Native (Expo)"),
        ("react-native", "React Native"),
        ("nuxt", "Nuxt (Vue)"),
        ("@sveltejs/kit", "SvelteKit"),
        ("astro", "Astro"),
        ("@angular/core", "Angular"),
        ("solid-js", "Solid"),
        ("@builder.io/qwik", "Qwik"),
        ("svelte", "Svelte"),
        ("vue", "Vue"),
        ("preact", "Preact"),
        ("react", "React"),
    ];
    let by_file = [
        ("artisan", "Laravel (Blade)"),
        ("manage.py", "Django templates"),
        ("bin/rails", "Ruby on Rails views"),
        ("pubspec.yaml", "Flutter"),
    ];
    let package = by_package.iter().find(|(name, _)| dependencies.contains(*name));
    let file = || by_file.iter().find(|(path, _)| root.join(path).exists());
    package.or_else(file).map_or("plain HTML, CSS and JavaScript", |(_, stack)| stack)
}

/// The fonts a block's code loads, with `next/font` or from `@expo-google-fonts`.
pub fn fonts_in(code: &str) -> Vec<String> {
    let imports = re!(r#"import\s*\{([^}]*)\}\s*from\s*"next/font/google""#).captures_iter(code);
    let mut fonts: Vec<String> = imports
        .flat_map(|import| {
            let names = import[1].split(',').map(|name| name.split_whitespace().next().unwrap_or_default());
            names.filter(|name| !name.is_empty()).map(|name| name.replace('_', " ")).collect::<Vec<_>>()
        })
        .collect();
    for import in re!(r#""@expo-google-fonts/([a-z0-9-]+)"#).captures_iter(code) {
        let words = import[1].split('-').map(|word| match word {
            "dm" | "ibm" | "pt" => word.to_uppercase(),
            _ => word[..1].to_uppercase() + &word[1..],
        });
        let name = words.collect::<Vec<_>>().join(" ");
        if !fonts.contains(&name) {
            fonts.push(name);
        }
    }
    fonts
}

/// One sentence to give the agent, for a block that is ready to use.
pub fn prompt_for_ready(path: &str) -> String {
    format!(
        "Make {path} ours: replace every made-up name, text, price and picture with our company's, use our brand colours and fonts, and keep its layout and motion."
    )
}

/// The same for a block that has to be rebuilt first.
pub fn prompt_for_source(slug: &str) -> String {
    format!("Read {}/{FILE} and follow it.", folder(slug))
}

pub fn write_brief(block: &Block, stack: &str, fonts: &[String]) -> String {
    let code: String = block.files.iter().map(|file| format!("- `{file}`\n")).collect();
    let steps = if block.is_screen() {
        steps_from_screen(stack, fonts)
    } else if stack.starts_with("React Native") {
        steps_to_phone(block, stack, fonts)
    } else {
        steps_on_the_web(block, stack, fonts)
    };
    let steps: String = steps.iter().enumerate().map(|(i, step)| format!("{}. {step}\n", i + 1)).collect();

    let mut licences: Vec<&str> = block.credits.iter().map(|credit| credit.licence.as_str()).collect();
    licences.dedup();
    let licences = if licences.is_empty() {
        String::new()
    } else {
        format!("\nPicture licences: {}. All allow commercial use.\n", licences.join(", "))
    };
    let what = if block.is_screen() { "screen" } else { "block" };
    format!(
        "# Rebuild this {what} in the project\n\n**{}.** {}\n\nThis folder holds its source, copied by {NAME}. It is a reference to work from and isn't part of the app.\n\n## What to do\n\n{steps}\n## The code\n\n`index.tsx` is the start.\n\n{code}{licences}",
        block.title, block.about
    )
}

const READ: &str = "**Read all of the code first,** then look at how this project is built: its components, styles, routing and naming.";
const FIT: &str = "**Fit the new words.** Big type is sized for the made-up name and headline. When yours are longer or shorter, adjust the size until they fill the same space.";

/// The step that replaces what is made up. `colours` says where the block keeps its colours.
fn own_it(colours: &str) -> String {
    format!(
        "**Make it the company's own.** Every name, text, price, number and picture in the block is made up. Replace them with the real ones from this project, its `BRAND.md` or `DESIGN.md`, or the user. Ask for what you can't find, in one message. Never invent reviews, customers or figures. Set {colours}, and the fonts, to the company's brand. Recolour pictures that carry the old colours. Drop links, controls and items the company has no use for, and the starter page's leftovers. Forms in the block only pretend to send: connect them to something real, or show an email address or phone number instead."
    )
}

/// The folders of a block's pictures, as a list in words.
fn pictures(block: &Block) -> Option<String> {
    let sets = block.pictures.iter().filter(|set| !set.files.is_empty());
    let list: Vec<String> = sets.map(|set| format!("`pictures/{}/`", set.folder)).collect();
    (!list.is_empty()).then(|| list.join(", "))
}

/// A phone screen, for a project that isn't an Expo app.
fn steps_from_screen(stack: &str, fonts: &[String]) -> Vec<String> {
    let mut steps = vec![READ.to_string()];
    if stack == "React Native" {
        steps.push("**Move the screen into this project's components.** It is written for Expo. Most of the code stays as it is: `react-native-svg`, `react-native-reanimated` and `react-native-safe-area-context` work without Expo and have to be installed. Replace each `expo-` package with what the project uses for the same thing, or a bare package.".into());
    } else {
        steps.push(format!(
            "**Rebuild the screen in {stack},** the way the rest of this project is written. If the project clearly uses something else, follow the project. The source is React Native: a `View` is a flex container that stacks its children in a column, numbers are pixels, `react-native-svg` elements are SVG with capital letters, and Reanimated values are transitions and springs. Turn all of it into this project's own way of doing them. Don't add React Native for it."
        ));
        steps.push("**Give wider windows a layout of their own,** when the project has them. The source only knows phones: don't stretch it, and don't put it in a drawn phone.".into());
    }
    steps.push("**Keep what makes it good:** the composition, spacing, type sizes, every motion and touch, labels for screen readers and the still version for people who turned motion off. Don't add sections or decoration.".into());
    if !fonts.is_empty() {
        steps.push(format!(
            "**Load the fonts** this project's way: {}. They are all on Google Fonts and Fontsource. In the source each weight is a font of its own, named like `Inter_700Bold`.",
            fonts.join(", ")
        ));
    }
    steps.push(own_it("the colours in `theme.ts`"));
    steps.push(FIT.into());
    steps.push("**Check it:** the project builds, and the screen looks right at 320, 390 and 430 wide: nothing cut off, every control at least 44 high, nothing under the status bar. The motion works. Then delete this folder.".into());
    steps
}

/// A block for the web, for a phone app.
fn steps_to_phone(block: &Block, stack: &str, fonts: &[String]) -> Vec<String> {
    let mut steps = vec![
        READ.to_string(),
        format!(
            "**Rebuild the block in {stack},** the way the rest of this project is written. The source is a web page in React with CSS modules. Elements become `View`, `Text`, `Image` and `Pressable`, the CSS becomes styles, SVG goes through `react-native-svg` and motion through `react-native-reanimated`. What happens on hover happens on press. Don't show the page in a web view."
        ),
        "**Make it a phone screen,** not a page made small. Start from the source's layout at 390 pixels wide. Keep its look, its best picture and its one good idea; leave out the site's menu, footer and repeated sections. The main action sits within reach of a thumb.".into(),
        "**Keep what makes it good:** the composition, spacing, type sizes, motion and interactions, labels for screen readers and a still version for people who turned motion off. Don't add sections or decoration.".into(),
    ];
    if !fonts.is_empty() {
        steps.push(format!(
            "**Load the fonts:** {}. In Expo they come from `@expo-google-fonts` with `useFonts`; each weight is a font of its own, so don't set `fontWeight` next to it.",
            fonts.join(", ")
        ));
    }
    if let Some(folders) = pictures(block) {
        steps.push(format!(
            "**Move the pictures** in {folders} to this project's assets and load them with `require`. Leave out the ones you don't use."
        ));
    }
    steps.push(own_it("the colours at the top of the CSS"));
    steps.push(FIT.into());
    steps.push("**Check it:** the app builds, and the screen looks right at 320, 390 and 430 wide: nothing cut off, every control at least 44 high, nothing under the status bar. The motion works. Then delete this folder.".into());
    steps
}

/// A block for the web, for any other project on the web.
fn steps_on_the_web(block: &Block, stack: &str, fonts: &[String]) -> Vec<String> {
    let mut steps = vec![
        READ.to_string(),
        format!(
            "**Rebuild the block in {stack},** the way the rest of this project is written. If the project clearly uses something else, follow the project. The source is React with CSS modules: carry the markup and the CSS over closely, and turn state, refs and effects into this project's own way of doing them. Don't add React or Next.js for it."
        ),
        "**Keep what makes it good:** the composition, spacing, type sizes, small-screen layout, every motion and interaction, keyboard access and `prefers-reduced-motion`. Don't add sections or decoration.".to_string(),
    ];
    if stack == "React" {
        steps[1] = "**Move the block into this project's components.** It is React with CSS modules already, so most of the code stays as it is. Only `next/font` has to go, and `\"use client\"` lines can. Don't add Next.js for it.".into();
    }
    steps.push("**Give it the base styles it expects.** The CSS was written on top of a reset like Tailwind's: `box-sizing: border-box` everywhere, no default margins, links, buttons and inputs that inherit colour and font, block-level images and SVGs. If the project has no such reset, add these rules for the block only.".into());
    if !fonts.is_empty() {
        steps.push(format!(
            "**Load the fonts** this project's way: {}. They are all on Google Fonts and Fontsource. The code sets each one's family through the CSS variable named in its `variable` option; define those variables yourself, and load the weights, italics and axes the code asks for, with the `latin-ext` subset when the language needs it.",
            fonts.join(", ")
        ));
    }
    if let Some(folders) = pictures(block) {
        steps.push(format!(
            "**Move the pictures** in {folders} to where this project serves static files. The code asks for them at `/blocks/<folder>/<file>`; change the paths to match."
        ));
    }
    if block.dependencies.iter().any(|name| name == "lucide-react") {
        steps.push("**Icons** come from `lucide-react`. Use the Lucide package for this framework, the icon set the project already has, or the icons as inline SVG.".into());
    }
    steps.push(own_it("the colours at the top of the CSS"));
    steps.push(FIT.into());
    steps.push("**Check it:** the project builds, if it has a build, and the page looks right at 1440, 768 and 390 pixels wide: nothing cut off, no text under 12 pixels, a menu that can be reached on a phone. The motion works. Then delete this folder.".into());
    steps
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finds_the_stack() {
        let empty = tempfile::tempdir().unwrap();
        let with = |names: &[&str]| {
            find_stack(empty.path(), &names.iter().map(|name| name.to_string()).collect::<HashSet<_>>())
        };
        assert_eq!(with(&["vue", "nuxt"]), "Nuxt (Vue)");
        assert_eq!(with(&["react", "astro"]), "Astro");
        assert_eq!(with(&["react", "vite"]), "React");
        assert_eq!(with(&["react", "react-native", "expo"]), "React Native (Expo)");
        assert_eq!(with(&[]), "plain HTML, CSS and JavaScript");
        std::fs::write(empty.path().join("artisan"), "").unwrap();
        assert_eq!(with(&["vite"]), "Laravel (Blade)");
    }

    #[test]
    fn reads_the_fonts() {
        let code = "import { Bebas_Neue, Inter as Body } from \"next/font/google\";\nimport {\n  Lora,\n} from \"next/font/google\";";
        assert_eq!(fonts_in(code), ["Bebas Neue", "Inter", "Lora"]);
        assert!(fonts_in("import { useState } from \"react\";").is_empty());
        let code = "import { DMSans_400Regular } from \"@expo-google-fonts/dm-sans/400Regular\";\nimport { DMSans_700Bold } from \"@expo-google-fonts/dm-sans/700Bold\";";
        assert_eq!(fonts_in(code), ["DM Sans"]);
    }
}
