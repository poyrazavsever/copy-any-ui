"use client";

import { Check, Copy, Link2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useBlock } from "./use-block";

const pill =
  "inline-flex h-7 items-center gap-1.5 rounded-full border border-black/10 bg-white/85 font-sans text-black/70 text-xs shadow-sm backdrop-blur hover:text-black";

/** The command that copies this block into a project; pressing it copies the command. */
function AddCommand({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const command = `npx drapeui add ${slug}`;
  return (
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
      className={`${pill} cursor-pointer px-3`}
    >
      {copied ? (
        <Check aria-hidden className="size-3.5" />
      ) : (
        <Copy aria-hidden className="size-3.5" />
      )}
      <span className="sm:hidden">{copied ? "Copied" : "Copy command"}</span>
      <span className="hidden whitespace-nowrap font-mono text-[11px] sm:inline">{command}</span>
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied to the clipboard" : ""}
      </span>
    </button>
  );
}

/** On every block page: the way back, the command that copies it, and the design it was loosely rebuilt from. */
export function SourceLink() {
  const block = useBlock();
  if (!block) return null;
  return (
    <div className="fixed right-4 bottom-4 z-50 flex items-center gap-1.5">
      <a
        href={block.gallery}
        aria-label="More blocks on drapeui"
        className={`${pill} w-7 justify-center`}
      >
        {/* biome-ignore lint/performance/noImgElement: a small static SVG */}
        <img src="/brand/icon.svg" alt="" width={16} height={16} />
      </a>
      <AddCommand slug={block.slug} />
      <a href={block.reference} target="_blank" rel="noreferrer" className={`${pill} px-3`}>
        <Link2 aria-hidden className="size-3.5" />
        Source
      </a>
    </div>
  );
}
