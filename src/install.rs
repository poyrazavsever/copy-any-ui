//! Installing npm packages with the project's own package manager.

use std::path::Path;
use std::process::Command;

/// The project's package manager, judged by its lockfile.
fn package_manager(root: &Path) -> &'static str {
    let locks =
        [("pnpm-lock.yaml", "pnpm"), ("yarn.lock", "yarn"), ("bun.lock", "bun"), ("bun.lockb", "bun")];
    locks.iter().find(|(file, _)| root.join(file).exists()).map_or("npm", |(_, manager)| manager)
}

/// Expo picks the version of a package that fits the app's SDK, with the project's own manager.
fn is_expo(root: &Path) -> bool {
    let package = crate::files::read_json(&root.join("package.json")).ok().flatten();
    package.is_some_and(|p| crate::project::dependencies_of(&p).contains("expo"))
}

/// The install command, ready to print.
pub fn install_command(root: &Path, packages: &[String]) -> String {
    if is_expo(root) {
        return format!("npx expo install {}", packages.join(" "));
    }
    let manager = package_manager(root);
    let verb = if manager == "npm" { "install" } else { "add" };
    format!("{manager} {verb} {}", packages.join(" "))
}

/// Install packages. Returns true when it worked.
pub fn install_packages(root: &Path, packages: &[String]) -> bool {
    // npm package names only: nothing a shell would read as a command.
    let name = re!(r"^(@[a-z0-9][0-9A-Za-z_.-]*/)?[a-z0-9][0-9A-Za-z_.-]*$");
    if packages.is_empty() {
        return true;
    }
    if !packages.iter().all(|p| name.is_match(p)) {
        return false;
    }
    let command = install_command(root, packages);
    // Package managers are .cmd files on Windows, which only run through a shell.
    let status = if cfg!(windows) {
        Command::new("cmd").args(["/C", &command]).current_dir(root).status()
    } else {
        let mut words = command.split(' ');
        Command::new(words.next().unwrap_or_default()).args(words).current_dir(root).status()
    };
    status.is_ok_and(|status| status.success())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn follows_the_lockfile() {
        let command = |lock: &str| {
            let dir = tempfile::tempdir().unwrap();
            std::fs::write(dir.path().join(lock), "").unwrap();
            install_command(dir.path(), &["@fontsource/inter".into(), "b".into()])
        };
        assert_eq!(command("pnpm-lock.yaml"), "pnpm add @fontsource/inter b");
        assert_eq!(command("yarn.lock"), "yarn add @fontsource/inter b");
        assert_eq!(command("bun.lock"), "bun add @fontsource/inter b");
        assert_eq!(command("package-lock.json"), "npm install @fontsource/inter b");
    }

    #[test]
    fn refuses_anything_that_is_not_a_package_name() {
        assert!(!install_packages(Path::new("."), &["@fontsource/inter && echo hi".into()]));
        assert!(install_packages(Path::new("."), &[]));
    }
}
