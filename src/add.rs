//! Copying a ready-made block into a project.

use crate::error::{Error, Result};
use crate::files::{self, read_json};
use crate::lint::distance;
use crate::project::dependencies_of;
use crate::{NAME, http};
use serde::Deserialize;
use std::path::{Path, PathBuf};

/// `blocks/<name>/block.json` in the repository.
#[derive(Debug, Deserialize)]
pub struct Block {
    pub name: String,
    pub title: String,
    /// `pages`, `heroes` or `sections`.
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

pub struct Added {
    pub block: Block,
    pub root: PathBuf,
    /// Written, or to be written, relative to the project.
    pub code: Vec<String>,
    pub pictures: Vec<String>,
    /// Packages the block needs that the project doesn't have.
    pub missing_packages: Vec<String>,
    /// `import LawPage from "@/components/blocks/law";`
    pub import_line: String,
    pub is_next: bool,
}

/// Every block on offer.
pub fn list_blocks() -> Result<Vec<Summary>> {
    let response = http::get(&format!("{}/blocks/registry.json", http::home()))?;
    if response.status != 200 {
        return Err(Error::new(format!("The list of blocks answered with {}.", response.status)));
    }
    serde_json::from_slice(&response.body).map_err(|_| Error::new("The list of blocks couldn't be read."))
}

/// Copy a block's code and pictures into a project. `force` replaces files that are there.
pub fn add(name: &str, cwd: &Path, dry_run: bool, force: bool) -> Result<Added> {
    let slug = name.trim().to_lowercase();
    if !re!(r"^[a-z0-9-]+$").is_match(&slug) {
        return Err(Error::new(format!("\"{name}\" isn't the name of a block.")));
    }
    let root = files::resolve(cwd, ".");
    let Some(package) = read_json(&root.join("package.json"))? else {
        return Err(Error::new(format!(
            "There's no package.json in {}. Run {NAME} from your project folder.",
            root.display()
        )));
    };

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
    let code = block
        .files
        .iter()
        .map(|file| (format!("{folder}/blocks/{slug}/{file}"), format!("{blocks}/{slug}/{file}")));
    let mut downloads: Vec<(String, String)> = code.collect();
    let code_count = downloads.len();
    for set in &block.pictures {
        let from = format!("{blocks}/{}/pictures", set.folder);
        let to = format!("public/blocks/{}", set.folder);
        downloads.extend(set.files.iter().map(|file| (format!("{to}/{file}"), format!("{from}/{file}"))));
    }

    if let Some((path, _)) = downloads.iter().find(|(path, _)| !is_inside(path)) {
        return Err(Error::new(format!(
            "{slug} wants to write outside the project ({path}). Nothing was written."
        )));
    }
    let taken = downloads[..code_count].iter().any(|(path, _)| root.join(path).exists());
    if taken && !force && !dry_run {
        return Err(Error::new(format!(
            "{folder}/blocks/{slug} is already there. Add --force to replace it; your changes to it would be lost."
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
        for (path, body) in ready {
            files::write(&root.join(path), body)?;
        }
    }

    let installed = dependencies_of(&package);
    let mut code: Vec<String> = downloads.into_iter().map(|(path, _)| path).collect();
    let pictures = code.split_off(code_count);
    Ok(Added {
        code,
        pictures,
        missing_packages: block.dependencies.iter().filter(|d| !installed.contains(*d)).cloned().collect(),
        import_line: format!("import {} from \"{alias}/blocks/{slug}\";", block.component),
        is_next: installed.contains("next"),
        block,
        root,
    })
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
