"use client";

import { ChevronDown, Heart, Link2, MessageCircle, SmilePlus } from "lucide-react";
import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Remark: the discussion under a community post. A white post card with an abstract picture,
 * then threads of comments with replies hanging off rounded connector lines. Hearts burst,
 * counts roll, composers grow open, folded replies expand, Top / Newest reorders with FLIP,
 * and somebody is always about to reply.
 */

const CSS = `
.remark-pop { animation: remark-pop 420ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }
@keyframes remark-pop {
  0% { transform: scale(0.6); }
  55% { transform: scale(1.28); }
  100% { transform: scale(1); }
}
.remark-ring {
  position: absolute; inset: -6px; border-radius: 999px;
  border: 2px solid var(--remark-pink);
  animation: remark-ring 480ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes remark-ring {
  from { transform: scale(0.3); opacity: 1; }
  to { transform: scale(1.25); opacity: 0; border-width: 0; }
}
.remark-dot {
  position: absolute; left: 50%; top: 50%; width: 4px; height: 4px; margin: -2px;
  border-radius: 999px; background: var(--remark-pink);
  animation: remark-dot 560ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.remark-dot:nth-child(even) { background: var(--primary); width: 3px; height: 3px; }
@keyframes remark-dot {
  from { transform: rotate(var(--a)) translateY(-4px) scale(1); opacity: 1; }
  to { transform: rotate(var(--a)) translateY(-15px) scale(0); opacity: 0.4; }
}
.remark-roll { display: inline-block; animation: remark-roll 260ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }
@keyframes remark-roll {
  from { transform: translateY(calc(var(--d, 1) * 90%)); opacity: 0; }
}
.remark-open { display: grid; animation: remark-open 480ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes remark-open {
  from { grid-template-rows: 0fr; opacity: 0; }
  to { grid-template-rows: 1fr; opacity: 1; }
}
.remark-fold {
  display: grid; grid-template-rows: 0fr; opacity: 0;
  transition: grid-template-rows 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease;
}
.remark-fold[data-open] { grid-template-rows: 1fr; opacity: 1; }
.remark-arrive { animation: remark-arrive 520ms cubic-bezier(0.34, 1.3, 0.64, 1) both; }
@keyframes remark-arrive { from { transform: translateY(-12px) scale(0.97); opacity: 0; } }
.remark-new { animation: remark-new 1800ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes remark-new {
  0% { transform: translateY(-10px) scale(0.98); opacity: 0; background-color: color-mix(in oklab, var(--primary) 16%, transparent); }
  18% { transform: none; opacity: 1; background-color: color-mix(in oklab, var(--primary) 16%, transparent); }
  100% { background-color: transparent; }
}
.remark-row { position: relative; padding-left: 30px; }
.remark-row::before {
  content: ""; position: absolute; left: 0; top: 0; width: 20px; height: 26px;
  border-left: 1.5px solid var(--border); border-bottom: 1.5px solid var(--border);
  border-bottom-left-radius: 12px;
}
.remark-row:not([data-last])::after {
  content: ""; position: absolute; left: 0; top: 0; bottom: 0; border-left: 1.5px solid var(--border);
}
.remark-bar {
  visibility: hidden; opacity: 0; transform: translateY(6px) scale(0.85); pointer-events: none;
  transform-origin: calc(100% - 18px) 100%;
  transition: opacity 140ms ease, transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1), visibility 0s linear 260ms;
}
.remark-bar::after { content: ""; position: absolute; left: 0; right: 0; top: 100%; height: 6px; }
.remark-react:hover .remark-bar,
.remark-react:has(:focus-visible) .remark-bar,
.remark-react[data-open] .remark-bar {
  visibility: visible; opacity: 1; transform: none; pointer-events: auto;
  transition: opacity 140ms ease, transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1), visibility 0s;
}
.remark-emoji { transition: transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1); }
.remark-emoji:hover, .remark-emoji:focus-visible { transform: translateY(-3px) scale(1.25); }
.remark-react:hover .remark-emoji, .remark-react[data-open] .remark-emoji {
  animation: remark-emoji-in 320ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
  animation-delay: calc(var(--i) * 30ms);
}
@keyframes remark-emoji-in { from { transform: translateY(8px) scale(0.4); opacity: 0; } }
.remark-chip { animation: remark-pop 360ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }
.remark-typing span { animation: remark-bounce 1.1s ease-in-out infinite; }
.remark-typing span:nth-child(2) { animation-delay: 150ms; }
.remark-typing span:nth-child(3) { animation-delay: 300ms; }
@keyframes remark-bounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.45; }
  30% { transform: translateY(-4px); opacity: 1; }
}
.remark-drift { animation: remark-drift 9s ease-in-out infinite alternate; }
.remark-drift-b { animation: remark-drift-b 11s ease-in-out infinite alternate; }
@keyframes remark-drift { to { transform: translate(14px, -10px) rotate(8deg); } }
@keyframes remark-drift-b { to { transform: translate(-12px, 8px) rotate(-6deg); } }
.remark-tab { transition: transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1); }
.remark-chev { transition: transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1); }
@media (prefers-reduced-motion: reduce) {
  .remark-pop, .remark-arrive, .remark-ring, .remark-dot, .remark-roll, .remark-open, .remark-new, .remark-chip,
  .remark-typing span, .remark-drift, .remark-drift-b, .remark-emoji { animation: none !important; }
  .remark-fold, .remark-bar, .remark-emoji, .remark-tab, .remark-chev { transition: none !important; }
}
`;

const FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/* ------------------------------------------------------------------ data */

type Person = { name: string; tone: string };

const PEOPLE: Record<string, Person> = {
  ines: {
    name: "Ines Okafor",
    tone: "bg-[#FFD9C2] text-[#7A3410] dark:bg-[#5A2E1A] dark:text-[#FFD2B8]",
  },
  mara: {
    name: "Mara Lindqvist",
    tone: "bg-[#DCD3FF] text-[#3A2496] dark:bg-[#3B2E80] dark:text-[#DCD3FF]",
  },
  teo: {
    name: "Teo Vance",
    tone: "bg-[#CDEBDD] text-[#1E5A3C] dark:bg-[#1F4A36] dark:text-[#BDEBD4]",
  },
  juno: {
    name: "Juno Park",
    tone: "bg-[#FFD3E3] text-[#8A1F4A] dark:bg-[#5E1E3A] dark:text-[#FFC9DD]",
  },
  pell: {
    name: "Pell Okonjo",
    tone: "bg-[#D2E6FF] text-[#1D4A85] dark:bg-[#1F3B63] dark:text-[#C8DEFF]",
  },
  rhea: {
    name: "Rhea Santos",
    tone: "bg-[#FFE9B8] text-[#6E4B00] dark:bg-[#4D3A10] dark:text-[#FFE3A3]",
  },
  oskar: {
    name: "Oskar Brandt",
    tone: "bg-[#E2E0EA] text-[#3B3950] dark:bg-[#34324A] dark:text-[#DCDAEA]",
  },
  dev: {
    name: "Dev Arunan",
    tone: "bg-[#C9EEF0] text-[#155257] dark:bg-[#18464A] dark:text-[#BFECEF]",
  },
  sol: {
    name: "Sol Brennan",
    tone: "bg-[#F2DCC9] text-[#69391A] dark:bg-[#4E3222] dark:text-[#F5D7C0]",
  },
  you: { name: "You", tone: "bg-primary text-primary-foreground" },
};

const EMOJI = ["👍", "🎉", "😂", "👀", "💜"];

type Note = {
  id: string;
  who: keyof typeof PEOPLE;
  mins: number;
  text: string;
  likes: number;
  liked?: boolean;
  reactions: Record<string, number>;
  mine: string[];
  fresh?: boolean;
};
type Thread = Note & { replies: Note[]; folded: string[] };

const note = (
  id: string,
  who: string,
  mins: number,
  likes: number,
  text: string,
  reactions: Record<string, number> = {},
): Note => ({ id, who, mins, likes, text, reactions, mine: [] });

const THREADS: Thread[] = [
  {
    ...note(
      "t1",
      "mara",
      124,
      42,
      "We dropped shadows on cards last spring and nobody noticed for a week. Then tickets about “where does this panel end” went down. Borders did more work than we thought.",
      { "👀": 4, "💜": 9 },
    ),
    replies: [
      note(
        "r1",
        "teo",
        96,
        8,
        "Did you keep any elevation at all? Menus feel flat to me without it.",
      ),
      note(
        "r2",
        "mara",
        90,
        12,
        "Menus and popovers only. If it floats over content it gets one soft shadow. Everything else is a border.",
      ),
      note(
        "r3",
        "juno",
        71,
        3,
        "Same rule here. We also tint the canvas a little so white cards still read.",
      ),
      note("r4", "pell", 52, 2, "Tinting the canvas is underrated. Two percent is enough."),
      note("r5", "rhea", 40, 6, "Printing this rule and putting it above my desk.", { "😂": 2 }),
    ],
    folded: ["r3", "r4", "r5"],
  },
  {
    ...note(
      "t2",
      "dev",
      64,
      17,
      "Counterpoint: drag and drop. A lifted shadow is the clearest “you are holding this” signal I know.",
      { "👍": 6 },
    ),
    replies: [note("r6", "oskar", 50, 4, "Agree, but only while dragging. At rest it can go.")],
    folded: [],
  },
  {
    ...note(
      "t3",
      "sol",
      25,
      5,
      "Has anyone tested this on cheap office monitors? Our hairlines vanish on half the screens in the building.",
    ),
    replies: [],
    folded: [],
  },
];

/* Replies that arrive while you read. */
const SCRIPT: Array<{ thread: string; who: string; text: string; typeAt: number; postAt: number }> =
  [
    {
      thread: "t2",
      who: "mara",
      text: "Fair! Shadow as a state, not a style. That's exactly the line I'd draw.",
      typeAt: 0,
      postAt: 5200,
    },
    {
      thread: "t3",
      who: "juno",
      text: "We bumped hairlines from 6% to 10% ink for exactly that. Check it on a projector too.",
      typeAt: 8200,
      postAt: 13400,
    },
  ];

const ago = (m: number) => (m < 1 ? "now" : m < 60 ? `${m}m` : `${Math.floor(m / 60)}h`);
const initialsOf = (n: string) =>
  n === "You"
    ? "YO"
    : n
        .split(" ")
        .map((p) => p[0])
        .join("");

/* ------------------------------------------------------------ small parts */

function Avatar({ who, size = 36 }: { who: string; size?: number }) {
  const p = PEOPLE[who];
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-semibold select-none",
        p.tone,
      )}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initialsOf(p.name)}
    </span>
  );
}

/** A number that rolls up or down when it changes. */
function Roll({ value, className }: { value: number; className?: string }) {
  const first = useRef(value);
  const prev = useRef(value);
  const dir = value >= prev.current ? 1 : -1;
  useEffect(() => {
    prev.current = value;
  });
  return (
    <span className={cn("inline-flex overflow-hidden tabular-nums", className)}>
      <span
        key={value}
        className={value === first.current ? undefined : "remark-roll"}
        style={{ "--d": dir } as CSSProperties}
      >
        {value}
      </span>
    </span>
  );
}

const ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

function Like({
  count,
  liked,
  onToggle,
  label,
}: {
  count: number;
  liked?: boolean;
  onToggle: () => void;
  label: string;
}) {
  const [burst, setBurst] = useState(0);
  return (
    <button
      type="button"
      aria-pressed={!!liked}
      aria-label={`${liked ? "Unlike" : "Like"} ${label}, ${count} likes`}
      onClick={() => {
        if (!liked) setBurst((b) => b + 1);
        onToggle();
      }}
      className={cn(
        "drape-press inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-[12px] font-medium transition-colors",
        liked
          ? "text-[#C42A63] dark:text-[#FF7AA8]"
          : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground",
        FOCUS,
      )}
    >
      <span className="relative grid size-4 place-items-center">
        <Heart
          key={liked ? `on-${burst}` : "off"}
          className={cn("size-4", liked && "remark-pop fill-current")}
          strokeWidth={2}
        />
        {liked && burst > 0 ? (
          <span key={burst} aria-hidden className="pointer-events-none absolute inset-0">
            <span className="remark-ring" />
            {ANGLES.map((a) => (
              <span key={a} className="remark-dot" style={{ "--a": `${a}deg` } as CSSProperties} />
            ))}
          </span>
        ) : null}
      </span>
      <Roll value={count} className="font-mono text-[11px]" />
    </button>
  );
}

function Composer({
  to,
  placeholder,
  onPost,
  onCancel,
  autoFocus,
}: {
  to?: string;
  placeholder: string;
  onPost: (text: string) => void;
  onCancel?: () => void;
  autoFocus?: boolean;
}) {
  const [text, setText] = useState(to ? `@${to.split(" ")[0]} ` : "");
  const ref = useRef<HTMLTextAreaElement>(null);
  const grow = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, []);
  useEffect(() => {
    grow();
    if (autoFocus) {
      const el = ref.current;
      el?.focus({ preventScroll: true });
      el?.setSelectionRange(el.value.length, el.value.length);
    }
  }, [autoFocus, grow]);
  const send = () => {
    const t = text.trim();
    if (!t || (to && t === `@${to.split(" ")[0]}`)) return;
    onPost(t);
    setText("");
    requestAnimationFrame(grow);
  };
  const empty = !text.trim() || (to ? text.trim() === `@${to.split(" ")[0]}` : false);
  return (
    <div className="flex items-start gap-2.5">
      <Avatar who="you" size={28} />
      <div className="min-w-0 flex-1 rounded-[14px] border bg-background/60 px-3 py-2 transition-colors focus-within:border-primary dark:bg-background/40">
        <textarea
          ref={ref}
          rows={1}
          value={text}
          aria-label={placeholder}
          placeholder={placeholder}
          onChange={(e) => {
            setText(e.target.value);
            grow();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              send();
            }
            if (e.key === "Escape" && onCancel) onCancel();
          }}
          className="block w-full resize-none bg-transparent text-[13.5px] leading-[1.5] outline-none placeholder:text-muted-foreground"
        />
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="hidden font-mono text-[10px] text-muted-foreground @xl:inline">
            ctrl + enter to post
          </span>
          <div className="ml-auto flex gap-1.5">
            {onCancel ? (
              <button
                type="button"
                onClick={onCancel}
                className={cn(
                  "drape-press h-7 rounded-full px-3 text-[12px] font-medium text-foreground hover:bg-foreground/[0.06]",
                  FOCUS,
                )}
              >
                Cancel
              </button>
            ) : null}
            <button
              type="button"
              disabled={empty}
              onClick={send}
              className={cn(
                "drape-press h-7 rounded-full bg-primary px-3.5 text-[12px] font-medium text-primary-foreground transition-opacity disabled:opacity-40",
                FOCUS,
              )}
            >
              {to ? "Reply" : "Post"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Typing({ who }: { who: string }) {
  return (
    <div className="flex items-center gap-2 py-1 text-[12px] text-muted-foreground">
      <Avatar who={who} size={22} />
      <span className="remark-typing inline-flex items-center gap-[3px] rounded-full bg-foreground/[0.06] px-2 py-1.5">
        <span className="size-1 rounded-full bg-current" />
        <span className="size-1 rounded-full bg-current" />
        <span className="size-1 rounded-full bg-current" />
      </span>
      <span>
        <b className="font-medium text-foreground">{PEOPLE[who].name.split(" ")[0]}</b> is replying…
      </span>
    </div>
  );
}

/* ---------------------------------------------------------------- comment */

function Comment({
  n,
  small,
  rail,
  replying,
  onLike,
  onReact,
  onReply,
  composer,
}: {
  n: Note;
  small?: boolean;
  rail?: boolean;
  replying: boolean;
  onLike: () => void;
  onReact: (e: string) => void;
  onReply: () => void;
  composer?: ReactNode;
}) {
  const [barOpen, setBarOpen] = useState(false);
  const person = PEOPLE[n.who];
  const reactions = Object.entries(n.reactions).filter(([, c]) => c > 0);
  return (
    <div className={cn("flex gap-3", n.fresh && "remark-new -mx-2 rounded-[12px] px-2 py-1")}>
      <div className="flex flex-col items-center">
        <Avatar who={n.who} size={small ? 28 : 36} />
        {rail ? <span aria-hidden className="mt-1.5 w-[1.5px] flex-1 bg-border" /> : null}
      </div>
      <div className={cn("min-w-0 flex-1", rail ? "pb-1" : "")}>
        <p className="flex flex-wrap items-baseline gap-x-2 text-[13px]">
          <span className="font-semibold">{person.name}</span>
          <span className="font-mono text-[10.5px] text-muted-foreground">{ago(n.mins)}</span>
        </p>
        <p className="mt-0.5 text-[13.5px] leading-[1.55] text-foreground/90">{n.text}</p>
        {reactions.length ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {reactions.map(([e, c]) => {
              const mine = n.mine.includes(e);
              return (
                <button
                  key={e}
                  type="button"
                  aria-pressed={mine}
                  aria-label={`${e} ${c}, ${mine ? "remove your reaction" : "react"}`}
                  onClick={() => onReact(e)}
                  className={cn(
                    "remark-chip drape-press inline-flex h-7 items-center gap-1 rounded-full border px-2 text-[12px] transition-colors",
                    mine
                      ? "border-primary/50 bg-primary/10 text-foreground"
                      : "border-transparent bg-foreground/[0.05] text-foreground hover:bg-foreground/[0.08]",
                    FOCUS,
                  )}
                >
                  <span aria-hidden>{e}</span>
                  <Roll value={c} className="font-mono text-[11px]" />
                </button>
              );
            })}
          </div>
        ) : null}
        <div className="-ml-2 mt-1 flex items-center gap-0.5">
          <Like
            count={n.likes}
            liked={n.liked}
            onToggle={onLike}
            label={`${person.name}'s comment`}
          />
          <button
            type="button"
            aria-expanded={replying}
            onClick={onReply}
            className={cn(
              "drape-press inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-[12px] font-medium transition-colors",
              replying
                ? "text-primary"
                : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground",
              FOCUS,
            )}
          >
            <MessageCircle className="size-4" />
            Reply
          </button>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer-only close; the trigger button toggles the bar for keyboard and touch */}
          <span
            className="remark-react relative"
            data-open={barOpen || undefined}
            onMouseLeave={() => setBarOpen(false)}
          >
            <button
              type="button"
              aria-label="Add a reaction"
              aria-expanded={barOpen}
              onClick={() => setBarOpen((o) => !o)}
              className={cn(
                "drape-press grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground",
                FOCUS,
              )}
            >
              <SmilePlus className="size-4" />
            </button>
            <span
              role="toolbar"
              aria-label="Reactions"
              className="remark-bar absolute right-0 bottom-[calc(100%+4px)] z-20 flex gap-0.5 rounded-full border bg-card p-1 shadow-[0_2px_4px_rgba(22,22,29,0.06),0_10px_28px_rgba(22,22,29,0.12)] dark:shadow-[0_2px_4px_rgba(0,0,0,0.3),0_10px_28px_rgba(0,0,0,0.45)]"
            >
              {EMOJI.map((e, i) => (
                <button
                  key={e}
                  type="button"
                  aria-label={`React with ${e}`}
                  onClick={() => {
                    onReact(e);
                    setBarOpen(false);
                  }}
                  className={cn(
                    "remark-emoji grid size-8 place-items-center rounded-full text-[17px] hover:bg-foreground/[0.06]",
                    FOCUS,
                  )}
                  style={{ "--i": i } as CSSProperties}
                >
                  {e}
                </button>
              ))}
            </span>
          </span>
        </div>
        {composer}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ shell */

type Sort = "top" | "new";

const totalOf = (ts: Thread[]) => ts.reduce((s, t) => s + 1 + t.replies.length, 0) + 19;

export function RemarkShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const [threads, setThreads] = useState<Thread[]>(THREADS);
  const [sort, setSort] = useState<Sort>("top");
  const [open, setOpen] = useState<string[]>([]);
  const [replyTo, setReplyTo] = useState<{ thread: string; note: string } | null>(null);
  const [typing, setTyping] = useState<Record<string, string>>({ t2: "mara" });
  const [post, setPost] = useState({ likes: 128, liked: false });
  const seq = useRef(0);
  const els = useRef(new Map<string, HTMLElement>());
  const flip = useRef<Map<string, number> | null>(null);

  const order = [...threads].sort((a, b) => (sort === "top" ? b.likes - a.likes : a.mins - b.mins));
  const orderKey = order.map((t) => t.id).join(",");

  // FLIP: each thread glides from where it was to where the new order puts it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the order changes
  useLayoutEffect(() => {
    const from = flip.current;
    flip.current = null;
    if (!from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const [id, el] of els.current) {
      const before = from.get(id);
      if (before === undefined) continue;
      const dy = before - el.getBoundingClientRect().top;
      if (Math.abs(dy) < 1) continue;
      el.animate([{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }], {
        duration: 560,
        easing: "cubic-bezier(0.34, 1.3, 0.64, 1)",
      });
    }
  }, [orderKey]);

  const changeSort = (s: Sort) => {
    if (s === sort) return;
    flip.current = new Map(
      [...els.current].map(([id, el]) => [id, el.getBoundingClientRect().top]),
    );
    setSort(s);
  };

  const edit = useCallback((id: string, fn: (n: Note) => Note) => {
    setThreads((ts) =>
      ts.map((t) =>
        t.id === id
          ? { ...t, ...fn(t) }
          : { ...t, replies: t.replies.map((r) => (r.id === id ? fn(r) : r)) },
      ),
    );
  }, []);

  const like = (id: string) =>
    edit(id, (n) => ({ ...n, liked: !n.liked, likes: n.likes + (n.liked ? -1 : 1) }));
  const react = (id: string, e: string) =>
    edit(id, (n) => {
      const mine = n.mine.includes(e);
      return {
        ...n,
        mine: mine ? n.mine.filter((x) => x !== e) : [...n.mine, e],
        reactions: { ...n.reactions, [e]: (n.reactions[e] ?? 0) + (mine ? -1 : 1) },
      };
    });

  const addReply = useCallback((thread: string, who: string, text: string) => {
    seq.current += 1;
    const id = `n${seq.current}`;
    setThreads((ts) =>
      ts.map((t) =>
        t.id === thread
          ? { ...t, replies: [...t.replies, { ...note(id, who, 0, 0, text), fresh: true }] }
          : t,
      ),
    );
  }, []);

  // Somebody is always about to reply: the script plays once, never in a still thumbnail.
  useEffect(() => {
    if (root.current?.closest("[data-still]")) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (const s of SCRIPT) {
      if (s.typeAt > 0)
        timers.push(setTimeout(() => setTyping((t) => ({ ...t, [s.thread]: s.who })), s.typeAt));
      timers.push(
        setTimeout(() => {
          setTyping((t) => {
            const { [s.thread]: _, ...rest } = t;
            return rest;
          });
          addReply(s.thread, s.who, s.text);
        }, s.postAt),
      );
    }
    return () => {
      for (const t of timers) clearTimeout(t);
    };
  }, [addReply]);

  const postTop = (text: string) => {
    seq.current += 1;
    const id = `n${seq.current}`;
    flip.current = new Map([...els.current].map(([k, el]) => [k, el.getBoundingClientRect().top]));
    setThreads((ts) => [
      ...ts,
      { ...note(id, "you", 0, 0, text), fresh: true, replies: [], folded: [] },
    ]);
    notify("Comment posted");
  };

  const total = totalOf(threads);

  return (
    <div
      ref={root}
      className="relative h-[38rem] overflow-hidden bg-background text-foreground [--remark-pink:#E8407A] dark:[--remark-pink:#FF7AA8]"
    >
      <style href="remark-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <div className="mx-auto grid max-w-[68rem] gap-6 px-4 pt-6 pb-10 @xl:px-6 @4xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] @4xl:gap-8 @4xl:px-10 @4xl:pt-9">
          {/* post */}
          <div className="@4xl:sticky @4xl:top-9 @4xl:self-start">
            <p
              className="drape-enter mb-3 font-mono text-[11px] text-muted-foreground"
              style={at(0)}
            >
              Field Notes · discussion
            </p>
            <article
              className="drape-enter rounded-[18px] border border-black/[0.03] bg-card p-4 shadow-[0_1px_2px_rgba(22,22,29,0.04),0_6px_20px_rgba(22,22,29,0.05)] dark:border-white/[0.06] dark:shadow-none @xl:p-5"
              style={at(1)}
            >
              <div className="flex items-center gap-2.5">
                <Avatar who="ines" size={36} />
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold">Ines Okafor</p>
                  <p className="text-[12px] text-muted-foreground">Design lead, Plover · 3h</p>
                </div>
              </div>
              <h2 className="mt-4 font-heading text-[24px] leading-[1.12] font-semibold tracking-[-0.02em] @xl:text-[28px] @4xl:text-[30px]">
                The case for fewer shadows
              </h2>
              <p className="mt-2 text-[14px] leading-[1.55] text-muted-foreground">
                We spent a quarter removing drop shadows from our product: borders, a tinted canvas
                and one rule for things that float. Here is what we learned, and what we would undo.
              </p>
              <PostArt />
              <div className="-ml-2 mt-3 flex items-center gap-1">
                <Like
                  count={post.likes}
                  liked={post.liked}
                  label="the post"
                  onToggle={() =>
                    setPost((p) => ({ liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) }))
                  }
                />
                <span className="inline-flex h-8 items-center gap-1.5 px-2 text-[12px] text-muted-foreground">
                  <MessageCircle className="size-4" />
                  <Roll value={total} className="font-mono text-[11px]" />
                </span>
                <button
                  type="button"
                  onClick={() => notify("Link copied")}
                  className={cn(
                    "drape-press ml-auto inline-flex h-8 items-center gap-1.5 rounded-full bg-secondary px-3 text-[12px] font-medium text-secondary-foreground transition-colors hover:bg-secondary/80",
                    FOCUS,
                  )}
                >
                  <Link2 className="size-3.5" />
                  Copy link
                </button>
              </div>
            </article>
          </div>

          {/* thread */}
          <section aria-label="Discussion" className="min-w-0">
            <div
              className="drape-enter flex flex-wrap items-center justify-between gap-3"
              style={at(2)}
            >
              <h3 className="flex items-baseline gap-2 text-[15px] font-semibold">
                Discussion
                <Roll
                  value={total}
                  className="font-mono text-[12px] font-normal text-muted-foreground"
                />
              </h3>
              <div
                role="radiogroup"
                aria-label="Sort comments"
                className="relative grid grid-cols-2 rounded-full bg-foreground/[0.06] p-1"
              >
                <span
                  aria-hidden
                  className="remark-tab absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-card shadow-[0_1px_2px_rgba(22,22,29,0.08)]"
                  style={{ transform: sort === "new" ? "translateX(100%)" : undefined }}
                />
                {(["top", "new"] as const).map((s) => (
                  // biome-ignore lint/a11y/useSemanticElements: a two-option segmented control
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={sort === s}
                    onClick={() => changeSort(s)}
                    className={cn(
                      "relative z-10 h-7 w-[4.5rem] rounded-full text-[12px] font-medium transition-colors",
                      sort === s
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                      FOCUS,
                    )}
                  >
                    {s === "top" ? "Top" : "Newest"}
                  </button>
                ))}
              </div>
            </div>

            <div className="drape-enter mt-4" style={at(3)}>
              <Composer placeholder="Add to the discussion…" onPost={postTop} />
            </div>

            <ol className="mt-4 grid gap-3">
              {order.map((t, i) => {
                const hidden = t.folded.length > 0 && !open.includes(t.id);
                const lastFold = t.folded.at(-1);
                const rows: Array<{ key: string; node: ReactNode }> = [];
                for (const r of t.replies) {
                  const foldable = t.folded.includes(r.id);
                  const body = (
                    <Comment
                      n={r}
                      small
                      replying={replyTo?.note === r.id}
                      onLike={() => like(r.id)}
                      onReact={(e) => react(r.id, e)}
                      onReply={() =>
                        setReplyTo((x) => (x?.note === r.id ? null : { thread: t.id, note: r.id }))
                      }
                      composer={
                        replyTo?.note === r.id ? (
                          <div className="remark-open mt-2">
                            <div className="min-h-0 overflow-hidden p-0.5">
                              <Composer
                                autoFocus
                                to={PEOPLE[r.who].name}
                                placeholder={`Reply to ${PEOPLE[r.who].name}`}
                                onCancel={() => setReplyTo(null)}
                                onPost={(text) => {
                                  addReply(t.id, "you", text);
                                  setOpen((o) => (o.includes(t.id) ? o : [...o, t.id]));
                                  setReplyTo(null);
                                  notify("Reply posted");
                                }}
                              />
                            </div>
                          </div>
                        ) : null
                      }
                    />
                  );
                  rows.push({
                    key: r.id,
                    node: foldable ? (
                      <div
                        className="remark-fold"
                        data-open={hidden ? undefined : ""}
                        inert={hidden}
                      >
                        <div className="min-h-0 overflow-hidden">{body}</div>
                      </div>
                    ) : (
                      body
                    ),
                  });
                  if (r.id === lastFold) {
                    const n = t.folded.length;
                    rows.push({
                      key: "more",
                      node: (
                        <button
                          type="button"
                          aria-expanded={!hidden}
                          onClick={() =>
                            setOpen((o) => (hidden ? [...o, t.id] : o.filter((x) => x !== t.id)))
                          }
                          className={cn(
                            "drape-press -ml-1 inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-[12px] font-medium text-primary hover:bg-primary/10",
                            FOCUS,
                          )}
                        >
                          <ChevronDown
                            className="remark-chev size-4"
                            style={{ transform: hidden ? undefined : "rotate(180deg)" }}
                          />
                          {hidden ? `Show ${n} more replies` : "Hide replies"}
                        </button>
                      ),
                    });
                  }
                }
                if (typing[t.id]) rows.push({ key: "typing", node: <Typing who={typing[t.id]} /> });
                const own = replyTo?.note === t.id;
                return (
                  <li
                    key={t.id}
                    ref={(el) => {
                      if (el) els.current.set(t.id, el);
                      else els.current.delete(t.id);
                    }}
                    className={cn(
                      "rounded-[18px] border border-black/[0.03] bg-card px-3.5 pt-4 pb-3 shadow-[0_1px_2px_rgba(22,22,29,0.04),0_6px_20px_rgba(22,22,29,0.05)] dark:border-white/[0.06] dark:shadow-none @xl:px-4",
                      t.fresh ? "remark-arrive" : "drape-enter",
                    )}
                    style={t.fresh ? undefined : at(4 + i)}
                  >
                    <Comment
                      n={t}
                      rail={rows.length > 0}
                      replying={own}
                      onLike={() => like(t.id)}
                      onReact={(e) => react(t.id, e)}
                      onReply={() =>
                        setReplyTo((x) => (x?.note === t.id ? null : { thread: t.id, note: t.id }))
                      }
                      composer={
                        own ? (
                          <div className="remark-open mt-2">
                            <div className="min-h-0 overflow-hidden p-0.5">
                              <Composer
                                autoFocus
                                to={PEOPLE[t.who].name}
                                placeholder={`Reply to ${PEOPLE[t.who].name}`}
                                onCancel={() => setReplyTo(null)}
                                onPost={(text) => {
                                  addReply(t.id, "you", text);
                                  setOpen((o) => (o.includes(t.id) ? o : [...o, t.id]));
                                  setReplyTo(null);
                                  notify("Reply posted");
                                }}
                              />
                            </div>
                          </div>
                        ) : null
                      }
                    />
                    {rows.length ? (
                      <ul className="ml-[17px]">
                        {rows.map((r, k) => (
                          <li
                            key={r.key}
                            className="remark-row pt-3"
                            data-last={k === rows.length - 1 || undefined}
                          >
                            {r.node}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ol>
            <p
              className="drape-enter mt-4 text-center font-mono text-[11px] text-muted-foreground"
              style={at(8)}
            >
              19 older comments · be kind, be specific
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

/** The post's picture: two paper cards, one with a shadow, one with only a border, drifting. */
function PostArt() {
  return (
    <div
      aria-hidden
      className="relative mt-4 aspect-[16/9] overflow-hidden rounded-[14px] bg-[linear-gradient(135deg,#D9D1FF_0%,#EDE3FA_45%,#FBD9E6_100%)] dark:bg-[linear-gradient(135deg,#2C2566_0%,#2A2350_45%,#4A2244_100%)]"
    >
      <span className="remark-drift absolute -bottom-10 -left-8 size-36 rounded-full bg-[#7B5CFF]/80 dark:bg-[#7B5CFF]/60" />
      <span className="remark-drift-b absolute -top-6 right-6 size-20 rounded-full bg-[#FF8DB4]/70 dark:bg-[#E8407A]/50" />
      <span className="absolute top-[22%] left-[24%] h-[46%] w-[34%] -rotate-6 rounded-[12px] bg-white shadow-[0_18px_30px_-10px_rgba(40,20,90,0.45)] dark:bg-[#E9E6FA]">
        <span className="absolute top-3 left-3 h-2 w-1/2 rounded-full bg-[#16161D]/15" />
        <span className="absolute top-7 left-3 h-2 w-1/3 rounded-full bg-[#16161D]/10" />
      </span>
      <span className="absolute top-[30%] left-[50%] h-[46%] w-[34%] rotate-3 rounded-[12px] border-[1.5px] border-[#16161D]/25 bg-white dark:border-white/30 dark:bg-[#E9E6FA]">
        <span className="absolute top-3 left-3 h-2 w-1/2 rounded-full bg-[#7B5CFF]/50" />
        <span className="absolute top-7 left-3 h-2 w-2/5 rounded-full bg-[#16161D]/10" />
        <span className="absolute right-3 bottom-3 size-5 rounded-full bg-[#E8407A]/70" />
      </span>
    </div>
  );
}
