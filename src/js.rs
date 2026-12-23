//! Number handling that matches what browsers and design tools print: shortest decimals,
//! no negative zero, and ties rounded away from zero.

/// A number the way CSS wants it: `0.5`, `12`, never `-0`.
pub fn num(v: f64) -> String {
    if v == 0.0 {
        return "0".into();
    }
    if !v.is_finite() {
        return if v.is_nan() {
            "NaN"
        } else if v > 0.0 {
            "Infinity"
        } else {
            "-Infinity"
        }
        .into();
    }
    let size = v.abs();
    if (1e-6..1e21).contains(&size) {
        return format!("{v}");
    }
    let text = format!("{v:e}");
    if text.contains("e-") { text } else { text.replace('e', "e+") }
}

/// `v` with exactly `digits` decimals, ties away from zero.
pub fn to_fixed(v: f64, digits: usize) -> String {
    let size = v.abs();
    // `format!` rounds exact ties to even. Those show up as a 5 followed by nothing.
    let long = format!("{size:.*}", digits + 25);
    let (head, tail) = long.split_at(long.len() - 25);
    let tie = tail.starts_with('5') && tail[1..].bytes().all(|b| b == b'0');
    let text = if tie {
        let up = head.trim_end_matches('.').parse::<f64>().unwrap_or(size) + 10f64.powi(-(digits as i32));
        format!("{up:.digits$}")
    } else {
        format!("{size:.digits$}")
    };
    if v < 0.0 { format!("-{text}") } else { text }
}

/// `v` rounded to at most `digits` decimals.
pub fn round_to(v: f64, digits: usize) -> f64 {
    to_fixed(v, digits).parse().unwrap_or(v)
}

/// To the nearest integer, halves up.
pub fn round(v: f64) -> f64 {
    let down = v.floor();
    if v - down >= 0.5 { down + 1.0 } else { down }
}

/// The number at the start of `text`, ignoring what follows it. NaN when there is none.
pub fn parse_float(text: &str) -> f64 {
    let text = text.trim_start();
    let bytes = text.as_bytes();
    let digits = |mut i: usize| {
        while bytes.get(i).is_some_and(u8::is_ascii_digit) {
            i += 1;
        }
        i
    };
    let start = usize::from(matches!(bytes.first(), Some(b'-' | b'+')));
    let mut end = digits(start);
    let mut count = end - start;
    if bytes.get(end) == Some(&b'.') {
        let after = digits(end + 1);
        count += after - end - 1;
        end = after;
    }
    if count == 0 {
        return f64::NAN;
    }
    if matches!(bytes.get(end), Some(b'e' | b'E')) {
        let sign = usize::from(matches!(bytes.get(end + 1), Some(b'-' | b'+')));
        let after = digits(end + 1 + sign);
        if after > end + 1 + sign {
            end = after;
        }
    }
    text[..end].parse().unwrap_or(f64::NAN)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn prints_numbers_like_css() {
        assert_eq!(num(-0.0), "0");
        assert_eq!(num(0.5), "0.5");
        assert_eq!(num(12.0), "12");
        assert_eq!(num(1e-7), "1e-7");
    }

    #[test]
    fn rounds_ties_away_from_zero() {
        assert_eq!(to_fixed(0.125, 2), "0.13");
        assert_eq!(to_fixed(-0.125, 2), "-0.13");
        assert_eq!(to_fixed(1.005, 2), "1.00");
        assert_eq!(to_fixed(2.5, 0), "3");
        assert_eq!(to_fixed(0.995, 2), "0.99");
        assert_eq!(round(2.5), 3.0);
        assert_eq!(round(-2.5), -2.0);
        assert_eq!(round(0.49999999999999994), 0.0);
    }

    #[test]
    fn reads_leading_numbers() {
        assert_eq!(parse_float(" 1.5rem"), 1.5);
        assert_eq!(parse_float(".5"), 0.5);
        assert_eq!(parse_float("-3e2x"), -300.0);
        assert!(parse_float("none").is_nan());
    }
}
