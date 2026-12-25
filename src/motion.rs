//! How a design moves: its motion tokens, or a preset that fits how it describes itself.

use crate::js::{num, round, round_to};
use crate::theme::Source;
use crate::{NAME, ResolvedDesign};

/// The motion values that get written. Durations in ms, distances in px.
#[derive(Clone, Debug, PartialEq)]
pub struct Values {
    pub duration_fast: f64,
    pub duration_base: f64,
    pub duration_slow: f64,
    pub delay_base: f64,
    /// For things arriving or reacting: colour, hover, focus.
    pub ease_out: String,
    /// For things moving from one place to another.
    pub ease_in_out: String,
    /// For entrances and presses; a real spring as CSS `linear()`.
    pub ease_spring: String,
    pub enter_distance: f64,
    pub press_scale: f64,
    pub hover_lift: f64,
    pub stagger: f64,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Preset {
    Calm,
    Lively,
    Springy,
}

impl Preset {
    pub fn name(self) -> &'static str {
        match self {
            Preset::Calm => "calm",
            Preset::Lively => "lively",
            Preset::Springy => "springy",
        }
    }

    pub fn values(self) -> Values {
        let ([fast, base, slow], ease_out, damping, [distance, scale, lift, stagger]) = match self {
            Preset::Calm => {
                ([120.0, 200.0, 320.0], "cubic-bezier(0.25, 1, 0.5, 1)", 1.0, [4.0, 0.99, 0.0, 30.0])
            }
            Preset::Lively => {
                ([100.0, 180.0, 300.0], "cubic-bezier(0.16, 1, 0.3, 1)", 0.75, [8.0, 0.97, -1.0, 40.0])
            }
            Preset::Springy => {
                ([110.0, 220.0, 450.0], "cubic-bezier(0.16, 1, 0.3, 1)", 0.55, [14.0, 0.94, -2.0, 50.0])
            }
        };
        Values {
            duration_fast: fast,
            duration_base: base,
            duration_slow: slow,
            delay_base: 0.0,
            ease_out: ease_out.into(),
            ease_in_out: "cubic-bezier(0.65, 0, 0.35, 1)".into(),
            ease_spring: spring_easing(damping),
            enter_distance: distance,
            press_scale: scale,
            hover_lift: lift,
            stagger,
        }
    }
}

/// Sample a damped spring into a CSS `linear()` easing. `damping` is the damping ratio:
/// 1 settles without overshoot, 0.75 overshoots ~3%, 0.55 ~13%.
pub fn spring_easing(damping: f64) -> String {
    const SAMPLES: u32 = 32;
    // Scale the spring so its envelope has decayed to 0.5% at the end of the animation.
    let omega = libm::log(200.0) / damping;
    let at = |t: f64| {
        if damping >= 1.0 {
            return 1.0 - libm::exp(-omega * t) * (1.0 + omega * t);
        }
        let wd = omega * (1.0 - damping * damping).sqrt();
        let decay = libm::exp(-damping * omega * t);
        1.0 - decay * (libm::cos(wd * t) + damping * omega / wd * libm::sin(wd * t))
    };
    let points: Vec<String> =
        (0..=SAMPLES)
            .map(|i| {
                if i == SAMPLES {
                    "1".into()
                } else {
                    num(round_to(at(f64::from(i) / f64::from(SAMPLES)), 3))
                }
            })
            .collect();
    format!("linear({})", points.join(", "))
}

#[derive(Debug)]
pub struct MotionTheme {
    pub preset: Preset,
    pub reason: String,
    pub values: Values,
    /// The values that came from the design's own tokens, and which.
    pub sources: Vec<(&'static str, Source)>,
}

struct Token<'a> {
    name: &'a str,
    key: String,
    duration: Option<f64>,
    delay: Option<f64>,
    ease: Option<&'a str>,
}

const DURATIONS: [&str; 3] = ["durationFast", "durationBase", "durationSlow"];

/// Turn a design's `motion` tokens into motion values. Tokens win where they exist; everything
/// else comes from the preset that best matches the design's described character.
pub fn map_motion(design: &ResolvedDesign) -> MotionTheme {
    let (preset, reason) = choose_preset(design);
    let mut values = preset.values();
    let mut sources: Vec<(&'static str, Source)> = Vec::new();

    let tokens: Vec<Token> = design
        .system
        .motion
        .iter()
        .map(|(name, motion)| Token {
            name,
            key: name.to_lowercase(),
            duration: motion.duration.as_deref().and_then(parse_duration),
            delay: motion.delay.as_deref().and_then(parse_duration),
            ease: motion.timing_function.as_deref().filter(|ease| is_safe_easing(ease)),
        })
        .collect();

    // Durations: by name first, then the remaining ones in order of length.
    let mut slots: [Option<&Token>; 3] = [None; 3];
    let by_name = [
        (0, re!(r"fast|quick|micro|instant|short|hover|press|tap")),
        (2, re!(r"slow|long|emphasi|page|modal|dialog|overlay|large")),
        (1, re!(r"base|default|standard|normal|medium|enter|exit|regular")),
    ];
    let mut rest: Vec<&Token> = tokens.iter().filter(|t| t.duration.is_some()).collect();
    for (slot, pattern) in by_name {
        if let Some(i) = rest.iter().position(|t| pattern.is_match(&t.key)) {
            slots[slot] = Some(rest.remove(i));
        }
    }
    rest.sort_by(|a, b| a.duration.partial_cmp(&b.duration).unwrap_or(std::cmp::Ordering::Equal));
    if rest.len() == 1 && slots[1].is_none() {
        slots[1] = Some(rest[0]);
    } else {
        let mut rest = rest.into_iter();
        for slot in slots.iter_mut().filter(|slot| slot.is_none()) {
            *slot = rest.next();
        }
    }
    let token_source = |token: &Token, field: &str| Source::Token(format!("motion.{}.{field}", token.name));
    for (i, token) in slots.iter().enumerate() {
        let Some(token) = token else { continue };
        let value = match i {
            0 => &mut values.duration_fast,
            1 => &mut values.duration_base,
            _ => &mut values.duration_slow,
        };
        *value = token.duration.unwrap_or(*value);
        sources.push((DURATIONS[i], token_source(token, "duration")));
    }
    if let Some((token, delay)) = slots[1].and_then(|token| Some((token, token.delay?))) {
        values.delay_base = delay;
        sources.push(("delayBase", token_source(token, "delay")));
    }

    // Easings: a named in-out curve, then the base token's curve, then any curve the design uses.
    let mut curved: Vec<(&Token, &str)> = tokens
        .iter()
        .filter_map(|t| Some((t, t.ease?)))
        .filter(|(_, ease)| !ease.starts_with("linear") && !ease.starts_with("step"))
        .collect();
    let mut take = |pattern: &regex::Regex| {
        curved.iter().position(|(t, _)| pattern.is_match(&t.key)).map(|i| curved.remove(i))
    };
    let in_out = take(re!(r"in-?out|standard|move"));
    let out = take(re!(r"out|enter|base|default|emphasi")).or_else(|| curved.first().copied());
    if let Some((token, ease)) = out {
        values.ease_out = ease.into();
        sources.push(("easeOut", token_source(token, "timingFunction")));
    }
    if let Some((token, ease)) = in_out {
        values.ease_in_out = ease.into();
        sources.push(("easeInOut", token_source(token, "timingFunction")));
    }

    // The design's own spring, written as linear(): one named so, then the first that overshoots.
    // Any other linear() curve, such as a plain fade, would take the bounce out of every spring.
    let named = re!(r"spring|bounce|elastic");
    let spring = tokens
        .iter()
        .filter_map(|token| Some((token, token.ease.filter(|ease| is_linear_easing(ease))?)))
        .filter(|(token, ease)| named.is_match(&token.key) || overshoots(ease))
        .min_by_key(|(token, _)| !named.is_match(&token.key));
    if let Some((token, ease)) = spring {
        values.ease_spring = ease.into();
        sources.push(("easeSpring", token_source(token, "timingFunction")));
    }

    MotionTheme { preset, reason, values, sources }
}

/// Words in a design's own prose suggest how it should move.
fn choose_preset(design: &ResolvedDesign) -> (Preset, String) {
    let about = re!(r"(?i)overview|brand|style|motion|voice");
    let mut text = design.system.description.clone().unwrap_or_default();
    for section in design.sections.iter().filter(|s| about.is_match(&s.heading)) {
        text.push('\n');
        text.push_str(&section.content);
    }
    // "Never bounce", "not playful or cute", "no springy overshoot": words a design turns down.
    let turned_down = re!(
        r"(?i)(?-u:\b)(?:never|not|no|don['’]t|avoid|without|nothing|isn['’]t)(?-u:\b)(?:\s+(?:be|use|a|an|any|too|overly|very))*\s+[0-9A-Za-z_-]+(?:(?:,\s*|\s+(?:or|and|nor)\s+|,\s*(?:or|and|nor)\s+)[0-9A-Za-z_-]+)*"
    );
    let text = turned_down.replace_all(&text, "");
    let hits = |pattern: &regex::Regex| {
        let mut words: Vec<String> = Vec::new();
        for word in pattern.find_iter(&text).map(|m| m.as_str().to_lowercase()) {
            if !words.contains(&word) {
                words.push(word);
            }
        }
        words
    };
    let calm = hits(re!(
        r"(?i)(?-u:\b)(calm|quiet|restrained|minimal(ist)?|understated|serene|editorial|luxur[0-9a-z_]*|elegant|refined|serious|sober|subtle|austere|precise|professional|enterprise)(?-u:\b)"
    ));
    let springy = hits(re!(
        r"(?i)(?-u:\b)(playful|fun|bouncy|bounce|springy|joyful|whimsical|friendly|cheerful|energetic|vibrant|delightful|delight|cute|toy-?like)(?-u:\b)"
    ));
    let because = |words: &[String]| {
        let words: Vec<String> = words.iter().take(3).map(|w| format!("\"{w}\"")).collect();
        format!("the design describes itself as {}", words.join(", "))
    };
    match springy.len().cmp(&calm.len()) {
        std::cmp::Ordering::Greater => (Preset::Springy, because(&springy)),
        std::cmp::Ordering::Less => (Preset::Calm, because(&calm)),
        std::cmp::Ordering::Equal => {
            (Preset::Lively, format!("the design doesn't describe its pace, so {NAME} uses its default"))
        }
    }
}

/// Accept only numeric CSS linear() stops before placing the value in CSS.
pub(crate) fn is_linear_easing(ease: &str) -> bool {
    let Some(body) = ease.strip_prefix("linear(").and_then(|s| s.strip_suffix(')')) else { return false };
    let number = re!(r"^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$");
    let valid_stop = |stop: &str| {
        let parts: Vec<_> = stop.split_ascii_whitespace().collect();
        if parts.is_empty() || parts.len() > 3 {
            return false;
        }
        let mut output = None;
        for (i, part) in parts.iter().enumerate() {
            let value = part.strip_suffix('%').unwrap_or(part);
            if !number.is_match(value) || !value.parse::<f64>().is_ok_and(f64::is_finite) {
                return false;
            }
            if !part.ends_with('%') && output.replace(i).is_some() {
                return false;
            }
        }
        // With two positions, the percentages must be adjacent.
        output.is_some_and(|i| parts.len() < 3 || i == 0 || i == 2)
    };
    let mut stops = body.split(',');
    stops.next().is_some_and(valid_stop) && stops.next().is_some_and(valid_stop) && stops.all(valid_stop)
}

/// Whether a valid linear() curve passes its target on the way, as a spring does.
fn overshoots(ease: &str) -> bool {
    ease.trim_start_matches("linear(")
        .trim_end_matches(')')
        .split(|c: char| c == ',' || c.is_ascii_whitespace())
        .filter_map(|part| part.parse::<f64>().ok()) // leaves the percentages out
        .any(|output| output > 1.0)
}

/// Checked again before anything reaches a stylesheet.
fn is_safe_easing(ease: &str) -> bool {
    if ease.starts_with("linear(") {
        return is_linear_easing(ease);
    }
    re!(r"^(linear|ease|ease-in|ease-out|ease-in-out|step-start|step-end|cubic-bezier\(\s*-?[0-9.]+\s*(,\s*-?[0-9.]+\s*){3}\)|steps\(\s*[0-9]+\s*(,\s*[a-z-]+\s*)?\))$")
        .is_match(ease)
}

fn parse_duration(text: &str) -> Option<f64> {
    let parts = re!(r"^([0-9]+(?:\.[0-9]+)?)(ms|s)$").captures(text.trim())?;
    let ms = parts[1].parse::<f64>().ok()? * if &parts[2] == "s" { 1000.0 } else { 1.0 };
    (ms > 0.0 && ms <= 2000.0).then(|| round(ms))
}

/// Render the motion layer for a Tailwind v4 stylesheet (or, without `tailwind`, plain CSS):
/// - new defaults for every `transition` utility, so the app's existing hovers and focus states
///   pick up the design's pace without touching a component;
/// - `--cui-*` variables and three effects: `cui-hover`, `cui-press`, `cui-enter`;
/// - a reduced-motion block that turns movement off and keeps fades short.
pub fn render_motion_css(motion: &MotionTheme, tailwind: bool) -> String {
    let v = &motion.values;
    // Without Tailwind there are no utilities to retune; the three effects become plain classes.
    let effect = if tailwind { "@utility " } else { "." };
    let defaults = if tailwind {
        format!(
            "@theme {{
  --default-transition-duration: {}ms;
  --default-transition-timing-function: {out};
  --ease-cui: {out};
  --ease-cui-in-out: {};
  --ease-cui-spring: {};
}}

",
            num(v.duration_base),
            v.ease_in_out,
            v.ease_spring,
            out = v.ease_out,
        )
    } else {
        String::new()
    };
    format!(
        "/* Motion by {NAME}: {preset} preset, because {reason}. */
{defaults}:root {{
  --cui-duration-fast: {fast}ms;
  --cui-duration-base: {base}ms;
  --cui-delay: {delay}ms;
  --cui-duration-slow: {slow}ms;
  --cui-ease-out: {ease_out};
  --cui-ease-in-out: {ease_in_out};
  --cui-ease-spring: {ease_spring};
  --cui-enter-distance: {distance}px;
  --cui-press-scale: {scale};
  --cui-hover-lift: {lift}px;
  --cui-stagger: {stagger}ms;
}}

@keyframes cui-enter {{
  from {{
    opacity: 0;
    transform: translateY(var(--cui-enter-distance));
  }}
}}

{effect}cui-hover {{
  transition-property: transform, box-shadow, background-color, border-color, color;
  transition-duration: var(--cui-duration-fast);
  transition-timing-function: var(--cui-ease-out);
  &:hover {{
    transform: translateY(var(--cui-hover-lift));
  }}
}}

{effect}cui-press {{
  transition-property: transform, background-color, color;
  transition-duration: var(--cui-duration-fast);
  transition-timing-function: var(--cui-ease-spring);
  &:active {{
    transform: scale(var(--cui-press-scale));
  }}
}}

{effect}cui-enter {{
  animation: cui-enter var(--cui-duration-slow) var(--cui-ease-spring) both;
  animation-delay: calc(var(--cui-delay) + var(--cui-index, 0) * var(--cui-stagger));
}}

@media (prefers-reduced-motion: reduce) {{
  :root {{
    --cui-enter-distance: 0px;
    --cui-press-scale: 1;
    --cui-hover-lift: 0px;
    --cui-stagger: 0ms;
    --cui-delay: 0ms;
    --cui-duration-slow: var(--cui-duration-fast);
  }}
}}
",
        preset = motion.preset.name(),
        reason = motion.reason.replace("*/", ""),
        fast = num(v.duration_fast),
        base = num(v.duration_base),
        delay = num(v.delay_base),
        slow = num(v.duration_slow),
        ease_out = v.ease_out,
        ease_in_out = v.ease_in_out,
        ease_spring = v.ease_spring,
        distance = num(v.enter_distance),
        scale = num(v.press_scale),
        lift = num(v.hover_lift),
        stagger = num(v.stagger),
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::resolve_design;

    fn motion(front: &str, prose: &str) -> MotionTheme {
        let source =
            format!("---\ncolors:\n  primary: \"#123456\"\n{front}\n---\n\n## Overview\n\n{prose}\n");
        map_motion(&resolve_design(&source, None))
    }

    #[test]
    fn springs_start_still_and_settle() {
        for damping in [1.0, 0.75, 0.55] {
            let easing = spring_easing(damping);
            assert!(easing.starts_with("linear(0, ") && easing.ends_with(", 1)"));
        }
        let peak = |damping| {
            let easing = spring_easing(damping);
            let points = easing[7..easing.len() - 1].split(", ").map(|p| p.parse::<f64>().unwrap());
            points.fold(0.0, f64::max)
        };
        assert_eq!(peak(1.0), 1.0);
        assert!(peak(0.55) > peak(0.75) && peak(0.75) > 1.0);
    }

    #[test]
    fn picks_a_preset_from_the_prose() {
        assert_eq!(motion("", "A calm, editorial page.").preset, Preset::Calm);
        assert_eq!(motion("", "Playful and bouncy.").preset, Preset::Springy);
        assert_eq!(motion("", "A page.").preset, Preset::Lively);
        assert_eq!(motion("", "Never bounce. Not playful or cute. Quiet.").preset, Preset::Calm);
    }

    #[test]
    fn uses_the_designs_own_tokens() {
        let m = motion(
            "motion:\n  hover:\n    duration: 90ms\n  enter:\n    duration: 240ms\n    delay: 20ms\n    timingFunction: cubic-bezier(0.2, 0, 0, 1)\n  page:\n    duration: 500ms\n  move:\n    duration: 260ms\n    timingFunction: ease-in-out",
            "",
        );
        assert_eq!(
            (m.values.duration_fast, m.values.duration_base, m.values.duration_slow),
            (90.0, 240.0, 500.0)
        );
        assert_eq!(m.values.delay_base, 20.0);
        assert_eq!(m.values.ease_out, "cubic-bezier(0.2, 0, 0, 1)");
        assert_eq!(m.values.ease_in_out, "ease-in-out");
        assert!(m.sources.contains(&("durationBase", Source::Token("motion.enter.duration".into()))));
    }

    #[test]
    fn maps_linear_curves_to_the_spring_without_accepting_unsafe_css() {
        for curve in [
            "linear(0, 0.5, 1.1, 1)",
            "linear(0 0%, .5 20% 40%, 1 100%)",
            "linear(0, 20% 40% .5, 1)",
            "linear(-.1, 1e0)",
        ] {
            let front = format!("motion:\n  spring:\n    duration: 250ms\n    timingFunction: \"{curve}\"");
            let report =
                crate::lint::lint(&format!("---\ncolors:\n  primary: \"#123456\"\n{front}\n---\n"), None);
            assert!(
                !report.findings.iter().any(|f| f.path.as_deref() == Some("motion.spring.timingFunction")
                    && f.severity == crate::lint::Severity::Error),
                "{curve}"
            );
            let mapped = motion(&front, "");
            assert_eq!(mapped.values.ease_spring, curve);
            assert!(
                mapped
                    .sources
                    .contains(&("easeSpring", Source::Token("motion.spring.timingFunction".into())))
            );
            assert!(render_motion_css(&mapped, false).contains(curve));
        }

        for curve in [
            "linear(0)",
            "linear(0, nope)",
            "linear(0%, 1)",
            "linear(0, 10% 1 20%)",
            "linear(0, 1 20% 30% 40%)",
            "linear(0, 1e999)",
            "linear(0, 1); color: red",
        ] {
            let front = format!("motion:\n  spring:\n    duration: 250ms\n    timingFunction: \"{curve}\"");
            let report =
                crate::lint::lint(&format!("---\ncolors:\n  primary: \"#123456\"\n{front}\n---\n"), None);
            assert!(
                report.findings.iter().any(|f| f.path.as_deref() == Some("motion.spring.timingFunction")
                    && f.severity == crate::lint::Severity::Error),
                "{curve}"
            );
            assert!(!is_safe_easing(curve), "{curve}");
        }
    }

    #[test]
    fn prefers_a_named_spring_when_multiple_linear_curves_are_present() {
        let curve = spring_easing(0.55);
        let front = format!(
            "motion:\n  hover:\n    timingFunction: linear(0, 1)\n  spring:\n    timingFunction: \"{curve}\""
        );
        let mapped = motion(&front, "");
        assert_eq!(mapped.values.ease_spring, curve);
        assert!(
            mapped.sources.contains(&("easeSpring", Source::Token("motion.spring.timingFunction".into())))
        );
    }

    #[test]
    fn an_unnamed_linear_curve_is_the_spring_only_when_it_overshoots() {
        let flat = motion("motion:\n  hover:\n    timingFunction: linear(0, 0.4 120%, 1)", "");
        assert_eq!(flat.values.ease_spring, flat.preset.values().ease_spring);
        assert!(!flat.sources.iter().any(|(key, _)| *key == "easeSpring"));

        let bouncy = motion("motion:\n  pop:\n    timingFunction: linear(0, 1.2 60%, 1)", "");
        assert_eq!(bouncy.values.ease_spring, "linear(0, 1.2 60%, 1)");
    }

    #[test]
    fn plain_css_gets_classes_instead_of_utilities() {
        let m = motion("", "");
        assert!(render_motion_css(&m, true).contains("@utility cui-press"));
        let plain = render_motion_css(&m, false);
        assert!(plain.contains("\n.cui-press {") && !plain.contains("@theme"));
        assert!(plain.contains("prefers-reduced-motion"));
    }
}
