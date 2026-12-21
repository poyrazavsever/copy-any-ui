"use client";

import {
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FolderKanban,
  HelpCircle,
  House,
  LayoutGrid,
  List,
  MessageSquare,
  MoreHorizontal,
  Paperclip,
  Plus,
  Search,
  Settings,
  Share2,
  UserPlus,
  Users,
} from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Trellis: the board view of a small agency's project tool. A white window with 20px corners on a
 * mint-grey backdrop, a slim icon rail with a butter-yellow active pill, view tabs, a toolbar and
 * four fully tinted pastel columns of white cards with thin teal progress bars. Cards drag with
 * pointer, touch (long press) and keyboard.
 */

const CSS = `
.trellis { --tr-fast: 140ms; --tr-base: 260ms; --tr-slow: 420ms; --tr-ease: cubic-bezier(0.22, 1, 0.36, 1); }
.trellis-card { transition: border-color var(--tr-fast) ease, box-shadow var(--tr-fast) ease, transform var(--tr-base) var(--tr-ease); }
.trellis-card:hover { border-color: color-mix(in oklab, currentColor 18%, transparent); }
.trellis-lifted { transform: rotate(2.5deg) scale(1.03); box-shadow: 0 18px 36px -14px rgba(28, 35, 33, 0.35); }
.trellis-ghost { transform: rotate(3deg) scale(1.03); box-shadow: 0 22px 44px -16px rgba(28, 35, 33, 0.4); animation: trellis-lift var(--tr-base) var(--tr-ease) both; }
@keyframes trellis-lift { from { transform: rotate(0deg) scale(1); } }
.trellis-gap { animation: trellis-gap var(--tr-base) var(--tr-ease) both; }
@keyframes trellis-gap { from { height: 0; opacity: 0; } }
.trellis-settle { animation: trellis-settle var(--tr-slow) var(--tr-ease) both; }
@keyframes trellis-settle { from { transform: rotate(3deg) scale(1.03); } }
.trellis-bar { transition: width 640ms var(--tr-ease); }
.trellis-pill { transition: left var(--tr-base) var(--tr-ease), width var(--tr-base) var(--tr-ease); }
.trellis-view { animation: trellis-view var(--tr-slow) var(--tr-ease) both; }
@keyframes trellis-view { from { opacity: 0; transform: translateY(8px) scale(0.99); } }
.trellis-row { animation: trellis-row var(--tr-base) var(--tr-ease) both; animation-delay: calc(var(--i, 0) * 30ms); }
@keyframes trellis-row { from { opacity: 0; transform: translateX(-6px); } }
.trellis-in { animation: trellis-in var(--tr-base) var(--tr-ease) both; }
@keyframes trellis-in { from { opacity: 0; transform: translateY(-8px); } }
.trellis-pulse { animation: trellis-pulse 2.2s ease-in-out infinite; }
@keyframes trellis-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.8); } }
@media (prefers-reduced-motion: reduce) {
  .trellis-ghost, .trellis-gap, .trellis-settle, .trellis-view, .trellis-row, .trellis-in, .trellis-pulse { animation: none; }
  .trellis-card, .trellis-bar, .trellis-pill { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

type Stage = "todo" | "doing" | "review" | "done";
type Prio = "Low" | "Medium" | "High";
type Card = {
  id: string;
  stage: Stage;
  prio: Prio;
  title: string;
  note: string;
  progress: number;
  people: number[];
  files: number;
  comments: number;
};

const STAGES: Array<{ key: Stage; label: string; tint: string; dot: string }> = [
  { key: "todo", label: "To Do", tint: "bg-[#F8D9EC] dark:bg-[#33212D]", dot: "bg-[#D9539F]" },
  {
    key: "doing",
    label: "In Progress",
    tint: "bg-[#FBE1C6] dark:bg-[#352819]",
    dot: "bg-[#E38533]",
  },
  {
    key: "review",
    label: "In Review",
    tint: "bg-[#CDEFF6] dark:bg-[#17313A]",
    dot: "bg-[#22A6C4]",
  },
  { key: "done", label: "Completed", tint: "bg-[#E3DDF8] dark:bg-[#26223A]", dot: "bg-[#8566DB]" },
];
const LABEL = Object.fromEntries(STAGES.map((s) => [s.key, s.label])) as Record<Stage, string>;

const PRIO: Record<Prio, string> = {
  Low: "bg-[#DDF5E4] text-[#1C6B37] dark:bg-[#1C3626] dark:text-[#8FD9A8]",
  Medium: "bg-[#FFF1BF] text-[#7A5B00] dark:bg-[#3A3214] dark:text-[#F2D46B]",
  High: "bg-[#FFE1D6] text-[#B23C0B] dark:bg-[#3D2218] dark:text-[#FF9E7A]",
};
const PRIO_RANK: Record<Prio, number> = { High: 0, Medium: 1, Low: 2 };

const PEOPLE = [
  { name: "Maya Okafor", ini: "MO", bg: "#F6C9A8" },
  { name: "Ravi Lund", ini: "RL", bg: "#BFE3D9" },
  { name: "Ines Halloway", ini: "IH", bg: "#D9CCF5" },
  { name: "Theo Brandt", ini: "TB", bg: "#F7E29B" },
];

const START: Card[] = [
  {
    id: "c1",
    stage: "todo",
    prio: "Medium",
    title: "Design onboarding carousel",
    note: "Three screens, skippable, light and dark.",
    progress: 10,
    people: [0, 2],
    files: 2,
    comments: 3,
  },
  {
    id: "c2",
    stage: "todo",
    prio: "Low",
    title: "Write empty-state copy",
    note: "Inbox, saved places and search.",
    progress: 0,
    people: [1],
    files: 1,
    comments: 1,
  },
  {
    id: "c3",
    stage: "todo",
    prio: "High",
    title: "Fix map pin clustering",
    note: "Pins overlap past zoom level 14.",
    progress: 5,
    people: [3],
    files: 0,
    comments: 4,
  },
  {
    id: "c4",
    stage: "doing",
    prio: "High",
    title: "Build trip planner screen",
    note: "Day cards, drag to reorder stops.",
    progress: 60,
    people: [0, 1],
    files: 4,
    comments: 6,
  },
  {
    id: "c5",
    stage: "doing",
    prio: "Medium",
    title: "Offline map caching",
    note: "Keep the last three regions on device.",
    progress: 45,
    people: [2],
    files: 1,
    comments: 2,
  },
  {
    id: "c6",
    stage: "doing",
    prio: "Low",
    title: "Settings screen polish",
    note: "Spacing pass and the new toggles.",
    progress: 30,
    people: [3, 1],
    files: 0,
    comments: 1,
  },
  {
    id: "c7",
    stage: "review",
    prio: "Medium",
    title: "Saved places sync",
    note: "Conflicts now resolve on device.",
    progress: 90,
    people: [2, 0],
    files: 2,
    comments: 5,
  },
  {
    id: "c8",
    stage: "review",
    prio: "Low",
    title: "App icon variants",
    note: "Seasonal set for the store page.",
    progress: 85,
    people: [1],
    files: 3,
    comments: 2,
  },
  {
    id: "c9",
    stage: "done",
    prio: "Medium",
    title: "Login with magic link",
    note: "Shipped in build 0.9.2.",
    progress: 100,
    people: [0],
    files: 1,
    comments: 3,
  },
  {
    id: "c10",
    stage: "done",
    prio: "High",
    title: "Crash on photo upload",
    note: "Fixed the image decoder on older phones.",
    progress: 100,
    people: [3, 2],
    files: 0,
    comments: 7,
  },
];

/** Move a card to `stage`, before the card `before` (or after the stage's last card). */
function place(cards: Card[], id: string, stage: Stage, before: string | null): Card[] {
  const card = cards.find((c) => c.id === id);
  if (!card) return cards;
  const progress = stage === "done" ? 100 : card.stage === "done" ? 90 : card.progress;
  const moved = { ...card, stage, progress };
  const rest = cards.filter((c) => c.id !== id);
  let pos = before ? rest.findIndex((c) => c.id === before) : -1;
  if (pos < 0) {
    const last = rest.map((c) => c.stage).lastIndexOf(stage);
    pos = last < 0 ? rest.length : last + 1;
  }
  return [...rest.slice(0, pos), moved, ...rest.slice(pos)];
}

const quiet = (el: Element | null) =>
  !el ||
  el.closest("[data-still]") !== null ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ bits */

function Avatars({ ids, size = "size-5" }: { ids: number[]; size?: string }) {
  return (
    <span className="flex -space-x-1.5">
      {ids.map((i) => (
        <span
          key={i}
          title={PEOPLE[i].name}
          className={cn(
            "grid place-items-center rounded-full text-[8px] font-semibold text-[#1C2321] ring-2 ring-card",
            size,
          )}
          style={{ background: PEOPLE[i].bg }}
        >
          {PEOPLE[i].ini}
        </span>
      ))}
    </span>
  );
}

function CardBody({ card }: { card: Card }) {
  return (
    <>
      <span
        className={cn(
          "inline-flex h-5 items-center rounded-[6px] px-1.5 text-[10.5px] font-medium",
          PRIO[card.prio],
        )}
      >
        {card.prio}
      </span>
      <p className="mt-2 text-[13px] leading-snug font-semibold">{card.title}</p>
      <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">{card.note}</p>
      <div className="mt-2.5 flex items-center justify-between text-[10.5px] text-muted-foreground">
        <span>Progress</span>
        <span className="font-mono tabular-nums">{card.progress}%</span>
      </div>
      <div className="mt-1 h-[5px] overflow-hidden rounded-full bg-[#E4ECEA] dark:bg-[#2C3437]">
        <div
          className="trellis-bar h-full rounded-full bg-[#1F8F86] dark:bg-[#4CC3B8]"
          style={{ width: `${card.progress}%` }}
        />
      </div>
      <div className="mt-2.5 flex items-center justify-between">
        <Avatars ids={card.people} />
        <span className="flex items-center gap-2.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
          <span className="flex items-center gap-0.5">
            <Paperclip className="size-3" aria-hidden />
            {card.files}
          </span>
          <span className="flex items-center gap-0.5">
            <MessageSquare className="size-3" aria-hidden />
            {card.comments}
          </span>
        </span>
      </div>
    </>
  );
}

const RAIL = [
  { icon: House, label: "Home" },
  { icon: FolderKanban, label: "Projects", active: true },
  { icon: CheckCircle2, label: "My tasks" },
  { icon: Users, label: "Team" },
  { icon: CalendarDays, label: "Calendar" },
];

/* ------------------------------------------------------------------ shell */

type Drag = {
  id: string;
  dx: number;
  dy: number;
  w: number;
  h: number;
  x: number;
  y: number;
  over: Stage;
  before: string | null;
};

export function TrellisShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [cards, setCards] = useState<Card[]>(START);
  const [view, setView] = useState<"board" | "list">("board");
  const [query, setQuery] = useState("");
  const [prio, setPrio] = useState<Prio | "All">("All");
  const [drag, setDrag] = useState<Drag | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [settle, setSettle] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState("");
  const [say, setSay] = useState("");

  const outer = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const cols = useRef(new Map<Stage, HTMLElement>());
  const cardEls = useRef(new Map<string, HTMLDivElement>());
  const tops = useRef(new Map<string, { stage: string; top: number }>());
  const press = useRef<{
    id: string;
    x: number;
    y: number;
    touch: boolean;
    el: HTMLElement;
    timer: number;
  } | null>(null);
  const snapshot = useRef<Card[] | null>(null);
  const composer = useRef<HTMLInputElement>(null);
  const settleTimer = useRef(0);
  const nextId = useRef(11);

  const q = query.trim().toLowerCase();
  const shows = (c: Card) =>
    (prio === "All" || c.prio === prio) && (!q || c.title.toLowerCase().includes(q));
  const visible = (stage: Stage, skip?: string) =>
    cards.filter((c) => c.stage === stage && c.id !== skip && shows(c));

  /* FLIP inside a column: cards slide when the gap opens or closes. */
  useLayoutEffect(() => {
    const animate = !quiet(outer.current);
    const next = new Map<string, { stage: string; top: number }>();
    cardEls.current.forEach((el, id) => {
      const now = { stage: el.dataset.stage ?? "", top: el.offsetTop };
      const was = tops.current.get(id);
      if (animate && was && was.stage === now.stage && Math.abs(was.top - now.top) > 1) {
        el.animate(
          [{ transform: `translateY(${was.top - now.top}px)` }, { transform: "translateY(0)" }],
          {
            duration: 260,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          },
        );
      }
      next.set(id, now);
    });
    tops.current = next;
  });

  // keep keyboard focus on a picked card as it changes column
  useEffect(() => {
    if (picked) cardEls.current.get(picked)?.focus();
  });

  useEffect(() => {
    if (composing) composer.current?.focus();
  }, [composing]);

  useEffect(() => () => window.clearTimeout(settleTimer.current), []);

  const landed = (id: string) => {
    setSettle(id);
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => setSettle(null), 450);
  };

  /* --------------------------------------------------- pointer drag */

  const begin = (cx: number, cy: number) => {
    const p = press.current;
    const box = outer.current?.getBoundingClientRect();
    const card = cards.find((c) => c.id === p?.id);
    if (!p || !box || !card) return;
    const r = p.el.getBoundingClientRect();
    const list = visible(card.stage);
    const after = list[list.findIndex((c) => c.id === card.id) + 1];
    press.current = null;
    setDrag({
      id: card.id,
      dx: p.x - r.left,
      dy: p.y - r.top,
      w: r.width,
      h: r.height,
      x: cx - box.left,
      y: cy - box.top,
      over: card.stage,
      before: after?.id ?? null,
    });
  };

  const update = (cx: number, cy: number) => {
    const box = outer.current?.getBoundingClientRect();
    if (!box || !drag) return;
    let over: Stage = drag.over;
    let best = Number.POSITIVE_INFINITY;
    cols.current.forEach((el, stage) => {
      const r = el.getBoundingClientRect();
      const d = cx < r.left ? r.left - cx : cx > r.right ? cx - r.right : 0;
      if (d < best) {
        best = d;
        over = stage;
      }
    });
    const below = visible(over, drag.id)
      .map((c) => cardEls.current.get(c.id))
      .filter((el): el is HTMLDivElement => !!el)
      .find((el) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2 > cy;
      });
    const sc = board.current;
    if (sc && sc.scrollWidth > sc.clientWidth) {
      const r = sc.getBoundingClientRect();
      if (cx > r.right - 36) sc.scrollLeft += 10;
      else if (cx < r.left + 36) sc.scrollLeft -= 10;
    }
    setDrag({ ...drag, x: cx - box.left, y: cy - box.top, over, before: below?.id ?? null });
  };

  const drop = () => {
    if (!drag) return;
    const card = cards.find((c) => c.id === drag.id);
    setCards((list) => place(list, drag.id, drag.over, drag.before));
    setDrag(null);
    landed(drag.id);
    if (card && card.stage !== drag.over) {
      notify(drag.over === "done" ? `“${card.title}” completed` : `Moved to ${LABEL[drag.over]}`);
    }
  };

  const handlers = useRef({ begin, update, drop });
  handlers.current = { begin, update, drop };
  const dragging = useRef(false);
  dragging.current = drag !== null;

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (dragging.current) {
        handlers.current.update(e.clientX, e.clientY);
        return;
      }
      const p = press.current;
      if (!p) return;
      const dist = Math.hypot(e.clientX - p.x, e.clientY - p.y);
      if (p.touch) {
        if (dist > 8) {
          window.clearTimeout(p.timer);
          press.current = null;
        }
      } else if (dist > 5) handlers.current.begin(e.clientX, e.clientY);
    };
    const up = () => {
      if (press.current) window.clearTimeout(press.current.timer);
      press.current = null;
      if (dragging.current) handlers.current.drop();
    };
    const hold = (e: TouchEvent) => {
      if (dragging.current) e.preventDefault();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("touchmove", hold, { passive: false });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("touchmove", hold);
      if (press.current) window.clearTimeout(press.current.timer);
    };
  }, []);

  const onCardDown = (e: ReactPointerEvent<HTMLDivElement>, id: string) => {
    if (e.button !== 0 || picked || drag) return;
    const touch = e.pointerType === "touch";
    const p = { id, x: e.clientX, y: e.clientY, touch, el: e.currentTarget, timer: 0 };
    if (touch) p.timer = window.setTimeout(() => handlers.current.begin(p.x, p.y), 320);
    press.current = p;
  };

  /* --------------------------------------------------- keyboard drag */

  const onCardKey = (e: KeyboardEvent<HTMLDivElement>, card: Card) => {
    if (!picked) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        snapshot.current = cards;
        setPicked(card.id);
        setSay(`Picked up ${card.title}. Arrow keys move it, Space drops it, Escape cancels.`);
      }
      return;
    }
    if (picked !== card.id) return;
    const order = STAGES.map((s) => s.key);
    const col = order.indexOf(card.stage);
    const list = visible(card.stage);
    const idx = list.findIndex((c) => c.id === card.id);
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const to = order[col + (e.key === "ArrowLeft" ? -1 : 1)];
      if (!to) return;
      const target = visible(to);
      setCards((cs) => place(cs, card.id, to, target[Math.min(idx, target.length)]?.id ?? null));
      setSay(`${LABEL[to]}`);
      cols.current
        .get(to)
        ?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const up = e.key === "ArrowUp";
      if ((up && idx === 0) || (!up && idx === list.length - 1)) return;
      const before = up ? list[idx - 1].id : (list[idx + 2]?.id ?? null);
      setCards((cs) => place(cs, card.id, card.stage, before));
      setSay(`Position ${idx + (up ? 0 : 2)} of ${list.length}`);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      const from = snapshot.current?.find((c) => c.id === card.id)?.stage;
      setPicked(null);
      landed(card.id);
      setSay(`Dropped in ${LABEL[card.stage]}`);
      if (from && from !== card.stage) {
        notify(
          card.stage === "done" ? `“${card.title}” completed` : `Moved to ${LABEL[card.stage]}`,
        );
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (snapshot.current) setCards(snapshot.current);
      setPicked(null);
      setSay("Move cancelled");
    }
  };

  /* --------------------------------------------------- add new */

  const add = (e: FormEvent) => {
    e.preventDefault();
    const title = draft.trim();
    if (!title) return;
    const id = `c${nextId.current++}`;
    setCards((cs) => [
      {
        id,
        stage: "todo",
        prio: "Medium",
        title,
        note: "Added just now",
        progress: 0,
        people: [0],
        files: 0,
        comments: 0,
      },
      ...cs,
    ]);
    setDraft("");
    setComposing(false);
    setView("board");
    notify("Card added to To Do");
  };

  const openComposer = () => {
    setView("board");
    setQuery("");
    setPrio("All");
    setComposing(true);
    board.current?.scrollTo({ left: 0, behavior: "smooth" });
  };

  const nextPrio = () =>
    setPrio((p) =>
      p === "All" ? "High" : p === "High" ? "Medium" : p === "Medium" ? "Low" : "All",
    );

  const ghost = drag ? cards.find((c) => c.id === drag.id) : null;
  const ghostClass = "rounded-[12px] border border-border bg-card p-3 text-card-foreground";

  return (
    <div className="trellis relative h-[38rem] overflow-hidden bg-[#C9DDD6] text-foreground dark:bg-[#0E1214]">
      <style href="trellis-css" precedence="medium">
        {CSS}
      </style>
      <p className="sr-only" aria-live="assertive">
        {say}
      </p>
      <div className="h-full p-2 @xl:p-3">
        <div
          ref={outer}
          className="drape-enter relative flex h-full overflow-hidden rounded-[20px] bg-background"
        >
          {/* rail */}
          <nav
            aria-label="Workspace"
            className="hidden w-14 shrink-0 flex-col items-center gap-1.5 border-r py-3 @2xl:flex"
          >
            <span className="mb-2 grid size-8 place-items-center rounded-[9px] bg-[#1F8F86] text-white dark:bg-[#2BA197]">
              <LayoutGrid className="size-4" strokeWidth={2.2} />
            </span>
            {RAIL.map(({ icon: Icon, label, active }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "drape-press grid size-9 place-items-center rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F86]",
                  active
                    ? "bg-[#F7D95C] text-[#2A2406]"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <Icon className="size-[17px]" />
              </button>
            ))}
            <span className="flex-1" />
            {[
              { icon: Settings, label: "Workspace settings" },
              { icon: HelpCircle, label: "Help" },
            ].map(({ icon: Icon, label }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                className="drape-press grid size-9 place-items-center rounded-[10px] text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F86]"
              >
                <Icon className="size-[17px]" />
              </button>
            ))}
          </nav>

          <div className="flex min-w-0 flex-1 flex-col">
            {/* header */}
            <header className="px-3.5 pt-3.5 @xl:px-5 @xl:pt-4">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-heading text-[18px] font-semibold tracking-[-0.015em] @xl:text-[21px]">
                    Fernway Mobile App
                  </h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11.5px] text-muted-foreground @xl:text-[12px]">
                    <span>
                      Client: <span className="text-foreground">Pinecrest Studio</span>
                    </span>
                    <span aria-hidden>·</span>
                    <span>
                      Timeline:{" "}
                      <span className="font-semibold text-foreground">Dec 14 – Feb 6, 2027</span>
                    </span>
                    <span className="inline-flex h-5 items-center gap-1 rounded-[6px] bg-[#D6F0FA] px-1.5 text-[10.5px] font-medium text-[#0F5F7A] dark:bg-[#17313A] dark:text-[#8FD3EA]">
                      <span className="trellis-pulse size-1.5 rounded-full bg-[#22A6C4]" />
                      In Progress
                    </span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="hidden items-center gap-1 @xl:flex">
                    <Avatars ids={[0, 1, 2, 3]} size="size-6" />
                    <span className="text-[11px] font-medium text-muted-foreground">+3</span>
                  </span>
                  <button
                    type="button"
                    aria-label="Notifications"
                    className="drape-press grid size-8 place-items-center rounded-full border text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F86] @3xl:hidden"
                  >
                    <Bell className="size-4" />
                  </button>
                  {[
                    { icon: Share2, label: "Share" },
                    { icon: Settings, label: "Settings" },
                    { icon: UserPlus, label: "Invite" },
                  ].map(({ icon: Icon, label }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() =>
                        notify(label === "Invite" ? "Invite link copied" : `${label} opened`)
                      }
                      className="drape-press hidden h-8 items-center gap-1.5 rounded-[8px] px-2 text-[12px] font-medium text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F86] @3xl:flex"
                    >
                      <Icon className="size-3.5" /> {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* view tabs */}
              <div
                role="tablist"
                aria-label="View"
                className="relative mt-3 inline-grid grid-cols-2 rounded-full bg-secondary p-1"
              >
                <span
                  aria-hidden
                  className="trellis-pill absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full bg-[#F7D95C]"
                  style={{ left: view === "board" ? 4 : "50%" }}
                />
                {(
                  [
                    { key: "board", label: "Board", icon: LayoutGrid },
                    { key: "list", label: "List", icon: List },
                  ] as const
                ).map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={view === key}
                    onClick={() => setView(key)}
                    className={cn(
                      "relative z-10 flex h-7 items-center justify-center gap-1.5 rounded-full px-4 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F86]",
                      view === key
                        ? "text-[#2A2406]"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-3.5" /> {label}
                  </button>
                ))}
              </div>

              {/* toolbar */}
              <div className="mt-3 flex items-center gap-2">
                <label className="relative block min-w-0 flex-1 @xl:max-w-[220px] @xl:flex-none">
                  <span className="sr-only">Search tasks</span>
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search task"
                    className="h-8 w-full rounded-[8px] border bg-background pr-2 pl-8 text-[12px] placeholder:text-muted-foreground focus-visible:border-[#1F8F86] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F86]/25"
                  />
                </label>
                <button
                  type="button"
                  onClick={nextPrio}
                  aria-label={`Priority filter: ${prio}`}
                  className="drape-press flex h-8 shrink-0 items-center gap-1 rounded-[8px] border px-2.5 text-[12px] text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F86]"
                >
                  <span className="hidden @xl:inline">Priority:</span>
                  <span key={prio} className="trellis-in font-medium text-foreground">
                    {prio}
                  </span>
                  <ChevronDown className="size-3.5" />
                </button>
                <span className="hidden flex-1 @xl:block" />
                <button
                  type="button"
                  onClick={openComposer}
                  className="drape-press flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#F7D95C] px-3 text-[12px] font-medium text-[#2A2406] hover:bg-[#F2CF3D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F86] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Plus className="size-3.5" /> <span className="hidden @xl:inline">Add New</span>
                  <span className="sr-only @xl:hidden">Add new task</span>
                </button>
              </div>
            </header>

            {/* board / list */}
            {view === "board" ? (
              <div
                key="board"
                ref={board}
                className={cn(
                  "trellis-view flex min-h-0 flex-1 snap-x snap-mandatory gap-2.5 overflow-x-auto px-3.5 pt-3 pb-3.5 @xl:px-5 @3xl:grid @3xl:snap-none @3xl:grid-cols-4 @3xl:overflow-x-hidden",
                  drag && "select-none",
                )}
                style={{ scrollbarWidth: "thin" }}
              >
                {STAGES.map((s, si) => {
                  const list = visible(s.key, drag?.id);
                  const gapAt =
                    drag && drag.over === s.key
                      ? drag.before
                        ? list.findIndex((c) => c.id === drag.before)
                        : list.length
                      : -1;
                  const count = cards.filter((c) => c.stage === s.key && shows(c)).length;
                  const gap = drag ? (
                    <div
                      key="gap"
                      aria-hidden
                      className="trellis-gap rounded-[12px] border-2 border-dashed border-black/15 bg-white/45 dark:border-white/15 dark:bg-white/5"
                      style={{ height: drag.h }}
                    />
                  ) : null;
                  return (
                    <section
                      key={s.key}
                      aria-label={s.label}
                      ref={(el) => {
                        if (el) cols.current.set(s.key, el);
                        else cols.current.delete(s.key);
                      }}
                      className={cn(
                        "drape-enter flex w-[78%] shrink-0 snap-start flex-col rounded-[14px] p-2 @xl:w-[44%] @3xl:w-auto @3xl:min-w-0",
                        s.tint,
                      )}
                      style={at(1 + si)}
                    >
                      <div className="flex items-center gap-1.5 px-1 pt-0.5 pb-2">
                        <span className={cn("size-2 rounded-full", s.dot)} />
                        <h3 className="text-[12.5px] font-semibold">{s.label}</h3>
                        <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
                          {count}
                        </span>
                        <MoreHorizontal
                          className="ml-auto size-4 text-muted-foreground"
                          aria-hidden
                        />
                      </div>
                      <div
                        className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto"
                        style={{ scrollbarWidth: "none" }}
                      >
                        {s.key === "todo" && composing ? (
                          <form
                            onSubmit={add}
                            className="trellis-in rounded-[12px] border border-[#1F8F86]/50 bg-card p-2.5"
                          >
                            <label className="sr-only" htmlFor="trellis-new">
                              Task title
                            </label>
                            <input
                              id="trellis-new"
                              ref={composer}
                              value={draft}
                              onChange={(e) => setDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Escape") {
                                  setComposing(false);
                                  setDraft("");
                                }
                              }}
                              placeholder="What needs doing?"
                              className="h-8 w-full rounded-[6px] bg-secondary px-2 text-[12.5px] placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F86]/30"
                            />
                            <div className="mt-2 flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setComposing(false);
                                  setDraft("");
                                }}
                                className="drape-press h-7 rounded-[6px] px-2.5 text-[11.5px] text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F86]"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={!draft.trim()}
                                className="drape-press h-7 rounded-full bg-[#F7D95C] px-3 text-[11.5px] font-medium text-[#2A2406] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F86] disabled:opacity-50"
                              >
                                Add card
                              </button>
                            </div>
                          </form>
                        ) : null}
                        {list.map((card, i) => (
                          <div key={card.id} className="contents">
                            {i === gapAt ? gap : null}
                            {/* biome-ignore lint/a11y/useSemanticElements: a card holds block content; it is a keyboard-draggable button */}
                            <div
                              ref={(el) => {
                                if (el) cardEls.current.set(card.id, el);
                                else cardEls.current.delete(card.id);
                              }}
                              role="button"
                              tabIndex={0}
                              data-stage={card.stage}
                              aria-roledescription="draggable task"
                              aria-pressed={picked === card.id}
                              aria-label={`${card.title}, ${card.prio} priority, ${card.progress}% done`}
                              onPointerDown={(e) => onCardDown(e, card.id)}
                              onKeyDown={(e) => onCardKey(e, card)}
                              onContextMenu={(e) => {
                                if (press.current?.touch) e.preventDefault();
                              }}
                              className={cn(
                                "trellis-card cursor-grab rounded-[12px] border border-border bg-card p-3 text-card-foreground select-none [-webkit-touch-callout:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8F86]",
                                picked === card.id &&
                                  "trellis-lifted relative z-10 ring-2 ring-[#1F8F86]",
                                settle === card.id && "trellis-settle",
                              )}
                            >
                              <CardBody card={card} />
                            </div>
                          </div>
                        ))}
                        {gapAt === list.length ? gap : null}
                        {list.length === 0 && !drag && !(s.key === "todo" && composing) ? (
                          <p className="rounded-[12px] border border-dashed border-black/10 px-3 py-6 text-center text-[11.5px] text-muted-foreground dark:border-white/10">
                            {q || prio !== "All" ? "No matches here" : "Drop a card here"}
                          </p>
                        ) : null}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div
                key="list"
                className="trellis-view min-h-0 flex-1 overflow-y-auto px-3.5 pt-3 pb-3.5 @xl:px-5"
              >
                <table className="w-full table-fixed border-separate border-spacing-0 text-[12.5px]">
                  <thead>
                    <tr className="text-left text-[11px] text-muted-foreground">
                      <th className="border-b pb-2 font-medium">Task</th>
                      <th className="w-[96px] border-b pb-2 font-medium @xl:w-[120px]">Stage</th>
                      <th className="hidden w-[90px] border-b pb-2 font-medium @2xl:table-cell">
                        Priority
                      </th>
                      <th className="w-[72px] border-b pb-2 font-medium @xl:w-[140px]">Progress</th>
                      <th className="hidden w-[80px] border-b pb-2 font-medium @2xl:table-cell">
                        Team
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...cards]
                      .filter(shows)
                      .sort(
                        (a, b) =>
                          STAGES.findIndex((s) => s.key === a.stage) -
                            STAGES.findIndex((s) => s.key === b.stage) ||
                          PRIO_RANK[a.prio] - PRIO_RANK[b.prio],
                      )
                      .map((c, i) => {
                        const st = STAGES.find((s) => s.key === c.stage) ?? STAGES[0];
                        return (
                          <tr
                            key={c.id}
                            className="trellis-row hover:bg-secondary/70"
                            style={{ "--i": i } as CSSProperties}
                          >
                            <td className="truncate border-b py-2.5 pr-3">
                              <span className="font-medium">{c.title}</span>
                              <span className="ml-2 hidden text-muted-foreground @3xl:inline">
                                {c.note}
                              </span>
                            </td>
                            <td className="border-b py-2.5">
                              <span
                                className={cn(
                                  "inline-flex h-6 items-center gap-1.5 rounded-full px-2 text-[11px] font-medium",
                                  st.tint,
                                )}
                              >
                                <span className={cn("size-1.5 rounded-full", st.dot)} />
                                <span className="truncate">{st.label}</span>
                              </span>
                            </td>
                            <td className="hidden border-b py-2.5 @2xl:table-cell">
                              <span
                                className={cn(
                                  "inline-flex h-5 items-center rounded-[6px] px-1.5 text-[10.5px] font-medium",
                                  PRIO[c.prio],
                                )}
                              >
                                {c.prio}
                              </span>
                            </td>
                            <td className="border-b py-2.5">
                              <span className="flex items-center gap-2">
                                <span className="hidden h-[5px] flex-1 overflow-hidden rounded-full bg-[#E4ECEA] @xl:block dark:bg-[#2C3437]">
                                  <span
                                    className="trellis-bar block h-full rounded-full bg-[#1F8F86] dark:bg-[#4CC3B8]"
                                    style={{ width: `${c.progress}%` }}
                                  />
                                </span>
                                <span className="w-9 text-right font-mono text-[11px] tabular-nums">
                                  {c.progress}%
                                </span>
                              </span>
                            </td>
                            <td className="hidden border-b py-2.5 @2xl:table-cell">
                              <Avatars ids={c.people} />
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
                <p className="mt-3 text-[11.5px] text-muted-foreground">
                  {cards.filter(shows).length} of {cards.length} tasks · switch to Board to drag
                  between stages
                </p>
              </div>
            )}
          </div>

          {/* the card under the pointer */}
          {drag && ghost ? (
            <div
              aria-hidden
              className="pointer-events-none absolute top-0 left-0 z-30"
              style={{
                width: drag.w,
                transform: `translate(${drag.x - drag.dx}px, ${drag.y - drag.dy}px)`,
              }}
            >
              <div className={cn("trellis-ghost", ghostClass)}>
                <CardBody card={ghost} />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
