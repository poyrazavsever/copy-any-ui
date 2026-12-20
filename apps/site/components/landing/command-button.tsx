"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ClickSpark } from "@/components/motion/click-spark";
import { cn } from "@/lib/utils";

/** A command as a button: press it and it's on the clipboard, with a spark where you pressed. */
export function CommandButton({ command, className }: { command: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <ClickSpark color="var(--sky)">
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(command);
          } catch {
            return;
          }
          setCopied(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopied(false), 1600);
        }}
        className={cn(
          "label group inline-flex h-10 items-center gap-3 rounded-md border border-white/15 bg-white/[0.04] px-4 text-white/80 backdrop-blur transition-colors hover:border-white/30 hover:text-white",
          className,
        )}
      >
        <span className="text-white/40">$</span>
        <span className="normal-case tracking-normal">{command}</span>
        {copied ? (
          <Check className="size-3.5 text-[var(--sky)]" />
        ) : (
          <Copy className="size-3.5 text-white/40 transition-colors group-hover:text-white/70" />
        )}
        <span className="sr-only" aria-live="polite">
          {copied ? "Copied to the clipboard" : ""}
        </span>
      </button>
    </ClickSpark>
  );
}
