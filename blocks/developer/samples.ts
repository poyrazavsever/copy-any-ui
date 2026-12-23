export type Kind = "keyword" | "string" | "number" | "type" | "call" | "key" | "punct" | "plain";
export type Token = { text: string; kind: Kind };

export const samples = [
  {
    id: "ts",
    file: "label.ts",
    name: "TypeScript",
    keywords: ["import", "from", "const", "new", "await"],
    code: `import { Kitebox } from "kitebox";

const kite = new Kitebox(process.env.KITE_KEY);

const label = await kite.labels.create({
  origin: "Porto, PT",
  to: "Bergen, NO",
  weight: 1.4,
  speed: "two-day",
});

console.log(label.tracking);`,
  },
  {
    id: "py",
    file: "label.py",
    name: "Python",
    keywords: ["import", "from"],
    code: `import os
from kitebox import Kitebox

kite = Kitebox(os.environ["KITE_KEY"])

label = kite.labels.create(
  origin="Porto, PT",
  to="Bergen, NO",
  weight=1.4,
  speed="two-day",
)

print(label.tracking)`,
  },
  {
    id: "rb",
    file: "label.rb",
    name: "Ruby",
    keywords: ["require", "puts"],
    code: `require "kitebox"

kite = Kitebox.new(ENV["KITE_KEY"])

label = kite.labels.create(
  origin: "Porto, PT",
  to: "Bergen, NO",
  weight: 1.4,
  speed: "two-day"
)

puts label.tracking`,
  },
];

const PATTERN = /(\n)|([^\S\n]+)|("[^"\n]*")|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|([^\sA-Za-z_\d"])/g;

/** Small highlighter, only as clever as the three samples above need. */
export function tokenize(code: string, keywords: string[]): Token[] {
  return [...code.matchAll(PATTERN)].map((m) => {
    const text = m[0];
    const rest = code.slice(m.index + text.length);
    const lineStart = code.lastIndexOf("\n", m.index - 1) + 1;
    const leads = /^[^\S\n]+$/.test(code.slice(lineStart, m.index));
    let kind: Kind = "plain";
    if (m[3]) kind = "string";
    else if (m[4]) kind = "number";
    else if (m[6]) kind = "punct";
    else if (m[5]) {
      if (keywords.includes(text)) kind = "keyword";
      else if (leads && /^[:=]/.test(rest)) kind = "key";
      else if (/^[A-Z][a-z]/.test(text)) kind = "type";
      else if (rest.startsWith("(")) kind = "call";
    }
    return { text, kind };
  });
}

export type Edit = Token & { op: "keep" | "drop" | "add" };

/** Longest common subsequence over tokens, so only what differs between languages is retyped. */
export function diff(a: Token[], b: Token[]): Edit[] {
  const w = b.length + 1;
  const len = new Uint16Array((a.length + 1) * w);
  const at = (i: number, j: number) => len[i * w + j] ?? 0;
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      len[i * w + j] =
        a[i]?.text === b[j]?.text ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1));

  const out: Edit[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    const from = a[i];
    const to = b[j];
    if (from && to && from.text === to.text) {
      out.push({ ...to, op: "keep" });
      i++;
      j++;
    } else if (from && (!to || at(i + 1, j) >= at(i, j + 1))) {
      out.push({ ...from, op: "drop" });
      i++;
    } else if (to) {
      out.push({ ...to, op: "add" });
      j++;
    }
  }
  return out;
}
