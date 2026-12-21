"use client";

import { Check, CloudUpload, FolderUp, Lock, RotateCw, ShieldCheck, X, Zap } from "lucide-react";
import { type DragEvent, useContext, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Hopper: the upload step of a proposal tool. A white card with a dashed drop zone that really
 * accepts files (marching ants while dragging), rows that fill at their own speed and draw a
 * check, one file that is too large and shakes, and an Attach button that reports back.
 */

const CSS = `
.hopper-zone {
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), background-color 260ms ease;
}
.hopper-zone[data-over] { transform: scale(1.015); }
.hopper-ants { transition: stroke 260ms ease; }
.hopper-zone[data-over] .hopper-ants { animation: hopper-ants 600ms linear infinite; }
@keyframes hopper-ants { to { stroke-dashoffset: -16; } }
.hopper-stack { animation: hopper-bob 3.6s ease-in-out infinite; }
@keyframes hopper-bob { 50% { transform: translateY(-3px); } }
.hopper-lift { transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1); }
.hopper-zone[data-over] .hopper-lift-a { transform: translate(-10px, -8px) rotate(-12deg); }
.hopper-zone[data-over] .hopper-lift-b { transform: translate(10px, -8px) rotate(12deg); }
.hopper-zone[data-over] .hopper-lift-c { transform: translateY(-12px); }
.hopper-row {
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease;
}
.hopper-row[data-gone] { grid-template-rows: 0fr; opacity: 0; }
.hopper-in { animation: hopper-in 420ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes hopper-in {
  from { opacity: 0; transform: translateY(-8px); }
}
.hopper-bar { transition: width 140ms linear; }
.hopper-sheen {
  background-image: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
  background-size: 50% 100%;
  background-repeat: no-repeat;
  animation: hopper-sheen 1.4s ease-in-out infinite;
}
@keyframes hopper-sheen {
  from { background-position: -100% 0; }
  to { background-position: 200% 0; }
}
.hopper-check path {
  stroke-dasharray: 1;
  animation: hopper-check 420ms cubic-bezier(0.22, 1, 0.36, 1) 60ms both;
}
@keyframes hopper-check { from { stroke-dashoffset: 1; } }
.hopper-shake { animation: hopper-shake 460ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both; }
@keyframes hopper-shake {
  15%, 85% { transform: translateX(-2px); }
  30%, 70% { transform: translateX(4px); }
  45%, 55% { transform: translateX(-6px); }
}
.hopper-swap { animation: hopper-swap 260ms cubic-bezier(0.25, 0.1, 0.25, 1) both; }
@keyframes hopper-swap { from { opacity: 0; transform: translateY(4px); } }
@media (prefers-reduced-motion: reduce) {
  .hopper-stack, .hopper-in, .hopper-sheen, .hopper-check path, .hopper-shake, .hopper-swap,
  .hopper-zone[data-over] .hopper-ants { animation: none; }
  .hopper-zone, .hopper-lift, .hopper-row, .hopper-bar, .hopper-ants { transition: none; }
  .hopper-zone[data-over] { transform: none; }
}
`;

/* ------------------------------------------------------------------ data */

type Kind = "pdf" | "fig" | "xls" | "zip" | "vid" | "img" | "doc";

const KIND: Record<Kind, { label: string; tile: string }> = {
  pdf: { label: "PDF", tile: "bg-[#FDECEC] text-[#B42323] dark:bg-[#3A1A1A] dark:text-[#FF8A80]" },
  fig: { label: "FIG", tile: "bg-[#F1EBFF] text-[#6334D1] dark:bg-[#2A2140] dark:text-[#BCA4FF]" },
  xls: { label: "XLS", tile: "bg-[#E6F5EB] text-[#1B7040] dark:bg-[#16301F] dark:text-[#7EDB9F]" },
  zip: { label: "ZIP", tile: "bg-[#FCF1D8] text-[#8A5800] dark:bg-[#352A12] dark:text-[#F2C05C]" },
  vid: { label: "MOV", tile: "bg-[#E9EEF5] text-[#38516E] dark:bg-[#1D2732] dark:text-[#9DB8D6]" },
  img: { label: "IMG", tile: "bg-[#E3F4F4] text-[#1D6A6A] dark:bg-[#15302F] dark:text-[#7FD6D2]" },
  doc: { label: "DOC", tile: "bg-[#E8EEFF] text-[#2447C8] dark:bg-[#1B2342] dark:text-[#9FB4FF]" },
};

function kindOf(name: string): Kind {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return "pdf";
  if (ext === "fig" || ext === "sketch") return "fig";
  if (["xls", "xlsx", "csv", "numbers"].includes(ext)) return "xls";
  if (["zip", "rar", "7z", "gz", "tar"].includes(ext)) return "zip";
  if (["mov", "mp4", "webm", "m4v"].includes(ext)) return "vid";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg", "heic"].includes(ext)) return "img";
  return "doc";
}

const MB = 1024 * 1024;
const LIMIT = 25 * MB;

type Status = "uploading" | "done" | "failed";
type Item = {
  id: number;
  name: string;
  size: number;
  kind: Kind;
  progress: number;
  status: Status;
  speed: number;
  tries: number;
  gone?: boolean;
};

const fmt = (b: number) =>
  b >= MB ? `${(b / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;

const SAMPLES: Array<[string, number]> = [
  ["Brand-assets.zip", 14.6 * MB],
  ["Moodboard.png", 3.2 * MB],
  ["Scope-of-work.docx", 410 * 1024],
  ["Site-plan.pdf", 6.8 * MB],
  ["Interview-cut.mp4", 61.5 * MB],
  ["Timeline.csv", 88 * 1024],
];

const make = (id: number, name: string, size: number, progress = 0): Item => ({
  id,
  name,
  size,
  kind: kindOf(name),
  progress,
  status: size > LIMIT ? "failed" : progress >= 1 ? "done" : "uploading",
  speed: 1.4 + ((id * 7) % 5) * 0.55,
  tries: 0,
});

const INITIAL: Item[] = [
  make(1, "Proposal-v3.pdf", 2.4 * MB, 1),
  make(2, "Homepage.fig", 8.1 * MB, 0.64),
  make(3, "Budget-Q1.xlsx", 640 * 1024, 0.22),
  make(4, "Walkthrough.mov", 48.2 * MB),
];

/* ------------------------------------------------------------------ rows */

function Row({
  item,
  onRemove,
  onRetry,
}: {
  item: Item;
  onRemove: () => void;
  onRetry: () => void;
}) {
  const k = KIND[item.kind];
  const pct = Math.round(item.progress * 100);
  const left = Math.max(1, Math.ceil(((1 - item.progress) * item.size) / MB / item.speed));
  const failed = item.status === "failed";
  return (
    <li className="hopper-row" data-gone={item.gone ? "" : undefined}>
      <div className="min-h-0 overflow-hidden">
        <div
          key={`${failed ? "f" : "ok"}-${item.tries}`}
          className={cn(
            "flex items-center gap-3 border-t px-4 py-3 @xl:px-5",
            failed ? "hopper-shake" : "hopper-in",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "relative grid h-10 w-9 shrink-0 place-items-end rounded-[8px] pb-1.5 font-mono text-[9px] font-semibold tracking-[0.04em]",
              k.tile,
            )}
          >
            <span className="absolute top-0 right-0 size-2.5 rounded-bl-[4px] bg-black/[0.08] dark:bg-white/[0.12]" />
            <span className="w-full text-center">{k.label}</span>
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="truncate text-[14px] font-semibold">{item.name}</p>
              {item.status === "uploading" ? (
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                  {pct}%
                </span>
              ) : null}
            </div>
            <p
              className={cn(
                "mt-0.5 truncate font-mono text-[11px] tabular-nums",
                failed ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {failed
                ? `${fmt(item.size)} · over the 25 MB limit`
                : item.status === "done"
                  ? `${fmt(item.size)} · uploaded${item.tries ? " (compressed)" : ""}`
                  : `${fmt(item.size * item.progress)} of ${fmt(item.size)} · ${item.speed.toFixed(1)} MB/s · ${left}s left`}
            </p>
            {item.status === "uploading" ? (
              <div
                role="progressbar"
                aria-label={`Uploading ${item.name}`}
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary"
              >
                <div
                  className="hopper-bar hopper-sheen h-full rounded-full bg-primary"
                  style={{ width: `${pct}%` }}
                />
              </div>
            ) : null}
          </div>
          {item.status === "done" ? (
            <span
              role="img"
              aria-label="Uploaded"
              className="grid size-7 shrink-0 place-items-center rounded-full bg-[#E6F5EB] text-[#1B7040] dark:bg-[#16301F] dark:text-[#7EDB9F]"
            >
              <svg aria-hidden viewBox="0 0 16 16" className="hopper-check size-4">
                <path
                  d="M3.5 8.5 6.5 11.5 12.5 5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                />
              </svg>
            </span>
          ) : null}
          {failed ? (
            <button
              type="button"
              onClick={onRetry}
              className="drape-press flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] border px-2.5 text-[12px] font-semibold transition-colors outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RotateCw className="size-3.5" />
              Retry
            </button>
          ) : null}
          <button
            type="button"
            aria-label={`Remove ${item.name}`}
            onClick={onRemove}
            className="drape-press grid size-8 shrink-0 place-items-center rounded-[10px] text-muted-foreground transition-colors outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </li>
  );
}

/* ----------------------------------------------------------------- shell */

const NOTES = [
  { icon: Zap, title: "Parallel uploads", text: "Every file gets its own lane and its own speed." },
  {
    icon: ShieldCheck,
    title: "Checked before sending",
    text: "Too large? You hear it now, not after.",
  },
  { icon: Lock, title: "Encrypted at rest", text: "Links expire with the proposal." },
];

export function HopperShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>(INITIAL);
  const [over, setOver] = useState(false);
  const [live, setLive] = useState(false);
  const [sent, setSent] = useState(false);
  const depth = useRef(0);
  const nextId = useRef(10);
  const sample = useRef(0);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  useEffect(() => {
    if (!root.current?.closest("[data-still]")) setLive(true);
    const list = timers.current;
    return () => {
      for (const t of list) clearTimeout(t);
    };
  }, []);

  const uploading = items.some((i) => i.status === "uploading" && !i.gone);

  // every uploading file fills at its own speed
  useEffect(() => {
    if (!live || !uploading) return;
    const id = setInterval(() => {
      setItems((list) =>
        list.map((it) => {
          if (it.status !== "uploading" || it.gone) return it;
          const p = Math.min(1, it.progress + (it.speed * 0.14 * MB) / it.size);
          return { ...it, progress: p, status: p >= 1 ? "done" : "uploading" };
        }),
      );
    }, 140);
    return () => clearInterval(id);
  }, [live, uploading]);

  const add = (files: Array<[string, number]>) => {
    setSent(false);
    setItems((list) => [
      ...list,
      ...files.map(([name, size]) => make(nextId.current++, name, size)),
    ]);
  };

  const remove = (id: number) => {
    setItems((list) => list.map((i) => (i.id === id ? { ...i, gone: true } : i)));
    timers.current.push(setTimeout(() => setItems((list) => list.filter((i) => i.id !== id)), 340));
  };

  const retry = (id: number) => {
    setItems((list) =>
      list.map((i) =>
        i.id === id
          ? {
              ...i,
              size: Math.min(LIMIT - MB, i.size * 0.42),
              status: "uploading",
              progress: 0,
              tries: i.tries + 1,
            }
          : i,
      ),
    );
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    depth.current = 0;
    setOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) add(files.map((f) => [f.name, f.size]));
  };

  const visible = items.filter((i) => !i.gone);
  const ready = visible.filter((i) => i.status === "done");
  const total = visible.reduce((n, i) => n + i.size, 0);

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="hopper-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="h-full overflow-y-auto px-5 pt-8 pb-8 @3xl:px-12 @3xl:pt-12"
        style={{ scrollbarWidth: "thin" }}
      >
        <div className="mx-auto grid max-w-[64rem] gap-8 @3xl:grid-cols-[0.8fr_1.2fr] @3xl:gap-12">
          {/* copy */}
          <div className="@3xl:pt-4">
            <p className="drape-enter font-mono text-[11px] text-muted-foreground" style={at(0)}>
              Harbourline proposal · step 3 of 4
            </p>
            <h2
              className="drape-enter mt-3 font-heading text-[30px] leading-[1.08] font-semibold tracking-[-0.025em] @xl:text-[36px]"
              style={at(1)}
            >
              Drop it in.
              <br />
              We’ll carry it over.
            </h2>
            <p
              className="drape-enter mt-3 max-w-[22rem] text-[14px] leading-relaxed text-muted-foreground"
              style={at(2)}
            >
              Attach the deck, the sheets and the source files. Your client gets one tidy link.
            </p>
            <ul className="mt-6 hidden gap-4 @3xl:grid">
              {NOTES.map((n, i) => (
                <li key={n.title} className="drape-enter flex gap-3" style={at(3 + i)}>
                  <n.icon className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-[13px] font-semibold">{n.title}</p>
                    <p className="text-[13px] text-muted-foreground">{n.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* card */}
          <section
            aria-label="Upload attachments"
            className="drape-enter rounded-[20px] border bg-card shadow-[0_1px_2px_rgba(17,17,17,0.04),0_12px_32px_rgba(17,17,17,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_12px_32px_rgba(0,0,0,0.3)]"
            style={at(2)}
          >
            <header className="flex items-start justify-between gap-3 px-4 pt-4 @xl:px-5 @xl:pt-5">
              <div>
                <h3 className="text-[17px] font-semibold">Upload attachments</h3>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  Up to 25 MB each · any file type
                </p>
              </div>
              <span className="mt-0.5 rounded-[8px] bg-secondary px-2 py-0.5 font-mono text-[11px] tabular-nums">
                {visible.length} {visible.length === 1 ? "file" : "files"}
              </span>
            </header>

            {/* drop zone */}
            <div className="px-4 pt-4 @xl:px-5">
              {/* biome-ignore lint/a11y/noStaticElementInteractions: drop target; the Browse button inside is the keyboard path */}
              <div
                className={cn(
                  "hopper-zone relative flex flex-col items-center rounded-[14px] px-4 py-6 text-center",
                  over ? "bg-primary/[0.06]" : "bg-secondary/50",
                )}
                data-over={over ? "" : undefined}
                onDragEnter={(e) => {
                  e.preventDefault();
                  depth.current += 1;
                  setOver(true);
                }}
                onDragOver={(e) => e.preventDefault()}
                onDragLeave={() => {
                  depth.current -= 1;
                  if (depth.current <= 0) setOver(false);
                }}
                onDrop={onDrop}
              >
                <svg
                  aria-hidden
                  className="pointer-events-none absolute inset-[0.75px] h-[calc(100%-1.5px)] w-[calc(100%-1.5px)] overflow-visible"
                >
                  <rect
                    width="100%"
                    height="100%"
                    rx="13.25"
                    fill="none"
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                    className={cn("hopper-ants", over ? "stroke-primary" : "stroke-foreground/25")}
                  />
                </svg>
                <div aria-hidden className="hopper-stack relative h-12 w-16">
                  <span className="hopper-lift hopper-lift-a absolute top-2 left-1 h-9 w-7 -rotate-6 rounded-[6px] bg-[#FDECEC] dark:bg-[#3A1A1A]" />
                  <span className="hopper-lift hopper-lift-b absolute top-2 right-1 h-9 w-7 rotate-6 rounded-[6px] bg-[#F1EBFF] dark:bg-[#2A2140]" />
                  <span className="hopper-lift hopper-lift-c absolute top-0 left-1/2 grid h-11 w-8 -translate-x-1/2 place-items-center rounded-[7px] border bg-card">
                    <CloudUpload className="size-4 text-primary" />
                  </span>
                </div>
                <p className="mt-3 text-[14px] font-semibold">
                  <span key={over ? "o" : "i"} className="hopper-swap inline-block">
                    {over ? "Let go to add them" : "Drag files here"}
                  </span>
                </p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  or pick them from your computer
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => input.current?.click()}
                    className="drape-press flex h-9 items-center gap-1.5 rounded-[12px] border bg-card px-3.5 text-[13px] font-semibold transition-colors outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <FolderUp className="size-4" />
                    Browse files
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const picks: Array<[string, number]> = [];
                      for (let n = 0; n < 3; n++) {
                        picks.push(SAMPLES[sample.current % SAMPLES.length]);
                        sample.current += 1;
                      }
                      add(picks);
                    }}
                    className="drape-press h-9 rounded-[12px] px-3 text-[13px] font-semibold text-primary underline-offset-4 transition-colors outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Add sample files
                  </button>
                </div>
                <input
                  ref={input}
                  type="file"
                  multiple
                  tabIndex={-1}
                  aria-hidden
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    if (files.length) add(files.map((f) => [f.name, f.size]));
                    e.target.value = "";
                  }}
                />
              </div>
            </div>

            {/* rows */}
            <ul aria-label="Files" aria-live="polite" className="mt-4">
              {items.map((it) => (
                <Row
                  key={it.id}
                  item={it}
                  onRemove={() => remove(it.id)}
                  onRetry={() => retry(it.id)}
                />
              ))}
            </ul>
            {visible.length === 0 ? (
              <p className="hopper-in border-t px-5 py-5 text-center text-[13px] text-muted-foreground">
                No files yet.
              </p>
            ) : null}

            {/* footer */}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3.5 @xl:px-5">
              <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {fmt(total)} total
                {uploading ? " · uploading" : ""}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    for (const i of visible) remove(i.id);
                  }}
                  className="drape-press h-10 rounded-[14px] border bg-card px-3.5 text-[13px] font-semibold transition-colors outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Clear
                </button>
                <button
                  type="button"
                  disabled={ready.length === 0}
                  onClick={() => {
                    setSent(true);
                    notify(
                      `${ready.length} ${ready.length === 1 ? "file" : "files"} attached to Harbourline`,
                    );
                    timers.current.push(setTimeout(() => setSent(false), 1800));
                  }}
                  className="drape-press flex h-10 min-w-[8.5rem] items-center justify-center gap-1.5 rounded-[14px] bg-primary px-4 text-[13px] font-semibold text-primary-foreground transition-[filter,opacity] outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-50"
                >
                  <span
                    key={sent ? "s" : ready.length}
                    className="hopper-swap inline-flex items-center gap-1.5"
                  >
                    {sent ? <Check className="size-4" /> : null}
                    {sent
                      ? "Attached"
                      : `Attach ${ready.length} ${ready.length === 1 ? "file" : "files"}`}
                  </span>
                </button>
              </div>
            </footer>
          </section>
        </div>
      </div>
    </div>
  );
}
