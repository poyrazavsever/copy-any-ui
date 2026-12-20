"use client";

import { type ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";
import {
  BellIcon,
  CheckboxIcon,
  CopyCheckIcon,
  DownloadIcon,
  HeartIcon,
  IconBadge,
  SuccessCheckIcon,
  TicksIcon,
  TrashIcon,
} from "@/components/motion/icon-feedback";
import { HOVER_ICONS, HoverIcon, type HoverIconName } from "@/components/motion/icon-hover-grid";
import { IconTabBar, type IconTabBarItem } from "@/components/motion/icon-tab-bar";
import {
  EyeIcon,
  MenuIcon,
  PlayPauseIcon,
  SearchCloseIcon,
  ThemeIcon,
} from "@/components/motion/icon-toggles";
import { reducedMotion, useEscape, useOutsidePress } from "@/components/motion/overlay-utils";
import { Button } from "@/components/ui/button";

const demoCss = `
@keyframes dmo-fade-up { from { opacity: 0; transform: translateY(6px); } }
@keyframes dmo-roll { from { opacity: 0; transform: translateY(70%); } }
@keyframes dmo-big-heart { 0% { opacity: 0; transform: scale(0.6); } 15% { opacity: 1; transform: scale(1); } 75% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(0.9); } }
@keyframes dmo-pop-in { from { opacity: 0; transform: translateY(-4px) scale(0.97); } }
.dmo-fade-up { animation: dmo-fade-up var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) both; }
.dmo-roll { display: inline-block; animation: dmo-roll var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out); }
.dmo-big-heart { animation: dmo-big-heart 1100ms var(--dui-ease-out, ease-out) both; }
.dmo-pop-in { transform-origin: top right; animation: dmo-pop-in var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out); }
@media (prefers-reduced-motion: reduce) {
  .dmo-fade-up, .dmo-roll, .dmo-pop-in { animation: none; }
  .dmo-big-heart { animation-duration: 1ms; animation-delay: 900ms; }
}
`;

const DemoStyle = () => (
  <style href="drapeui-icon-demos" precedence="drapeui">
    {demoCss}
  </style>
);

const iconBtn =
  "relative inline-grid size-10 shrink-0 place-items-center rounded-xl text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** A plain app-window card that demos sit in. */
function Frame({
  title,
  children,
  className = "",
  actions,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}) {
  return (
    <div
      className={`relative mx-auto w-full min-w-0 max-w-xl overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm ${className}`}
    >
      <DemoStyle />
      <div className="flex min-h-14 items-center justify-between gap-3 border-b px-4">
        <p className="truncate font-semibold">{title}</p>
        {actions}
      </div>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- menu */

const NAV = ["Programs", "Schedule", "Coaches", "Membership", "Contact"];

export function MenuDemo() {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState("Programs");
  const [arrow, setArrow] = useState(false);
  const [spin, setSpin] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = useCallback(() => {
    setOpen(false);
    button.current?.focus();
  }, []);
  useEscape(open, close);
  useOutsidePress(open, [panel, button], () => setOpen(false));
  useEffect(() => {
    if (open) panel.current?.querySelector("button")?.focus();
  }, [open]);

  return (
    <div className="grid w-full min-w-0 gap-6">
      <Frame
        title="Fieldhouse"
        className="h-[22rem]"
        actions={
          <button
            ref={button}
            type="button"
            className={iconBtn}
            aria-expanded={open}
            aria-controls={id}
            aria-label={open ? "Close menu" : "Menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <MenuIcon open={open} />
          </button>
        }
      >
        <div className="grid gap-2 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {section}
          </p>
          <p className="font-heading text-2xl font-bold leading-tight">
            Spring term starts 6 April
          </p>
          <p className="text-sm text-muted-foreground">
            Climbing, rowing and open court sessions for every level. Pick a program and book your
            first week free.
          </p>
        </div>
        <div
          ref={panel}
          id={id}
          inert={!open}
          data-open={open}
          className="group absolute inset-x-0 top-14 bottom-0 bg-card/95 p-3 opacity-0 backdrop-blur-sm transition-opacity duration-200 data-[open=true]:opacity-100 motion-reduce:transition-none"
        >
          <nav aria-label="Main">
            <ul className="grid gap-1">
              {NAV.map((n, i) => (
                <li
                  key={n}
                  style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}
                  className="-translate-y-2 opacity-0 transition duration-300 ease-out group-data-[open=true]:translate-y-0 group-data-[open=true]:opacity-100 motion-reduce:transition-none"
                >
                  <button
                    type="button"
                    aria-current={section === n ? "page" : undefined}
                    className="w-full rounded-lg px-3 py-2.5 text-left text-lg font-semibold hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:text-primary"
                    onClick={() => {
                      setSection(n);
                      close();
                    }}
                  >
                    {n}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Frame>
      <div className="mx-auto flex w-full max-w-xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <button
            type="button"
            className={`${iconBtn} border`}
            aria-pressed={arrow}
            aria-label="Menu, folds into a back arrow"
            onClick={() => setArrow((a) => !a)}
          >
            <MenuIcon open={arrow} variant="arrow" />
          </button>
          Folds into back
        </span>
        <span className="inline-flex items-center gap-2">
          <button
            type="button"
            className={`${iconBtn} border`}
            aria-pressed={spin}
            aria-label="Menu, spins into a cross"
            onClick={() => setSpin((s) => !s)}
          >
            <MenuIcon open={spin} variant="spin" />
          </button>
          Spins into close
        </span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- play / pause */

const TRACKS = [
  { title: "Harbour Lights", artist: "The Quiet Ferns", length: 214, hue: 200 },
  { title: "Paper Kites at Noon", artist: "Ada Varga", length: 187, hue: 30 },
  { title: "Slow Tram Home", artist: "Low Orchard", length: 242, hue: 150 },
];
const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function PlayDemo() {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(48);
  const track = TRACKS[current];
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setPos((p) => (p + 0.25) % TRACKS[current].length), 250);
    return () => clearInterval(t);
  }, [playing, current]);
  const pick = (i: number) => {
    if (i === current) setPlaying((p) => !p);
    else {
      setCurrent(i);
      setPos(0);
      setPlaying(true);
    }
  };
  return (
    <Frame title="Now playing">
      <div className="grid gap-5 p-5">
        <div className="flex min-w-0 items-center gap-4">
          <div
            aria-hidden
            className="size-16 shrink-0 rounded-xl sm:size-20"
            style={{
              background: `repeating-linear-gradient(135deg, oklch(0.62 0.1 ${track.hue}) 0 10px, oklch(0.55 0.1 ${track.hue}) 10px 20px)`,
            }}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{track.title}</p>
            <p className="truncate text-sm text-muted-foreground">{track.artist}</p>
          </div>
          <button
            type="button"
            className="inline-grid size-14 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
            onClick={() => setPlaying((p) => !p)}
          >
            <PlayPauseIcon playing={playing} size={22} />
          </button>
        </div>
        <div className="grid gap-1.5">
          <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-linear"
              style={{ transform: `scaleX(${(pos / track.length).toFixed(4)})` }}
            />
          </div>
          <div className="flex justify-between text-xs tabular-nums text-muted-foreground">
            <span>{time(pos)}</span>
            <span>{time(track.length)}</span>
          </div>
        </div>
        <ul className="grid gap-1 border-t pt-3">
          {TRACKS.map((t, i) => {
            const on = playing && i === current;
            return (
              <li key={t.title}>
                <button
                  type="button"
                  className="flex w-full min-w-0 items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                  aria-label={on ? `Pause ${t.title}` : `Play ${t.title}`}
                  onClick={() => pick(i)}
                >
                  <span
                    className={`inline-grid size-8 shrink-0 place-items-center rounded-full border ${i === current ? "border-primary text-primary" : "text-muted-foreground"}`}
                  >
                    <PlayPauseIcon playing={on} size={14} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{t.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{t.artist}</span>
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {time(t.length)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Frame>
  );
}

/* ---------------------------------------------------------------- heart */

export function HeartDemo() {
  const [liked, setLiked] = useState(false);
  const [burst, setBurst] = useState(0);
  const count = 214 + (liked ? 1 : 0);
  return (
    <div className="relative mx-auto w-full min-w-0 max-w-sm overflow-hidden rounded-2xl border bg-card shadow-sm">
      <DemoStyle />
      <div
        aria-hidden
        className="relative grid aspect-[4/3] cursor-pointer select-none place-items-center overflow-hidden bg-[oklch(0.86_0.05_70)] dark:bg-[oklch(0.36_0.04_60)]"
        onDoubleClick={() => {
          setLiked(true);
          setBurst((b) => b + 1);
        }}
      >
        <div className="grid size-[62%] place-items-center rounded-full bg-[oklch(0.97_0.01_80)] shadow-md dark:bg-[oklch(0.9_0.01_80)]">
          <div
            className="size-[72%] rounded-full shadow-inner"
            style={{
              background:
                "repeating-linear-gradient(45deg, oklch(0.72 0.13 65) 0 9px, oklch(0.64 0.13 55) 9px 13px), oklch(0.7 0.13 60)",
            }}
          />
        </div>
        {burst > 0 && (
          <span
            key={burst}
            className="dmo-big-heart pointer-events-none absolute inset-0 grid place-items-center text-white drop-shadow-md [--icon-like:white]"
          >
            <HeartIcon liked size={84} />
          </span>
        )}
      </div>
      <div className="grid gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold">Brown-butter pear galette</p>
            <p className="text-sm text-muted-foreground">Ines Duarte · 35 min · serves 6</p>
          </div>
          <div className="flex items-center gap-1 [--icon-like:oklch(0.6_0.22_18)] dark:[--icon-like:oklch(0.7_0.19_18)]">
            <button
              type="button"
              className={iconBtn}
              aria-pressed={liked}
              aria-label="Like"
              onClick={() => setLiked((l) => !l)}
            >
              <HeartIcon liked={liked} />
            </button>
            <span className="min-w-8 overflow-hidden text-sm font-semibold tabular-nums">
              <span key={count} className="dmo-roll">
                {count}
              </span>
            </span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Double-click the photo to like it too.</p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- bell */

const PEOPLE = [
  { who: "Noor Haddad", what: "commented on Spring catalogue" },
  { who: "Theo Brandt", what: "shared “Kiln schedule” with you" },
  { who: "Ama Owusu", what: "asked you to review Invoice #2291" },
  { who: "Lior Katz", what: "moved Shop photos to Done" },
  { who: "Sana Iqbal", what: "replied: “Friday works for me”" },
];

export function BellDemo() {
  const [items, setItems] = useState(() => [
    { ...PEOPLE[3], id: 1, age: "2h", fresh: true },
    { ...PEOPLE[4], id: 0, age: "5h", fresh: true },
  ]);
  const [unread, setUnread] = useState(2);
  const [ring, setRing] = useState(0);
  const [open, setOpen] = useState(false);
  const next = useRef(2);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();

  const hide = useCallback(() => {
    setOpen(false);
    setItems((list) => list.map((i) => ({ ...i, fresh: false })));
  }, []);
  const closeToButton = useCallback(() => {
    hide();
    button.current?.focus();
  }, [hide]);
  useEscape(open, closeToButton);
  useOutsidePress(open, [panel, button], hide);
  useEffect(() => {
    if (open) panel.current?.focus();
  }, [open]);

  const add = () => {
    const n = next.current++;
    setItems((list) =>
      [{ ...PEOPLE[n % PEOPLE.length], id: n, age: "now", fresh: true }, ...list].slice(0, 5),
    );
    setUnread((u) => u + 1);
    setRing((r) => r + 1);
  };

  return (
    <Frame
      title="Studio Desk"
      className="h-[24rem] [--icon-badge:oklch(0.6_0.22_27)]"
      actions={
        <button
          ref={button}
          type="button"
          className={iconBtn}
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            if (open) hide();
            else {
              setOpen(true);
              setUnread(0);
            }
          }}
        >
          <BellIcon ring={ring} />
          <IconBadge count={unread} />
        </button>
      }
    >
      <div className="grid gap-3 p-5">
        <p className="text-sm text-muted-foreground">
          Something happens elsewhere in the app. The bell swings, the badge pops its new number.
        </p>
        <div>
          <Button variant="outline" size="sm" onClick={add}>
            Simulate a new notification
          </Button>
        </div>
      </div>
      {open && (
        <div
          ref={panel}
          id={id}
          role="dialog"
          aria-label="Notifications"
          tabIndex={-1}
          className="dmo-pop-in absolute top-14 right-3 w-[min(21rem,calc(100%-1.5rem))] rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none"
        >
          <p className="px-2.5 pt-1.5 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Notifications
          </p>
          <ul className="grid">
            {items.map((n) => (
              <li key={n.id} className="flex gap-2.5 rounded-lg px-2.5 py-2 text-sm">
                <span
                  aria-hidden
                  className={`mt-1.5 size-2 shrink-0 rounded-full ${n.fresh ? "bg-[var(--icon-badge)]" : "bg-transparent"}`}
                />
                <span className="min-w-0 flex-1">
                  <strong className="font-semibold">{n.who}</strong> {n.what}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">{n.age}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Frame>
  );
}

/* ---------------------------------------------------------------- checks */

const PACKING = ["Passport and boarding pass", "Charger and adapter", "Rain jacket"];

export function CheckDemo() {
  const [paid, setPaid] = useState(0);
  const [done, setDone] = useState<boolean[]>([true, false, false]);
  const [msg, setMsg] = useState<"sending" | "sent" | "read">("read");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const send = () => {
    for (const t of timers.current) clearTimeout(t);
    setMsg("sending");
    timers.current = [
      setTimeout(() => setMsg("sent"), 900),
      setTimeout(() => setMsg("read"), 2200),
    ];
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const card = "grid min-w-0 content-start gap-3 rounded-2xl border bg-card p-5 shadow-sm";
  return (
    <div className="grid w-full min-w-0 gap-4 md:grid-cols-3 [--icon-ok:oklch(0.58_0.15_150)] [--icon-read:oklch(0.58_0.16_245)] dark:[--icon-ok:oklch(0.74_0.15_150)] dark:[--icon-read:oklch(0.72_0.14_245)]">
      <div className={`${card} justify-items-center text-center`}>
        <SuccessCheckIcon key={paid} size={56} />
        <div>
          <p className="font-semibold">Payment sent</p>
          <p className="text-sm text-muted-foreground">€1,240.00 to Halden Print Co.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setPaid((p) => p + 1)}>
          Replay
        </Button>
      </div>
      <div className={card}>
        <p className="font-semibold">Packing list</p>
        <ul className="grid gap-1">
          {PACKING.map((p, i) => (
            <li key={p}>
              {/* biome-ignore lint/a11y/useSemanticElements: a button so the drawn checkbox icon can be the visual */}
              <button
                type="button"
                role="checkbox"
                aria-checked={done[i]}
                className="flex w-full items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                onClick={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
              >
                <CheckboxIcon
                  checked={done[i]}
                  size={22}
                  className="text-primary [--icon-on-fill:var(--primary-foreground)]"
                />
                <span
                  className={`transition-colors duration-300 ${done[i] ? "text-muted-foreground line-through" : ""}`}
                >
                  {p}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={card}>
        <p className="font-semibold">Message</p>
        <div className="ml-auto max-w-[95%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm text-primary-foreground">
          Running ten minutes late, save me a seat
          <span className="mt-0.5 flex items-center justify-end gap-1 text-[11px] opacity-90">
            18:42
            <TicksIcon state={msg} size={16} className="[--icon-read:oklch(0.86_0.1_220)]" />
          </span>
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {msg === "sending" ? "Sending…" : msg === "sent" ? "Delivered" : "Read"}
        </p>
        <Button variant="outline" size="sm" className="justify-self-start" onClick={send}>
          Send again
        </Button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- copy */

const SNIPPETS = [
  { key: "link", label: "Invite link", text: "https://studio.example/join/7Q4M-LARCH" },
  {
    key: "clone",
    label: "Clone command",
    text: "git clone https://example.com/orchard/field-guide.git",
  },
  { key: "ref", label: "Order reference", text: "ORD-2026-11-48213" },
];

export function CopyDemo() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Copy can be refused (no focus, no permission); the demo still shows the state.
    }
    setCopied(key);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 1800);
  };
  return (
    <Frame
      title="Share “Field Guide”"
      className="[--icon-ok:oklch(0.58_0.15_150)] dark:[--icon-ok:oklch(0.74_0.15_150)]"
    >
      <ul className="grid gap-3 p-5">
        {SNIPPETS.map((s) => (
          <li key={s.key} className="grid gap-1.5">
            <span className="text-xs font-semibold text-muted-foreground">{s.label}</span>
            <div className="flex min-w-0 items-center gap-1 rounded-xl border bg-muted/40 py-1 pr-1 pl-3">
              <code className="min-w-0 flex-1 truncate font-mono text-[13px]">{s.text}</code>
              <button
                type="button"
                className={iconBtn}
                aria-label={
                  copied === s.key ? `${s.label} copied` : `Copy ${s.label.toLowerCase()}`
                }
                onClick={() => copy(s.key, s.text)}
              >
                <CopyCheckIcon copied={copied === s.key} size={20} />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p className="sr-only" aria-live="polite">
        {copied ? "Copied to clipboard" : ""}
      </p>
    </Frame>
  );
}

/* ---------------------------------------------------------------- search */

const LIBRARY = [
  "Field notes — Lisbon",
  "Q3 supplier invoices",
  "Brand type specimens",
  "Interview with Mara Lind",
  "Kitchen renovation quotes",
  "Reading list 2026",
  "Garden planting plan",
  "Studio lease (signed)",
];

export function SearchDemo() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  const close = () => {
    setOpen(false);
    setQ("");
    button.current?.focus();
  };
  const shown = LIBRARY.filter((l) => l.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="relative mx-auto w-full min-w-0 max-w-xl overflow-hidden rounded-2xl border bg-card shadow-sm">
      <DemoStyle />
      <div className="flex min-h-14 items-center gap-2 border-b px-4">
        <p className="shrink-0 font-semibold">Library</p>
        <div
          className="ml-2 grid min-w-0 flex-1 justify-end transition-[grid-template-columns] duration-300 ease-out motion-reduce:transition-none"
          style={{ gridTemplateColumns: open ? "1fr" : "0fr" }}
        >
          <div className="min-w-0 overflow-hidden" inert={!open}>
            <input
              ref={input}
              id={id}
              type="search"
              value={q}
              placeholder="Search documents"
              aria-label="Search documents"
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  close();
                }
              }}
              className={`h-9 w-full rounded-lg border bg-background px-3 text-sm outline-none transition-opacity duration-200 focus-visible:ring-2 focus-visible:ring-ring ${open ? "opacity-100" : "opacity-0"}`}
            />
          </div>
        </div>
        <button
          ref={button}
          type="button"
          className={iconBtn}
          aria-expanded={open}
          aria-controls={id}
          aria-label={open ? "Close search" : "Search"}
          onClick={() => (open ? close() : setOpen(true))}
        >
          <SearchCloseIcon open={open} />
        </button>
      </div>
      <ul className="grid min-h-72 content-start gap-0.5 p-2">
        {shown.map((l) => (
          <li key={l} className="dmo-fade-up truncate rounded-lg px-3 py-2 text-sm">
            {l}
          </li>
        ))}
        {shown.length === 0 && (
          <li className="px-3 py-2 text-sm text-muted-foreground">No documents match “{q}”.</li>
        )}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------------------- theme */

const LIGHT = { bg: "#faf7f2", fg: "#2b2622", muted: "#7a716a", line: "#e7e0d6", btn: "#efe8dd" };
const DARK = { bg: "#1d1b22", fg: "#ece8f1", muted: "#9a94a6", line: "#34303c", btn: "#2b2832" };

export function ThemeDemo() {
  const [dark, setDark] = useState(false);
  const c = dark ? DARK : LIGHT;
  const fade = "background-color 400ms, color 400ms, border-color 400ms";
  return (
    <div
      className="mx-auto w-full min-w-0 max-w-xl overflow-hidden rounded-2xl border shadow-sm"
      style={{ background: c.bg, color: c.fg, borderColor: c.line, transition: fade }}
    >
      <div
        className="flex min-h-14 items-center justify-between gap-3 border-b px-4"
        style={{ borderColor: c.line, transition: fade }}
      >
        <p className="truncate font-semibold">Evening reading</p>
        <button
          type="button"
          className="inline-grid size-10 shrink-0 place-items-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          style={{ background: c.btn, transition: fade }}
          aria-pressed={dark}
          aria-label="Dark theme"
          onClick={() => setDark((d) => !d)}
        >
          <ThemeIcon dark={dark} />
        </button>
      </div>
      <article className="grid gap-3 p-6">
        <p
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: c.muted, transition: fade }}
        >
          Chapter 4 · 12 min left
        </p>
        <h3 className="font-heading text-2xl font-bold leading-tight">
          The lighthouse keeper’s ledger
        </h3>
        <p className="text-sm leading-relaxed" style={{ color: c.muted, transition: fade }}>
          Every entry began the same way: the wind, the visibility, the number of ships. By the
          third winter the numbers had thinned to a single line, and then to a date with nothing
          after it at all.
        </p>
      </article>
    </div>
  );
}

/* ---------------------------------------------------------------- trash */

const FILES = [
  { name: "invoice-0412.pdf", size: "184 KB" },
  { name: "moodboard-v3.fig", size: "12.6 MB" },
  { name: "interview-notes.md", size: "9 KB" },
  { name: "site-photos.zip", size: "48.2 MB" },
];

export function TrashDemo() {
  const [runs, setRuns] = useState<Record<string, number>>({});
  const [gone, setGone] = useState<string[]>([]);
  const goneRef = useRef<string[]>([]);
  const [status, setStatus] = useState("");
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const restore = useRef<HTMLButtonElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const remove = (name: string) => {
    if (runs[name] && !gone.includes(name)) return;
    setRuns((r) => ({ ...r, [name]: (r[name] ?? 0) + 1 }));
    const wait = reducedMotion() ? 0 : 900;
    timers.current.push(
      setTimeout(() => {
        const next = [...goneRef.current, name];
        goneRef.current = next;
        const nextFile = FILES.find((f) => !next.includes(f.name));
        (nextFile ? buttons.current[nextFile.name] : restore.current)?.focus();
        setGone(next);
        setStatus(`Moved ${name} to the bin`);
      }, wait),
    );
  };

  return (
    <Frame
      title="Shared drive"
      actions={
        <Button
          ref={restore}
          variant="outline"
          size="sm"
          disabled={gone.length === 0}
          onClick={() => {
            goneRef.current = [];
            setGone([]);
            setRuns({});
            setStatus("Restored all files");
          }}
        >
          Restore all
        </Button>
      }
    >
      <ul className="grid p-2">
        {FILES.map((f) => {
          const out = gone.includes(f.name);
          return (
            <li
              key={f.name}
              inert={out}
              className="grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none"
              style={{ gridTemplateRows: out ? "0fr" : "1fr", opacity: out ? 0 : 1 }}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="flex min-w-0 items-center gap-3 rounded-lg py-1.5 pr-1 pl-3">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{f.name}</span>
                    <span className="block text-xs text-muted-foreground">{f.size}</span>
                  </span>
                  <button
                    ref={(el) => {
                      buttons.current[f.name] = el;
                    }}
                    type="button"
                    className={`${iconBtn} pt-1 hover:text-destructive`}
                    aria-label={`Delete ${f.name}`}
                    onClick={() => remove(f.name)}
                  >
                    <TrashIcon run={runs[f.name] ?? 0} size={22} />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
        {gone.length === FILES.length && (
          <li className="dmo-fade-up px-3 py-6 text-center text-sm text-muted-foreground">
            The drive is empty.
          </li>
        )}
      </ul>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </Frame>
  );
}

/* ---------------------------------------------------------------- download */

export function DownloadDemo() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const start = () => {
    if (state === "done") {
      setState("idle");
      setProgress(0);
      return;
    }
    if (state === "busy") return;
    setState("busy");
    setProgress(0);
    let p = 0;
    let step = 0;
    timer.current = setInterval(() => {
      step++;
      p = Math.min(1, p + (step % 3 === 0 ? 0.03 : 0.085));
      setProgress(p);
      if (p >= 1) {
        clearInterval(timer.current);
        setState("done");
      }
    }, 180);
  };
  const pct = Math.round(progress * 100);
  return (
    <Frame
      title="Downloads"
      className="[--icon-ok:oklch(0.58_0.15_150)] dark:[--icon-ok:oklch(0.74_0.15_150)]"
    >
      <div className="grid gap-4 p-5">
        <div className="flex min-w-0 flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1 basis-48">
            <p className="truncate font-semibold">field-recordings-vol2.zip</p>
            <p className="text-sm text-muted-foreground">
              248 MB · 36 tracks ·{" "}
              {state === "busy" ? `${pct}%` : state === "done" ? "saved to Downloads" : "ready"}
            </p>
          </div>
          <Button
            variant={state === "done" ? "outline" : "default"}
            className="min-w-36 gap-2"
            aria-disabled={state === "busy"}
            onClick={start}
          >
            <DownloadIcon state={state} progress={progress} size={20} className="size-5" />
            <span className="tabular-nums">
              {state === "busy"
                ? `Downloading ${pct}%`
                : state === "done"
                  ? "Download again"
                  : "Download"}
            </span>
          </Button>
        </div>
        <div
          role="progressbar"
          aria-label="Download progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full origin-left rounded-full bg-primary transition-transform duration-200 ease-out"
            style={{ transform: `scaleX(${progress.toFixed(3)})` }}
          />
        </div>
        <p className="sr-only" aria-live="polite">
          {state === "done" ? "Download finished" : ""}
        </p>
      </div>
    </Frame>
  );
}

/* ---------------------------------------------------------------- eye */

export function EyeDemo() {
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState("lantern-orchard-58");
  const [joined, setJoined] = useState(false);
  const id = useId();
  return (
    <Frame title="Join a network">
      <form
        className="grid gap-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          setJoined(true);
        }}
      >
        <div>
          <p className="font-semibold">Studio guest Wi-Fi</p>
          <p className="text-sm text-muted-foreground">Secured · WPA3</p>
        </div>
        <div className="grid gap-1.5">
          <label htmlFor={id} className="text-sm font-medium">
            Network password
          </label>
          <div className="flex min-w-0 items-center rounded-xl border bg-background pr-1 focus-within:ring-2 focus-within:ring-ring">
            <input
              id={id}
              type={visible ? "text" : "password"}
              value={value}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => {
                setValue(e.target.value);
                setJoined(false);
              }}
              className="h-11 min-w-0 flex-1 bg-transparent px-3 font-mono text-sm outline-none"
            />
            <button
              type="button"
              className={`${iconBtn} text-muted-foreground hover:text-foreground`}
              aria-pressed={visible}
              aria-controls={id}
              aria-label="Show password"
              onClick={() => setVisible((v) => !v)}
            >
              <EyeIcon visible={visible} />
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">Join</Button>
          <span className="text-sm text-muted-foreground" aria-live="polite">
            {joined ? "Connected to Studio guest Wi-Fi" : ""}
          </span>
        </div>
      </form>
    </Frame>
  );
}

/* ---------------------------------------------------------------- tab bar */

const TABS: IconTabBarItem[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "explore", label: "Explore", icon: "explore" },
  { id: "saved", label: "Saved", icon: "saved" },
  { id: "profile", label: "Profile", icon: "profile" },
];
const SCREENS: Record<string, { title: string; rows: [string, string][] }> = {
  home: {
    title: "Good evening",
    rows: [
      ["Pottery for beginners", "Tonight · 19:00"],
      ["Open studio", "Saturday · 10:00"],
      ["Glaze lab", "Sunday · 14:30"],
    ],
  },
  explore: {
    title: "Near you",
    rows: [
      ["Kiln Street Ceramics", "0.4 km · open now"],
      ["The Wheel Room", "1.2 km · closes 21:00"],
      ["Clay & Co. Warehouse", "2.8 km · open now"],
    ],
  },
  saved: {
    title: "Saved",
    rows: [
      ["Raku firing weekend", "12–13 April"],
      ["Speckled stoneware mug", "Workshop · 2 h"],
    ],
  },
  profile: {
    title: "Rhea Castellanos",
    rows: [
      ["Classes taken", "14"],
      ["Membership", "Studio, renews 2 May"],
      ["Clay credit", "6 kg"],
    ],
  },
};

export function TabBarDemo() {
  const [tab, setTab] = useState("home");
  const id = useId();
  const screen = SCREENS[tab];
  return (
    <div className="mx-auto w-full max-w-[22rem] rounded-[2.2rem] border bg-card p-2.5 shadow-sm">
      <DemoStyle />
      <div className="relative h-[28rem] overflow-hidden rounded-[1.8rem] bg-muted/60">
        <div
          key={tab}
          id={id}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${tab}`}
          className="dmo-fade-up grid content-start gap-3 p-5 pb-28"
        >
          <p className="font-heading text-2xl font-bold">{screen.title}</p>
          {screen.rows.map(([a, b]) => (
            <div key={a} className="rounded-2xl bg-card px-4 py-3 shadow-sm">
              <p className="truncate text-sm font-semibold">{a}</p>
              <p className="truncate text-xs text-muted-foreground">{b}</p>
            </div>
          ))}
        </div>
        <div className="absolute inset-x-3 bottom-3">
          <IconTabBar
            tabs={TABS}
            value={tab}
            onValueChange={setTab}
            panelId={id}
            label="Sections"
            className="dark:[--tab-bar-bg:oklch(0.32_0.01_260)]"
          />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- hover grid */

export function HoverGridDemo() {
  const [selected, setSelected] = useState<HoverIconName>("settings");
  const [replay, setReplay] = useState(0);
  const [play, setPlay] = useState(false);
  const info = HOVER_ICONS.find((i) => i.name === selected) ?? HOVER_ICONS[0];
  // biome-ignore lint/correctness/useExhaustiveDependencies: selected and replay are the triggers
  useEffect(() => {
    setPlay(false);
    const a = setTimeout(() => setPlay(true), 60);
    const b = setTimeout(() => setPlay(false), 1500);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [selected, replay]);
  return (
    <div className="grid w-full min-w-0 gap-4 md:grid-cols-[minmax(0,1fr)_15rem]">
      {/* biome-ignore lint/a11y/useSemanticElements: a plain grouping, no form fields */}
      <div
        role="group"
        aria-label="Icons"
        className="grid grid-cols-4 gap-1 rounded-2xl border bg-card p-2 shadow-sm sm:grid-cols-8 md:grid-cols-4 lg:grid-cols-8"
      >
        {HOVER_ICONS.map((i) => (
          <button
            key={i.name}
            type="button"
            aria-pressed={selected === i.name}
            className="dhg-host grid min-w-0 justify-items-center gap-1.5 rounded-xl px-1 py-3 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-muted aria-pressed:text-foreground"
            onClick={() => {
              setSelected(i.name);
              setReplay((r) => r + 1);
            }}
          >
            <HoverIcon name={i.name} />
            <span className="w-full truncate text-center text-[11px] font-medium">{i.label}</span>
          </button>
        ))}
      </div>
      <div className="grid content-start justify-items-center gap-3 rounded-2xl border bg-card p-5 text-center shadow-sm">
        <span
          className="dhg-host grid size-28 place-items-center rounded-2xl bg-muted/60 text-foreground"
          data-play={play}
        >
          <HoverIcon name={info.name} size={56} />
        </span>
        <div>
          <p className="font-semibold">{info.label}</p>
          <p className="text-sm text-muted-foreground">{info.move}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setReplay((r) => r + 1)}>
          Replay
        </Button>
      </div>
    </div>
  );
}
