use copy_any_ui::add::{Ready, Summary, add, list_blocks};
use copy_any_ui::fonts::Loader;
use copy_any_ui::history::{self, FOLDER};
use copy_any_ui::install::{install_command, install_packages};
use copy_any_ui::load::{Source, load_design};
use copy_any_ui::term::{bold, cyan, dim, green, red, yellow};
use copy_any_ui::{
    ApplyOptions, Error, KitId, NAME, Result, apply, explain, format_lint, resolve_design, summarize,
    unified_diff,
};
use std::io::{IsTerminal, Write};
use std::path::{Path, PathBuf};
use std::process::ExitCode;

const VERSION: &str = env!("CARGO_PKG_VERSION");

const HELP: &str = "Copy any design into your app.

Usage
  copy-any-ui apply <design>   Apply a gallery design, a DESIGN.md file or an https URL
  copy-any-ui add <name>       Copy a landing page, a section or a phone screen into your project:
                               ready to use in Next.js (phone screens: in Expo), with a brief for
                               your coding agent elsewhere
  copy-any-ui add --list       Show every block and phone screen
  copy-any-ui undo             Put the stylesheet back the way it was before the last apply
  copy-any-ui undo --list      Show what has been changed
  copy-any-ui lint <design>    Check a DESIGN.md and list its problems

Options
  --dry-run          Show what would change, without writing anything
  --explain          Say where every value came from and what was adjusted
  --for <kit>        shadcn, tailwind, daisyui, heroui, nuxt-ui, radix-themes, mantine,
                     mui, chakra, bootstrap, css, nativewind, react-native-paper or
                     react-native (default: found from your project)
  --css <file>       The stylesheet, or the theme file of a React Native app, to write to
                     (default: found from your project)
  --dark <how>       media follows the system setting, class waits for your app's switch
  --fonts <loader>   auto (default), fontsource, google, expo or none
  --no-install       Print the install command instead of running it
  --force            Let add replace a block that is already there
  --cwd <dir>        Project folder (default: current folder)
  -h, --help         Show this help
  -v, --version      Show the version

Examples
  copy-any-ui apply harbor
  copy-any-ui apply harbor --for daisyui
  copy-any-ui add law
  copy-any-ui add dog-day
  copy-any-ui apply ./DESIGN.md --dry-run
  copy-any-ui apply https://example.com/DESIGN.md --fonts google
  copy-any-ui lint ./DESIGN.md
";

/// `println!` that stops quietly when the reader goes away, as in `| head`.
macro_rules! say {
    ($($arg:tt)*) => {
        if writeln!(std::io::stdout(), $($arg)*).is_err() {
            std::process::exit(0);
        }
    };
}

#[derive(Default)]
struct Args {
    words: Vec<String>,
    dry_run: bool,
    explain: bool,
    no_install: bool,
    list: bool,
    force: bool,
    help: bool,
    version: bool,
    kit: Option<String>,
    css: Option<String>,
    dark: Option<String>,
    fonts: Option<String>,
    cwd: Option<String>,
}

fn parse(input: impl Iterator<Item = String>) -> Result<Args> {
    let mut args = Args::default();
    let mut input = input;
    while let Some(arg) = input.next() {
        if arg == "--" {
            args.words.extend(input);
            break;
        }
        if !arg.starts_with('-') || arg == "-" {
            args.words.push(arg);
            continue;
        }
        let (name, inline) = match arg.split_once('=') {
            Some((name, value)) => (name, Some(value.to_string())),
            None => (arg.as_str(), None),
        };
        let flag = match name {
            "--dry-run" => &mut args.dry_run,
            "--explain" => &mut args.explain,
            "--no-install" => &mut args.no_install,
            "--list" => &mut args.list,
            "--force" => &mut args.force,
            "-h" | "--help" => &mut args.help,
            "-v" | "--version" => &mut args.version,
            _ => {
                let option = match name {
                    "--for" => &mut args.kit,
                    "--css" => &mut args.css,
                    "--dark" => &mut args.dark,
                    "--fonts" => &mut args.fonts,
                    "--cwd" => &mut args.cwd,
                    _ => {
                        return Err(Error::new(format!(
                            "There's no option {name}. Run {NAME} --help to see them all."
                        )));
                    }
                };
                let value = inline.or_else(|| input.next()).filter(|v| !v.is_empty() && !v.starts_with("--"));
                *option = Some(value.ok_or_else(|| Error::new(format!("{name} needs a value.")))?);
                continue;
            }
        };
        if inline.is_some() {
            return Err(Error::new(format!("{name} doesn't take a value.")));
        }
        *flag = true;
    }
    Ok(args)
}

fn run() -> Result<bool> {
    let args = parse(std::env::args().skip(1))?;
    if args.version {
        say!("{VERSION}");
        return Ok(true);
    }
    let Some(command) = args.words.first().filter(|_| !args.help) else {
        say!("{} {VERSION} · {HELP}", bold(NAME));
        return Ok(args.help);
    };
    let cwd = match &args.cwd {
        Some(dir) => PathBuf::from(dir),
        None => std::env::current_dir().map_err(|e| Error::new(format!("Couldn't read this folder: {e}")))?,
    };
    match command.as_str() {
        "apply" => run_apply(&args, &cwd),
        "add" if args.list => run_list(),
        "add" => run_add(&args, &cwd),
        "undo" => run_undo(&args, &cwd),
        "lint" => run_lint(&args, &cwd),
        _ => Err(Error::new(format!(
            "Unknown command \"{command}\". Run {NAME} --help to see what's available."
        ))),
    }
}

fn run_apply(args: &Args, cwd: &Path) -> Result<bool> {
    let Some(design) = args.words.get(1) else {
        return Err(Error::new(format!("Which design? Try: {NAME} apply harbor")));
    };
    let fonts = match args.fonts.as_deref() {
        None | Some("auto") => None,
        Some("fontsource") => Some(Loader::Fontsource),
        Some("google") => Some(Loader::Google),
        Some("expo") => Some(Loader::Expo),
        Some("none") => Some(Loader::None),
        Some(_) => return Err(Error::new("--fonts takes auto, fontsource, google, expo, none.")),
    };
    let kit = match &args.kit {
        None => None,
        Some(id) => Some(KitId::parse(&id.to_lowercase()).ok_or_else(|| {
            Error::new(format!("--for takes one of: {}.", KitId::ALL.map(KitId::id).join(", ")))
        })?),
    };
    let dark_follows_system = match args.dark.as_deref() {
        None => None,
        Some("media") => Some(true),
        Some("class") => Some(false),
        Some(_) => return Err(Error::new("--dark takes media or class.")),
    };
    let options =
        ApplyOptions { kit, css: args.css.as_deref(), dark_follows_system, fonts, dry_run: args.dry_run };
    let result = apply(design, cwd, &options)?;

    if args.dry_run {
        let diff = unified_diff(&result.before, &result.after, &result.file);
        if !diff.is_empty() {
            say!("{diff}\n");
        }
        say!("{}", summarize(&result, true, false));
        if args.explain {
            say!("\n{}", explain(&result));
        }
        say!("{}", dim("\nDry run: nothing was written. Drop --dry-run to apply it."));
        return Ok(true);
    }

    let root = &result.project.root;
    let missing = &result.missing_packages;
    let bundled = matches!(result.font_loader, Loader::Fontsource | Loader::Expo);
    let install = result.written && !args.no_install && bundled && !missing.is_empty();
    say!("{}", summarize(&result, false, install));
    if args.explain {
        say!("\n{}", explain(&result));
    }
    if install {
        let command = install_command(root, missing);
        say!("{}", dim(format!("\n  Installing the fonts: {command}")));
        if !install_packages(root, missing) {
            eprintln!(
                "{}",
                yellow(format!("\n  ! The font install didn't finish. Run it yourself: {command}"))
            );
            if result.font_loader == Loader::Fontsource {
                eprintln!("    Or load the fonts from Google instead: {NAME} apply … --fonts google");
            }
        }
    }
    if result.written {
        say!("{}", dim(format!("  Changed your mind? {NAME} undo")));
        offer_gitignore(root)?;
    }
    Ok(true)
}

fn run_list() -> Result<bool> {
    let blocks = list_blocks()?;
    let width = blocks.iter().map(|b| b.name.len()).max().unwrap_or(0);
    for (kind, title) in [
        ("pages", "Landing pages"),
        ("pricing", "Pricing pages"),
        ("dashboards", "Dashboards and app screens"),
        ("games", "Games"),
        ("heroes", "Hero sections"),
        ("sections", "Sections"),
        ("screens", "Phone screens, for Expo and React Native"),
    ] {
        say!("{title}\n");
        for Summary { name, title, .. } in blocks.iter().filter(|b| b.kind == kind) {
            say!("  {}  {}", bold(format!("{name:width$}")), dim(title));
        }
        say!("");
    }
    say!("Add one with {NAME} add <name>.");
    Ok(true)
}

fn run_add(args: &Args, cwd: &Path) -> Result<bool> {
    let names = &args.words[1..];
    if names.is_empty() {
        return Err(Error::new(format!(
            "Which block? Try: {NAME} add law, or see them all with {NAME} add --list"
        )));
    }
    let mut packages: Vec<String> = Vec::new();
    let mut root = cwd.to_path_buf();
    for name in names {
        let result = add(name, cwd, args.dry_run, args.force)?;
        root = result.root;
        for package in result.missing_packages {
            if !packages.contains(&package) {
                packages.push(package);
            }
        }
        let (mark, verb) = match (&result.ready, args.dry_run) {
            (Ready::Import(_), false) => ("✓", "Added"),
            (Ready::Import(_), true) => ("·", "Would add"),
            (Ready::Rebuild(_), false) => ("✓", "Copied the source of"),
            (Ready::Rebuild(_), true) => ("·", "Would copy the source of"),
        };
        say!("{} {verb} {}", green(mark), bold(&result.block.title));
        for file in &result.code {
            say!("  {file}");
        }
        for (folder, count) in &result.picture_folders {
            let word = if *count == 1 { "picture" } else { "pictures" };
            say!("  {folder} · {count} {word}");
        }
        say!("");
        match &result.ready {
            Ready::Import(line) => say!("  Use it:   {}", cyan(line)),
            Ready::Rebuild(stack) => {
                say!("  Next:     your coding agent rebuilds it in {stack}, for your company.");
            }
        }
        let mut licences: Vec<&str> = Vec::new();
        for credit in &result.block.credits {
            if !licences.contains(&credit.licence.as_str()) {
                licences.push(&credit.licence);
            }
        }
        if !licences.is_empty() {
            say!("  Pictures: {}", licences.join(", "));
        }
        say!("\n  Tell your agent:\n  {}\n", cyan(&result.prompt));
    }
    if !packages.is_empty() {
        let command = install_command(&root, &packages);
        if args.dry_run || args.no_install {
            say!("  Needs: {command}");
        } else {
            say!("{}", dim(format!("  Installing: {command}")));
            if !install_packages(&root, &packages) {
                eprintln!("{}", yellow(format!("  ! The install didn't finish. Run it yourself: {command}")));
            }
        }
    }
    if args.dry_run {
        say!("{}", dim("Dry run: nothing was written. Drop --dry-run to add it."));
    }
    Ok(true)
}

fn run_lint(args: &Args, cwd: &Path) -> Result<bool> {
    let Some(design) = args.words.get(1) else {
        return Err(Error::new(format!("Which design? Try: {NAME} lint ./DESIGN.md")));
    };
    let (source, content) = load_design(design, cwd)?;
    let file = if let Source::File(path) = &source { Some(path.as_path()) } else { None };
    let resolved = resolve_design(&content, file);
    say!("{}", format_lint(&resolved, design));
    Ok(resolved.valid())
}

fn run_undo(args: &Args, cwd: &Path) -> Result<bool> {
    if args.list {
        let entries = history::read_history(cwd)?.entries;
        if entries.is_empty() {
            say!("{NAME} hasn't changed this project yet.");
            return Ok(true);
        }
        say!("Newest first. {NAME} undo restores the top one.\n");
        for entry in entries.iter().rev() {
            let at: String = entry.at.replace('T', " ").chars().take(19).collect();
            say!("  {}  {} → {}", dim(at), bold(&entry.design), entry.file);
        }
        return Ok(true);
    }
    let entry = history::undo(cwd)?;
    say!("{} Took {} off {}.", green("✓"), bold(&entry.design), bold(&entry.file));
    let left = history::read_history(cwd)?.entries;
    if let Some(last) = left.last() {
        say!("{}", dim(format!("  {} more to undo; it now wears {}.", left.len(), last.design)));
    }
    Ok(true)
}

/// Ask once whether the backup folder should go in .gitignore.
fn offer_gitignore(root: &Path) -> Result<()> {
    if history::is_ignored(root) || history::read_history(root)?.gitignore_asked {
        return Ok(());
    }
    if !std::io::stdin().is_terminal() || !std::io::stdout().is_terminal() {
        say!("{}", dim(format!("  Backups are in {FOLDER}/. Add it to .gitignore to keep them out of git.")));
        return Ok(());
    }
    print!("\n  Add {FOLDER}/ (the backups) to .gitignore? (Y/n) ");
    let mut answer = String::new();
    let read = std::io::stdout().flush().and_then(|()| std::io::stdin().read_line(&mut answer));
    if !matches!(read, Ok(1..)) {
        return Ok(());
    }
    history::mark_gitignore_asked(root)?;
    let answer = answer.trim().to_lowercase();
    if answer.is_empty() || answer.starts_with('y') {
        history::add_to_gitignore(root)?;
        say!("  {} Added to .gitignore.", green("✓"));
    }
    Ok(())
}

fn report(error: &Error) {
    eprintln!("{}", red(format!("✗ {error}")));
    let Error::InvalidDesign { findings, .. } = error else { return };
    for f in findings.iter().take(8) {
        let message = f.message.lines().next().unwrap_or_default();
        let path = f.path.as_ref().map(|path| dim(format!("{path}  "))).unwrap_or_default();
        eprintln!("  {path}{message}");
    }
    if findings.len() > 8 {
        eprintln!("{}", dim(format!("  …and {} more", findings.len() - 8)));
    }
    eprintln!("\nFix these in the DESIGN.md and run {NAME} apply again.");
}

fn main() -> ExitCode {
    match run() {
        Ok(true) => ExitCode::SUCCESS,
        Ok(false) => ExitCode::FAILURE,
        Err(error) => {
            report(&error);
            ExitCode::FAILURE
        }
    }
}
