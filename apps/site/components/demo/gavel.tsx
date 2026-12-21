"use client";

import {
  ArrowUpRight,
  Check,
  DollarSign,
  Heart,
  Minus,
  Plus,
  Timer,
  TrendingUp,
  X,
} from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Gavel: a lot page from an invented online auction house, Halden & Rook, mid-sale. White and
 * black; the only colour is the (drawn, invented) artwork. Time left ticks, rival paddles bid on
 * a timer, digits roll, other lots switch in with a crossfade, and Place a Bid opens a sheet with
 * increments.
 */

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const FAST = "cubic-bezier(0.3, 0, 0, 1)";

const CSS = `
@keyframes gavel-roll { from { transform: translateY(70%); opacity: 0; } }
.gavel-digit { display: inline-block; animation: gavel-roll 280ms ${EASE} both; }
@keyframes gavel-art { from { opacity: 0; transform: scale(1.035); } }
.gavel-art { animation: gavel-art 520ms ${EASE} both; }
@keyframes gavel-drift { from { transform: scale(1); } to { transform: scale(1.045) translate(-0.6%, 0.4%); } }
.gavel-drift { animation: gavel-drift 16s ease-in-out infinite alternate; transform-origin: 40% 60%; }
@keyframes gavel-pop { 0% { transform: scale(1); } 40% { transform: scale(1.3); } 100% { transform: scale(1); } }
.gavel-pop { animation: gavel-pop 280ms ${EASE} both; }
@keyframes gavel-row { from { opacity: 0; transform: translateY(-10px); } }
.gavel-row { animation: gavel-row 280ms ${EASE} both; }
@keyframes gavel-live { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
.gavel-live { animation: gavel-live 1.6s ease-in-out infinite; }
.gavel-fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 280ms ${EASE}; }
.gavel-fold[data-open="true"] { grid-template-rows: 1fr; }
@keyframes gavel-sheet { from { transform: translateY(105%); } }
.gavel-sheet { animation: gavel-sheet 420ms ${EASE} both; }
@keyframes gavel-dim { from { opacity: 0; } }
.gavel-dim { animation: gavel-dim 280ms ${FAST} both; }
.gavel-tile { transition: transform 140ms ${FAST}, box-shadow 140ms ${FAST}; }
.gavel-tile:hover { transform: translateY(-2px); }
@media (prefers-reduced-motion: reduce) {
  .gavel-digit, .gavel-art, .gavel-drift, .gavel-pop, .gavel-row, .gavel-live, .gavel-sheet, .gavel-dim { animation: none; }
  .gavel-fold, .gavel-tile { transition: none; }
}
`;

/* ------------------------------------------------------------------- art */

function Art({ id, className }: { id: number; className?: string }) {
  const common = { viewBox: "0 0 400 300", preserveAspectRatio: "xMidYMid slice" } as const;
  if (id === 0)
    return (
      <svg {...common} className={className} aria-hidden>
        <rect width="400" height="300" fill="#8E1550" />
        <path d="M-10 210 L160 -10 L260 -10 L60 310 L-10 310Z" fill="#5B2A86" />
        <circle cx="250" cy="170" r="112" fill="#E8322F" />
        <path d="M250 58 A112 112 0 0 1 250 282 A70 112 0 0 0 250 58Z" fill="#F2A0C4" />
        <circle cx="96" cy="78" r="34" fill="#FFD23F" />
        <polyline
          points="20,260 60,226 100,260 140,226 180,260 220,226 260,260 300,226 340,260 380,226"
          fill="none"
          stroke="#0B0B0C"
          strokeWidth="12"
          strokeLinejoin="round"
        />
        <rect x="318" y="26" width="58" height="58" rx="8" fill="#F7EDE2" />
        <circle cx="347" cy="55" r="15" fill="#5B2A86" />
        <circle cx="200" cy="120" r="9" fill="#F7EDE2" />
        <circle cx="226" cy="104" r="5" fill="#F7EDE2" />
      </svg>
    );
  if (id === 1)
    return (
      <svg {...common} className={className} aria-hidden>
        <rect width="400" height="300" fill="#6FA83A" />
        <path d="M0 190 C80 150 140 230 220 190 S340 150 400 180 L400 300 L0 300Z" fill="#2F5E2A" />
        <rect
          x="70"
          y="60"
          width="150"
          height="110"
          rx="10"
          fill="#F3E27A"
          transform="rotate(-8 145 115)"
        />
        <circle cx="285" cy="98" r="56" fill="#F28C38" />
        <circle cx="285" cy="98" r="22" fill="#F7EDE2" />
        <path d="M40 250 h320" stroke="#F7EDE2" strokeWidth="8" strokeDasharray="22 14" />
        <circle cx="130" cy="112" r="16" fill="#2F5E2A" />
        <path d="M330 210 l30 -40 l30 40z" fill="#F3E27A" />
      </svg>
    );
  if (id === 2)
    return (
      <svg {...common} className={className} aria-hidden>
        <rect width="400" height="300" fill="#ECE6EE" />
        <circle cx="140" cy="150" r="104" fill="#F2A3B5" />
        <path d="M230 300 V170 A70 70 0 0 1 370 170 V300Z" fill="#5B7FD6" />
        <path d="M262 300 V180 A38 38 0 0 1 338 180 V300Z" fill="#ECE6EE" />
        <path
          d="M30 40 h150 M30 58 h110 M30 76 h130"
          stroke="#2B2B33"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="330" cy="62" r="26" fill="#F6C445" />
        <circle cx="140" cy="150" r="30" fill="#2B2B33" />
      </svg>
    );
  return (
    <svg {...common} className={className} aria-hidden>
      <rect width="400" height="300" fill="#F06A2A" />
      <rect x="40" y="40" width="170" height="220" fill="#151515" />
      {[0, 1, 2].map((r) =>
        [0, 1].map((c) => (
          <circle key={`${r}-${c}`} cx={82 + c * 86} cy={86 + r * 64} r="24" fill="#F7EDE2" />
        )),
      )}
      <path d="M240 260 L330 60 L380 260Z" fill="#2E6FD6" />
      <circle cx="300" cy="200" r="22" fill="#F7EDE2" />
      <rect x="230" y="30" width="140" height="14" fill="#151515" />
    </svg>
  );
}

/* ------------------------------------------------------------------ data */

type Bid = { who: string; amount: number; t: number };

type Lot = {
  no: number;
  title: string;
  year: number;
  artist: string;
  est: [number, number];
  endsAt: number;
  medium: string;
  size: string;
  provenance: string;
  watchers: number;
  history: Bid[];
};

const LOTS: Lot[] = [
  {
    no: 38,
    title: "Seven Hours of Weather",
    year: 2014,
    artist: "Odile Marchetti",
    est: [180000, 240000],
    endsAt: 101529,
    medium: "Acrylic and screenprint on canvas",
    size: "152 × 122 cm",
    provenance: "Private collection, Antwerp; acquired from the artist's studio, 2015.",
    watchers: 214,
    history: [
      { who: "Paddle 214", amount: 212000, t: -48 },
      { who: "Phone · Lisbon", amount: 207000, t: -190 },
      { who: "Online · Oslo", amount: 200000, t: -410 },
    ],
  },
  {
    no: 39,
    title: "Green Room Picnic",
    year: 2011,
    artist: "Tomas Achterberg",
    est: [60000, 90000],
    endsAt: 101709,
    medium: "Oil on linen",
    size: "100 × 80 cm",
    provenance: "Galerie Vonk, Rotterdam; private collection since 2012.",
    watchers: 96,
    history: [
      { who: "Online · Ghent", amount: 71000, t: -75 },
      { who: "Paddle 87", amount: 68000, t: -260 },
    ],
  },
  {
    no: 40,
    title: "Pale Signal",
    year: 2019,
    artist: "Hana Ilić",
    est: [40000, 60000],
    endsAt: 101889,
    medium: "Gouache and pencil on paper",
    size: "70 × 56 cm",
    provenance: "Acquired directly from the artist; exhibited Zagreb, 2020.",
    watchers: 61,
    history: [{ who: "Paddle 301", amount: 38000, t: -130 }],
  },
  {
    no: 41,
    title: "Fieldwork No. 4",
    year: 2008,
    artist: "Ruben Okoro",
    est: [120000, 150000],
    endsAt: 102069,
    medium: "Enamel on aluminium",
    size: "120 × 120 cm",
    provenance: "Estate of a private collector, Lagos and London.",
    watchers: 133,
    history: [
      { who: "Phone · Accra", amount: 131000, t: -22 },
      { who: "Online · Lyon", amount: 126000, t: -300 },
    ],
  },
];

const RIVALS = ["Paddle 87", "Online · Oslo", "Phone · Lisbon", "Paddle 412", "Online · Turin"];
const STEP = (n: number) => (n < 100000 ? 2000 : 5000);
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

const left = (s: number) => {
  const t = Math.max(0, s);
  const d = Math.floor(t / 86400);
  const h = Math.floor((t % 86400) / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = t % 60;
  return `${d}d ${h}h ${m}m ${String(sec).padStart(2, "0")}s`;
};

const ago = (t: number, now: number) => {
  const s = Math.max(0, now - t);
  if (s < 60) return `${s}s ago`;
  return `${Math.floor(s / 60)}m ago`;
};

function Roll({ text }: { text: string }) {
  return (
    <span className="inline-flex overflow-hidden tabular-nums">
      <span className="sr-only">{text}</span>
      {text.split("").map((ch, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: a digit's place is its identity
          key={`${i}-${ch}`}
          aria-hidden
          className="gavel-digit"
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

/* ---------------------------------------------------------------- shell */

export function GavelShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const rootRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const [live, setLive] = useState(false);
  const [now, setNow] = useState(0);
  const [lot, setLot] = useState(0);
  const [history, setHistory] = useState(() => LOTS.map((l) => l.history));
  const [liked, setLiked] = useState<boolean[]>([false, true, false, false]);
  const [following, setFollowing] = useState(false);
  const [details, setDetails] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [offer, setOffer] = useState(0);
  const rival = useRef(0);

  const L = LOTS[lot];
  const bids = history[lot];
  const current = bids[0].amount;
  const mine = bids[0].who === "You";
  const step = STEP(current);

  useEffect(() => {
    setLive(rootRef.current?.closest("[data-still]") == null);
  }, []);

  // the sale clock
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setNow((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [live]);

  // rival paddles, paused while you are bidding
  const lotRef = useRef(lot);
  lotRef.current = lot;
  const historyRef = useRef(history);
  historyRef.current = history;
  const nowRef = useRef(now);
  nowRef.current = now;
  useEffect(() => {
    if (!live || sheet) return;
    const t = setInterval(() => {
      const i = lotRef.current;
      const who = RIVALS[rival.current % RIVALS.length];
      rival.current += 1;
      if (historyRef.current[i][0].who === "You") notify(`Outbid on Lot ${LOTS[i].no} by ${who}`);
      setHistory((h) => {
        const top = h[i][0];
        const next = [...h];
        next[i] = [
          { who, amount: top.amount + STEP(top.amount), t: nowRef.current },
          ...h[i],
        ].slice(0, 6);
        return next;
      });
    }, 7500);
    return () => clearInterval(t);
  }, [live, sheet, notify]);

  // sheet: focus and Escape
  useEffect(() => {
    if (!sheet) return;
    confirmRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheet(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  const openSheet = () => {
    setOffer(current + step);
    setSheet(true);
  };

  const confirm = () => {
    const amount = Math.max(offer, current + step);
    setHistory((h) => {
      const next = [...h];
      next[lot] = [{ who: "You", amount, t: now }, ...h[lot]].slice(0, 6);
      return next;
    });
    setSheet(false);
    notify(`Bid placed: ${usd(amount)} on Lot ${L.no}`);
  };

  const switchLot = (i: number) => {
    if (i === lot) return;
    setLot(i);
    setDetails(false);
  };

  const facts = [
    { icon: TrendingUp, label: "Estimated value", value: `${usd(L.est[0])}–${usd(L.est[1])}` },
    { icon: DollarSign, label: "Current bid", value: null },
    { icon: Timer, label: "Time left", value: left(L.endsAt - now) },
  ];

  return (
    <div ref={rootRef} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="gavel-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <header className="drape-enter flex items-center justify-between border-b border-border px-4 py-3 @3xl:px-10">
          <span className="text-[15px] font-extrabold tracking-[-0.02em] italic">
            Halden & Rook
          </span>
          <span className="flex items-center gap-2 text-[12px] font-semibold">
            <span className="gavel-live size-2 rounded-full bg-[#D92B4B]" aria-hidden />
            Evening sale · live
            <span className="hidden font-mono text-[11px] font-medium text-muted-foreground @xl:inline">
              Lot {L.no} of 41
            </span>
          </span>
        </header>

        <div className="mx-auto grid max-w-[70rem] gap-5 px-4 pt-4 pb-6 @3xl:grid-cols-[1.1fr_1fr] @3xl:gap-10 @3xl:px-10 @3xl:pt-7">
          {/* artwork + other lots */}
          <div className="drape-enter min-w-0" style={at(1)}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-secondary">
              <div key={lot} className="gavel-art absolute inset-0">
                <Art id={lot} className="gavel-drift size-full" />
              </div>
              <span className="absolute top-3 left-3 rounded-[6px] border-[1.5px] border-[#0B0B0C] bg-white px-2 py-0.5 text-[11px] font-bold text-[#0B0B0C]">
                Lot {L.no}
              </span>
            </div>
            <p className="mt-5 mb-2.5 text-[13px] font-semibold">More from this sale</p>
            <ul className="grid grid-cols-4 gap-2 @xl:gap-3">
              {LOTS.map((l, i) => (
                <li key={l.no}>
                  <button
                    type="button"
                    onClick={() => switchLot(i)}
                    aria-pressed={i === lot}
                    aria-label={`Lot ${l.no}: ${l.title}, ${l.artist}`}
                    className={cn(
                      "gavel-tile relative block aspect-[4/3] w-full overflow-hidden rounded-[12px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                      i === lot
                        ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                        : "",
                    )}
                  >
                    <Art id={i} className="size-full" />
                    <span className="absolute top-1.5 left-1.5 rounded-[5px] border-[1.5px] border-[#0B0B0C] bg-white px-1.5 text-[10px] leading-[16px] font-bold text-[#0B0B0C]">
                      Lot {l.no}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* facts */}
          <div className="flex min-w-0 flex-col">
            <div key={lot} className="contents">
              <h2
                className="drape-enter font-heading text-[26px] leading-[1.02] font-extrabold tracking-[-0.025em] italic @3xl:text-[34px]"
                style={at(2)}
              >
                {L.title}, {L.year}
              </h2>
              <div className="drape-enter mt-3.5 flex items-center gap-2" style={at(3)}>
                <button
                  type="button"
                  aria-pressed={following}
                  onClick={() => {
                    setFollowing((f) => !f);
                    notify(following ? `Unfollowed ${L.artist}` : `Following ${L.artist}`);
                  }}
                  className="drape-press flex h-[30px] items-center gap-1.5 rounded-full border-[1.5px] border-foreground pr-3 pl-1 text-[13px] font-semibold hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <span className="grid size-[22px] place-items-center rounded-full bg-foreground text-[9px] font-bold text-background">
                    {following ? (
                      <Check className="size-3" />
                    ) : (
                      L.artist
                        .split(" ")
                        .map((p) => p[0])
                        .join("")
                    )}
                  </span>
                  {L.artist}
                </button>
                <button
                  type="button"
                  aria-pressed={liked[lot]}
                  aria-label={liked[lot] ? "Remove from saved lots" : "Save lot"}
                  onClick={() => {
                    setLiked((s) => s.map((v, i) => (i === lot ? !v : v)));
                    if (!liked[lot]) notify(`Lot ${L.no} saved. We'll remind you before it closes`);
                  }}
                  className="drape-press grid size-[34px] place-items-center rounded-full border-[1.5px] border-foreground hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <Heart
                    key={String(liked[lot])}
                    className={cn(
                      "gavel-pop size-4",
                      liked[lot] && "fill-[#D92B4B] text-[#D92B4B]",
                    )}
                    strokeWidth={1.75}
                  />
                </button>
                <span className="ml-1 text-[12px] text-muted-foreground tabular-nums">
                  {L.watchers + (liked[lot] ? 1 : 0)} watching
                </span>
              </div>

              <dl className="drape-enter mt-5 border-t border-border" style={at(4)}>
                {facts.map((f) => (
                  <div
                    key={f.label}
                    className="flex h-11 items-center gap-2.5 border-b border-border"
                  >
                    <f.icon className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />
                    <dt className="text-[13px] font-semibold">{f.label}</dt>
                    <dd className="ml-auto text-[15px] font-medium tabular-nums">
                      {f.value ?? <Roll text={usd(current)} />}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="drape-enter" style={at(5)}>
                <button
                  type="button"
                  aria-expanded={details}
                  onClick={() => setDetails((d) => !d)}
                  className="mx-auto mt-3 flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-foreground"
                >
                  {details ? "Hide details" : "See details"}
                  <ArrowUpRight
                    className={cn(
                      "size-4 transition-transform duration-300",
                      details && "rotate-90",
                    )}
                    strokeWidth={1.75}
                  />
                </button>
                <div className="gavel-fold" data-open={details}>
                  <div className="overflow-hidden">
                    <dl className="grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 pt-2 pb-1 text-[12.5px]">
                      <dt className="text-muted-foreground">Medium</dt>
                      <dd>{L.medium}</dd>
                      <dt className="text-muted-foreground">Size</dt>
                      <dd className="tabular-nums">{L.size}</dd>
                      <dt className="text-muted-foreground">Provenance</dt>
                      <dd>{L.provenance}</dd>
                    </dl>
                  </div>
                </div>
              </div>

              <section className="drape-enter mt-4" style={at(6)} aria-label="Bid history">
                <div className="flex items-baseline justify-between">
                  <p className="text-[13px] font-semibold">Bids</p>
                  <p
                    key={String(mine)}
                    className="gavel-row text-[12px] font-semibold"
                    aria-live="polite"
                  >
                    {mine
                      ? "You're the highest bidder"
                      : `${bids.length} bids · next ${usd(current + step)}`}
                  </p>
                </div>
                <ol className="mt-2 flex flex-col gap-1">
                  {bids.slice(0, 3).map((b, i) => (
                    <li
                      key={`${b.who}-${b.amount}`}
                      className={cn(
                        "gavel-row flex h-8 items-center gap-3 rounded-[8px] px-3 text-[12.5px]",
                        i === 0 ? "bg-secondary font-semibold" : "text-muted-foreground",
                      )}
                    >
                      <span className="min-w-0 flex-1 truncate">{b.who}</span>
                      <span className="font-mono text-[11px] font-medium text-muted-foreground">
                        {ago(b.t, now)}
                      </span>
                      <span className="w-[5.5rem] text-right tabular-nums">{usd(b.amount)}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <div className="sticky bottom-3 z-10 mt-5 @3xl:static @3xl:mt-auto @3xl:pt-5">
              <button
                type="button"
                onClick={openSheet}
                className="drape-press drape-enter h-[52px] w-full rounded-full bg-primary text-[15px] font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground"
                style={at(7)}
              >
                {mine ? "Raise your bid" : "Place a Bid"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* bid sheet */}
      {sheet ? (
        <div className="absolute inset-0 z-20 flex items-end justify-center @3xl:justify-end @3xl:pr-10">
          <button
            type="button"
            aria-label="Close bid sheet"
            tabIndex={-1}
            onClick={() => setSheet(false)}
            className="gavel-dim absolute inset-0 bg-black/35"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Place a bid on Lot ${L.no}`}
            className="gavel-sheet relative w-full max-w-[27rem] rounded-t-[24px] border-t-[1.5px] border-foreground bg-background px-5 pt-5 pb-5 @3xl:max-w-[30rem]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] text-muted-foreground">Lot {L.no}</p>
                <p className="mt-0.5 text-[19px] leading-tight font-extrabold italic">{L.title}</p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSheet(false)}
                className="grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] border-foreground hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-4 text-[12.5px] text-muted-foreground">
              Current bid{" "}
              <span className="font-semibold text-foreground tabular-nums">{usd(current)}</span> ·
              increments of {usd(step)}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[1, 2, 4].map((k) => {
                const v = current + step * k;
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={offer === v}
                    onClick={() => setOffer(v)}
                    className={cn(
                      "drape-press h-9 rounded-full border-[1.5px] text-[12.5px] font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                      offer === v
                        ? "border-foreground bg-foreground text-background"
                        : "border-foreground hover:bg-foreground/5",
                    )}
                  >
                    +{usd(step * k)}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                aria-label={`Lower by ${usd(step)}`}
                disabled={offer <= current + step}
                onClick={() => setOffer((o) => Math.max(current + step, o - step))}
                className="drape-press grid size-11 place-items-center rounded-full border-[1.5px] border-foreground hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-foreground disabled:opacity-30"
              >
                <Minus className="size-4" />
              </button>
              <div className="text-center">
                <p className="text-[11px] font-semibold text-muted-foreground">Your bid</p>
                <p className="text-[28px] leading-tight font-extrabold tracking-[-0.02em] italic">
                  <Roll text={usd(Math.max(offer, current + step))} />
                </p>
              </div>
              <button
                type="button"
                aria-label={`Raise by ${usd(step)}`}
                onClick={() => setOffer((o) => Math.max(o, current + step) + step)}
                className="drape-press grid size-11 place-items-center rounded-full border-[1.5px] border-foreground hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-foreground"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <button
              ref={confirmRef}
              type="button"
              onClick={confirm}
              className="drape-press mt-5 h-[52px] w-full rounded-full bg-primary text-[15px] font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground"
            >
              Confirm {usd(Math.max(offer, current + step))}
            </button>
            <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
              Buyer's premium of 25% applies. Bids are binding.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
