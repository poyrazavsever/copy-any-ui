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

/// The fonts a block's code loads with `next/font`.
pub fn fonts_in(code: &str) -> Vec<String> {
    let imports = re!(r#"import\s*\{([^}]*)\}\s*from\s*"next/font/google""#).captures_iter(code);
    imports
        .flat_map(|import| {
            let names = import[1].split(',').map(|name| name.split_whitespace().next().unwrap_or_default());
            names.filter(|name| !name.is_empty()).map(|name| name.replace('_', " ")).collect::<Vec<_>>()
        })
        .collect()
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
    let mut steps = vec![
        "**Read all of the code first,** then look at how this project is built: its components, styles, routing and naming.".to_string(),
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
    let folders: Vec<&str> =
        block.pictures.iter().filter(|set| !set.files.is_empty()).map(|set| set.folder.as_str()).collect();
    if !folders.is_empty() {
        let list: Vec<String> = folders.iter().map(|f| format!("`pictures/{f}/`")).collect();
        steps.push(format!(
            "**Move the pictures** in {} to where this project serves static files. The code asks for them at `/blocks/<folder>/<file>`; change the paths to match.",
            list.join(", ")
        ));
    }
    if block.dependencies.iter().any(|name| name == "lucide-react") {
        steps.push("**Icons** come from `lucide-react`. Use the Lucide package for this framework, the icon set the project already has, or the icons as inline SVG.".into());
    }
    steps.push("**Make it the company's own.** Every name, text, price, number and picture in the block is made up. Replace them with the real ones from this project, its `BRAND.md` or `DESIGN.md`, or the user. Ask for what you can't find, in one message. Never invent reviews, customers or figures. Set the colours at the top of the CSS, and the fonts, to the company's brand. Recolour pictures that carry the old colours. Drop links, controls and items the company has no use for, and the starter page's leftovers. Forms in the block only pretend to send: connect them to something real, or show an email address or phone number instead.".into());
    steps.push("**Fit the new words.** Big type is sized for the made-up name and headline. When yours are longer or shorter, adjust the size until they fill the same space.".into());
    steps.push("**Check it:** the project builds, if it has a build, and the page looks right at 1440, 768 and 390 pixels wide: nothing cut off, no text under 12 pixels, a menu that can be reached on a phone. The motion works. Then delete this folder.".into());
    let steps: String = steps.iter().enumerate().map(|(i, step)| format!("{}. {step}\n", i + 1)).collect();

    let mut licences: Vec<&str> = block.credits.iter().map(|credit| credit.licence.as_str()).collect();
    licences.dedup();
    let licences = if licences.is_empty() {
        String::new()
    } else {
        format!("\nPicture licences: {}. All allow commercial use.\n", licences.join(", "))
    };
    format!(
        "# Rebuild this block in the project\n\n**{}.** {}\n\nThis folder holds its source, copied by {NAME}. It is a reference to work from and isn't part of the app.\n\n## What to do\n\n{steps}\n## The code\n\n`index.tsx` is the start.\n\n{code}{licences}",
        block.title, block.about
    )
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
        assert_eq!(with(&[]), "plain HTML, CSS and JavaScript");
        std::fs::write(empty.path().join("artisan"), "").unwrap();
        assert_eq!(with(&["vite"]), "Laravel (Blade)");
    }

    #[test]
    fn reads_the_fonts() {
        let code = "import { Bebas_Neue, Inter as Body } from \"next/font/google\";\nimport {\n  Lora,\n} from \"next/font/google\";";
        assert_eq!(fonts_in(code), ["Bebas Neue", "Inter", "Lora"]);
        assert!(fonts_in("import { useState } from \"react\";").is_empty());
    }
}
