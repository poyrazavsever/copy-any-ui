"use client";

import { Check, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, type Page } from "./parts";

/*
 * Chime: a section for a CLI build tool. Light grey canvas, a stack of compact white toasts
 * with dot-matrix progress glyphs. New ones arrive on a timer, hover fans the stack out,
 * actions resolve with a check.
 */

const CSS = `
.chime-toast {
  transition: transform 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease;
}
.chime-in {
  animation: chime-in 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes chime-in {
  from { transform: translateY(26px) scale(0.96); opacity: 0; }
}
.chime-content { transition: opacity 260ms ease; }
.chime-blink { animation: chime-blink 1.1s ease-in-out infinite; }
@keyframes chime-blink {
  50% { opacity: 0.25; }
}
.chime-swap { animation: chime-swap 260ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes chime-swap {
  from { transform: translateY(4px); opacity: 0; }
}
.chime-frame { transition: height 480ms cubic-bezier(0.22, 1, 0.36, 1); }
@media (prefers-reduced-motion: reduce) {
  .chime-in, .chime-blink, .chime-swap { animation: none; }
  .chime-toast, .chime-frame, .chime-content { transition: none; }
}
`;

type Tone = "amber" | "blue" | "green" | "red";

const TONE: Record<Tone, string> = {
  amber: "bg-[#D9A21F]",
  blue: "bg-[#3B63DB] dark:bg-[#7F9BFF]",
  green: "bg-[#2F9E5B] dark:bg-[#5CCB8A]",
  red: "bg-[#D2483A] dark:bg-[#FF7B6E]",
};

type Kind = {
  title: string;
  sub: string;
  action: string;
  done: string;
  tone: Tone;
  progress: number;
  running?: boolean;
};

const KINDS: Kind[] = [
  {
    title: "Disk cache near limit",
    sub: "18.4 GB of 20 GB",
    action: "Prune",
    done: "Pruned",
    tone: "amber",
    progress: 0.92,
  },
  {
    title: "Indexing workspace",
    sub: "",
    action: "Hide",
    done: "Hidden",
    tone: "blue",
    progress: 0.3,
    running: true,
  },
  {
    title: "Tests passed",
    sub: "214 passed · 0 failed · 38s",
    action: "Open",
    done: "Opened",
    tone: "green",
    progress: 1,
  },
  {
    title: "Preview deploy ready",
    sub: "pr-482 · eu-west-1",
    action: "Copy URL",
    done: "Copied",
    tone: "blue",
    progress: 1,
  },
  {
    title: "Token expires in 3 days",
    sub: "ci-deploy · read and write",
    action: "Renew",
    done: "Renewed",
    tone: "amber",
    progress: 0.78,
  },
  {
    title: "Lockfile drift",
    sub: "4 packages differ from main",
    action: "Sync",
    done: "Synced",
    tone: "red",
    progress: 0.45,
  },
];

const FILES = 6040;
const H = 58;
const GAP = 6;
const MAX = 4;

type Toast = { id: number; kind: number; born: number; status: "idle" | "busy" | "done" | "gone" };

function DotGlyph({
  progress,
  tone,
  running,
}: {
  progress: number;
  tone: Tone;
  running?: boolean;
}) {
  const cols = 9;
  const lit = Math.round(progress * cols);
  return (
    <span
      role="img"
      aria-label={`${Math.round(progress * 100)} percent`}
      className="grid shrink-0 grid-flow-col grid-rows-3 gap-[2px]"
    >
      {Array.from({ length: cols * 3 }, (_, i) => {
        const col = Math.floor(i / 3);
        const on = col < lit;
        const edge = running && col === lit;
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed dot grid
            key={i}
            className={cn(
              "size-[4px] rounded-[1px] transition-colors duration-300",
              on || edge ? TONE[tone] : "bg-foreground/[0.1]",
              edge && "chime-blink",
            )}
          />
        );
      })}
    </span>
  );
}

const INITIAL: Toast[] = [
  { id: 0, kind: 0, born: 0, status: "idle" },
  { id: 1, kind: 1, born: 0, status: "idle" },
  { id: 2, kind: 2, born: 0, status: "idle" },
];

function Stack() {
  const [toasts, setToasts] = useState<Toast[]>(INITIAL);
  const [tick, setTick] = useState(0);
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const next = useRef({ id: 3, kind: 3 });
  const open = hover || pinned;
  const openRef = useRef(open);
  openRef.current = open;
  const tickRef = useRef(tick);
  tickRef.current = tick;

  // the indexing job runs on its own clock
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 600);
    return () => clearInterval(t);
  }, []);

  // a new notice every few seconds, paused while the stack is open
  useEffect(() => {
    const t = setInterval(() => {
      if (openRef.current) return;
      const { id, kind } = next.current;
      next.current = { id: id + 1, kind: (kind + 1) % KINDS.length };
      setToasts((list) =>
        [{ id, kind, born: tickRef.current, status: "idle" as const }, ...list].slice(0, MAX),
      );
    }, 4600);
    return () => clearInterval(t);
  }, []);

  const resolve = useCallback((id: number) => {
    const set = (status: Toast["status"]) =>
      setToasts((list) => list.map((t) => (t.id === id ? { ...t, status } : t)));
    set("busy");
    setTimeout(() => set("done"), 700);
    setTimeout(() => set("gone"), 1700);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 2100);
  }, []);

  const shown = toasts.filter((t) => t.status !== "gone");
  const frame = open ? Math.max(1, shown.length) * (H + GAP) - GAP : H + 2 * 10;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer shortcut; the pin button below is the keyboard path */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: same as above */}
      <div
        className="chime-frame relative w-full max-w-[380px]"
        style={{ height: frame }}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onClick={() => setPinned((p) => !p)}
      >
        <ol aria-live="polite" className="contents">
          {toasts.map((t) => {
            const k = KINDS[t.kind];
            const i = Math.max(0, shown.indexOf(t));
            const gone = t.status === "gone";
            const progress = k.running
              ? Math.min(1, k.progress + (tick - t.born) * 0.025)
              : k.progress;
            const finished = k.running && progress >= 1;
            const title = finished ? "Workspace indexed" : k.title;
            const sub = k.running
              ? `${Math.round(progress * FILES).toLocaleString("en-US")} of ${FILES.toLocaleString("en-US")} files`
              : k.sub;
            const tone: Tone = finished ? "green" : k.tone;
            const y = gone ? 18 : open ? -i * (H + GAP) : -i * 10;
            const scale = open || gone ? 1 : 1 - i * 0.05;
            const visible = !gone && (open || i < 3);
            const behind = !open && i > 0;
            return (
              <li
                key={t.id}
                className="chime-toast absolute inset-x-0 bottom-0 origin-bottom"
                style={{
                  transform: `translateY(${y}px) scale(${scale})`,
                  opacity: visible ? 1 : 0,
                  zIndex: 10 - i,
                  height: H,
                }}
                aria-hidden={behind || undefined}
              >
                <div className="chime-in flex h-full items-center gap-3 rounded-[16px] border border-black/[0.04] bg-card px-3.5 shadow-[0_1px_2px_rgba(23,24,27,0.06),0_8px_24px_rgba(23,24,27,0.07)] dark:border-white/[0.07] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_24px_rgba(0,0,0,0.35)] @xl:gap-4">
                  <div
                    className={cn(
                      "chime-content flex min-w-0 flex-1 items-center gap-3 @xl:gap-4",
                      behind && "opacity-0",
                    )}
                  >
                    <DotGlyph progress={progress} tone={tone} running={k.running && !finished} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] leading-tight font-medium">{title}</p>
                      <p className="mt-0.5 truncate font-mono text-[11px] tabular-nums text-muted-foreground">
                        {sub}
                      </p>
                    </div>
                    <button
                      type="button"
                      tabIndex={behind ? -1 : 0}
                      disabled={t.status !== "idle"}
                      onClick={(e) => {
                        e.stopPropagation();
                        resolve(t.id);
                      }}
                      className={cn(
                        "drape-press flex h-7 shrink-0 items-center gap-1 rounded-full px-3 text-[12px] font-semibold transition-colors",
                        t.status === "idle"
                          ? "bg-[#E8EEFC] text-[#2546B8] hover:bg-[#DCE4FA] dark:bg-[#232A40] dark:text-[#A3B8FF] dark:hover:bg-[#2B3450]"
                          : "bg-[#E3F4EA] text-[#1F7543] dark:bg-[#1C3326] dark:text-[#7DDCA2]",
                      )}
                    >
                      <span key={t.status} className="chime-swap inline-flex items-center gap-1">
                        {t.status === "busy" ? <Loader2 className="size-3.5 animate-spin" /> : null}
                        {t.status === "done" || t.status === "gone" ? (
                          <Check className="size-3.5" />
                        ) : null}
                        {t.status === "idle" || t.status === "busy" ? k.action : k.done}
                      </span>
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
        <span className="tabular-nums">
          {shown.length} {shown.length === 1 ? "notice" : "notices"}
        </span>
        <span aria-hidden>·</span>
        <button
          type="button"
          aria-pressed={pinned}
          onClick={() => setPinned((p) => !p)}
          className="underline decoration-foreground/25 underline-offset-4 transition-colors hover:text-foreground"
        >
          {pinned ? "fold the stack" : "hover or tap to fan out"}
        </button>
      </div>
    </div>
  );
}

const NOTES = [
  {
    n: "01",
    title: "One line, not a modal",
    text: "Jobs report at the edge and never take focus from the prompt.",
  },
  {
    n: "02",
    title: "Act where you read it",
    text: "Prune, renew or sync from the toast. It settles with a check.",
  },
  {
    n: "03",
    title: "Folds away when idle",
    text: "Older notices tuck behind the newest until you look.",
  },
];

export function ChimeShell(_props: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="chime-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="flex h-full flex-col overflow-y-auto px-5 pt-8 pb-6 @3xl:px-12 @3xl:pt-9"
        style={{ scrollbarWidth: "thin" }}
      >
        <div className="drape-enter mx-auto max-w-[34rem] text-center">
          <p className="font-mono text-[11px] text-muted-foreground">tern 0.14 · notices</p>
          <h2 className="mt-3 font-heading text-[28px] leading-[1.08] font-medium tracking-[-0.025em] @xl:text-[34px] @3xl:text-[40px]">
            Status that stays out of your way.
          </h2>
          <p className="mx-auto mt-3 max-w-[27rem] text-[14px] text-muted-foreground">
            Long builds, deploys and syncs report in one line at the edge of your terminal. Glance,
            act, keep typing.
          </p>
        </div>

        <div className="flex min-h-[19.5rem] flex-1 items-center justify-center py-4" style={at(1)}>
          <div className="drape-enter w-full" style={at(2)}>
            <Stack />
          </div>
        </div>

        <ul className="grid gap-4 border-t pt-5 @2xl:grid-cols-3 @2xl:gap-8">
          {NOTES.map((n, i) => (
            <li key={n.n} className="drape-enter flex gap-3" style={at(3 + i)}>
              <span className="font-mono text-[11px] leading-5 text-muted-foreground">{n.n}</span>
              <div>
                <p className="text-[13px] font-semibold">{n.title}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{n.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
