//! Any CSS colour a DESIGN.md may hold, read down to sRGB bytes.

use crate::js::{parse_float, round};
use std::f64::consts::PI;

#[derive(Clone, Debug, PartialEq)]
pub struct Color {
    /// `#rrggbb`, or `#rrggbbaa` when it isn't opaque.
    pub hex: String,
    pub luminance: f64,
    rgb: [f64; 3],
    alpha: f64,
}

const MAX_MIX_DEPTH: usize = 32;

pub fn parse(text: &str) -> Option<Color> {
    read(text, 0)
}

fn read(text: &str, depth: usize) -> Option<Color> {
    if depth > MAX_MIX_DEPTH {
        return None;
    }
    let clean = text.trim().to_lowercase();
    if let Some(hex) = clean.strip_prefix('#') {
        return from_hex(hex);
    }
    if let Ok(i) = NAMED.binary_search_by_key(&clean.as_str(), |(name, _)| name) {
        return from_hex(NAMED[i].1);
    }

    let call = re!(r"^([a-z-]{3,15})\((.*)\)$").captures(&clean)?;
    let name = &call[1];
    if name == "color-mix" {
        return color_mix(&call[2], depth);
    }
    let args = arguments(call[2].trim());
    if !matches!(args.len(), 3 | 4) {
        return None;
    }
    let alpha = args.get(3).map_or(1.0, |a| share(a, 1.0));
    let rgb = match name {
        "rgb" | "rgba" => [share(&args[0], 255.0), share(&args[1], 255.0), share(&args[2], 255.0)],
        "hsl" | "hsla" => hsl(hue(&args[0]), share(&args[1], 1.0), share(&args[2], 1.0)),
        "hwb" => hwb(hue(&args[0]), share(&args[1], 1.0), share(&args[2], 1.0)),
        "lab" => lab(share(&args[0], 100.0), parse_float(&args[1]), parse_float(&args[2])),
        "lch" => {
            let (a, b) = polar(parse_float(&args[1]), hue(&args[2]));
            lab(share(&args[0], 100.0), a, b)
        }
        "oklab" => oklab(share(&args[0], 1.0), parse_float(&args[1]), parse_float(&args[2])),
        "oklch" => {
            let (a, b) = polar(parse_float(&args[1]), hue(&args[2]));
            oklab(share(&args[0], 1.0), a, b)
        }
        _ => return None,
    };
    if rgb.iter().any(|v| v.is_nan()) || alpha.is_nan() {
        return None;
    }
    Some(color(rgb, alpha))
}

fn from_hex(hex: &str) -> Option<Color> {
    if !hex.bytes().all(|b| b.is_ascii_hexdigit()) {
        return None;
    }
    let long = match hex.len() {
        3 | 4 => hex.chars().flat_map(|c| [c, c]).collect(),
        6 | 8 => hex.to_string(),
        _ => return None,
    };
    let byte = |i: usize| f64::from(u8::from_str_radix(&long[i..i + 2], 16).unwrap_or(0));
    let alpha = if long.len() == 8 { byte(6) / 255.0 } else { 1.0 };
    Some(color([byte(0), byte(2), byte(4)], alpha))
}

fn color(rgb: [f64; 3], alpha: f64) -> Color {
    let rgb = rgb.map(|v| round(v).clamp(0.0, 255.0));
    let alpha = alpha.clamp(0.0, 1.0);
    let mut hex = format!("#{:02x}{:02x}{:02x}", rgb[0] as u8, rgb[1] as u8, rgb[2] as u8);
    if alpha < 1.0 {
        hex.push_str(&format!("{:02x}", round(alpha * 255.0) as u8));
    }
    let [r, g, b] = rgb.map(|v| {
        let s = v / 255.0;
        if s <= 0.03928 { s / 12.92 } else { libm::pow((s + 0.055) / 1.055, 2.4) }
    });
    Color { hex, luminance: 0.2126 * r + 0.7152 * g + 0.0722 * b, rgb, alpha }
}

fn hue(text: &str) -> f64 {
    let turn = |unit: &str| text.strip_suffix(unit).map(parse_float);
    let degrees = if let Some(v) = turn("deg") {
        v
    } else if let Some(v) = turn("grad") {
        v * 360.0 / 400.0
    } else if let Some(v) = turn("rad") {
        v * 180.0 / PI
    } else if let Some(v) = turn("turn") {
        v * 360.0
    } else {
        parse_float(text)
    } % 360.0;
    if degrees < 0.0 { degrees + 360.0 } else { degrees }
}

/// A percentage of `whole`, or a plain number.
fn share(text: &str, whole: f64) -> f64 {
    match text.trim().strip_suffix('%') {
        Some(percent) => parse_float(percent) / 100.0 * whole,
        None => parse_float(text),
    }
}

/// Split at the top level, leaving nested calls whole.
fn split(text: &str, is_break: impl Fn(char) -> bool) -> Vec<String> {
    let mut parts = vec![String::new()];
    let mut depth = 0;
    for ch in text.chars() {
        match ch {
            '(' => depth += 1,
            ')' => depth -= 1,
            _ if depth == 0 && is_break(ch) => {
                parts.push(String::new());
                continue;
            }
            _ => {}
        }
        parts.last_mut().unwrap().push(ch);
    }
    parts.into_iter().map(|p| p.trim().to_string()).filter(|p| !p.is_empty()).collect()
}

fn words(text: &str) -> Vec<String> {
    split(text, |c| c == ',' || c.is_whitespace())
}

/// `r g b / a` and `r, g, b, a` alike.
fn arguments(inner: &str) -> Vec<String> {
    let mut halves = split(inner, |c| c == '/').into_iter();
    let mut args = words(&halves.next().unwrap_or_default());
    args.extend(halves.next());
    args
}

fn color_mix(inner: &str, depth: usize) -> Option<Color> {
    let parts = split(inner, |c| c == ',');
    let [space, first, second] = parts.as_slice() else { return None };
    if words(space) != ["in", "srgb"] {
        return None;
    }
    let weighted = |text: &str| -> Option<(Color, Option<f64>)> {
        let parts = words(text);
        let weight = |s: &str| s.strip_suffix('%').map(parse_float);
        let (name, share) = match parts.as_slice() {
            [name] => (name, None),
            [a, b] => match (weight(a), weight(b)) {
                (Some(w), None) => (b, Some(w)),
                (None, Some(w)) => (a, Some(w)),
                _ => return None,
            },
            _ => return None,
        };
        Some((read(name, depth + 1)?, share))
    };
    let ((c1, w1), (c2, w2)) = (weighted(first)?, weighted(second)?);
    let (w1, w2) = match (w1, w2) {
        (None, None) => (50.0, 50.0),
        (Some(a), None) => (a, 100.0 - a),
        (None, Some(b)) => (100.0 - b, b),
        (Some(a), Some(b)) if a + b == 0.0 => return None,
        (Some(a), Some(b)) => (a / (a + b) * 100.0, b / (a + b) * 100.0),
    };
    let (f1, f2) = (w1 / 100.0, w2 / 100.0);
    let alpha = c1.alpha * f1 + c2.alpha * f2;
    let mut rgb = [0.0; 3];
    if alpha > 0.0 {
        for (i, v) in rgb.iter_mut().enumerate() {
            *v = (c1.rgb[i] * c1.alpha * f1 + c2.rgb[i] * c2.alpha * f2) / alpha;
        }
    }
    Some(color(rgb, alpha))
}

fn hsl(h: f64, s: f64, l: f64) -> [f64; 3] {
    let c = (1.0 - (2.0 * l - 1.0).abs()) * s;
    let x = c * (1.0 - (h / 60.0 % 2.0 - 1.0).abs());
    let m = l - c / 2.0;
    let rgb = match h {
        h if h.is_nan() => [f64::NAN; 3],
        h if h < 60.0 => [c, x, 0.0],
        h if h < 120.0 => [x, c, 0.0],
        h if h < 180.0 => [0.0, c, x],
        h if h < 240.0 => [0.0, x, c],
        h if h < 300.0 => [x, 0.0, c],
        _ => [c, 0.0, x],
    };
    rgb.map(|v| (v + m) * 255.0)
}

fn hwb(h: f64, w: f64, b: f64) -> [f64; 3] {
    if w + b >= 1.0 {
        return [w / (w + b) * 255.0; 3];
    }
    hsl(h, 1.0, 0.5).map(|v| round(v) / 255.0 * (1.0 - w - b) * 255.0 + w * 255.0)
}

fn polar(c: f64, h: f64) -> (f64, f64) {
    let rad = h * PI / 180.0;
    (c * libm::cos(rad), c * libm::sin(rad))
}

fn encode(rgb: [f64; 3]) -> [f64; 3] {
    rgb.map(|v| if v <= 0.0031308 { 12.92 * v } else { 1.055 * libm::pow(v, 1.0 / 2.4) - 0.055 } * 255.0)
}

fn lab(l: f64, a: f64, b: f64) -> [f64; 3] {
    let e = 216.0 / 24389.0;
    let k = 24389.0 / 27.0;
    let fy = (l + 16.0) / 116.0;
    let fx = a / 500.0 + fy;
    let fz = fy - b / 200.0;
    let cube = |f: f64| {
        let f3 = f * f * f;
        if f3 > e { f3 } else { (116.0 * f - 16.0) / k }
    };
    let x = cube(fx) * 0.96422;
    let y = if l > k * e { fy * fy * fy } else { l / k };
    let z = cube(fz) * 0.82521;
    let x65 = 0.9555726312052288 * x - 0.02303316850884054 * y + 0.06316100215997245 * z;
    let y65 = -0.02828971739420664 * x + 1.0099416310812543 * y + 0.021007716449297165 * z;
    let z65 = 0.012298224741016325 * x - 0.02048298287477757 * y + 1.3299098463422234 * z;
    encode([
        3.2404542 * x65 - 1.5371385 * y65 - 0.4985314 * z65,
        -0.969266 * x65 + 1.8760108 * y65 + 0.041556 * z65,
        0.0556434 * x65 - 0.2040259 * y65 + 1.0572252 * z65,
    ])
}

fn oklab(l: f64, a: f64, b: f64) -> [f64; 3] {
    let cube = |v: f64| v * v * v;
    let l_ = cube(l + 0.3963377774 * a + 0.2158037573 * b);
    let m_ = cube(l - 0.1055613458 * a - 0.0638541728 * b);
    let s_ = cube(l - 0.0894841775 * a - 1.291485548 * b);
    encode([
        4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
        -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
        -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
    ])
}

/// Sorted by name, for the binary search.
#[rustfmt::skip]
const NAMED: [(&str, &str); 150] = [
    ("aliceblue", "f0f8ff"),
    ("antiquewhite", "faebd7"),
    ("aqua", "00ffff"),
    ("aquamarine", "7fffd4"),
    ("azure", "f0ffff"),
    ("beige", "f5f5dc"),
    ("bisque", "ffe4c4"),
    ("black", "000000"),
    ("blanchedalmond", "ffebcd"),
    ("blue", "0000ff"),
    ("blueviolet", "8a2be2"),
    ("brown", "a52a2a"),
    ("burlywood", "deb887"),
    ("cadetblue", "5f9ea0"),
    ("chartreuse", "7fff00"),
    ("chocolate", "d2691e"),
    ("coral", "ff7f50"),
    ("cornflowerblue", "6495ed"),
    ("cornsilk", "fff8dc"),
    ("crimson", "dc143c"),
    ("cyan", "00ffff"),
    ("darkblue", "00008b"),
    ("darkcyan", "008b8b"),
    ("darkgoldenrod", "b8860b"),
    ("darkgray", "a9a9a9"),
    ("darkgreen", "006400"),
    ("darkgrey", "a9a9a9"),
    ("darkkhaki", "bdb76b"),
    ("darkmagenta", "8b008b"),
    ("darkolivegreen", "556b2f"),
    ("darkorange", "ff8c00"),
    ("darkorchid", "9932cc"),
    ("darkred", "8b0000"),
    ("darksalmon", "e9967a"),
    ("darkseagreen", "8fbc8f"),
    ("darkslateblue", "483d8b"),
    ("darkslategray", "2f4f4f"),
    ("darkslategrey", "2f4f4f"),
    ("darkturquoise", "00ced1"),
    ("darkviolet", "9400d3"),
    ("deeppink", "ff1493"),
    ("deepskyblue", "00bfff"),
    ("dimgray", "696969"),
    ("dimgrey", "696969"),
    ("dodgerblue", "1e90ff"),
    ("firebrick", "b22222"),
    ("floralwhite", "fffaf0"),
    ("forestgreen", "228b22"),
    ("fuchsia", "ff00ff"),
    ("gainsboro", "dcdcdc"),
    ("ghostwhite", "f8f8ff"),
    ("gold", "ffd700"),
    ("goldenrod", "daa520"),
    ("gray", "808080"),
    ("green", "008000"),
    ("greenyellow", "adff2f"),
    ("grey", "808080"),
    ("honeydew", "f0fff0"),
    ("hotpink", "ff69b4"),
    ("indianred", "cd5c5c"),
    ("indigo", "4b0082"),
    ("ivory", "fffff0"),
    ("khaki", "f0e68c"),
    ("lavender", "e6e6fa"),
    ("lavenderblush", "fff0f5"),
    ("lawngreen", "7cfc00"),
    ("lemonchiffon", "fffacd"),
    ("lightblue", "add8e6"),
    ("lightcoral", "f08080"),
    ("lightcyan", "e0ffff"),
    ("lightgoldenrodyellow", "fafad2"),
    ("lightgray", "d3d3d3"),
    ("lightgreen", "90ee90"),
    ("lightgrey", "d3d3d3"),
    ("lightpink", "ffb6c1"),
    ("lightsalmon", "ffa07a"),
    ("lightseagreen", "20b2aa"),
    ("lightskyblue", "87cefa"),
    ("lightslate", "778899"),
    ("lightslategray", "778899"),
    ("lightslategrey", "778899"),
    ("lightsteelblue", "b0c4de"),
    ("lightyellow", "ffffe0"),
    ("lime", "00ff00"),
    ("limegreen", "32cd32"),
    ("linen", "faf0e6"),
    ("magenta", "ff00ff"),
    ("maroon", "800000"),
    ("mediumaquamarine", "66cdaa"),
    ("mediumblue", "0000cd"),
    ("mediumorchid", "ba55d3"),
    ("mediumpurple", "9370db"),
    ("mediumseagreen", "3cb371"),
    ("mediumslateblue", "7b68ee"),
    ("mediumspringgreen", "00fa9a"),
    ("mediumturquoise", "48d1cc"),
    ("mediumvioletred", "c71585"),
    ("midnightblue", "191970"),
    ("mintcream", "f5fffa"),
    ("mistyrose", "ffe4e1"),
    ("moccasin", "ffe4b5"),
    ("navajowhite", "ffdead"),
    ("navy", "000080"),
    ("oldlace", "fdf5e6"),
    ("olive", "808000"),
    ("olivedrab", "6b8e23"),
    ("orange", "ffa500"),
    ("orangered", "ff4500"),
    ("orchid", "da70d6"),
    ("palegoldenrod", "eee8aa"),
    ("palegreen", "98fb98"),
    ("paleturquoise", "afeeee"),
    ("palevioletred", "db7093"),
    ("papayawhip", "ffefd5"),
    ("peachpuff", "ffdab9"),
    ("peru", "cd853f"),
    ("pink", "ffc0cb"),
    ("plum", "dda0dd"),
    ("powderblue", "b0e0e6"),
    ("purple", "800080"),
    ("rebeccapurple", "663399"),
    ("red", "ff0000"),
    ("rosybrown", "bc8f8f"),
    ("royalblue", "4169e1"),
    ("saddlebrown", "8b4513"),
    ("salmon", "fa8072"),
    ("sandybrown", "f4a460"),
    ("seagreen", "2e8b57"),
    ("seashell", "fff5ee"),
    ("sienna", "a0522d"),
    ("silver", "c0c0c0"),
    ("skyblue", "87ceeb"),
    ("slateblue", "6a5acd"),
    ("slategray", "708090"),
    ("slategrey", "708090"),
    ("snow", "fffafa"),
    ("springgreen", "00ff7f"),
    ("steelblue", "4682b4"),
    ("tan", "d2b48c"),
    ("teal", "008080"),
    ("thistle", "d8bfd8"),
    ("tomato", "ff6347"),
    ("transparent", "00000000"),
    ("turquoise", "40e0d0"),
    ("violet", "ee82ee"),
    ("wheat", "f5deb3"),
    ("white", "ffffff"),
    ("whitesmoke", "f5f5f5"),
    ("yellow", "ffff00"),
    ("yellowgreen", "9acd32"),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn hex(text: &str) -> String {
        parse(text).map(|c| c.hex).unwrap_or_else(|| "no colour".into())
    }

    #[test]
    fn reads_every_css_notation() {
        assert_eq!(hex("#ABC"), "#aabbcc");
        assert_eq!(hex("RebeccaPurple"), "#663399");
        assert_eq!(hex("rgb(255 0 0 / 50%)"), "#ff000080");
        assert_eq!(hex("rgba(10, 20, 30, 1)"), "#0a141e");
        assert_eq!(hex("hsl(210deg 50% 40%)"), "#336699");
        assert_eq!(hex("hwb(0 20% 20%)"), "#cc3333");
        assert_eq!(hex("oklch(0.628 0.2577 29.23)"), "#ff0000");
        assert_eq!(hex("lab(100% 0 0)"), "#ffffff");
        assert_eq!(hex("color-mix(in srgb, white 25%, black)"), "#404040");
        assert_eq!(hex("transparent"), "#00000000");
    }

    #[test]
    fn refuses_what_is_not_a_colour() {
        for text in ["", "#12345", "blurple", "rgb(1 2)", "oklch(none 0 0)", "color-mix(in lab, red, blue)"] {
            assert!(parse(text).is_none(), "{text}");
        }
        assert!(NAMED.is_sorted_by_key(|(name, _)| name));
    }
}
