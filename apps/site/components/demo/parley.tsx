"use client";

import {
  Check,
  CheckCheck,
  MoreHorizontal,
  Phone,
  SendHorizontal,
  Smile,
  Video,
} from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Parley: a direct-messages screen floating over a dusk landscape. Messages play in on a script
 * behind a hopping typing indicator, you can type and send (the bubble flies out of the composer,
 * then turns delivered and read), quick replies send in one tap, a double-click or long-press
 * on a bubble opens reactions, and switching conversations slides the thread.
 */

const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

const CSS = `
.parley-hill { animation: parley-hill 620ms ${OUT} both; }
@keyframes parley-hill { from { transform: translateY(30%); } }
.parley-sky { animation: parley-sky 900ms ease-out both; }
@keyframes parley-sky { from { opacity: 0; } }
.parley-cloud { animation: parley-cloud 38s ease-in-out infinite alternate; }
@keyframes parley-cloud { to { transform: translateX(14vw); } }
.parley-star { animation: parley-star 3.2s ease-in-out infinite; }
@keyframes parley-star { 50% { opacity: 0.2; transform: scale(0.6); } }
.parley-pop { animation: parley-pop 380ms ${SPRING} both; }
@keyframes parley-pop { from { opacity: 0; transform: translateY(10px) scale(0.7); } }
.parley-fly { animation: parley-fly 520ms ${SPRING} both; transform-origin: 100% 100%; }
@keyframes parley-fly { from { opacity: 0; transform: translate(-6%, 90px) scale(0.55); } }
.parley-hop { animation: parley-hop 1s ease-in-out infinite; }
@keyframes parley-hop { 0%, 60%, 100% { transform: translateY(0); opacity: 0.45; } 30% { transform: translateY(-5px); opacity: 1; } }
.parley-from-right { animation: parley-from-right 420ms ${OUT} both; }
@keyframes parley-from-right { from { opacity: 0; transform: translateX(36px); } }
.parley-from-left { animation: parley-from-left 420ms ${OUT} both; }
@keyframes parley-from-left { from { opacity: 0; transform: translateX(-36px); } }
.parley-slab { transition: transform 380ms ${SPRING}; }
.parley-badge { animation: parley-badge 380ms ${SPRING} both; }
@keyframes parley-badge { from { transform: scale(0); } }
.parley-picker { animation: parley-picker 260ms ${SPRING} both; }
@keyframes parley-picker { from { opacity: 0; transform: translateY(8px) scale(0.8); } }
.parley-emoji { animation: parley-pop 300ms ${SPRING} both; transition: transform 160ms ${SPRING}; }
.parley-emoji:hover, .parley-emoji:focus-visible { transform: scale(1.3) translateY(-3px); }
.parley-reaction { animation: parley-reaction 420ms ${SPRING} both; }
@keyframes parley-reaction { from { transform: scale(0) rotate(-30deg); } 60% { transform: scale(1.35); } }
.parley-launch { animation: parley-launch 420ms ${SPRING}; }
@keyframes parley-launch { 40% { transform: translate(12px, -12px) scale(0.6); opacity: 0; } 41% { transform: translate(-10px, 10px) scale(0.6); opacity: 0; } }
.parley-swap { animation: parley-swap 260ms ${SPRING} both; }
@keyframes parley-swap { from { opacity: 0; transform: translateY(4px); } }
.parley-press { transition: transform 160ms ${SPRING}; }
.parley-press:active { transform: scale(0.9); }
.parley-ring:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .parley-hill, .parley-sky, .parley-cloud, .parley-star, .parley-pop, .parley-fly, .parley-hop,
  .parley-from-right, .parley-from-left, .parley-badge, .parley-picker, .parley-emoji,
  .parley-reaction, .parley-launch, .parley-swap { animation: none; }
  .parley-slab, .parley-emoji, .parley-press { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

type Status = "sent" | "delivered" | "read";
type Msg = {
  id: string;
  me: boolean;
  text: string;
  who?: string;
  status?: Status;
  reaction?: string;
  fresh?: "pop" | "fly";
};
type Line = { who?: string; text: string };
type Conv = {
  id: string;
  name: string;
  tint: string;
  online: boolean;
  seen: string;
  group?: boolean;
  time: string;
  initial: Msg[];
  script: Line[];
  replies: Line[];
  quick: string[];
  pings: Line[];
};

const CONVS: Conv[] = [
  {
    id: "mira",
    name: "Mira Okafor",
    tint: "bg-[#FFD6E8]",
    online: true,
    seen: "online",
    time: "18:42",
    initial: [
      { id: "mira-1", me: false, text: "Are we still on for the hill walk tonight?" },
      { id: "mira-2", me: true, text: "Yes!! Leaving at 6:40", status: "read" },
      { id: "mira-3", me: false, text: "Bring the good thermos" },
    ],
    script: [
      { text: "Also I found a spot where you can see the whole valley at sunset" },
      { text: "Wear a jumper, it gets cold up there" },
    ],
    replies: [
      { text: "Perfect. See you at the gate" },
      { text: "Ha, I knew you would say that" },
      { text: "Bringing biscuits too" },
    ],
    quick: ["On my way", "Sounds perfect", "Running 5 min late"],
    pings: [],
  },
  {
    id: "crew",
    name: "Sunday Climbers",
    tint: "bg-[#C9F2FF]",
    online: true,
    seen: "Theo, Ines and you",
    group: true,
    time: "18:20",
    initial: [
      { id: "crew-1", me: false, who: "Theo", text: "Wall is booked for 10" },
      { id: "crew-2", me: false, who: "Ines", text: "I'll bring the chalk" },
      { id: "crew-3", me: true, text: "And I'll bring snacks", status: "read" },
    ],
    script: [
      { who: "Theo", text: "Who's driving?" },
      { who: "Ines", text: "Not me, my bike has a flat" },
    ],
    replies: [
      { who: "Theo", text: "Legend" },
      { who: "Ines", text: "Front seat is mine" },
    ],
    quick: ["I can drive", "Count me in", "Coffee after?"],
    pings: [
      { who: "Theo", text: "Parking is free after six" },
      { who: "Ines", text: "Bringing spare shoes" },
    ],
  },
  {
    id: "tobias",
    name: "Tobias Wren",
    tint: "bg-[#FFE7B8]",
    online: false,
    seen: "last seen 2h ago",
    time: "16:05",
    initial: [
      { id: "tob-1", me: true, text: "Did you get the photos?", status: "read" },
      { id: "tob-2", me: false, text: "Got them. The one by the lake is unreal" },
    ],
    script: [{ text: "Printing it for the hallway" }],
    replies: [{ text: "Will do" }, { text: "Haha, fair" }],
    quick: ["Send me a copy", "Frame it!", "Thanks!"],
    pings: [{ text: "Sent you four more" }],
  },
  {
    id: "juno",
    name: "Juno Park",
    tint: "bg-[#D9F7D0]",
    online: true,
    seen: "online",
    time: "Mon",
    initial: [
      { id: "juno-1", me: false, text: "Made a playlist for the road trip" },
      { id: "juno-2", me: true, text: "Adding three songs. No skips allowed", status: "read" },
    ],
    script: [{ text: "Deal. Only if snacks are your job" }],
    replies: [{ text: "Track 4 though" }, { text: "Approved" }],
    quick: ["Deal", "Snacks are sorted", "Send the link"],
    pings: [{ text: "Track 12 is a banger" }],
  },
];

const REACTIONS = ["❤️", "😂", "👍", "😮", "🔥"];
const initials = (n: string) =>
  n
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

/* ----------------------------------------------------------------- scene */

const STARS = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 37.7) % 100,
  y: (i * 19.3) % 46,
  d: (i % 7) * 0.45,
  s: i % 3 === 0 ? 3 : 2,
}));

function Scene() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <div className="parley-sky absolute inset-0 bg-[linear-gradient(180deg,#C7B5F0_0%,#F2B5CF_42%,#FFCFA6_72%,#FBE6DA_100%)] dark:bg-[linear-gradient(180deg,#0C0A20_0%,#1E1745_55%,#3A2352_100%)]" />
      <div className="absolute top-[52%] left-[68%] size-28 -translate-x-1/2 rounded-full bg-[#FFE6B8] dark:top-[14%] dark:left-[80%] dark:size-12 dark:bg-[#EDE6FF]" />
      <div className="hidden dark:block">
        {STARS.map((s) => (
          <span
            key={`${s.x}-${s.y}`}
            className="parley-star absolute rounded-full bg-white"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.s,
              height: s.s,
              animationDelay: `${s.d}s`,
            }}
          />
        ))}
      </div>
      {[
        { top: "12%", left: "6%", w: 150, delay: "0s" },
        { top: "28%", left: "48%", w: 110, delay: "-14s" },
        { top: "8%", left: "72%", w: 90, delay: "-26s" },
      ].map((c) => (
        <div
          key={c.left}
          className="parley-cloud absolute"
          style={{ top: c.top, left: c.left, animationDelay: c.delay }}
        >
          <div
            className="relative h-7 rounded-full bg-white/70 dark:bg-white/[0.07]"
            style={{ width: c.w }}
          >
            <span className="absolute -top-4 left-[22%] size-10 rounded-full bg-inherit" />
            <span className="absolute -top-2.5 left-[50%] size-8 rounded-full bg-inherit" />
          </div>
        </div>
      ))}
      <svg
        aria-hidden
        viewBox="0 0 1200 400"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[52%] w-full"
      >
        <path
          className="parley-hill fill-[#E9A2B8] dark:fill-[#2C2452]"
          style={{ animationDelay: "120ms" }}
          d="M0 170 C 180 90 330 120 470 170 S 760 110 900 140 S 1120 120 1200 150 V400 H0 Z"
        />
        <path
          className="parley-hill fill-[#C97EA4] dark:fill-[#211B40]"
          style={{ animationDelay: "200ms" }}
          d="M0 250 C 220 170 380 210 560 250 S 900 190 1060 230 S 1170 220 1200 230 V400 H0 Z"
        />
        <path
          className="parley-hill fill-[#93608F] dark:fill-[#161230]"
          style={{ animationDelay: "280ms" }}
          d="M0 320 C 160 280 320 300 520 330 S 860 290 1000 310 S 1150 300 1200 310 V400 H0 Z"
        />
      </svg>
    </div>
  );
}

/* --------------------------------------------------------------- pieces */

function Avatar({ conv, size = "md" }: { conv: Conv; size?: "sm" | "md" }) {
  return (
    <span className="relative shrink-0">
      <span
        className={cn(
          "grid place-items-center rounded-full font-heading font-extrabold text-[#241A33]",
          conv.tint,
          size === "md" ? "size-11 text-[14px]" : "size-9 text-[12px]",
        )}
      >
        {conv.group ? "SC" : initials(conv.name)}
      </span>
      {conv.online ? (
        <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-card bg-[#2DBE6C]" />
      ) : null}
    </span>
  );
}

function Typing({ who }: { who?: string }) {
  return (
    <li
      className="parley-pop mt-3 flex flex-col items-start"
      aria-label={`${who ?? "They"} typing`}
    >
      {who ? (
        <span className="mb-1 ml-3 text-[11px] font-bold text-muted-foreground">{who}</span>
      ) : null}
      <span className="flex h-[38px] items-center gap-1 rounded-[22px] rounded-bl-[6px] bg-[#7DE3FF] px-4">
        {[0, 1, 2].map((d) => (
          <span
            key={d}
            className="parley-hop size-[7px] rounded-full bg-[#241A33]"
            style={{ animationDelay: `${d * 140}ms` }}
          />
        ))}
      </span>
    </li>
  );
}

/* ------------------------------------------------------------------ shell */

type Threads = Record<string, Msg[]>;

export function ParleyShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [still, setStill] = useState(true);
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState<"right" | "left">("right");
  const [threads, setThreads] = useState<Threads>(() =>
    Object.fromEntries(CONVS.map((c) => [c.id, c.initial])),
  );
  const [queue, setQueue] = useState<Record<string, Line[]>>(() =>
    Object.fromEntries(CONVS.map((c) => [c.id, c.script])),
  );
  const [unread, setUnread] = useState<Record<string, number>>({
    mira: 0,
    crew: 3,
    tobias: 0,
    juno: 1,
  });
  const [typing, setTyping] = useState<Line | null>(null);
  const [draft, setDraft] = useState("");
  const [picker, setPicker] = useState<string | null>(null);
  const [launch, setLaunch] = useState(0);
  const counter = useRef(0);
  const replyAt = useRef<Record<string, number>>({});
  const timers = useRef<number[]>([]);
  const press = useRef<number | null>(null);

  const conv = CONVS[active];
  const msgs = threads[conv.id];

  useEffect(() => {
    const el = root.current;
    // thumbnails freeze; reduced motion still plays the script, only without animation
    setStill(!el || el.closest("[data-still]") !== null);
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  // the open conversation plays its queued lines, each behind the typing dots
  const pending = queue[conv.id];
  useEffect(() => {
    if (still || pending.length === 0) return;
    const line = pending[0];
    const id = conv.id;
    const t1 = window.setTimeout(() => setTyping(line), 1100);
    const t2 = window.setTimeout(
      () => {
        setTyping(null);
        counter.current += 1;
        setThreads((t) => ({
          ...t,
          [id]: [...t[id], { id: `in-${counter.current}`, me: false, ...line, fresh: "pop" }],
        }));
        setQueue((q) => ({ ...q, [id]: q[id].slice(1) }));
      },
      1100 + 1300 + line.text.length * 12,
    );
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      setTyping(null);
    };
  }, [still, pending, conv.id]);

  // the other chats keep talking in the background
  const activeRef = useRef(active);
  activeRef.current = active;
  useEffect(() => {
    if (still) return;
    let turn = 0;
    let sent = 0;
    const per: Record<string, number> = {};
    const id = window.setInterval(() => {
      const others = CONVS.filter((c, i) => i !== activeRef.current && c.pings.length);
      const c = others[turn % others.length];
      turn += 1;
      if (!c || sent >= 8) return;
      const k = per[c.id] ?? 0;
      per[c.id] = k + 1;
      const line = c.pings[k % c.pings.length];
      sent += 1;
      counter.current += 1;
      const n = counter.current;
      setThreads((t) => ({ ...t, [c.id]: [...t[c.id], { id: `bg-${n}`, me: false, ...line }] }));
      setUnread((u) => ({ ...u, [c.id]: u[c.id] + 1 }));
    }, 7600);
    return () => clearInterval(id);
  }, [still]);

  // keep the newest message in view
  const tail = `${conv.id}-${msgs.length}-${typing ? 1 : 0}`;
  useEffect(() => {
    const el = scroller.current;
    if (!el || !tail) return;
    const calm = still || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: el.scrollHeight, behavior: calm ? "auto" : "smooth" });
  }, [tail, still]);

  // close the reaction picker on outside press or Escape
  useEffect(() => {
    if (!picker) return;
    const down = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest?.("[data-parley-picker]")) setPicker(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPicker(null);
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [picker]);

  const open = (i: number) => {
    if (i === active) return;
    setDir(i > active ? "right" : "left");
    setActive(i);
    setPicker(null);
    setUnread((u) => ({ ...u, [CONVS[i].id]: 0 }));
  };

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const id = conv.id;
    counter.current += 1;
    const mid = `me-${counter.current}`;
    setThreads((th) => ({
      ...th,
      [id]: [...th[id], { id: mid, me: true, text: t, status: "sent", fresh: "fly" }],
    }));
    setDraft("");
    setLaunch((n) => n + 1);
    const mark = (status: Status) =>
      setThreads((th) => ({
        ...th,
        [id]: th[id].map((m) => (m.id === mid ? { ...m, status } : m)),
      }));
    later(() => mark("delivered"), 450);
    later(() => mark(conv.online ? "read" : "delivered"), 1200);
    if (conv.online) {
      const k = replyAt.current[id] ?? 0;
      replyAt.current[id] = k + 1;
      const reply = conv.replies[k % conv.replies.length];
      later(() => setQueue((q) => ({ ...q, [id]: [...q[id], reply] })), 900);
    } else {
      later(
        () => notify(`Delivered. ${conv.name.split(" ")[0]} will see it when back online.`),
        1300,
      );
    }
  };

  const react = (mid: string, emoji: string) => {
    setThreads((th) => ({
      ...th,
      [conv.id]: th[conv.id].map((m) =>
        m.id === mid ? { ...m, reaction: m.reaction === emoji ? undefined : emoji } : m,
      ),
    }));
    setPicker(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
    input.current?.focus();
  };

  const lastMine = [...msgs].reverse().find((m) => m.me);
  // the thumbnail shows the next line being typed
  const shownTyping = typing ?? (still && pending.length ? pending[0] : null);
  const totalUnread = Object.values(unread).reduce((a, b) => a + b, 0);

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="parley-css" precedence="medium">
        {CSS}
      </style>
      <Scene />

      <div
        className="drape-enter absolute inset-3 flex flex-col overflow-hidden rounded-[28px] bg-card shadow-[0_2px_6px_rgba(42,33,64,0.08),0_24px_60px_rgba(42,33,64,0.18)] @xl:inset-6 @3xl:inset-x-10 @3xl:inset-y-8 @3xl:flex-row @4xl:inset-x-16"
        style={at(1)}
      >
        {/* conversations: a column on wide screens, a strip of avatars on phones */}
        <aside className="shrink-0 border-b @3xl:flex @3xl:w-[17rem] @3xl:flex-col @3xl:border-r @3xl:border-b-0">
          <div className="hidden items-center justify-between px-5 pt-5 pb-3 @3xl:flex">
            <h2 className="font-heading text-[22px] font-extrabold tracking-[-0.01em]">Messages</h2>
            {totalUnread ? (
              <span
                key={totalUnread}
                className="parley-badge rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] text-primary-foreground tabular-nums"
              >
                {totalUnread} new
              </span>
            ) : null}
          </div>
          <div
            role="tablist"
            aria-label="Conversations"
            className="relative flex gap-1 overflow-x-auto px-3 py-2.5 @3xl:flex-col @3xl:gap-0 @3xl:overflow-visible @3xl:px-2 @3xl:py-0"
            style={{ scrollbarWidth: "none" }}
          >
            <span
              aria-hidden
              className="parley-slab absolute inset-x-2 top-0 hidden h-[68px] rounded-[18px] bg-secondary @3xl:block"
              style={{ transform: `translateY(${active * 68}px)` }}
            />
            {CONVS.map((c, i) => {
              const last = threads[c.id][threads[c.id].length - 1];
              const n = unread[c.id];
              const isTyping = i === active && shownTyping;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`${c.name}${n ? `, ${n} unread` : ""}`}
                  onClick={() => open(i)}
                  className={cn(
                    "drape-enter parley-ring parley-press relative flex shrink-0 flex-col items-center gap-1 rounded-[18px] px-1.5 py-1 text-left @3xl:h-[68px] @3xl:flex-row @3xl:gap-3 @3xl:px-3 @3xl:py-0",
                    i === active && "bg-secondary @3xl:bg-transparent",
                  )}
                  style={at(2 + i)}
                >
                  <span className="relative">
                    <Avatar conv={c} />
                    {n ? (
                      <span
                        key={n}
                        className="parley-badge absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-card bg-primary px-1 font-mono text-[10px] text-primary-foreground tabular-nums @3xl:hidden"
                      >
                        {n}
                      </span>
                    ) : null}
                  </span>
                  <span className="w-14 truncate text-center text-[11px] font-bold @3xl:hidden">
                    {c.name.split(" ")[0]}
                  </span>
                  <span className="hidden min-w-0 flex-1 @3xl:block">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[14px] font-extrabold">{c.name}</span>
                      <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                        {c.time}
                      </span>
                    </span>
                    <span className="mt-0.5 flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "truncate text-[12.5px]",
                          isTyping ? "font-bold text-primary" : "text-muted-foreground",
                          n && !isTyping && "font-bold text-foreground",
                        )}
                      >
                        {isTyping
                          ? "typing…"
                          : `${last.me ? "You: " : last.who ? `${last.who}: ` : ""}${last.text}`}
                      </span>
                      {n ? (
                        <span
                          key={n}
                          className="parley-badge grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1.5 font-mono text-[10px] text-primary-foreground tabular-nums"
                        >
                          {n}
                        </span>
                      ) : null}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* the open thread */}
        <section
          aria-label={`Chat with ${conv.name}`}
          className="flex min-h-0 min-w-0 flex-1 flex-col"
        >
          <header className="flex items-center gap-3 border-b px-4 py-2.5 @xl:px-5 @xl:py-3">
            <span key={conv.id} className="parley-swap flex min-w-0 flex-1 items-center gap-3">
              <Avatar conv={conv} size="sm" />
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-extrabold">{conv.name}</span>
                <span
                  className={cn(
                    "block truncate text-[12px]",
                    shownTyping ? "font-bold text-primary" : "text-muted-foreground",
                  )}
                >
                  {shownTyping
                    ? `${shownTyping.who ? `${shownTyping.who} is ` : ""}typing…`
                    : conv.seen}
                </span>
              </span>
            </span>
            {[
              { icon: Phone, label: "Voice call", toast: `Calling ${conv.name}…` },
              { icon: Video, label: "Video call", toast: `Video call with ${conv.name}…` },
              { icon: MoreHorizontal, label: "More", toast: "Chat muted for an hour" },
            ].map((b, i) => (
              <button
                key={b.label}
                type="button"
                aria-label={b.label}
                onClick={() => notify(b.toast)}
                className={cn(
                  "parley-ring parley-press grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                  i === 1 && "hidden @xl:grid",
                )}
              >
                <b.icon className="size-[18px]" />
              </button>
            ))}
          </header>

          <ol
            ref={scroller}
            key={conv.id}
            aria-live="polite"
            className={cn(
              "min-h-0 flex-1 overflow-y-auto px-3 pt-4 pb-5 @xl:px-5",
              dir === "right" ? "parley-from-right" : "parley-from-left",
            )}
            style={{ scrollbarWidth: "thin" }}
          >
            <li className="mb-2 text-center font-mono text-[10px] text-muted-foreground">Today</li>
            {msgs.map((m, i) => {
              const prev = msgs[i - 1];
              const grouped = prev && prev.me === m.me && prev.who === m.who;
              const showWho = conv.group && !m.me && !grouped;
              return (
                <li
                  key={m.id}
                  className={cn(
                    "relative flex flex-col",
                    m.me ? "items-end" : "items-start",
                    grouped ? "mt-1" : "mt-3",
                    m.reaction && "mb-3",
                    m.fresh === "pop" && "parley-pop",
                    m.fresh === "fly" && "parley-fly",
                  )}
                >
                  {showWho ? (
                    <span className="mb-1 ml-3 text-[11px] font-bold text-muted-foreground">
                      {m.who}
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      "group relative flex max-w-[82%] items-center gap-1.5 @xl:max-w-[70%]",
                      m.me && "flex-row-reverse",
                    )}
                  >
                    {/* biome-ignore lint/a11y/noStaticElementInteractions: double-click and long-press are shortcuts; the react button beside it is the keyboard path */}
                    <span
                      onDoubleClick={() => setPicker(m.id)}
                      onPointerDown={(e) => {
                        if (e.pointerType !== "touch") return;
                        press.current = window.setTimeout(() => setPicker(m.id), 450);
                      }}
                      onPointerUp={() => press.current && clearTimeout(press.current)}
                      onPointerLeave={() => press.current && clearTimeout(press.current)}
                      onContextMenu={(e) => e.preventDefault()}
                      className={cn(
                        "relative rounded-[22px] px-3.5 py-[9px] text-[14.5px] leading-snug font-medium text-[#241A33] select-none",
                        m.me ? "rounded-br-[6px] bg-[#FF7AC6]" : "rounded-bl-[6px] bg-[#7DE3FF]",
                      )}
                    >
                      {m.text}
                      {m.reaction ? (
                        <span
                          key={m.reaction}
                          className={cn(
                            "parley-reaction absolute -bottom-3.5 grid h-6 min-w-6 place-items-center rounded-full border-2 border-card bg-card px-1 text-[13px] leading-none shadow-sm",
                            m.me ? "left-2" : "right-2",
                          )}
                        >
                          {m.reaction}
                        </span>
                      ) : null}
                    </span>
                    <button
                      type="button"
                      aria-label="Add a reaction"
                      aria-expanded={picker === m.id}
                      data-parley-picker
                      onClick={() => setPicker(picker === m.id ? null : m.id)}
                      className="parley-ring grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-secondary hover:text-foreground focus-visible:opacity-100"
                    >
                      <Smile className="size-4" />
                    </button>
                    {picker === m.id ? (
                      <span
                        data-parley-picker
                        role="menu"
                        aria-label="Reactions"
                        className={cn(
                          "parley-picker absolute bottom-full z-20 mb-2 flex gap-0.5 rounded-full border bg-card p-1 shadow-[0_8px_24px_rgba(42,33,64,0.18)]",
                          m.me ? "right-0 origin-bottom-right" : "left-0 origin-bottom-left",
                        )}
                      >
                        {REACTIONS.map((r, k) => (
                          <button
                            key={r}
                            type="button"
                            role="menuitem"
                            aria-label={`React ${r}`}
                            onClick={() => react(m.id, r)}
                            className={cn(
                              "parley-emoji parley-ring grid size-9 place-items-center rounded-full text-[18px]",
                              m.reaction === r && "bg-secondary",
                            )}
                            style={{ animationDelay: `${k * 35}ms` }}
                          >
                            {r}
                          </button>
                        ))}
                      </span>
                    ) : null}
                  </span>
                  {m === lastMine && m.status ? (
                    <span
                      key={m.status}
                      className={cn(
                        "parley-swap mt-1 mr-1 flex items-center gap-1 font-mono text-[10px]",
                        m.status === "read" ? "text-primary" : "text-muted-foreground",
                      )}
                    >
                      {m.status === "sent" ? (
                        <Check className="size-3" />
                      ) : (
                        <CheckCheck className="size-3" />
                      )}
                      {m.status === "sent"
                        ? "Sent"
                        : m.status === "delivered"
                          ? "Delivered"
                          : "Read"}
                    </span>
                  ) : null}
                </li>
              );
            })}
            {shownTyping ? <Typing who={shownTyping.who} /> : null}
          </ol>

          <div className="border-t px-3 pt-2.5 pb-3 @xl:px-5">
            <div
              className="-mx-3 mb-2 flex gap-1.5 overflow-x-auto px-3 @xl:-mx-5 @xl:px-5"
              style={{ scrollbarWidth: "none" }}
            >
              {conv.quick.map((q, i) => (
                <button
                  key={`${conv.id}-${q}`}
                  type="button"
                  onClick={() => send(q)}
                  className="parley-ring parley-press parley-pop h-8 shrink-0 rounded-full border bg-secondary px-3 text-[12.5px] font-bold whitespace-nowrap transition-colors hover:border-primary/40"
                  style={{ animationDelay: `${120 + i * 60}ms` } as CSSProperties}
                >
                  {q}
                </button>
              ))}
            </div>
            <form onSubmit={submit} className="flex items-center gap-2">
              <input
                ref={input}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${conv.name.split(" ")[0]}…`}
                aria-label={`Message ${conv.name}`}
                className="h-11 min-w-0 flex-1 rounded-full border bg-background/60 px-4 text-[14.5px] outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground focus:border-primary/60 focus:ring-3 focus:ring-primary/15 dark:bg-white/[0.04]"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={!draft.trim()}
                className="parley-ring parley-press grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-45"
              >
                <SendHorizontal
                  key={launch}
                  className={cn("size-[18px]", launch && "parley-launch")}
                />
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
