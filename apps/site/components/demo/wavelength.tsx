"use client";

import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import {
  type CSSProperties,
  type DragEvent,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Wavelength: the listening screen of an invented podcast app, Lowlight. Three panels on a
 * near-black page: now playing (drawn cover, scrubber, speed and sleep chips), the up-next queue
 * colour-coded by show (drag or move rows), and a cream chapters panel whose highlight slides to
 * the chapter being played. A simulated clock drives it all; no audio.
 */

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const FAST = "cubic-bezier(0.2, 0.8, 0.2, 1)";

const CSS = `
@keyframes wavelength-breathe { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.45); } }
.wavelength-bar { transform-origin: center; animation: wavelength-breathe 900ms ease-in-out infinite; animation-play-state: paused; }
.wavelength-cover[data-on="true"] .wavelength-bar { animation-play-state: running; }
.wavelength-glide { transition: transform 300ms ${EASE}, height 300ms ${EASE}; }
.wavelength-row { transition: background-color 160ms ${FAST}, color 160ms ${FAST}; }
@keyframes wavelength-flip { from { transform: translateY(60%); opacity: 0; } }
.wavelength-flip { display: inline-block; animation: wavelength-flip 300ms ${EASE} both; }
@keyframes wavelength-pop { 0% { transform: scale(0.6); } 60% { transform: scale(1.12); } 100% { transform: scale(1); } }
.wavelength-pop { animation: wavelength-pop 300ms ${EASE} both; }
.wavelength-range {
  -webkit-appearance: none; appearance: none; width: 100%; height: 18px; background: transparent; cursor: pointer;
}
.wavelength-range::-webkit-slider-runnable-track {
  height: 3px; border-radius: 9999px;
  background: linear-gradient(to right, #C8E65A var(--p), color-mix(in oklab, currentColor 18%, transparent) var(--p));
}
.wavelength-range::-moz-range-track {
  height: 3px; border-radius: 9999px;
  background: linear-gradient(to right, #C8E65A var(--p), color-mix(in oklab, currentColor 18%, transparent) var(--p));
}
.wavelength-range::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none; margin-top: -4.5px; width: 12px; height: 12px; border-radius: 9999px;
  background: #C8E65A; border: 2px solid var(--card); transition: transform 160ms ${FAST};
}
.wavelength-range::-moz-range-thumb {
  width: 12px; height: 12px; border-radius: 9999px; background: #C8E65A; border: 2px solid var(--card);
}
.wavelength-range:hover::-webkit-slider-thumb, .wavelength-range:active::-webkit-slider-thumb { transform: scale(1.3); }
.wavelength-range:focus-visible { outline: 2px solid #C8E65A; outline-offset: 2px; border-radius: 6px; }
@media (prefers-reduced-motion: reduce) {
  .wavelength-bar, .wavelength-flip, .wavelength-pop { animation: none; }
  .wavelength-glide, .wavelength-row, .wavelength-range::-webkit-slider-thumb { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

type Tone = "sky" | "orange" | "lime" | "pink" | "violet";

const TONE: Record<Tone, { bar: string; text: string }> = {
  sky: { bar: "bg-[#6FB7F2]", text: "text-[#1D6AA8] dark:text-[#6FB7F2]" },
  orange: { bar: "bg-[#F58A4B]", text: "text-[#B04B16] dark:text-[#F58A4B]" },
  lime: { bar: "bg-[#A9C83A] dark:bg-[#C8E65A]", text: "text-[#4D6110] dark:text-[#C8E65A]" },
  pink: { bar: "bg-[#F07AA8]", text: "text-[#AE2D61] dark:text-[#F07AA8]" },
  violet: { bar: "bg-[#A98BF5]", text: "text-[#5E42BD] dark:text-[#A98BF5]" },
};

const LENGTH = 48 * 60 + 10;

const CHAPTERS = [
  { at: 0, title: "Cold open: the harbour at 4am" },
  { at: 220, title: "Why the logbook mattered" },
  { at: 665, title: "Interview: the keeper's niece" },
  { at: 1470, title: "Reading the last entry" },
  { at: 2235, title: "Letters from listeners" },
];

type Episode = { id: string; title: string; show: string; mins: number; tone: Tone };

const QUEUE: Episode[] = [
  { id: "a", title: "Night shift at the switchyard", show: "Signal & Rust", mins: 36, tone: "sky" },
  { id: "b", title: "Bread that took three winters", show: "Slow Proof", mins: 44, tone: "orange" },
  { id: "c", title: "The map nobody finished", show: "Margins", mins: 29, tone: "lime" },
  { id: "d", title: "Choir practice, recorded wrong", show: "Room Tone", mins: 51, tone: "pink" },
  { id: "e", title: "Ferries we no longer take", show: "Crossings", mins: 33, tone: "violet" },
];

const SHOWS: Array<{ show: string; tone: Tone }> = [
  { show: "Signal & Rust", tone: "sky" },
  { show: "Slow Proof", tone: "orange" },
  { show: "Margins", tone: "lime" },
  { show: "Room Tone", tone: "pink" },
  { show: "Crossings", tone: "violet" },
];

const SPEEDS = [1, 1.25, 1.5, 2];

type Sleep = "off" | "15" | "30" | "chapter";
const SLEEP_NEXT: Record<Sleep, Sleep> = { off: "15", "15": "30", "30": "chapter", chapter: "off" };
const SLEEP_CHIP: Record<Sleep, string> = {
  off: "Sleep off",
  "15": "Sleep 15m",
  "30": "Sleep 30m",
  chapter: "Sleep · ch.",
};

// deterministic waveform heights for the cover art
const BARS = Array.from({ length: 21 }, (_, i) => {
  const v = Math.abs(Math.sin(i * 1.7) * 0.6 + Math.sin(i * 0.55) * 0.4);
  return Math.round(18 + v * 82);
});

const clock = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

const chapterAt = (pos: number) => {
  let idx = 0;
  CHAPTERS.forEach((c, i) => {
    if (pos >= c.at) idx = i;
  });
  return idx;
};

/* ------------------------------------------------------------- pieces */

function Cover({ playing }: { playing: boolean }) {
  return (
    <div
      className="wavelength-cover relative aspect-[1.12] w-full overflow-hidden rounded-[12px] bg-[#F58A4B] p-4 text-[#15161A]"
      data-on={playing}
      role="img"
      aria-label="Cover art: Signal and Rust, episode 118"
    >
      <p className="text-center font-[Anton,var(--font-heading)] text-[30px] leading-[0.95] tracking-[0.01em] uppercase @xl:text-[34px]">
        Signal
        <br />& Rust
      </p>
      <p className="mt-1.5 text-center text-[10.5px] font-semibold tracking-[0.02em]">
        Episode 118 · The keeper's logbook
      </p>
      <div className="absolute inset-x-5 bottom-4 flex h-[34%] items-center justify-between">
        {BARS.map((h, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed bar set
            key={i}
            className="wavelength-bar w-[5px] rounded-full bg-[#15161A]"
            style={{ height: `${h}%`, animationDelay: `${-(i * 137) % 900}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

const panel =
  "flex flex-col rounded-[20px] border border-border bg-card p-4 shadow-[0_1px_0_rgba(0,0,0,0.04)] dark:shadow-none";

function Caption({ n, text }: { n: string; text: string }) {
  return (
    <p className="mt-2.5 text-center font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
      {n} — {text}
    </p>
  );
}

/* ---------------------------------------------------------------- shell */

export function WavelengthShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const rootRef = useRef<HTMLDivElement>(null);
  const chaptersRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [pos, setPos] = useState(370);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(2);
  const [sleep, setSleep] = useState<Sleep>("chapter");
  const [sleepLeft, setSleepLeft] = useState(0);
  const [queue, setQueue] = useState(QUEUE);
  const [queued, setQueued] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const rowRefs = useRef(new Map<string, HTMLLIElement>());
  const lastTops = useRef(new Map<string, number>());

  const chapter = chapterAt(pos);
  const chapterRef = useRef(chapter);

  useEffect(() => {
    setLive(rootRef.current?.closest("[data-still]") == null);
  }, []);

  // the simulated clock
  useEffect(() => {
    if (!live || !playing) return;
    const t = setInterval(() => {
      setPos((p) => Math.min(LENGTH, p + SPEEDS[speed]));
      setSleepLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [live, playing, speed]);

  // sleep timer: a countdown ran out
  useEffect(() => {
    if ((sleep === "15" || sleep === "30") && sleepLeft === 0 && playing && live) {
      setPlaying(false);
      setSleep("off");
      notify("Sleep timer ended, playback paused");
    }
  }, [sleepLeft, sleep, playing, live, notify]);

  // sleep timer: end of chapter
  useEffect(() => {
    if (chapterRef.current !== chapter) {
      const finished = chapterRef.current < chapter;
      chapterRef.current = chapter;
      if (sleep === "chapter" && finished && playing && live) {
        setPlaying(false);
        setSleep("off");
        notify("Chapter finished, faded out for the night");
      }
    }
  }, [chapter, sleep, playing, live, notify]);

  // FLIP: queue rows glide to their new place
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure rows after every reorder
  useLayoutEffect(() => {
    const tops = new Map<string, number>();
    for (const [id, el] of rowRefs.current) {
      const top = el.getBoundingClientRect().top;
      tops.set(id, top);
      const before = lastTops.current.get(id);
      if (before !== undefined && before !== top) {
        el.style.transition = "none";
        el.style.transform = `translateY(${before - top}px)`;
        void el.offsetHeight;
        el.style.transition = `transform 300ms ${EASE}`;
        el.style.transform = "";
      }
    }
    lastTops.current = tops;
  }, [queue]);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= queue.length || from === to) return;
    setQueue((q) => {
      const next = [...q];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setQueued(false);
  };

  const onDragOver = (e: DragEvent, overId: string) => {
    e.preventDefault();
    if (!dragId || dragId === overId) return;
    move(
      queue.findIndex((q) => q.id === dragId),
      queue.findIndex((q) => q.id === overId),
    );
  };

  const cycleSleep = () => {
    const next = SLEEP_NEXT[sleep];
    setSleep(next);
    if (next === "15" || next === "30") setSleepLeft(Number(next) * 60);
    notify(
      next === "off"
        ? "Sleep timer off"
        : next === "chapter"
          ? "Stops when this chapter ends"
          : `Sleep timer set for ${next} minutes`,
    );
  };

  // a manual seek never counts as "the chapter finished"
  const seek = (p: number) => {
    const next = Math.max(0, Math.min(LENGTH, p));
    chapterRef.current = chapterAt(next);
    setPos(next);
  };

  const jump = (i: number) => {
    seek(CHAPTERS[i].at);
  };

  const ROW = 46;
  const GAP = 6;

  return (
    <div ref={rootRef} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="wavelength-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="h-full overflow-y-auto px-4 pt-5 pb-7 @xl:px-6 @4xl:px-9 @4xl:pt-6"
        style={{ scrollbarWidth: "thin" }}
      >
        <header className="drape-enter flex items-center justify-between gap-4 border-b border-border pb-3">
          <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#4D6110] uppercase dark:text-[#C8E65A]">
            Lowlight / Listening — after dark
          </p>
          <p className="hidden font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase @2xl:block">
            Queue · Chapters · Sleep timer
          </p>
        </header>

        <div className="mt-5 grid gap-5 @3xl:grid-cols-3 @3xl:gap-4 @4xl:gap-5">
          {/* 01 now playing */}
          <section className="drape-enter flex flex-col" style={at(1)} aria-label="Now playing">
            <div className={cn(panel, "flex-1")}>
              <Cover playing={playing && live} />
              <h3 className="mt-3.5 text-[15px] leading-tight font-bold">The keeper's logbook</h3>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Signal & Rust · with Ivo Brandt
              </p>
              <input
                type="range"
                min={0}
                max={LENGTH}
                step={5}
                value={pos}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Playback position"
                aria-valuetext={`${clock(pos)} of ${clock(LENGTH)}`}
                className="wavelength-range mt-3 text-foreground"
                style={{ "--p": `${(pos / LENGTH) * 100}%` } as CSSProperties}
              />
              <div className="flex justify-between font-mono text-[10px] text-muted-foreground tabular-nums">
                <span>{clock(pos)}</span>
                <span>-{clock(LENGTH - pos)}</span>
              </div>
              <div className="mt-2 flex items-center justify-center gap-5">
                <button
                  type="button"
                  aria-label="Back 15 seconds"
                  onClick={() => seek(pos - 15)}
                  className="drape-press grid size-9 place-items-center rounded-full bg-secondary text-foreground/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8E65A]"
                >
                  <RotateCcw className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={playing ? "Pause" : "Play"}
                  aria-pressed={playing}
                  onClick={() => setPlaying((p) => !p)}
                  className="drape-press grid size-12 place-items-center rounded-full bg-[#C8E65A] text-[#15161A] hover:bg-[#D3EC72] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#C8E65A]"
                >
                  <span key={String(playing)} className="wavelength-pop grid place-items-center">
                    {playing ? (
                      <Pause className="size-5 fill-current" />
                    ) : (
                      <Play className="ml-0.5 size-5 fill-current" />
                    )}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Forward 30 seconds"
                  onClick={() => seek(pos + 30)}
                  className="drape-press grid size-9 place-items-center rounded-full bg-secondary text-foreground/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8E65A]"
                >
                  <RotateCw className="size-3.5" />
                </button>
              </div>
              <div className="mt-3.5 grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  aria-label={`Playback speed ${SPEEDS[speed]} times`}
                  onClick={() => setSpeed((s) => (s + 1) % SPEEDS.length)}
                  className="drape-press h-[26px] overflow-hidden rounded-full bg-secondary px-2 text-[11px] font-semibold text-[#1D6AA8] hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-[#6FB7F2] dark:text-[#6FB7F2]"
                >
                  <span key={speed} className="wavelength-flip tabular-nums">
                    {SPEEDS[speed]}×
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    chaptersRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                    chaptersRef.current
                      ?.querySelector<HTMLButtonElement>("[data-current='true']")
                      ?.focus({ preventScroll: true });
                  }}
                  className="drape-press h-[26px] rounded-full bg-secondary px-2 text-[11px] font-semibold text-[#1D6AA8] hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-[#6FB7F2] dark:text-[#6FB7F2]"
                >
                  Chapters
                </button>
                <button
                  type="button"
                  onClick={cycleSleep}
                  aria-label={`Sleep timer: ${SLEEP_CHIP[sleep]}`}
                  className="drape-press h-[26px] overflow-hidden rounded-full bg-secondary px-2 text-[11px] font-semibold whitespace-nowrap text-[#AE2D61] hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-[#F07AA8] dark:text-[#F07AA8]"
                >
                  <span key={sleep} className="wavelength-flip">
                    {SLEEP_CHIP[sleep]}
                  </span>
                </button>
              </div>
            </div>
            <Caption n="01" text="Now playing" />
          </section>

          {/* 02 up next */}
          <section className="drape-enter flex flex-col" style={at(2)} aria-label="Up next">
            <div className={cn(panel, "flex-1")}>
              <h3 className="text-[15px] font-bold">Up next</h3>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Plays in this order · drag or use the arrows
              </p>
              <ol className="mt-3 flex flex-col gap-1.5">
                {queue.map((ep, i) => (
                  <li
                    key={ep.id}
                    ref={(el) => {
                      if (el) rowRefs.current.set(ep.id, el);
                      else rowRefs.current.delete(ep.id);
                    }}
                    draggable
                    onDragStart={(e) => {
                      setDragId(ep.id);
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    onDragOver={(e) => onDragOver(e, ep.id)}
                    onDragEnd={() => setDragId(null)}
                    onDrop={(e) => e.preventDefault()}
                    className={cn(
                      "wavelength-row group relative flex h-[50px] items-center gap-2 overflow-hidden rounded-[10px] bg-secondary pr-1.5 pl-3.5",
                      dragId === ep.id && "opacity-60 ring-1 ring-foreground/25",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-y-1.5 left-1.5 w-[3px] rounded-full",
                        TONE[ep.tone].bar,
                      )}
                    />
                    <GripVertical
                      aria-hidden
                      className="hidden size-3.5 shrink-0 cursor-grab text-muted-foreground/60 @xl:block"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] leading-tight font-semibold">
                        {ep.title}
                      </p>
                      <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
                        {ep.show}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 font-mono text-[10px] font-medium tabular-nums",
                        TONE[ep.tone].text,
                      )}
                    >
                      {ep.mins} min
                    </span>
                    <span className="flex shrink-0 flex-col">
                      <button
                        type="button"
                        aria-label={`Move ${ep.title} up`}
                        disabled={i === 0}
                        onClick={() => move(i, i - 1)}
                        className="grid h-[19px] w-6 place-items-center rounded-[5px] text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-[#C8E65A] disabled:opacity-30"
                      >
                        <ChevronUp className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${ep.title} down`}
                        disabled={i === queue.length - 1}
                        onClick={() => move(i, i + 1)}
                        className="grid h-[19px] w-6 place-items-center rounded-[5px] text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-[#C8E65A] disabled:opacity-30"
                      >
                        <ChevronDown className="size-3.5" />
                      </button>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-auto pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setQueued(true);
                    notify(`${queue.length} episodes queued, ${queue[0].show} plays next`);
                  }}
                  className="drape-press flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-[#C8E65A] font-mono text-[10.5px] font-semibold tracking-[0.1em] text-[#15161A] uppercase hover:bg-[#D3EC72] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8E65A]"
                >
                  <span
                    key={String(queued)}
                    className="wavelength-flip inline-flex items-center gap-1.5"
                  >
                    {queued ? <Check className="size-3.5" /> : null}
                    {queued ? "Queued in order" : "Play queue in order"}
                  </span>
                </button>
              </div>
            </div>
            <Caption n="02" text="Up next queue" />
          </section>

          {/* 03 chapters + sleep */}
          <section className="drape-enter flex flex-col" style={at(3)} aria-label="Chapters">
            <div
              ref={chaptersRef}
              className="flex flex-1 scroll-mt-4 flex-col rounded-[20px] bg-[#F3EFE3] p-4 text-[#1B1C20] ring-1 ring-black/5"
            >
              <h3 className="text-[15px] font-bold">Chapters</h3>
              <p className="mt-0.5 text-[11px] text-[#5E5D58]">Tap a chapter to land on it</p>
              <ol className="relative mt-3 flex flex-col" style={{ gap: GAP }}>
                <span
                  aria-hidden
                  className="wavelength-glide absolute inset-x-0 top-0 rounded-[12px] bg-[#E3EEBB] ring-1 ring-[#C8E65A]"
                  style={{ height: ROW, transform: `translateY(${chapter * (ROW + GAP)}px)` }}
                />
                {CHAPTERS.map((c, i) => {
                  const current = i === chapter;
                  return (
                    <li key={c.at} className="relative">
                      <button
                        type="button"
                        data-current={current}
                        aria-current={current ? "true" : undefined}
                        onClick={() => jump(i)}
                        className={cn(
                          "wavelength-row flex w-full items-center gap-3 rounded-[12px] px-3 text-left focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#4D6110]",
                          current ? "bg-transparent" : "bg-white hover:bg-white/60",
                        )}
                        style={{ height: ROW }}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block font-mono text-[9.5px] font-medium text-[#B04B16] tabular-nums">
                            {clock(c.at)}
                          </span>
                          <span className="mt-0.5 block truncate text-[12px] leading-tight font-semibold">
                            {c.title}
                          </span>
                        </span>
                        {current ? (
                          <span className="wavelength-pop grid size-[22px] shrink-0 place-items-center rounded-full bg-[#C8E65A]">
                            <ArrowRight className="size-3" />
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <button
                type="button"
                onClick={cycleSleep}
                aria-label={`Sleep timer: ${SLEEP_CHIP[sleep]}. Change`}
                className="drape-press mt-auto flex items-center gap-3 rounded-[12px] bg-[#15161A] px-3.5 py-3 text-left text-[#F4F2EC] hover:bg-[#202127] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15161A]"
                style={{ marginTop: 16 }}
              >
                <Moon className="size-4 shrink-0 text-[#A98BF5]" />
                <span key={sleep} className="wavelength-flip min-w-0 flex-1">
                  <span className="block text-[10.5px] text-[#9C9EA7]">Sleep timer</span>
                  <span className="mt-0.5 block text-[12px] leading-tight font-semibold">
                    {sleep === "off"
                      ? "Off. Tap to set one"
                      : sleep === "chapter"
                        ? "Ends with this chapter, fades out"
                        : `Stops in ${clock(sleepLeft)}`}
                  </span>
                </span>
                {sleep === "15" || sleep === "30" ? (
                  <span className="font-mono text-[10px] text-[#C8E65A] tabular-nums">
                    {sleep}m
                  </span>
                ) : null}
              </button>
            </div>
            <Caption n="03" text="Chapters & sleep" />
          </section>
        </div>

        <footer className="mt-7 grid gap-5 @3xl:grid-cols-[1fr_auto] @3xl:items-end">
          <div className="drape-enter" style={at(4)}>
            <h2 className="max-w-[30rem] font-heading text-[22px] leading-[1.15] font-bold tracking-[-0.02em] @xl:text-[28px]">
              Jump by chapter, not by guesswork.
            </h2>
            <p className="mt-2 max-w-[32rem] text-[13px] leading-relaxed text-muted-foreground">
              The queue reads like a list, every show keeps its colour from bar to legend, and the
              sleep timer can wait for a chapter to end instead of cutting a sentence in half.
            </p>
          </div>
          <ul
            className="drape-enter flex flex-wrap gap-x-4 gap-y-2"
            style={at(5)}
            aria-label="Shows"
          >
            {SHOWS.map((s) => (
              <li
                key={s.show}
                className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
              >
                <span className={cn("size-3 rounded-full", TONE[s.tone].bar)} aria-hidden />
                {s.show}
              </li>
            ))}
          </ul>
        </footer>
      </div>
    </div>
  );
}
