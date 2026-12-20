"use client";

import { Maximize2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { LAB_PRESETS, type LabPresetName, presetCss } from "@/app/(site)/motion/motion-presets";
import { cn } from "@/lib/utils";

/**
 * A motion demo over the page it was opened from. A real <dialog>, so focus stays inside, Esc
 * closes it and the page behind is inert. Closing goes back in history, which also takes the
 * URL back, the way a modal route should.
 */
export function DemoModal({
  topic,
  title,
  hint,
  href,
  framed = false,
  children,
}: {
  topic: string;
  title: string;
  hint: string;
  href: string;
  /** The demo is its own page in a frame, with its own motion switcher. */
  framed?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [preset, setPreset] = useState<LabPresetName>("lively");
  const [run, setRun] = useState(0);

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = previous;
      // The route is kept, hidden, after going back: a modal left open would keep the page inert.
      d?.close();
    };
  }, []);

  const close = () => router.back();

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: a click on the backdrop closes it; Esc does that from the keyboard
    <dialog
      ref={dialog}
      aria-labelledby="demo-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="demo-modal dark m-auto h-[min(52rem,94svh)] w-[min(72rem,calc(100vw-1rem))] max-w-none overflow-hidden rounded-2xl border border-white/10 bg-[var(--ink)] p-0 text-foreground shadow-[0_40px_120px_-20px_rgb(0_0_0/0.8)] backdrop:bg-[rgb(2_5_12/0.7)] backdrop:backdrop-blur-sm"
    >
      <style>{`
        ${presetCss(preset).replace(":root", ".demo-modal")}
        @keyframes demo-modal-in { from { opacity: 0; transform: translateY(12px) scale(0.985); } }
        @keyframes demo-backdrop-in { from { opacity: 0; } }
        .demo-modal[open] { animation: demo-modal-in var(--dui-duration-slow) var(--dui-ease-out); }
        .demo-modal[open]::backdrop { animation: demo-backdrop-in var(--dui-duration-slow) ease-out; }
        @media (prefers-reduced-motion: reduce) { .demo-modal[open], .demo-modal[open]::backdrop { animation: none; } }
      `}</style>
      <div className="flex h-full flex-col">
        <header className="flex flex-col-reverse gap-3 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-start sm:gap-6">
          <div className="min-w-0 flex-1">
            <p className="label text-white/45">Motion · {topic}</p>
            <h2 id="demo-modal-title" className="mt-1 text-xl tracking-tight text-white">
              {title}
            </h2>
            <p className="mt-1 line-clamp-3 max-w-2xl text-sm text-white/55 sm:line-clamp-none">
              {hint}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!framed && (
              <fieldset
                aria-label="Motion character"
                className="flex gap-0.5 rounded-lg border border-white/10 bg-white/[0.03] p-0.5"
              >
                {(Object.keys(LAB_PRESETS) as LabPresetName[]).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={n === preset}
                    onClick={() => {
                      setPreset(n);
                      setRun((r) => r + 1);
                    }}
                    className={cn(
                      "label rounded-md px-2.5 py-1 transition-colors",
                      n === preset
                        ? "bg-white/10 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18)]"
                        : "text-white/55 hover:text-white",
                    )}
                  >
                    {n}
                  </button>
                ))}
              </fieldset>
            )}
            <a
              href={href}
              className="ml-auto grid size-8 place-items-center rounded-md border border-white/10 text-white/60 transition-colors hover:text-white"
              aria-label="Open on its own page"
              title="Open on its own page"
            >
              <Maximize2 className="size-3.5" />
            </a>
            <button
              type="button"
              onClick={close}
              className="grid size-8 place-items-center rounded-md border border-white/10 text-white/60 transition-colors hover:text-white"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>
        </header>
        <div
          key={run}
          className={cn(
            "relative min-h-0 flex-1 bg-background",
            framed
              ? "overflow-hidden"
              : "overflow-auto bg-[radial-gradient(circle,rgb(255_255_255/0.07)_1px,transparent_1.5px)] bg-[size:22px_22px]",
          )}
        >
          {children}
        </div>
      </div>
    </dialog>
  );
}
