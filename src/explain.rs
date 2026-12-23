use crate::NAME;
use crate::apply::Applied;
use crate::fonts::{Choice, Match, Role};
use crate::js::{num, to_fixed};
use crate::term::{bold, dim};
use crate::theme::kits::KitId;
use crate::theme::{COLOR_VARS, Mode, Source};

/// Where every value came from and what was adjusted: the report behind `--explain`.
pub fn explain(r: &Applied) -> String {
    let own = r.theme.mode(r.theme.base);
    let entries = COLOR_VARS.map(|v| (v, own.get(v)));
    let count = |is: fn(&Source) -> bool| entries.iter().filter(|(_, e)| is(&e.source)).count();
    let row = |name: &str, text: String| format!("{}{}{text}", label(""), pad(name, 30));

    let mut lines = vec![
        bold(format!("How {} became your theme", r.design.name().unwrap_or("the design"))),
        String::new(),
        format!(
            "{}{} from tokens · {} derived · {} defaults · {} adjusted for contrast",
            label("Colours"),
            count(|s| matches!(s, Source::Token(_))),
            count(|s| matches!(s, Source::Derived(_))),
            count(|s| matches!(s, Source::Default)),
            r.theme.adjusted()
        ),
        format!(
            "{}{}",
            label(""),
            dim(format!("{} mode is the design's own; the other mode is built from it", r.theme.base.name()))
        ),
    ];
    let kit = r.project.kit;
    if !matches!(kit, KitId::Shadcn | KitId::Tailwind | KitId::Css) {
        let note = format!("names below are {NAME}'s roles; {} gets them as its own variables", kit.label());
        lines.push(format!("{}{}", label(""), dim(note)));
    }
    for (name, entry) in entries.iter().filter(|(_, e)| e.source != Source::Default) {
        lines.push(row(&format!("--{name}"), describe(&entry.source)));
    }
    for mode in Mode::BOTH {
        let theme = r.theme.mode(mode);
        for name in COLOR_VARS {
            let entry = theme.get(name);
            let Some(a) = &entry.adjusted else { continue };
            let why = format!("(was {}:1 on {}, needs {}:1)", to_fixed(a.ratio, 1), a.against, num(a.min));
            lines.push(row(
                &format!("--{name}"),
                format!("{} {} → {} {}", dim(format!("{}:", mode.name())), a.before, entry.css, dim(why)),
            ));
        }
    }
    lines.push(format!(
        "{}{} {}",
        label("Radius"),
        r.theme.radius.css(),
        dim(describe(&r.theme.radius.source))
    ));

    let motion = &r.motion;
    lines.push(String::new());
    lines.push(format!(
        "{}{} preset {}",
        label("Motion"),
        motion.preset.name(),
        dim(format!("({})", motion.reason))
    ));
    lines.extend(motion.sources.iter().map(|(key, source)| row(key, describe(source))));
    if motion.sources.is_empty() {
        lines.push(format!("{}{}", label(""), dim("no motion tokens; all from the preset")));
    }

    lines.push(String::new());
    for choice in [&r.fonts.sans, &r.fonts.heading, &r.fonts.mono] {
        let head = if choice.role == Role::Sans { "Fonts" } else { "" };
        lines.push(format!("{}{}{}", label(head), pad(choice.role.name(), 10), font(choice)));
    }
    lines.join("\n")
}

fn describe(source: &Source) -> String {
    match source {
        Source::Token(token) => format!("from {token}"),
        Source::Derived(from) => format!("derived from {from}"),
        Source::Default => format!("{NAME} default"),
    }
}

fn font(c: &Choice) -> String {
    let from = c.token.as_ref().map(|token| dim(format!(" ({token})"))).unwrap_or_default();
    let family = c.family().unwrap_or_default();
    let asked = c.requested.as_deref().unwrap_or_default();
    match c.matched {
        Match::Exact => format!("{family}{from}"),
        Match::Substitute => format!("{asked} → {family} {}{from}", dim("open stand-in")),
        Match::Fallback => format!("{asked} → {family} {}{from}", dim("unknown font, neutral open one")),
        Match::System => dim("system font, nothing loaded"),
    }
}

fn label(text: &str) -> String {
    dim(pad(text, 10))
}

fn pad(text: &str, width: usize) -> String {
    if text.chars().count() >= width { format!("{text} ") } else { format!("{text:width$}") }
}
