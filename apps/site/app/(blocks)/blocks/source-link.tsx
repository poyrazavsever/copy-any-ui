"use client";

import { Link2 } from "lucide-react";
import { useBlock } from "./use-block";

const pill =
  "inline-flex h-7 items-center gap-1.5 rounded-full border border-black/10 bg-white/85 font-sans text-black/70 text-xs shadow-sm backdrop-blur hover:text-black";

/** On every block page: the way back to the gallery, and the design it was loosely rebuilt from. */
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
      <a href={block.reference} target="_blank" rel="noreferrer" className={`${pill} px-3`}>
        <Link2 aria-hidden className="size-3.5" />
        Source
      </a>
    </div>
  );
}
