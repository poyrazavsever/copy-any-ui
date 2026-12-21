"use client";

import { Check, ChevronDown, Copy, FileUp, Info, Loader2, Minus, Play, Plus } from "lucide-react";
import { useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Relay: the playground of an invented document-parsing API, Inkwell Parse. Near-black console,
 * one magenta-to-violet glow behind the input panel ("use your own file" OR "pick a sample"),
 * green-checkbox options with their parameters, and a response pane where Send runs a progress
 * line and the JSON prints line by line with foldable nodes.
 */

const EASE = "cubic-bezier(0.2, 0, 0, 1)";
const SLOW = "cubic-bezier(0.3, 0, 0, 1)";

const CSS = `
.relay-glow {
  background:
    radial-gradient(90% 120% at 18% 0%, #7A1E6B 0%, rgba(122,30,107,0) 62%),
    radial-gradient(80% 120% at 90% 100%, #2A0F4A 0%, rgba(42,15,74,0) 70%),
    #141017;
  background-size: 140% 140%, 140% 140%, auto;
  animation: relay-drift 18s ease-in-out infinite alternate;
}
@keyframes relay-drift { from { background-position: 0% 0%, 100% 100%, 0 0; } to { background-position: 30% 20%, 70% 80%, 0 0; } }
.relay-bar { transition: transform 220ms ${EASE}; }
.relay-under { transform-origin: left; transition: transform 220ms ${EASE}; }
@keyframes relay-check { 0% { transform: scale(0.4); } 70% { transform: scale(1.15); } 100% { transform: scale(1); } }
.relay-check { animation: relay-check 220ms ${EASE} both; }
@keyframes relay-line { from { opacity: 0; transform: translateX(-4px); } }
.relay-line { animation: relay-line 120ms ${EASE} both; }
@keyframes relay-run { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.relay-run { transform-origin: left; animation: relay-run 1100ms ${SLOW} both; }
@keyframes relay-caret { 50% { opacity: 0; } }
.relay-caret { animation: relay-caret 1s steps(1) infinite; }
.relay-tip { opacity: 0; transform: translateY(2px); transition: opacity 120ms ${EASE}, transform 120ms ${EASE}; pointer-events: none; }
.relay-info:hover .relay-tip, .relay-info:focus-visible .relay-tip { opacity: 1; transform: none; }
@keyframes relay-fade { from { opacity: 0; } }
.relay-fade { animation: relay-fade 220ms ${EASE} both; }
@media (prefers-reduced-motion: reduce) {
  .relay-glow, .relay-check, .relay-line, .relay-run, .relay-caret, .relay-fade { animation: none; }
  .relay-bar, .relay-under, .relay-tip { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

type Sample = {
  id: string;
  kind: string;
  desc: string;
  file: string;
  pages: number;
  size: string;
  type: string;
  fields: Record<string, Json>;
  pii: string[];
  items: Array<{ description: string; qty: number; amount: number }> | null;
  tables: number;
  text: string[];
};

const SAMPLES: Sample[] = [
  {
    id: "invoice",
    kind: "Invoice",
    desc: "line items, totals, tax",
    file: "harbour-supply-inv-2291.pdf",
    pages: 2,
    size: "184 KB",
    type: "invoice",
    fields: {
      vendor: "Harbour Supply Co.",
      invoice_no: "INV-2291",
      issued: "2026-11-30",
      due: "2026-12-30",
      contact: "accounts@harbour-supply.example",
      total: 4812.5,
      currency: "EUR",
    },
    pii: ["contact"],
    items: [
      { description: "Mooring rope, 12 mm × 50 m", qty: 4, amount: 386 },
      { description: "Galvanised shackles, box of 20", qty: 6, amount: 1140 },
      { description: "Fender, cylindrical, 80 cm", qty: 12, amount: 2520 },
    ],
    tables: 1,
    text: [
      "HARBOUR SUPPLY CO.          INVOICE INV-2291",
      "Issued 30 Nov 2026          Due 30 Dec 2026",
      "Mooring rope, 12 mm x 50 m      4     386.00",
      "Galvanised shackles, box/20     6   1,140.00",
      "Fender, cylindrical, 80 cm     12   2,520.00",
      "VAT 19%                             766.50",
      "TOTAL DUE                     EUR 4,812.50",
    ],
  },
  {
    id: "receipt",
    kind: "Receipt",
    desc: "merchant, date, total",
    file: "cafe-ostra-receipt.jpg",
    pages: 1,
    size: "412 KB",
    type: "receipt",
    fields: {
      merchant: "Café Ostra",
      date: "2026-12-18",
      card_last4: "4417",
      total: 23.8,
      currency: "EUR",
    },
    pii: ["card_last4"],
    items: [
      { description: "Flat white", qty: 2, amount: 7.4 },
      { description: "Rye toast, butter", qty: 1, amount: 5.9 },
      { description: "Orange cake", qty: 2, amount: 10.5 },
    ],
    tables: 0,
    text: [
      "CAFE OSTRA · Kaiweg 14",
      "18.12.2026  09:41   Table 6",
      "2x Flat white              7.40",
      "1x Rye toast, butter       5.90",
      "2x Orange cake            10.50",
      "TOTAL EUR                 23.80",
      "Card **** 4417   approved",
    ],
  },
  {
    id: "contract",
    kind: "Contract",
    desc: "parties, dates, clauses",
    file: "studio-lease-2027.pdf",
    pages: 9,
    size: "1.2 MB",
    type: "contract",
    fields: {
      landlord: "Vesta Property Group",
      tenant: "Okafor & Lind Studio",
      starts: "2027-02-01",
      term_months: 24,
      notice_days: 90,
      rent_monthly: 3150,
    },
    pii: ["tenant"],
    items: null,
    tables: 2,
    text: [
      "COMMERCIAL LEASE AGREEMENT",
      "between Vesta Property Group (Landlord)",
      "and Okafor & Lind Studio (Tenant)",
      "1. Term. 24 months from 1 February 2027.",
      "2. Rent. EUR 3,150 per month, due on the 1st.",
      "7. Notice. Either party, 90 days in writing.",
    ],
  },
  {
    id: "form",
    kind: "Form",
    desc: "fields, checkboxes, signatures",
    file: "volunteer-signup-form.png",
    pages: 1,
    size: "690 KB",
    type: "form",
    fields: {
      full_name: "Mira Haddad",
      email: "mira.h@postbox.example",
      shifts: "Sat AM, Sun PM",
      first_aid: true,
      signed: true,
    },
    pii: ["full_name", "email"],
    items: null,
    tables: 0,
    text: [
      "RIVERSIDE CLEAN-UP · VOLUNTEER FORM",
      "Name: Mira Haddad",
      "Email: mira.h@postbox.example",
      "Shifts: [x] Sat AM  [ ] Sat PM  [x] Sun PM",
      "First aid trained: [x] yes",
      "Signature: (signed)",
    ],
  },
];

const OPTIONS = [
  {
    id: "tables",
    label: "Tables",
    param: "tables=true",
    help: "Return each table as rows and cells, keeping merged header cells intact.",
  },
  {
    id: "items",
    label: "Line items",
    param: "line_items=true",
    help: "Group invoice and receipt rows into description, quantity and amount.",
  },
  {
    id: "redact",
    label: "Redact personal data",
    param: "redact=pii",
    help: "Mask names, emails and card numbers before the response leaves our servers.",
  },
  {
    id: "confidence",
    label: "Confidence scores",
    param: "confidence=true",
    help: "Attach a score from 0 to 1 to the document and every line item.",
  },
] as const;

type OptionId = (typeof OPTIONS)[number]["id"];

const MODELS = { precise: "ledger-precise", fast: "ledger-fast" } as const;
const LANGS: Record<string, string> = {
  auto: "Auto",
  en: "English",
  de: "German",
  tr: "Turkish",
};

/* ------------------------------------------------------------- json view */

type Tok = { t: string; c: "k" | "s" | "n" | "b" | "p" };
type Line = { depth: number; toks: Tok[]; fold?: string; folded?: boolean; note?: string };

const lit = (v: Json): Tok =>
  typeof v === "string"
    ? { t: `"${v}"`, c: "s" }
    : typeof v === "number"
      ? { t: String(v), c: "n" }
      : { t: String(v), c: "b" };

function toLines(value: Json, collapsed: Set<string>): Line[] {
  const out: Line[] = [];
  const walk = (v: Json, key: string | null, depth: number, path: string, last: boolean) => {
    const head: Tok[] =
      key !== null
        ? [
            { t: `"${key}"`, c: "k" },
            { t: ": ", c: "p" },
          ]
        : [];
    const comma = last ? "" : ",";
    if (v !== null && typeof v === "object") {
      const arr = Array.isArray(v);
      const entries: Array<[string, Json]> = arr
        ? v.map((x, i) => [String(i), x] as [string, Json])
        : Object.entries(v);
      const [o, c] = arr ? ["[", "]"] : ["{", "}"];
      if (collapsed.has(path)) {
        out.push({
          depth,
          toks: [...head, { t: `${o}${c}${comma}`, c: "p" }],
          fold: path,
          folded: true,
          note: `${entries.length} ${arr ? "items" : "keys"}`,
        });
        return;
      }
      out.push({ depth, toks: [...head, { t: o, c: "p" }], fold: path });
      entries.forEach(([k, x], i) => {
        walk(x, arr ? null : k, depth + 1, `${path}.${k}`, i === entries.length - 1);
      });
      out.push({ depth, toks: [{ t: c + comma, c: "p" }] });
    } else out.push({ depth, toks: [...head, lit(v), { t: comma, c: "p" }] });
  };
  walk(value, null, 0, "$", true);
  return out;
}

const TOK: Record<Tok["c"], string> = {
  k: "text-foreground",
  s: "text-muted-foreground",
  n: "text-[#0A7A6C] dark:text-[#13E0C5]",
  b: "text-[#B5246A] dark:text-[#F0378A]",
  p: "text-foreground/60",
};

/* ---------------------------------------------------------------- shell */

type Phase = "stale" | "running" | "typing" | "done";
type Tab = "json" | "text" | "headers";

export function RelayShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const rootRef = useRef<HTMLDivElement>(null);
  const urlId = useId();
  const [selected, setSelected] = useState(0);
  const [upload, setUpload] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState(false);
  const [opts, setOpts] = useState<Record<OptionId, boolean>>({
    tables: true,
    items: true,
    redact: false,
    confidence: true,
  });
  const [model, setModel] = useState<keyof typeof MODELS>("precise");
  const [lang, setLang] = useState("auto");
  const [format, setFormat] = useState("auto");
  const [leftTab, setLeftTab] = useState<"features" | "request">("features");
  const [tab, setTab] = useState<Tab>("json");
  const [phase, setPhase] = useState<Phase>("done");
  const [shown, setShown] = useState(Number.POSITIVE_INFINITY);
  const [run, setRun] = useState(0);
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set(["$.metadata"]));
  const [copied, setCopied] = useState(false);
  // what the response was made from (Send snapshots the request)
  const [sent, setSent] = useState({
    selected: 0,
    upload: null as string | null,
    opts,
    model,
    lang,
  });

  const sample = SAMPLES[sent.selected];
  const file = sent.upload ?? sample.file;
  const seconds = (sample.pages * (sent.model === "precise" ? 1.1 : 0.45) + 0.3).toFixed(1);
  const detected = sent.lang === "auto" ? "en (English)" : `${sent.lang} (${LANGS[sent.lang]})`;

  const response = useMemo<Json>(() => {
    const o = sent.opts;
    const fields: Record<string, Json> = {};
    for (const [k, v] of Object.entries(sample.fields)) {
      fields[k] = o.redact && sample.pii.includes(k) ? "[redacted]" : v;
    }
    const doc: Record<string, Json> = { type: sample.type, language: detected.slice(0, 2) };
    if (o.confidence) doc.confidence = sent.model === "precise" ? 0.982 : 0.941;
    const body: Record<string, Json> = {
      metadata: {
        request_id: `req_8f2c41d${run % 10}`,
        model: MODELS[sent.model],
        file,
        pages: sample.pages,
      },
      document: doc,
      fields,
    };
    if (o.items && sample.items) {
      body.line_items = sample.items.map((it, i) =>
        o.confidence ? { ...it, confidence: [0.99, 0.97, 0.94][i] ?? 0.9 } : { ...it },
      );
    }
    if (o.tables) body.tables = { count: sample.tables };
    return body;
  }, [sent, sample, file, detected, run]);

  const lines = useMemo(() => toLines(response, collapsed), [response, collapsed]);

  // Send: progress line, then the JSON prints line by line
  useEffect(() => {
    if (phase === "running") {
      const t = setTimeout(() => {
        setShown(0);
        setPhase("typing");
      }, 1100);
      return () => clearTimeout(t);
    }
    if (phase === "typing") {
      const t = setInterval(() => {
        setShown((n) => n + 1);
      }, 45);
      return () => clearInterval(t);
    }
  }, [phase]);

  useEffect(() => {
    if (phase === "typing" && shown >= lines.length) {
      setShown(Number.POSITIVE_INFINITY);
      setPhase("done");
    }
  }, [phase, shown, lines.length]);

  const send = () => {
    if (phase === "running" || phase === "typing") return;
    setSent({ selected, upload, opts, model, lang });
    setRun((r) => r + 1);
    setCopied(false);
    setTab("json");
    const still = rootRef.current?.closest("[data-still]") != null;
    if (still) {
      setPhase("done");
      return;
    }
    setPhase("running");
  };
  const sendRef = useRef(send);
  sendRef.current = send;

  // Ctrl/Cmd + Enter sends from anywhere in the playground
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        sendRef.current();
      }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, []);

  const pick = (i: number) => {
    setSelected(i);
    setUpload(null);
    if (phase === "done") setPhase("stale");
  };

  const toggleFold = (path: string) =>
    setCollapsed((s) => {
      const next = new Set(s);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });

  const copy = () => {
    navigator.clipboard?.writeText(JSON.stringify(response, null, 2)).catch(() => {});
    setCopied(true);
    notify(`Copied ${lines.length} lines of JSON`);
  };

  const busy = phase === "running" || phase === "typing";
  const reqFile = upload ?? SAMPLES[selected].file;

  const curl = [
    "curl -X POST \\",
    "  https://parse.inkwell.example/v1/parse \\",
    '  -H "Authorization: Token $INKWELL_KEY" \\',
    `  -F file=@${reqFile} \\`,
    `  -F model=${MODELS[model]} \\`,
    `  -F language=${lang} \\`,
    ...OPTIONS.filter((o) => opts[o.id]).map((o) => `  -F ${o.param} \\`),
    `  -F format=${format}`,
  ];

  const headers: Array<[string, string]> = [
    ["status", "200 OK"],
    ["content-type", "application/json; charset=utf-8"],
    ["x-request-id", `req_8f2c41d${run % 10}`],
    ["x-processing-ms", String(Math.round(Number(seconds) * 1000))],
    ["x-credits-used", String(sample.pages * (sent.model === "precise" ? 2 : 1))],
    ["ratelimit-remaining", String(118 - run)],
  ];

  const tabBtn = (active: boolean) =>
    cn(
      "relative h-9 text-[11px] font-bold tracking-[0.06em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F0378A]",
      active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
    );

  return (
    <div ref={rootRef} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="relay-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="flex h-full flex-col overflow-y-auto @3xl:overflow-hidden"
        style={{ scrollbarWidth: "thin" }}
      >
        {/* top bar */}
        <header className="drape-enter flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 border-b border-border px-4 py-2.5 @3xl:h-12 @3xl:flex-nowrap @3xl:py-0">
          <div className="flex items-center gap-2">
            <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
              <rect x="2" y="3" width="16" height="3.2" rx="1" fill="#F0378A" />
              <rect x="2" y="8.4" width="11" height="3.2" rx="1" fill="#B23BD0" />
              <rect x="2" y="13.8" width="6" height="3.2" rx="1" fill="#6F3BE0" />
            </svg>
            <span className="text-[14px] font-semibold tracking-[-0.01em]">Inkwell</span>
            <span className="bg-gradient-to-r from-[#D0216F] to-[#7B3BDB] bg-clip-text text-[14px] font-semibold text-transparent dark:from-[#F0378A] dark:to-[#A15CFF]">
              Parse Playground
            </span>
          </div>
          <div className="order-last flex w-full flex-wrap gap-x-4 gap-y-1 text-[11.5px] @3xl:order-none @3xl:w-auto">
            {(
              [
                ["Format", format, setFormat, { auto: "Auto", pdf: "PDF", image: "Image" }],
                ["Language", lang, setLang, LANGS],
                [
                  "Model",
                  model,
                  (v: string) => setModel(v as keyof typeof MODELS),
                  { precise: "Ledger · Precise", fast: "Ledger · Fast" },
                ],
              ] as const
            ).map(([label, value, set, choices]) => (
              <label key={label} className="relative flex items-center gap-1">
                <span className="text-muted-foreground">{label}:</span>
                <select
                  value={value}
                  onChange={(e) => set(e.target.value)}
                  className="cursor-pointer appearance-none rounded-[4px] bg-transparent py-1 pr-4 pl-0.5 font-medium text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-[#F0378A]"
                >
                  {Object.entries(choices).map(([k, v]) => (
                    <option key={k} value={k} className="bg-card text-foreground">
                      {v}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-0 size-3 text-muted-foreground" />
              </label>
            ))}
          </div>
          <nav className="ml-auto flex items-center gap-4 text-[11.5px]" aria-label="Account">
            <button
              type="button"
              onClick={() => notify("Opening the /v1/parse reference")}
              className="hidden rounded-[4px] text-foreground/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0378A] @2xl:inline"
            >
              Docs
            </button>
            <button
              type="button"
              onClick={() => notify("Opening your keys and usage")}
              className="hidden rounded-[4px] text-foreground/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0378A] @2xl:inline"
            >
              Console
            </button>
            <span className="font-mono text-[11px] text-muted-foreground">
              Credit:{" "}
              <span className="text-foreground tabular-nums">${(142 - run * 0.06).toFixed(2)}</span>
            </span>
          </nav>
        </header>

        <div className="flex flex-col gap-3 p-3 @3xl:min-h-0 @3xl:flex-1 @3xl:p-4">
          {/* glow input panel: own file OR a sample */}
          <section
            className="relay-glow drape-enter grid shrink-0 gap-4 rounded-[6px] border border-white/10 p-4 text-[#F2F2F5] @3xl:grid-cols-[1fr_auto_1.15fr] @3xl:gap-6 @3xl:px-6"
            style={at(1)}
            aria-label="Choose a document"
          >
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold">Use your own file</h2>
              <button
                type="button"
                onClick={() => {
                  setUpload("site-survey-scan-0193.pdf");
                  if (phase === "done") setPhase("stale");
                  notify("site-survey-scan-0193.pdf attached, 3 pages");
                }}
                className="drape-press mt-3 inline-flex h-[34px] items-center gap-2 rounded-[4px] bg-[#13E0C5] px-3.5 text-[12px] font-semibold text-[#062420] hover:bg-[#3DEBD4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#13E0C5]"
              >
                <FileUp className="size-4" /> Upload file
              </button>
              <p className="mt-2 text-[11px] text-[#B9B6C2]">
                {upload ? (
                  <span
                    key={upload}
                    className="relay-fade inline-flex items-center gap-1 font-mono text-[#13E0C5]"
                  >
                    <Check className="size-3" /> {upload}
                  </span>
                ) : (
                  "PDF, PNG, JPG or TIFF, up to 60 pages and 40 MB."
                )}
              </p>
              <form
                className="mt-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const ok = /^https:\/\/\S+\.\S+/.test(url.trim());
                  setUrlError(!ok);
                  if (ok) {
                    const name = url.trim().split("/").pop() || "remote-document.pdf";
                    setUpload(name);
                    if (phase === "done") setPhase("stale");
                    notify(`Fetching ${name} from URL`);
                  }
                }}
              >
                <label htmlFor={urlId} className="text-[11px] text-[#B9B6C2]">
                  Document URL
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    id={urlId}
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      setUrlError(false);
                    }}
                    placeholder="https://files.example/scan.pdf"
                    aria-invalid={urlError}
                    className={cn(
                      "h-8 min-w-0 flex-1 rounded-[4px] border bg-[#0E0E12] px-2.5 font-mono text-[11.5px] text-[#F2F2F5] placeholder:text-[#77737F] focus-visible:outline-2 focus-visible:outline-[#13E0C5]",
                      urlError ? "border-[#FF6B6B]" : "border-white/15",
                    )}
                  />
                  <button
                    type="submit"
                    className="drape-press h-8 shrink-0 rounded-[4px] border border-white/20 bg-white/5 px-3 text-[11.5px] font-semibold text-[#F2F2F5] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#13E0C5]"
                  >
                    Use this URL
                  </button>
                </div>
                {urlError ? (
                  <p className="relay-fade mt-1 text-[11px] text-[#FF8A8A]" role="alert">
                    Use a full https:// link to a file.
                  </p>
                ) : null}
              </form>
            </div>

            <div
              className="flex items-center gap-3 text-[10.5px] font-semibold text-[#B9B6C2] @3xl:flex-col"
              aria-hidden
            >
              <span className="h-px flex-1 bg-white/15 @3xl:h-auto @3xl:w-px" />
              OR
              <span className="h-px flex-1 bg-white/15 @3xl:h-auto @3xl:w-px" />
            </div>

            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold">Pick a sample file</h2>
              <ul className="relative mt-3 flex flex-col gap-1.5" aria-label="Samples">
                <span
                  aria-hidden
                  className="relay-bar absolute top-0 left-0 h-[30px] w-[3px] rounded-[2px] bg-[#F0378A]"
                  style={{
                    transform: `translateY(${selected * 36}px)`,
                    opacity: upload ? 0 : 1,
                  }}
                />
                {SAMPLES.map((s, i) => {
                  const on = !upload && i === selected;
                  return (
                    <li key={s.id} className="flex h-[30px] items-stretch gap-1">
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => pick(i)}
                        className={cn(
                          "flex min-w-0 flex-1 items-center gap-1.5 rounded-[4px] pr-2 pl-3.5 text-left text-[11.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F0378A]",
                          on ? "bg-white/[0.14]" : "bg-black/35 hover:bg-white/[0.08]",
                        )}
                      >
                        <span className="shrink-0 font-bold tracking-[0.04em] uppercase">
                          {s.kind}:
                        </span>
                        <span className="truncate text-[#D2CFDA]">{s.desc}</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`About the ${s.kind.toLowerCase()} sample: ${s.pages} pages, ${s.size}`}
                        className="relay-info relative grid w-7 shrink-0 place-items-center rounded-[4px] text-[#D2CFDA] hover:text-white focus-visible:outline-2 focus-visible:outline-[#F0378A]"
                      >
                        <Info className="size-3.5" />
                        <span className="relay-tip absolute top-full right-0 z-10 mt-1 rounded-[4px] border border-white/15 bg-[#0E0E12] px-2 py-1 font-mono text-[10.5px] whitespace-nowrap text-[#F2F2F5]">
                          {s.file} · {s.pages}p · {s.size}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* work area */}
          <div className="grid gap-3 @3xl:min-h-0 @3xl:flex-1 @3xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
            {/* options */}
            <section
              className="drape-enter flex min-h-0 flex-col rounded-[6px] border border-border bg-card"
              style={at(2)}
              aria-label="Request options"
            >
              <div className="flex shrink-0 items-center gap-5 border-b border-border px-4">
                <div className="relative flex gap-5" role="tablist">
                  {(["features", "request"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="tab"
                      aria-selected={leftTab === t}
                      onClick={() => setLeftTab(t)}
                      className={tabBtn(leftTab === t)}
                    >
                      {t}
                      <span
                        aria-hidden
                        className={cn(
                          "relay-under absolute inset-x-0 bottom-0 h-[2px] bg-[#F0378A]",
                          leftTab === t ? "scale-x-100" : "scale-x-0",
                        )}
                      />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={send}
                  disabled={busy}
                  aria-label="Send request (Ctrl+Enter)"
                  className="drape-press ml-auto inline-flex h-7 items-center gap-1.5 rounded-[4px] bg-primary px-3 text-[11.5px] font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
                >
                  {busy ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Play className="size-3 fill-current" />
                  )}
                  Send
                  <kbd className="hidden font-mono text-[10px] opacity-70 @xl:inline">⌃↵</kbd>
                </button>
              </div>
              <div
                className="min-h-0 flex-1 overflow-y-auto px-4 py-3"
                style={{ scrollbarWidth: "thin" }}
              >
                {leftTab === "features" ? (
                  <div key="f" className="relay-fade">
                    <p className="text-[12px] font-semibold text-muted-foreground">Extraction</p>
                    <ul className="mt-2 flex flex-col gap-3.5">
                      {OPTIONS.map((o) => {
                        const on = opts[o.id];
                        return (
                          <li key={o.id}>
                            <label className="flex cursor-pointer gap-2.5">
                              <input
                                type="checkbox"
                                checked={on}
                                onChange={() => {
                                  setOpts((s) => ({ ...s, [o.id]: !s[o.id] }));
                                  if (phase === "done") setPhase("stale");
                                }}
                                className="peer sr-only"
                              />
                              <span
                                aria-hidden
                                className={cn(
                                  "mt-px grid size-[14px] shrink-0 place-items-center rounded-[3px] border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#38D47A]",
                                  on ? "border-[#38D47A] bg-[#38D47A]" : "border-foreground/35",
                                )}
                              >
                                {on ? (
                                  <Check
                                    key="c"
                                    className="relay-check size-3 text-[#06200F]"
                                    strokeWidth={3}
                                  />
                                ) : null}
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[12.5px] leading-none font-semibold">
                                  {o.label}
                                </span>
                                <span className="mt-1 block font-mono text-[11px] text-muted-foreground">
                                  {o.param}
                                </span>
                                <span className="mt-1 block text-[11.5px] leading-snug text-muted-foreground">
                                  {o.help}
                                </span>
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : (
                  <pre
                    key="r"
                    className="relay-fade font-mono text-[11px] leading-[1.6] whitespace-pre-wrap break-all text-muted-foreground"
                  >
                    {curl.map((l) => (
                      <span
                        key={l}
                        className={cn(
                          "block",
                          /-F (tables|line_items|redact|confidence)/.test(l) &&
                            "text-[#0A7A6C] dark:text-[#13E0C5]",
                        )}
                      >
                        {l}
                      </span>
                    ))}
                  </pre>
                )}
              </div>
            </section>

            {/* response */}
            <section
              className="drape-enter flex h-[26rem] min-h-0 flex-col rounded-[6px] border border-border bg-card @3xl:h-auto"
              style={at(3)}
              aria-label="Response"
            >
              <div className="flex shrink-0 items-center border-b border-border px-4">
                <div className="relative flex gap-4" role="tablist">
                  {(["json", "text", "headers"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="tab"
                      aria-selected={tab === t}
                      onClick={() => setTab(t)}
                      className={tabBtn(tab === t)}
                    >
                      {t}
                      <span
                        aria-hidden
                        className={cn(
                          "relay-under absolute inset-x-0 bottom-0 h-[2px] bg-[#F0378A]",
                          tab === t ? "scale-x-100" : "scale-x-0",
                        )}
                      />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={copy}
                  disabled={phase !== "done"}
                  className="drape-press ml-auto inline-flex h-7 items-center gap-1.5 rounded-[4px] border border-border bg-secondary px-2.5 text-[11.5px] font-semibold text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-[#F0378A] disabled:opacity-50"
                >
                  <span
                    key={String(copied)}
                    className="relay-fade inline-flex items-center gap-1.5"
                  >
                    {copied ? (
                      <Check className="size-3.5 text-[#1F9D57] dark:text-[#38D47A]" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                    {copied ? "Copied" : "Copy response"}
                  </span>
                </button>
              </div>

              {/* meta + progress strip */}
              <div className="shrink-0 border-b border-border px-4 py-2 font-mono text-[10.5px] text-muted-foreground">
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5">
                  <span>
                    {phase === "running" ? (
                      "Processing…"
                    ) : (
                      <>
                        Processing time: <span className="text-foreground">{seconds} s</span> ·{" "}
                        {sample.pages} {sample.pages === 1 ? "page" : "pages"}
                      </>
                    )}
                  </span>
                  <span>
                    Detected: <span className="text-foreground">{detected}</span>
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="size-2 shrink-0 rounded-full bg-[#38D47A]" aria-hidden />
                  <span className="relative h-px flex-1 bg-foreground/15">
                    <span
                      key={`${run}-${phase === "running"}`}
                      className={cn(
                        "absolute inset-0 bg-[#1F9D57] dark:bg-[#38D47A]",
                        phase === "running" && "relay-run",
                        phase === "stale" && "opacity-0",
                      )}
                    />
                  </span>
                  <span className="truncate text-[10.5px]" title={file}>
                    {phase === "stale" ? "not sent" : file}
                  </span>
                </div>
              </div>

              <div
                className="relative min-h-0 flex-1 overflow-y-auto py-2"
                style={{ scrollbarWidth: "thin" }}
              >
                {phase === "stale" ? (
                  <div className="relay-fade absolute inset-x-4 top-3 rounded-[4px] border border-dashed border-border px-3 py-2 text-[11.5px] text-muted-foreground">
                    Request changed. Press{" "}
                    <span className="font-semibold text-foreground">Send</span> to parse{" "}
                    <span className="font-mono text-foreground">{reqFile}</span>.
                  </div>
                ) : null}
                <div
                  className={cn(
                    phase === "stale" && "pt-12 opacity-35",
                    phase === "running" && "opacity-35",
                  )}
                >
                  {tab === "json" ? (
                    <ol
                      className="font-mono text-[11.5px] leading-[1.6]"
                      aria-label="JSON response"
                    >
                      {lines.slice(0, shown).map((l, i) => {
                        const last = phase === "typing" && i === Math.min(shown, lines.length) - 1;
                        return (
                          <li
                            // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional
                            key={`${run}-${i}`}
                            className={cn(
                              "flex items-start pr-4",
                              phase === "typing" && "relay-line",
                            )}
                          >
                            <span className="grid w-7 shrink-0 justify-items-center">
                              {l.fold ? (
                                <button
                                  type="button"
                                  aria-expanded={!l.folded}
                                  aria-label={`${l.folded ? "Expand" : "Collapse"} ${l.fold.replace("$.", "") || "root"}`}
                                  onClick={() => toggleFold(l.fold as string)}
                                  className="mt-[3px] grid size-3.5 place-items-center rounded-[2px] border border-foreground/30 text-foreground/70 hover:border-foreground/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-[#F0378A]"
                                >
                                  {l.folded ? (
                                    <Plus className="size-2.5" />
                                  ) : (
                                    <Minus className="size-2.5" />
                                  )}
                                </button>
                              ) : null}
                            </span>
                            <span
                              className="min-w-0 break-all"
                              style={{ paddingLeft: l.depth * 14 }}
                            >
                              {l.toks.map((t, j) => (
                                // biome-ignore lint/suspicious/noArrayIndexKey: tokens are positional
                                <span key={j} className={TOK[t.c]}>
                                  {t.t}
                                </span>
                              ))}
                              {l.note ? (
                                <span className="ml-2 text-[10px] text-muted-foreground/80">
                                  {l.note}
                                </span>
                              ) : null}
                              {last ? (
                                <span className="relay-caret ml-0.5 inline-block h-3 w-[6px] translate-y-[2px] bg-[#F0378A]" />
                              ) : null}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  ) : tab === "text" ? (
                    <div
                      key="t"
                      className="relay-fade px-4 font-mono text-[11.5px] leading-[1.7] whitespace-pre-wrap text-muted-foreground"
                    >
                      {sample.text.map((t) => (
                        <p key={t}>
                          {sent.opts.redact
                            ? sample.pii.reduce(
                                (acc, k) => acc.replace(String(sample.fields[k]), "[redacted]"),
                                t,
                              )
                            : t}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <table
                      key="h"
                      className="relay-fade mx-4 w-[calc(100%-2rem)] font-mono text-[11px]"
                    >
                      <thead>
                        <tr className="text-left text-muted-foreground">
                          <th className="pb-1.5 font-medium">Header</th>
                          <th className="pb-1.5 font-medium">Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {headers.map(([k, v]) => (
                          <tr key={k} className="border-t border-border">
                            <td className="py-1.5 pr-3 align-top text-foreground">{k}</td>
                            <td className="py-1.5 break-all text-muted-foreground">{v}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
