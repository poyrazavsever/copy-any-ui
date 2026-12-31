"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./portfolio-designer.module.css";
import { EMAIL } from "./work";

export function CopyEmail({ large = false }: { large?: boolean }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setState("done");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2400);
  }

  const Icon = state === "done" ? Check : Copy;
  return (
    <button type="button" className={large ? s.copyLarge : s.copy} onClick={copy}>
      <span>{large ? EMAIL : "Copy my email"}</span>
      <Icon size={large ? 32 : 19} strokeWidth={2} aria-hidden="true" />
      <span className={s.copied} role="status">
        {state === "done" ? "Copied" : state === "failed" ? `Please write to ${EMAIL}` : ""}
      </span>
    </button>
  );
}
