//! Copying a ready-made block into a project.

use crate::error::{Error, Result};
use crate::files::{self, read_json};
use crate::lint::distance;
use crate::project::dependencies_of;
use crate::{NAME, brief, http};
use serde::Deserialize;
use std::collections::HashSet;
use std::path::{Path, PathBuf};

/// `blocks/<name>/block.json` in the repository.
#[derive(Debug, Deserialize)]
pub struct Block {
    pub name: String,
    pub title: String,
    /// What it looks like, in a sentence or two.
    #[serde(default)]
    pub about: String,
    /// `pages`, `pricing`, `dashboards`, `games`, `heroes` or `sections`.
    pub kind: String,
    /// The component `index.tsx` exports.
    pub component: String,
    pub dependencies: Vec<String>,
    /// The code, next to block.json.
    pub files: Vec<String>,
    pub pictures: Vec<Pictures>,
    pub credits: Vec<Credit>,
}

/// Pictures live in `blocks/<folder>/pictures/` and go to `public/blocks/<folder>/`, which is
/// where the code looks for them. Now and then a block borrows another one's folder.
#[derive(Debug, Deserialize)]
pub struct Pictures {
    pub folder: String,
    pub files: Vec<String>,
}

#[derive(Debug, Deserialize)]
pub struct Credit {
    pub licence: String,
}

/// An entry of `blocks/registry.json`.
#[derive(Debug, Deserialize)]
pub struct Summary {
    pub name: String,
    pub title: String,
    pub kind: String,
}

/// Blocks are written on top of Tailwind's base styles. A Next.js project without Tailwind gets them
/// next to the block instead, for that block only: `index.tsx` then wraps the block in them.
const RESET: &str = include_str!("reset.css");
const RESET_FILE: &str = "reset.module.css";
/// Where the block's own `index.tsx` goes when a wrapper takes its name.
const INNER_FILE: &str = "block.tsx";

pub struct Added {
    pub block: Block,
    pub root: PathBuf,
    /// Written, or to be written, relative to the project.
    pub code: Vec<String>,
    pub pictures: Vec<String>,
    /// Packages the block needs that the project doesn't have.
    pub missing_packages: Vec<String>,
    /// Where the pictures went, each with how many there are.
    pub picture_folders: Vec<(String, usize)>,
    pub ready: Ready,
    /// What to tell a coding agent next.
    pub prompt: String,
}

pub enum Ready {
    /// In a Next.js app the block works as it is.
    /// `import LawPage from "@/components/blocks/law";`
    Import(String),
    /// Anywhere else an agent rebuilds it from the source, in this framework.
    Rebuild(&'static str),
}

/// Every block on offer.
pub fn list_blocks() -> Result<Vec<Summary>> {
    let response = http::get(&format!("{}/blocks/registry.json", http::home()))?;
    if response.status != 200 {
        return Err(Error::new(format!("The list of blocks answered with {}.", response.status)));
    }
    serde_json::from_slice(&response.body).map_err(|_| Error::new("The list of blocks couldn't be read."))
}

/// Copy a block's code and pictures into a project: ready to use in a Next.js app, and as source
/// with a brief for a coding agent anywhere else. `force` replaces files that are there.
pub fn add(name: &str, cwd: &Path, dry_run: bool, force: bool) -> Result<Added> {
    let slug = name.trim().to_lowercase();
    if !re!(r"^[a-z0-9-]+$").is_match(&slug) {
        return Err(Error::new(format!("\"{name}\" isn't the name of a block.")));
    }
    let root = files::resolve(cwd, ".");
    if !root.is_dir() {
        return Err(Error::new(format!("There's no folder {}.", root.display())));
    }
    let installed = match read_json(&root.join("package.json"))? {
        Some(package) => dependencies_of(&package),
        None => HashSet::new(),
    };
    let is_next = installed.contains("next");
    let stack = brief::find_stack(&root, &installed);
    // shadcn/ui, which writes components.json, needs Tailwind too.
    let has_tailwind =
        installed.iter().any(|name| name.contains("tailwindcss")) || root.join("components.json").exists();
    let needs_reset = is_next && !has_tailwind;

    let blocks = format!("{}/blocks", http::home());
    let response = http::get(&format!("{blocks}/{slug}/block.json"))?;
    match response.status {
        200 => {}
        404 => return Err(Error::new(unknown_block(&slug))),
        status => {
            return Err(Error::new(format!("{slug} couldn't be loaded: the server answered {status}.")));
        }
    }
    let block: Block = serde_json::from_slice(&response.body)
        .map_err(|_| Error::new(format!("{slug} couldn't be read. A newer {NAME} may be needed.")))?;

    let (folder, alias) = components_folder(&root)?;
    let home = if is_next { format!("{folder}/blocks/{slug}") } else { brief::folder(&slug) };
    let code = block.files.iter().map(|file| {
        let to = if needs_reset && file == "index.tsx" { INNER_FILE } else { file.as_str() };
        (format!("{home}/{to}"), format!("{blocks}/{slug}/{file}"))
    });
    let mut downloads: Vec<(String, String)> = code.collect();
    let code_count = downloads.len();
    let mut picture_folders = Vec::new();
    for set in block.pictures.iter().filter(|set| !set.files.is_empty()) {
        let from = format!("{blocks}/{}/pictures", set.folder);
        let to = if is_next {
            format!("public/blocks/{}", set.folder)
        } else {
            format!("{home}/pictures/{}", set.folder)
        };
        picture_folders.push((to.clone(), set.files.len()));
        downloads.extend(set.files.iter().map(|file| (format!("{to}/{file}"), format!("{from}/{file}"))));
    }

    if let Some((path, _)) = downloads.iter().find(|(path, _)| !is_inside(path)) {
        return Err(Error::new(format!(
            "{slug} wants to write outside the project ({path}). Nothing was written."
        )));
    }
    let taken = root.join(&home).join("index.tsx").exists()
        || downloads[..code_count].iter().any(|(path, _)| root.join(path).exists());
    if taken && !force && !dry_run {
        return Err(Error::new(format!(
            "{home} is already there. Add --force to replace it; your changes to it would be lost."
        )));
    }

    if !dry_run {
        // Everything is downloaded before the first file is written, so a lost connection leaves
        // nothing half done.
        let mut ready = Vec::with_capacity(downloads.len());
        for batch in downloads.chunks(8) {
            let bodies: Vec<Result<Vec<u8>>> = std::thread::scope(|scope| {
                let running: Vec<_> = batch.iter().map(|(_, from)| scope.spawn(|| download(from))).collect();
                running
                    .into_iter()
                    .map(|job| job.join().unwrap_or_else(|_| Err(Error::new("A download stopped."))))
                    .collect()
            });
            for ((path, _), body) in batch.iter().zip(bodies) {
                ready.push((path, body?));
            }
        }
        if !is_next {
            let mut fonts: Vec<String> = Vec::new();
            for (_, body) in ready.iter().filter(|(path, _)| path.ends_with(".tsx")) {
                for font in brief::fonts_in(&String::from_utf8_lossy(body)) {
                    if !fonts.contains(&font) {
                        fonts.push(font);
                    }
                }
            }
            let text = brief::write_brief(&block, stack, &fonts);
            files::write(&root.join(&home).join(brief::FILE), text)?;
            // The source is there to be read and then thrown away, so git needn't see it.
            files::write(&root.join(brief::folder(".gitignore")), "*\n")?;
        }
        for (path, body) in ready {
            files::write(&root.join(path), body)?;
        }
        if needs_reset {
            files::write(&root.join(&home).join(RESET_FILE), RESET)?;
            files::write(&root.join(&home).join("index.tsx"), with_reset(&block.component))?;
        }
    }

    let missing_packages = if is_next {
        block.dependencies.iter().filter(|name| !installed.contains(*name)).cloned().collect()
    } else {
        Vec::new()
    };
    let mut code: Vec<String> = downloads.into_iter().map(|(path, _)| path).collect();
    let pictures = code.split_off(code_count);
    if needs_reset {
        code.extend([format!("{home}/index.tsx"), format!("{home}/{RESET_FILE}")]);
    }
    Ok(Added {
        code,
        pictures,
        missing_packages,
        picture_folders,
        prompt: if is_next { brief::prompt_for_ready(&home) } else { brief::prompt_for_source(&slug) },
        ready: if is_next {
            Ready::Import(format!("import {} from \"{alias}/blocks/{slug}\";", block.component))
        } else {
            Ready::Rebuild(stack)
        },
        block,
        root,
    })
}

/// The `index.tsx` of a block in a project without Tailwind.
fn with_reset(component: &str) -> String {
    let inner = INNER_FILE.trim_end_matches(".tsx");
    format!(
        r#"import Block from "./{inner}";
import styles from "./{RESET_FILE}";

/** The block, with the base styles it needs. Edit it in {INNER_FILE}. */
export default function {component}() {{
  return (
    <div className={{styles.reset}}>
      <Block />
    </div>
  );
}}
"#
    )
}

fn download(address: &str) -> Result<Vec<u8>> {
    let response = http::get(address)?;
    if response.status != 200 {
        return Err(Error::new(format!("{address} answered with {}. Nothing was written.", response.status)));
    }
    Ok(response.body)
}

fn is_inside(path: &str) -> bool {
    !path.contains(['\\', ':']) && path.split('/').all(|part| !matches!(part, "" | "." | ".."))
}

fn unknown_block(slug: &str) -> String {
    let mut close: Vec<String> = list_blocks()
        .unwrap_or_default()
        .into_iter()
        .map(|b| b.name)
        .filter(|name| name.contains(slug) || slug.contains(name.as_str()) || distance(name, slug) <= 2)
        .collect();
    close.truncate(4);
    let hint = if close.is_empty() { String::new() } else { format!(" Did you mean {}?", close.join(", ")) };
    format!("There's no block called \"{slug}\".{hint} See them all with {NAME} add --list.")
}

/// The project's components folder and its import alias, from components.json or the usual places.
fn components_folder(root: &Path) -> Result<(String, String)> {
    let config = read_json(&root.join("components.json"))?;
    let alias = config
        .as_ref()
        .and_then(|c| c["aliases"]["components"].as_str())
        .filter(|alias| re!(r"^[@~#][0-9A-Za-z_-]*/[0-9A-Za-z_/-]+$").is_match(alias))
        .unwrap_or("@/components");
    let path = alias.split_once('/').map_or(alias, |(_, path)| path);
    let src = root.join("src");
    let in_src = !root.join(path).exists() && (src.join(path).exists() || src.join("app").exists());
    Ok((if in_src { format!("src/{path}") } else { path.into() }, alias.into()))
}
