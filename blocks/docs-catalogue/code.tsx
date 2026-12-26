"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Samples, Tongue } from "./cards";
import s from "./docs-catalogue.module.css";

export const tongues: { id: Tongue; name: string }[] = [
  { id: "js", name: "JavaScript" },
  { id: "py", name: "Python" },
  { id: "sh", name: "Shell" },
];

const words = /^(import|from|const|try|catch|except|as|true|false|True|False)$/;

/** Splits a sample into comments, strings, numbers, keywords and the rest. */
function colour(code: string, tongue: Tongue) {
  const comment = tongue === "js" ? "\\/\\/.*" : "#.*";
  const cut = new RegExp(`(${comment})|("(?:[^"\\\\]|\\\\.)*"|'[^']*')|(\\b\\d+\\b)|(\\w+)`, "g");
  const out: { kind: string; text: string; at: number }[] = [];
  let last = 0;
  for (const m of code.matchAll(cut)) {
    if (tongue === "sh" && m[3] && /[-/]/.test(code[m.index - 1] ?? "")) continue;
    const kind = m[1]
      ? "note"
      : m[2]
        ? "text"
        : m[3]
          ? "number"
          : words.test(m[4]) && tongue !== "sh"
            ? "word"
            : code[m.index + m[4].length] === "("
              ? "call"
              : "";
    if (!kind) continue;
    if (m.index > last) out.push({ kind: "", text: code.slice(last, m.index), at: last });
    out.push({ kind, text: m[0], at: m.index });
    last = m.index + m[0].length;
  }
  out.push({ kind: "", text: code.slice(last), at: last });
  return out;
}

type Props = {
  code: Samples;
  tongue: Tongue;
  onTongue: (t: Tongue) => void;
  /** What the sample shows, for the tab list and the copy button. */
  name: string;
  id: string;
};

export function Code({ code, tongue, onTongue, name, id }: Props) {
  const [copied, setCopied] = useState("");
  const timer = useRef(0);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code[tongue]);
      setCopied("Copied");
    } catch {
      setCopied("Select the text to copy it");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(""), 1800);
  };

  return (
    <div className={s.code}>
      <div className={s.codeBar}>
        <div
          role="tablist"
          aria-label={`Language, ${name}`}
          ref={list}
          onKeyDown={(e) => {
            const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (!by) return;
            e.preventDefault();
            const next = (tongues.findIndex((t) => t.id === tongue) + by + 3) % 3;
            onTongue(tongues[next].id);
            (list.current?.children[next] as HTMLElement | undefined)?.focus();
          }}
        >
          {tongues.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`${id}-${t.id}`}
              aria-selected={tongue === t.id}
              aria-controls={`${id}-panel`}
              tabIndex={tongue === t.id ? 0 : -1}
              onClick={() => onTongue(t.id)}
            >
              {t.name}
            </button>
          ))}
        </div>
        <button type="button" className={s.copy} aria-label={`Copy, ${name}`} onClick={copy}>
          {copied === "Copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
          <span role="status">{copied || "Copy"}</span>
        </button>
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: long lines scroll sideways, the keyboard needs to reach them */}
      <pre role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${tongue}`} tabIndex={0}>
        <code>
          {colour(code[tongue], tongue).map((p) => (
            <span key={p.at} data-kind={p.kind || undefined}>
              {p.text}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
