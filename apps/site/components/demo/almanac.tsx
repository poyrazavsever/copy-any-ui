"use client";

import { ArrowRight, Check, Link2, Loader2 } from "lucide-react";
import {
  type FormEvent,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Almanac: the changelog of Tessel, a whiteboard for product teams. Paper white, black ink, one
 * signal red. A rail of versions follows the release you are reading, tag chips filter and reflow
 * the list, releases fade up as they scroll in, and the update count ticks to its total.
 */

const EASE = "cubic-bezier(0.25, 1, 0.5, 1)";

const CSS = `
.almanac-reveal {
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 560ms ${EASE}, transform 560ms ${EASE};
}
.almanac-reveal[data-seen] { opacity: 1; transform: none; }
[data-still] .almanac-reveal { opacity: 1; transform: none; }
.almanac-in { animation: almanac-in 560ms ${EASE} both; }
@keyframes almanac-in {
  from { opacity: 0; transform: translateY(8px); }
}
.almanac-indicator {
  transition: transform 320ms ${EASE}, width 320ms ${EASE}, height 320ms ${EASE};
}
.almanac-live { animation: almanac-live 2.4s ease-in-out infinite; }
@keyframes almanac-live {
  0%, 100% { box-shadow: 0 0 0 0 rgba(229, 56, 59, 0.45); }
  60% { box-shadow: 0 0 0 6px rgba(229, 56, 59, 0); }
}
.almanac-shake { animation: almanac-shake 360ms ${EASE}; }
@keyframes almanac-shake {
  20% { transform: translateX(-5px); }
  45% { transform: translateX(4px); }
  70% { transform: translateX(-2px); }
}
.almanac-swap { animation: almanac-in 320ms ${EASE} both; }
.almanac-cursor-a { transform: translate(44%, 22%); animation: almanac-cursor-a 7s ${EASE} infinite; }
.almanac-cursor-b { transform: translate(64%, 62%); animation: almanac-cursor-b 7s ${EASE} infinite; }
@keyframes almanac-cursor-a {
  0%, 100% { transform: translate(18%, 58%); }
  30% { transform: translate(44%, 22%); }
  55% { transform: translate(52%, 30%); }
  78% { transform: translate(24%, 40%); }
}
@keyframes almanac-cursor-b {
  0%, 100% { transform: translate(72%, 18%); }
  25% { transform: translate(64%, 62%); }
  50% { transform: translate(80%, 54%); }
  75% { transform: translate(58%, 30%); }
}
.almanac-bubble { animation: almanac-bubble 7s ${EASE} infinite; transform-origin: 0 100%; }
@keyframes almanac-bubble {
  0%, 22% { opacity: 0; transform: scale(0.85); }
  30%, 70% { opacity: 1; transform: none; }
  80%, 100% { opacity: 0; transform: scale(0.95); }
}
.almanac-cmd { animation: almanac-cmd 4.8s steps(1, end) infinite; }
@keyframes almanac-cmd {
  0%, 100% { transform: translateY(0); }
  33% { transform: translateY(100%); }
  66% { transform: translateY(200%); }
}
.almanac-caret { animation: almanac-caret 1s steps(2, jump-none) infinite; }
@keyframes almanac-caret { 50% { opacity: 0; } }
.almanac-scroll { scrollbar-width: thin; }
.almanac-strip { scrollbar-width: none; }
.almanac-strip::-webkit-scrollbar { display: none; }
@media (prefers-reduced-motion: reduce) {
  .almanac-reveal, .almanac-indicator { transition: none; opacity: 1; transform: none; }
  .almanac-in, .almanac-live, .almanac-shake, .almanac-swap, .almanac-cursor-a,
  .almanac-cursor-b, .almanac-bubble, .almanac-cmd, .almanac-caret { animation: none; }
  .almanac-bubble { opacity: 1; }
}
`;

/* ------------------------------------------------------------------ data */

type Tag = "new" | "improved" | "fixed";
type Filter = Tag | "all";

const TAGS: Array<{ key: Tag; label: string }> = [
  { key: "new", label: "New" },
  { key: "improved", label: "Improved" },
  { key: "fixed", label: "Fixed" },
];

type Change = { id: string; tag: Tag; text: string };
type Release = {
  id: string;
  version: string;
  date: string;
  title: string;
  body: string;
  art?: "cursors" | "command";
  changes: Change[];
};

const RELEASES: Release[] = [
  {
    id: "4-2",
    version: "4.2",
    date: "Dec 16, 2026",
    title: "Live cursors in comment threads",
    body: "Open a thread and see who else is reading it, where they point, and what they are typing. Replies land in place instead of jumping the board.",
    art: "cursors",
    changes: [
      { id: "a", tag: "new", text: "Cursors carry each person's workspace colour and name." },
      { id: "b", tag: "improved", text: "Long threads load about 40% faster on large boards." },
      { id: "c", tag: "fixed", text: "Sticky notes no longer jump when you pinch to zoom." },
    ],
  },
  {
    id: "4-1-3",
    version: "4.1.3",
    date: "Dec 2, 2026",
    title: "Smoother zoom on trackpads",
    body: "Zoom now follows your fingers frame by frame, and snapping to 100% is a double tap away.",
    changes: [
      { id: "a", tag: "improved", text: "Pinch zoom runs at display refresh rate." },
      { id: "b", tag: "fixed", text: "Arrows kept their old anchor after a frame was resized." },
      { id: "c", tag: "fixed", text: "Exported PNGs had a 1px seam on retina screens." },
    ],
  },
  {
    id: "4-1",
    version: "4.1",
    date: "Nov 20, 2026",
    title: "One menu for every command",
    body: "Press ⌘K anywhere on a board to jump to a frame, run an action or invite someone, without leaving the keyboard.",
    art: "command",
    changes: [
      { id: "a", tag: "new", text: "Command menu with fuzzy search over frames and people." },
      { id: "b", tag: "new", text: "Recent commands sit at the top, per board." },
      { id: "c", tag: "improved", text: "Shortcuts are listed next to every menu item." },
    ],
  },
  {
    id: "4-0-2",
    version: "4.0.2",
    date: "Nov 6, 2026",
    title: "Export fixes",
    body: "A short release: PDF and SVG exports match what you see on the board again.",
    changes: [
      { id: "a", tag: "fixed", text: "PDF export dropped fonts on notes with emoji." },
      { id: "b", tag: "fixed", text: "SVG export ignored frame clipping." },
    ],
  },
  {
    id: "4-0",
    version: "4.0",
    date: "Oct 23, 2026",
    title: "Boards that work offline",
    body: "Keep editing on a train or a plane. Changes queue on your device and merge the moment you are back, conflicts shown side by side.",
    changes: [
      {
        id: "a",
        tag: "new",
        text: "Offline editing for any board you opened in the last 30 days.",
      },
      { id: "b", tag: "improved", text: "Sync status lives in the corner, not in a banner." },
    ],
  },
  {
    id: "3-9",
    version: "3.9",
    date: "Oct 2, 2026",
    title: "Frames become sections",
    body: "Group frames into named sections and collapse the ones you are not working on.",
    changes: [
      { id: "a", tag: "new", text: "Sections with names, colours and a collapsed state." },
      { id: "b", tag: "fixed", text: "Copying a frame kept its old comment pins." },
    ],
  },
];

const TOTAL = RELEASES.reduce((n, r) => n + r.changes.length, 0);
const countOf = (f: Filter) =>
  f === "all"
    ? TOTAL
    : RELEASES.reduce((n, r) => n + r.changes.filter((c) => c.tag === f).length, 0);

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Eases a number towards its target; in thumbnails and reduced motion it just jumps. */
function useTicker(target: number, root: RefObject<HTMLElement | null>, delay = 0) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (root.current?.closest("[data-still]") || reduced()) {
      from.current = target;
      setShown(target);
      return;
    }
    const start = from.current;
    let raf = 0;
    let t0 = 0;
    const timer = setTimeout(() => {
      const step = (now: number) => {
        if (!t0) t0 = now;
        const p = Math.min(1, (now - t0) / 900);
        const v = Math.round(start + (target - start) * (1 - (1 - p) ** 3));
        from.current = v;
        setShown(v);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, root, delay]);
  return shown;
}

/* ------------------------------------------------------------------ bits */

function TagChip({ tag }: { tag: Tag }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1.5 rounded-[2px] px-[7px] text-[10.5px] font-semibold tracking-[0.06em] uppercase",
        tag === "new" &&
          "bg-[#E5383B]/[0.09] text-[#B8292C] dark:bg-[#E5383B]/[0.16] dark:text-[#FF8587]",
        tag === "improved" && "border border-foreground/20 text-foreground",
        tag === "fixed" && "bg-muted text-muted-foreground",
      )}
    >
      {tag === "new" ? <span aria-hidden className="size-1.5 bg-[#E5383B]" /> : null}
      {TAGS.find((t) => t.key === tag)?.label}
    </span>
  );
}

function CursorsArt() {
  return (
    <div
      aria-hidden
      className="relative mt-5 aspect-[16/7] max-h-48 w-full overflow-hidden rounded-[4px] border bg-[#F2F0EA] dark:bg-[#191917]"
      style={{
        backgroundImage: "radial-gradient(currentColor 0.8px, transparent 0.8px)",
        backgroundSize: "16px 16px",
        color: "color-mix(in oklab, var(--foreground) 14%, transparent)",
      }}
    >
      <div className="absolute top-[18%] left-[12%] h-[38%] w-[26%] -rotate-2 rounded-[2px] bg-[#F3E3A4] p-2 shadow-[0_1px_0_rgba(0,0,0,0.08)] dark:bg-[#5A4E22]">
        <span className="block h-1 w-3/4 bg-black/15 dark:bg-white/20" />
        <span className="mt-1.5 block h-1 w-1/2 bg-black/15 dark:bg-white/20" />
      </div>
      <div className="absolute top-[46%] left-[46%] h-[34%] w-[22%] rotate-1 rounded-[2px] bg-[#D8E6F2] p-2 shadow-[0_1px_0_rgba(0,0,0,0.08)] dark:bg-[#24394A]">
        <span className="block h-1 w-2/3 bg-black/15 dark:bg-white/20" />
        <span className="mt-1.5 block h-1 w-5/6 bg-black/15 dark:bg-white/20" />
      </div>
      <div className="absolute top-[16%] right-[8%] h-[30%] w-[20%] rounded-[2px] border border-dashed border-foreground/25" />
      <div className="almanac-cursor-a absolute inset-0">
        <Cursor color="#E5383B" name="Iris" bubble />
      </div>
      <div className="almanac-cursor-b absolute inset-0">
        <Cursor color="#1F1F1F" darkColor="#EDEBE6" name="Bo" />
      </div>
    </div>
  );
}

function Cursor({
  color,
  darkColor,
  name,
  bubble,
}: {
  color: string;
  darkColor?: string;
  name: string;
  bubble?: boolean;
}) {
  return (
    <div className="relative size-0">
      <svg
        aria-hidden
        viewBox="0 0 12 16"
        className={cn("absolute size-4", darkColor && "dark:hidden")}
        style={{ color }}
      >
        <path
          d="M1 1l9.5 8.2-4.3.4 2.6 5.2-1.9.9-2.6-5.3L1 13.6z"
          fill="currentColor"
          stroke="#fff"
          strokeWidth="1"
        />
      </svg>
      {darkColor ? (
        <svg
          aria-hidden
          viewBox="0 0 12 16"
          className="absolute hidden size-4 dark:block"
          style={{ color: darkColor }}
        >
          <path
            d="M1 1l9.5 8.2-4.3.4 2.6 5.2-1.9.9-2.6-5.3L1 13.6z"
            fill="currentColor"
            stroke="#000"
            strokeWidth="1"
          />
        </svg>
      ) : null}
      <span
        className={cn(
          "absolute top-4 left-3 rounded-[2px] px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap",
          darkColor ? "bg-[#1F1F1F] text-white dark:bg-[#EDEBE6] dark:text-[#111]" : "text-white",
        )}
        style={darkColor ? undefined : { background: color }}
      >
        {name}
      </span>
      {bubble ? (
        <span className="almanac-bubble absolute top-9 left-3 rounded-[4px] border bg-background px-2 py-1 text-[10.5px] whitespace-nowrap text-foreground">
          Move this into Q1?
          <span className="almanac-caret ml-0.5 inline-block h-2.5 w-px translate-y-px bg-foreground" />
        </span>
      ) : null}
    </div>
  );
}

function CommandArt() {
  const rows = ["Jump to frame: Roadmap", "Invite to board", "Export as PDF"];
  return (
    <div
      aria-hidden
      className="mt-5 rounded-[4px] border bg-[#F2F0EA] p-4 dark:bg-[#191917] @xl:p-6"
    >
      <div className="mx-auto max-w-sm rounded-[4px] border bg-background">
        <div className="flex items-center gap-2 border-b px-3 py-2.5 text-[12.5px]">
          <span className="rounded-[2px] border px-1 font-mono text-[10px] text-muted-foreground">
            ⌘K
          </span>
          <span>frame</span>
          <span className="almanac-caret -ml-1.5 inline-block h-3.5 w-px bg-foreground" />
        </div>
        <div className="relative p-1">
          <span className="almanac-cmd absolute inset-x-1 top-1 block h-8 rounded-[2px] bg-muted">
            <span className="absolute inset-y-1.5 left-0 w-0.5 bg-[#E5383B]" />
          </span>
          {rows.map((r, i) => (
            <div
              key={r}
              className="relative flex h-8 items-center justify-between px-3 text-[12px]"
            >
              <span>{r}</span>
              <span className="font-mono text-[10px] text-muted-foreground">⌥{i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- subscribe */

function Subscribe({ className }: { className?: string }) {
  const notify = useContext(NotifyContext);
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (state !== "idle") return;
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError(email ? "That address looks incomplete." : "Add an email to subscribe.");
      setShake((n) => n + 1);
      return;
    }
    setError("");
    setState("busy");
    setTimeout(() => {
      setState("done");
      notify("Subscribed. Notes for 4.3 will reach your inbox.");
    }, 800);
  };
  return (
    <form onSubmit={submit} noValidate className={className}>
      <label
        htmlFor={id}
        className="text-[10.5px] font-semibold tracking-[0.08em] text-muted-foreground uppercase"
      >
        Release notes by email
      </label>
      <div key={shake} className={cn("mt-1.5 flex gap-1.5", shake > 0 && "almanac-shake")}>
        <input
          id={id}
          type="email"
          value={email}
          disabled={state === "done"}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          placeholder="you@studio.com"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className={cn(
            "h-9 min-w-0 flex-1 rounded-[4px] border bg-background px-3 text-[13px] transition-colors outline-none placeholder:text-muted-foreground/70 focus-visible:border-foreground disabled:opacity-60",
            error && "border-[#B8292C] dark:border-[#FF7A7C]",
          )}
        />
        <button
          type="submit"
          className={cn(
            "drape-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[4px] px-3.5 text-[12px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#E5383B] focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            state === "done"
              ? "bg-muted text-foreground"
              : "bg-primary text-primary-foreground hover:bg-primary/85",
          )}
        >
          <span key={state} className="almanac-swap inline-flex items-center gap-1.5">
            {state === "busy" ? <Loader2 className="size-3.5 animate-spin" /> : null}
            {state === "done" ? (
              <Check className="size-3.5 text-[#C42B2E] dark:text-[#FF7A7C]" />
            ) : null}
            {state === "done" ? "Subscribed" : "Subscribe"}
            {state === "idle" ? <ArrowRight className="size-3.5" /> : null}
          </span>
        </button>
      </div>
      <p
        id={`${id}-err`}
        aria-live="polite"
        className="mt-1.5 min-h-4 text-[11.5px] text-[#B8292C] dark:text-[#FF7A7C]"
      >
        {error ||
          (state === "done" ? (
            <span className="text-muted-foreground">One email per release. No digests.</span>
          ) : null)}
      </p>
    </form>
  );
}

/* ----------------------------------------------------------------- shell */

export function AlmanacShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const articles = useRef(new Map<string, HTMLElement>());
  const tops = useRef(new Map<string, number>());
  const railRefs = useRef(new Map<string, HTMLButtonElement>());
  const stripRefs = useRef(new Map<string, HTMLButtonElement>());
  const rail = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);

  const [filter, setFilter] = useState<Filter>("all");
  const [active, setActive] = useState(RELEASES[0].id);
  const [bar, setBar] = useState<{ y: number; h: number } | null>(null);
  const [line, setLine] = useState<{ x: number; w: number } | null>(null);

  const visible = RELEASES.filter(
    (r) => filter === "all" || r.changes.some((c) => c.tag === filter),
  );
  const visibleIds = visible.map((r) => r.id).join(",");
  const count = useTicker(countOf(filter), root, 450);

  /* filter, with a FLIP reflow of the releases that stay */
  const choose = (f: Filter) => {
    if (f === filter) return;
    tops.current.clear();
    for (const [id, el] of articles.current) tops.current.set(id, el.getBoundingClientRect().top);
    setFilter(f);
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once per filter change, after layout
  useLayoutEffect(() => {
    if (!tops.current.size) return;
    const skip = reduced();
    for (const [id, el] of articles.current) {
      const before = tops.current.get(id);
      if (before === undefined) {
        el.classList.remove("almanac-in");
        el.getBoundingClientRect();
        el.classList.add("almanac-in");
        continue;
      }
      const dy = before - el.getBoundingClientRect().top;
      if (!dy || skip) continue;
      el.style.transition = "none";
      el.style.transform = `translateY(${dy}px)`;
      el.getBoundingClientRect();
      el.style.transition = `transform 560ms ${EASE}`;
      el.style.transform = "";
    }
    tops.current.clear();
  }, [filter]);

  /* scroll-spy */
  const spy = useCallback(() => {
    const sc = scroller.current;
    if (!sc) return;
    const ids = visibleIds.split(",");
    let current = ids[0];
    if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) current = ids[ids.length - 1];
    else {
      for (const id of ids) {
        const el = articles.current.get(id);
        if (el && el.offsetTop - sc.scrollTop <= 96) current = id;
      }
    }
    setActive(current);
  }, [visibleIds]);

  useEffect(() => {
    const sc = scroller.current;
    if (!sc) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(spy);
    };
    spy();
    sc.addEventListener("scroll", on, { passive: true });
    return () => {
      sc.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, [spy]);

  /* reveal on scroll */
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-observe when the visible set changes
  useEffect(() => {
    const sc = scroller.current;
    if (!sc) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.seen = "";
            io.unobserve(e.target);
          }
        }
      },
      { root: sc, threshold: 0.08 },
    );
    for (const el of sc.querySelectorAll(".almanac-reveal:not([data-seen])")) io.observe(el);
    return () => io.disconnect();
  }, [visibleIds]);

  /* indicator geometry for the rail and the phone strip */
  useLayoutEffect(() => {
    const measure = () => {
      const b = railRefs.current.get(active);
      if (b?.offsetHeight) setBar({ y: b.offsetTop, h: b.offsetHeight });
      const s = stripRefs.current.get(active);
      const st = strip.current;
      if (s?.offsetWidth && st) {
        setLine({ x: s.offsetLeft, w: s.offsetWidth });
        const left = s.offsetLeft - st.clientWidth / 2 + s.offsetWidth / 2;
        st.scrollTo({ left, behavior: reduced() ? "auto" : "smooth" });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (root.current) ro.observe(root.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [active]);

  const jump = (id: string) => {
    const sc = scroller.current;
    const el = articles.current.get(id);
    if (!sc || !el) return;
    sc.scrollTo({ top: Math.max(0, el.offsetTop - 16), behavior: reduced() ? "auto" : "smooth" });
  };

  const copy = (r: Release) => {
    navigator.clipboard?.writeText(`https://tessel.example/changelog#${r.id}`).catch(() => {});
    notify(`Link to ${r.version} copied`);
  };

  const railItem = (r: Release, horizontal: boolean) => {
    const off = !visible.includes(r);
    const on = r.id === active && !off;
    return (
      <button
        key={r.id}
        ref={(el) => {
          const map = horizontal ? stripRefs.current : railRefs.current;
          if (el) map.set(r.id, el);
          else map.delete(r.id);
        }}
        type="button"
        disabled={off}
        aria-current={on ? "true" : undefined}
        aria-label={`Version ${r.version}, ${r.date}`}
        onClick={() => jump(r.id)}
        className={cn(
          "relative z-10 text-left transition-[color,opacity] duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[#E5383B] focus-visible:ring-inset disabled:cursor-default",
          horizontal ? "shrink-0 px-3 py-2.5" : "w-full py-2 pr-2 pl-4",
          on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          off && "opacity-35 hover:text-muted-foreground",
        )}
      >
        <span className="block font-mono text-[12.5px] leading-tight font-medium tabular-nums">
          {r.version}
          {r === RELEASES[0] ? (
            <span className="almanac-live ml-2 inline-block size-1.5 -translate-y-px rounded-full bg-[#E5383B] align-middle" />
          ) : null}
        </span>
        {horizontal ? null : <span className="mt-0.5 block text-[11.5px]">{r.date}</span>}
      </button>
    );
  };

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="almanac-css" precedence="medium">
        {CSS}
      </style>
      <div className="flex h-full flex-col">
        {/* header */}
        <header className="flex items-end justify-between gap-8 px-5 pt-6 pb-4 @3xl:px-10 @3xl:pt-8 @3xl:pb-5">
          <div className="min-w-0">
            <p
              className="drape-enter flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.1em] text-muted-foreground uppercase"
              style={at(0)}
            >
              <span aria-hidden className="size-2 bg-[#E5383B]" />
              Tessel · Changelog
            </p>
            <h2
              className="drape-enter mt-2.5 font-heading text-[30px] leading-[1.04] font-medium tracking-[-0.02em] @xl:text-[36px] @3xl:text-[42px]"
              style={at(1)}
            >
              What changed, <span className="italic">and why.</span>
            </h2>
            <p className="drape-enter mt-2 text-[13px] text-muted-foreground" style={at(2)}>
              <span className="font-mono text-foreground tabular-nums">{count}</span>{" "}
              {filter === "all"
                ? "changes"
                : `${TAGS.find((t) => t.key === filter)?.label.toLowerCase()} changes`}{" "}
              since October · shipped every other Tuesday
            </p>
          </div>
          <Subscribe className="drape-enter hidden w-[19rem] shrink-0 @3xl:block" />
        </header>

        {/* filters */}
        <div
          className="drape-enter flex items-center gap-1.5 overflow-x-auto border-y px-5 py-2.5 @3xl:px-10"
          style={at(3)}
        >
          <span className="mr-1 hidden text-[10.5px] font-semibold tracking-[0.08em] text-muted-foreground uppercase @xl:inline">
            Show
          </span>
          {([{ key: "all", label: "All" }, ...TAGS] as Array<{ key: Filter; label: string }>).map(
            (t) => {
              const on = filter === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(t.key)}
                  className={cn(
                    "drape-press inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] border px-2.5 text-[12px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#E5383B]",
                    on
                      ? "border-foreground bg-foreground text-background"
                      : "border-border text-foreground hover:border-foreground/40",
                  )}
                >
                  {t.key === "new" ? <span aria-hidden className="size-1.5 bg-[#E5383B]" /> : null}
                  {t.label}
                  <span
                    className={cn(
                      "font-mono text-[10.5px] tabular-nums",
                      on ? "opacity-70" : "text-muted-foreground",
                    )}
                  >
                    {countOf(t.key)}
                  </span>
                </button>
              );
            },
          )}
        </div>

        {/* phone strip */}
        <div className="relative border-b @2xl:hidden">
          <div ref={strip} className="almanac-strip relative flex overflow-x-auto px-2">
            {line ? (
              <span
                aria-hidden
                className="almanac-indicator absolute bottom-0 left-0 h-0.5 bg-[#E5383B]"
                style={{ transform: `translateX(${line.x}px)`, width: line.w }}
              />
            ) : null}
            {RELEASES.map((r) => railItem(r, true))}
          </div>
        </div>

        <div className="flex min-h-0 flex-1">
          {/* rail */}
          <nav
            aria-label="Versions"
            className="hidden w-[13rem] shrink-0 border-r py-4 pl-6 @2xl:block @3xl:pl-10"
          >
            <div ref={rail} className="relative">
              <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-border" />
              {bar ? (
                <span
                  aria-hidden
                  className="almanac-indicator absolute top-0 left-0 w-0.5 bg-[#E5383B]"
                  style={{ transform: `translateY(${bar.y}px)`, height: bar.h }}
                />
              ) : null}
              {RELEASES.map((r, i) => (
                <div key={r.id} className="drape-enter" style={at(4 + i)}>
                  {railItem(r, false)}
                </div>
              ))}
            </div>
          </nav>

          {/* releases */}
          <div ref={scroller} className="almanac-scroll relative min-w-0 flex-1 overflow-y-auto">
            <div className="px-5 pb-8 @3xl:pr-10 @3xl:pl-10">
              {visible.map((r, i) => {
                const changes = r.changes.filter((c) => filter === "all" || c.tag === filter);
                const tags = TAGS.filter((t) => r.changes.some((c) => c.tag === t.key));
                return (
                  <article
                    key={r.id}
                    id={`almanac-${r.id}`}
                    ref={(el) => {
                      if (el) articles.current.set(r.id, el);
                      else articles.current.delete(r.id);
                    }}
                    className={cn("group pt-6 pb-7", i > 0 && "border-t")}
                  >
                    <div className="almanac-reveal">
                      <div className="flex items-center gap-3 text-[12px] text-muted-foreground">
                        <span className="font-mono font-medium text-foreground tabular-nums">
                          v{r.version}
                        </span>
                        <span aria-hidden className="h-3 w-px bg-border" />
                        <time>{r.date}</time>
                        {r === RELEASES[0] ? (
                          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.08em] text-[#B8292C] uppercase dark:text-[#FF8587]">
                            <span
                              aria-hidden
                              className="almanac-live size-1.5 rounded-full bg-[#E5383B]"
                            />
                            Latest
                          </span>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => copy(r)}
                          aria-label={`Copy link to version ${r.version}`}
                          className="drape-press ml-auto grid size-8 place-items-center rounded-[4px] text-muted-foreground opacity-100 transition-[opacity,color,background-color] outline-none hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#E5383B] @2xl:opacity-0 @2xl:group-hover:opacity-100"
                        >
                          <Link2 className="size-4" />
                        </button>
                      </div>
                      <h3 className="mt-2 font-heading text-[22px] leading-[1.15] font-medium tracking-[-0.01em] text-balance @3xl:text-[26px]">
                        {r.title}
                      </h3>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {tags.map((t) => (
                          <TagChip key={t.key} tag={t.key} />
                        ))}
                      </div>
                      <p className="mt-3 max-w-[36rem] text-[14px] leading-[1.6] text-muted-foreground">
                        {r.body}
                      </p>
                      {r.art === "cursors" ? <CursorsArt /> : null}
                      {r.art === "command" ? <CommandArt /> : null}
                      <ul className="mt-4 max-w-[38rem]">
                        {changes.map((c) => (
                          <li
                            key={c.id}
                            className="almanac-in grid grid-cols-[5.5rem_1fr] items-baseline gap-3 border-t border-dashed py-2 text-[13px] first:border-t-0"
                          >
                            <span
                              className={cn(
                                "text-[10.5px] font-semibold tracking-[0.08em] uppercase",
                                c.tag === "new"
                                  ? "text-[#B8292C] dark:text-[#FF8587]"
                                  : "text-muted-foreground",
                              )}
                            >
                              {TAGS.find((t) => t.key === c.tag)?.label}
                            </span>
                            <span>{c.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                );
              })}
              <div className="border-t pt-6 @3xl:hidden">
                <Subscribe />
              </div>
              <p className="pt-6 text-center text-[11.5px] text-muted-foreground @3xl:pt-2">
                Older notes live in the archive, back to 1.0.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
