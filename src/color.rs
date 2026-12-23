//! Colour math for theme mapping: OKLCH (what shadcn/ui and Tailwind v4 use), WCAG contrast,
//! gamut mapping and contrast repair. Formulas from Björn Ottosson's OKLab and WCAG 2.2.
//!
//! The maths goes through `libm`, so every platform writes the same digits.

use crate::js;
use std::f64::consts::PI;

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Oklch {
    /// Perceptual lightness, 0–1.
    pub l: f64,
    /// Chroma, 0 to roughly 0.37 inside sRGB.
    pub c: f64,
    /// Hue in degrees, 0–360. Meaningless when chroma is ~0.
    pub h: f64,
    /// Opacity, 0–1.
    pub alpha: f64,
}

type Rgb = [f64; 3];

pub const WHITE: Oklch = Oklch::new(1.0, 0.0, 0.0);
pub const BLACK: Oklch = Oklch::new(0.0, 0.0, 0.0);

impl Oklch {
    pub const fn new(l: f64, c: f64, h: f64) -> Self {
        Self { l, c, h, alpha: 1.0 }
    }

    pub const fn with_alpha(self, alpha: f64) -> Self {
        Self { alpha, ..self }
    }

    /// The colour as OKLab: lightness, green–red, blue–yellow.
    fn lab(self) -> [f64; 3] {
        let hue = self.h * PI / 180.0;
        [self.l, self.c * libm::cos(hue), self.c * libm::sin(hue)]
    }

    fn to_linear(self) -> Rgb {
        let [l, a, b] = self.lab();
        let l_ = libm::pow(l + 0.3963377774 * a + 0.2158037573 * b, 3.0);
        let m_ = libm::pow(l - 0.1055613458 * a - 0.0638541728 * b, 3.0);
        let s_ = libm::pow(l - 0.0894841775 * a - 1.291485548 * b, 3.0);
        [
            4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
            -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
            -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
        ]
    }

    fn from_linear([r, g, b]: Rgb, alpha: f64) -> Self {
        let l_ = libm::cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
        let m_ = libm::cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
        let s_ = libm::cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
        let l = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
        let a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
        let b = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
        let c = libm::hypot(a, b);
        let h = if c < 1e-4 { 0.0 } else { libm::atan2(b, a) * 180.0 / PI };
        Self { l, c, h: (h + 360.0) % 360.0, alpha }
    }
}

fn to_linear(v: f64) -> f64 {
    if v <= 0.04045 { v / 12.92 } else { libm::pow((v + 0.055) / 1.055, 2.4) }
}

fn from_linear(v: f64) -> f64 {
    if v <= 0.0031308 { v * 12.92 } else { 1.055 * libm::pow(v, 1.0 / 2.4) - 0.055 }
}

/// Read `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`.
pub fn parse_hex(hex: &str) -> Option<Oklch> {
    let text = hex.trim();
    let mut value = text.strip_prefix('#').unwrap_or(text).to_string();
    if !value.bytes().all(|b| b.is_ascii_hexdigit()) {
        return None;
    }
    if matches!(value.len(), 3 | 4) {
        value = value.chars().flat_map(|c| [c, c]).collect();
    }
    if !matches!(value.len(), 6 | 8) {
        return None;
    }
    let channel = |i: usize| f64::from(u8::from_str_radix(&value[i..i + 2], 16).unwrap_or(0)) / 255.0;
    let alpha = if value.len() == 8 { channel(6) } else { 1.0 };
    Some(Oklch::from_linear([to_linear(channel(0)), to_linear(channel(2)), to_linear(channel(4))], alpha))
}

fn in_gamut(rgb: Rgb) -> bool {
    rgb.iter().all(|v| (-1e-4..=1.0 + 1e-4).contains(v))
}

/// Bring a colour inside sRGB by lowering chroma only, so lightness and hue stay put.
pub fn to_gamut(color: Oklch) -> Oklch {
    let color = Oklch { l: color.l.clamp(0.0, 1.0), ..color };
    if in_gamut(color.to_linear()) {
        return color;
    }
    let (mut lo, mut hi) = (0.0, color.c);
    for _ in 0..24 {
        let mid = (lo + hi) / 2.0;
        if in_gamut(Oklch { c: mid, ..color }.to_linear()) {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    Oklch { c: lo, ..color }
}

/// sRGB bytes, ignoring alpha.
pub fn to_rgb(color: Oklch) -> [u8; 3] {
    to_gamut(color)
        .to_linear()
        .map(|v| js::round(from_linear(v.clamp(0.0, 1.0)).clamp(0.0, 1.0) * 255.0) as u8)
}

/// CSS `oklch()` with the precision shadcn/ui uses.
pub fn to_css(color: Oklch) -> String {
    let Oklch { l, c, h, alpha } = to_gamut(color);
    let part = |v: f64| js::num(js::round_to(v, 3));
    let grey = c < 0.0005;
    let (chroma, hue) = if grey { ("0".into(), "0".into()) } else { (part(c), part(h)) };
    let body = format!("{} {chroma} {hue}", part(l));
    if alpha < 1.0 {
        format!("oklch({body} / {}%)", js::num(js::round_to(alpha * 100.0, 1)))
    } else {
        format!("oklch({body})")
    }
}

/// WCAG relative luminance, ignoring alpha.
pub fn luminance(color: Oklch) -> f64 {
    let [r, g, b] = to_gamut(color).to_linear().map(|v| v.clamp(0.0, 1.0));
    0.2126 * r + 0.7152 * g + 0.0722 * b
}

/// WCAG contrast ratio, 1–21.
pub fn contrast(a: Oklch, b: Oklch) -> f64 {
    let (la, lb) = (luminance(a), luminance(b));
    (la.max(lb) + 0.05) / (la.min(lb) + 0.05)
}

/// Interpolate in OKLab, which keeps mixes from going muddy or shifting hue.
pub fn mix(from: Oklch, to: Oklch, amount: f64) -> Oklch {
    let ([l1, a1, b1], [l2, a2, b2]) = (from.lab(), to.lab());
    let a = a1 + (a2 - a1) * amount;
    let b = b1 + (b2 - b1) * amount;
    let c = libm::hypot(a, b);
    let h = if c < 1e-4 { from.h } else { (libm::atan2(b, a) * 180.0 / PI + 360.0) % 360.0 };
    to_gamut(Oklch { l: l1 + (l2 - l1) * amount, c, h, alpha: from.alpha + (to.alpha - from.alpha) * amount })
}

/// Move `fg`'s lightness, keeping hue and as much chroma as sRGB allows, until it reaches `min`
/// contrast against `bg`. Picks whichever direction needs the smaller change. `None` when `fg`
/// already passes.
pub fn repair_contrast(fg: Oklch, bg: Oklch, min: f64) -> Option<Oklch> {
    if contrast(fg, bg) >= min {
        return None;
    }
    let mut candidates: Vec<Oklch> =
        [0.0, 1.0].into_iter().filter_map(|target| search_lightness(fg, bg, min, target)).collect();
    candidates.sort_by(|a, b| (a.l - fg.l).abs().total_cmp(&(b.l - fg.l).abs()));
    Some(candidates.first().copied().unwrap_or(if contrast(WHITE, bg) > contrast(BLACK, bg) {
        WHITE
    } else {
        BLACK
    }))
}

/// `fg` itself when it already passes, or the closest shade of it that does.
pub fn ensure_contrast(fg: Oklch, bg: Oklch, min: f64) -> Oklch {
    repair_contrast(fg, bg, min).unwrap_or(fg)
}

fn search_lightness(fg: Oklch, bg: Oklch, min: f64, target: f64) -> Option<Oklch> {
    let at = |l: f64| to_gamut(Oklch { l, ..fg });
    if contrast(at(target), bg) < min {
        return None;
    }
    let (mut pass, mut fail) = (target, fg.l);
    for _ in 0..30 {
        let mid = (pass + fail) / 2.0;
        if contrast(at(mid), bg) >= min {
            pass = mid;
        } else {
            fail = mid;
        }
    }
    Some(at(pass))
}

/// The most readable of some text colours on `bg`; the first one wins a draw.
pub fn best_text(bg: Oklch, options: &[Oklch]) -> Oklch {
    let mut best = options.first().copied().unwrap_or(WHITE);
    for option in options.iter().copied().skip(1) {
        if contrast(option, bg) > contrast(best, bg) {
            best = option;
        }
    }
    best
}

#[cfg(test)]
mod tests {
    use super::*;

    fn hex(text: &str) -> Oklch {
        parse_hex(text).unwrap()
    }

    #[test]
    fn matches_known_oklch_values() {
        assert_eq!(to_css(hex("#ffffff")), "oklch(1 0 0)");
        assert_eq!(to_css(hex("#000")), "oklch(0 0 0)");
        assert_eq!(to_css(hex("#ff0000")), "oklch(0.628 0.258 29.234)");
        assert_eq!(to_css(hex("#00000080")), "oklch(0 0 0 / 50.2%)");
    }

    #[test]
    fn survives_a_round_trip() {
        for text in ["#1e4e79", "#fffefc", "#e11d48", "#0a0a0a"] {
            let [r, g, b] = to_rgb(hex(text));
            assert_eq!(format!("#{r:02x}{g:02x}{b:02x}"), text);
        }
        assert!(parse_hex("#12").is_none());
        assert!(parse_hex("teal").is_none());
    }

    #[test]
    fn measures_wcag_contrast() {
        assert!((contrast(WHITE, BLACK) - 21.0).abs() < 0.01);
        assert!((contrast(hex("#767676"), WHITE) - 4.54).abs() < 0.01);
    }

    #[test]
    fn repairs_contrast_and_keeps_the_hue() {
        let pale = hex("#9bd3ff");
        let fixed = ensure_contrast(pale, WHITE, 4.5);
        assert!(contrast(fixed, WHITE) >= 4.5);
        assert!((fixed.h - pale.h).abs() < 1.0);
        assert_eq!(repair_contrast(BLACK, WHITE, 4.5), None);
    }

    #[test]
    fn keeps_colours_inside_srgb() {
        let wild = to_gamut(Oklch::new(0.7, 0.4, 145.0));
        assert!(wild.c < 0.4 && wild.l == 0.7);
    }
}
