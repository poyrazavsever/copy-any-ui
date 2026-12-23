use crate::NAME;
use crate::term::{bold, cyan, green, red};

/// Unchanged lines shown around each change.
const CONTEXT: usize = 3;

type Line<'a> = (char, &'a str);

/// A unified diff of two texts, line by line. Empty when they're equal.
pub fn unified_diff(before: &str, after: &str, file: &str) -> String {
    if before == after {
        return String::new();
    }
    let (before, after) = (before.replace("\r\n", "\n"), after.replace("\r\n", "\n"));
    let lines = diff_lines(&split(&before), &split(&after));

    // Overlapping windows of context merge into one hunk.
    let mut ranges: Vec<(usize, usize)> = Vec::new();
    for (i, _) in lines.iter().enumerate().filter(|(_, (kind, _))| *kind != ' ') {
        let (from, to) = (i.saturating_sub(CONTEXT), (i + CONTEXT + 1).min(lines.len()));
        match ranges.last_mut() {
            Some(last) if from <= last.1 => last.1 = to,
            _ => ranges.push((from, to)),
        }
    }

    let mut out = vec![bold(format!("--- {file}")), bold(format!("+++ {file} (after {NAME} apply)"))];
    let count = |lines: &[Line], but: char| lines.iter().filter(|(kind, _)| *kind != but).count();
    for (from, to) in ranges {
        let (head, hunk) = (&lines[..from], &lines[from..to]);
        out.push(cyan(format!(
            "@@ -{},{} +{},{} @@",
            count(head, '+') + 1,
            count(hunk, '+'),
            count(head, '-') + 1,
            count(hunk, '-')
        )));
        out.extend(hunk.iter().map(|(kind, line)| {
            let text = format!("{kind}{line}");
            match kind {
                '-' => red(text),
                '+' => green(text),
                _ => text,
            }
        }));
    }
    out.join("\n")
}

fn split(text: &str) -> Vec<&str> {
    text.strip_suffix('\n').unwrap_or(text).split('\n').collect()
}

/// Longest common subsequence. Stylesheets are a few hundred lines, so a full table is fine.
fn diff_lines<'a>(a: &[&'a str], b: &[&'a str]) -> Vec<Line<'a>> {
    let width = b.len() + 1;
    let mut table = vec![0u32; (a.len() + 1) * width];
    for x in (0..a.len()).rev() {
        for y in (0..b.len()).rev() {
            table[x * width + y] = if a[x] == b[y] {
                table[(x + 1) * width + y + 1] + 1
            } else {
                table[(x + 1) * width + y].max(table[x * width + y + 1])
            };
        }
    }
    let mut lines = Vec::new();
    let (mut x, mut y) = (0, 0);
    while x < a.len() && y < b.len() {
        if a[x] == b[y] {
            lines.push((' ', a[x]));
            (x, y) = (x + 1, y + 1);
        } else if table[(x + 1) * width + y] >= table[x * width + y + 1] {
            lines.push(('-', a[x]));
            x += 1;
        } else {
            lines.push(('+', b[y]));
            y += 1;
        }
    }
    lines.extend(a[x..].iter().map(|line| ('-', *line)));
    lines.extend(b[y..].iter().map(|line| ('+', *line)));
    lines
}

#[cfg(test)]
mod tests {
    use super::*;

    fn changed(count: usize, at: &[usize]) -> String {
        let before: Vec<String> = (1..=count).map(|n| format!("line {n}")).collect();
        let mut after = before.clone();
        for i in at {
            after[*i] = "changed".into();
        }
        unified_diff(&before.join("\n"), &after.join("\n"), "x.css")
    }

    #[test]
    fn shows_changes_with_three_lines_of_context() {
        assert_eq!(
            changed(20, &[9]),
            "--- x.css\n+++ x.css (after copy-any-ui apply)\n@@ -7,7 +7,7 @@\n line 7\n line 8\n line 9\n-line 10\n+changed\n line 11\n line 12\n line 13"
        );
        assert_eq!(unified_diff("a\n", "a\n", "x"), "");
    }

    #[test]
    fn merges_nearby_changes_and_splits_distant_ones() {
        assert_eq!(changed(40, &[5, 9]).matches("@@ -").count(), 1);
        assert_eq!(changed(40, &[5, 30]).matches("@@ -").count(), 2);
        assert!(unified_diff("a\nb\n", "a\nnew\nb\n", "x").contains("@@ -1,2 +1,3 @@\n a\n+new\n b"));
    }
}
