"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Delete,
  Eye,
  EyeOff,
  Nfc,
  Plus,
  ShoppingBasket,
  TrainFront,
  X,
} from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Billfold: the wallet screen of an invented money app. Three richly coloured cards fanned like
 * a billfold spring to the front and tilt under the pointer; the balance rolls like an odometer;
 * sending money goes through a keypad sheet and lands in the activity list.
 */

const SPRING = "cubic-bezier(0.34, 1.36, 0.64, 1)";
const SPRING_FAST = "cubic-bezier(0.34, 1.56, 0.64, 1)";

const CSS = `
.billfold-card { transition: transform 800ms ${SPRING}, filter 420ms ease; }
.billfold-tilt { transition: transform 420ms ${SPRING}; transform-style: preserve-3d; }
.billfold-tilt[data-live="true"] { transition: transform 80ms linear; }
.billfold-digit { transition: transform 900ms ${SPRING}; }
.billfold-mask { transition: filter 420ms ease, opacity 420ms ease; }
.billfold-mask[data-hidden="true"] { filter: blur(9px); opacity: 0.55; }
@keyframes billfold-float { 50% { transform: translateY(-6px); } }
.billfold-float { animation: billfold-float 5s ease-in-out infinite; }
@keyframes billfold-sheen { from { background-position: 160% 0; } to { background-position: -60% 0; } }
.billfold-sheen { background-image: linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.16) 48%, transparent 60%); background-size: 250% 100%; animation: billfold-sheen 5.5s ease-in-out infinite; }
@keyframes billfold-up { from { transform: translateY(105%); } }
@keyframes billfold-down { to { transform: translateY(105%); } }
.billfold-sheet { animation: billfold-up 520ms ${SPRING} both; }
.billfold-sheet[data-closing="true"] { animation: billfold-down 320ms cubic-bezier(0.4, 0, 1, 1) both; }
@keyframes billfold-dim { from { opacity: 0; } }
@keyframes billfold-undim { to { opacity: 0; } }
.billfold-dim { animation: billfold-dim 320ms ease both; }
.billfold-dim[data-closing="true"] { animation: billfold-undim 320ms ease both; }
@keyframes billfold-row { from { opacity: 0; transform: translateY(-14px) scale(0.97); max-height: 0; } to { max-height: 72px; } }
.billfold-row { animation: billfold-row 620ms ${SPRING} both; }
@keyframes billfold-shake { 20%, 60% { transform: translateX(-8px); } 40%, 80% { transform: translateX(8px); } }
.billfold-shake { animation: billfold-shake 380ms ease both; }
@keyframes billfold-key { from { transform: scale(0.86); } }
.billfold-keyhit { animation: billfold-key 260ms ${SPRING_FAST} both; }
@keyframes billfold-pop { from { opacity: 0; transform: scale(0.6); } }
.billfold-pop { animation: billfold-pop 420ms ${SPRING_FAST} both; }
.billfold-progress { transition: width 900ms cubic-bezier(0.65, 0, 0.35, 1); }
.billfold-ring { transition: box-shadow 160ms ${SPRING_FAST}, transform 160ms ${SPRING_FAST}; }
@media (prefers-reduced-motion: reduce) {
  .billfold-float, .billfold-sheen, .billfold-sheet, .billfold-dim, .billfold-row,
  .billfold-shake, .billfold-keyhit, .billfold-pop { animation: none; }
  .billfold-card, .billfold-tilt, .billfold-digit, .billfold-mask, .billfold-progress,
  .billfold-ring { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

type CardData = {
  id: string;
  issuer: string;
  kind: string;
  last4: string;
  exp: string;
  balance: number;
  face: string;
  ink: string;
  chip: string;
};

const CARDS: CardData[] = [
  {
    id: "fennel",
    issuer: "Fennel",
    kind: "Everyday",
    last4: "4821",
    exp: "09/29",
    balance: 8240.5,
    face: "radial-gradient(120% 140% at 0% 0%, #FF9A6B 0%, #FF6A4D 38%, #C7372A 100%)",
    ink: "#2A0A04",
    chip: "#FFD7B0",
  },
  {
    id: "halcyon",
    issuer: "Halcyon",
    kind: "Travel",
    last4: "0347",
    exp: "02/28",
    balance: 3615.2,
    face: "radial-gradient(130% 140% at 100% 0%, #3FA7A0 0%, #13606A 45%, #0A2E3B 100%)",
    ink: "#E8FBF7",
    chip: "#CDE9E2",
  },
  {
    id: "moro",
    issuer: "Moro",
    kind: "Savings",
    last4: "7710",
    exp: "11/30",
    balance: 12904,
    face: "linear-gradient(135deg, #2B2620 0%, #17140F 55%, #3A3024 100%)",
    ink: "#F1DDB4",
    chip: "#D9B86C",
  },
];

type Contact = { id: string; name: string; short: string; color: string };

const CONTACTS: Contact[] = [
  { id: "ama", name: "Ama Owusu", short: "Ama", color: "bg-[#FFC2A8] text-[#3B1206]" },
  { id: "theo", name: "Theo Marsh", short: "Theo", color: "bg-[#B9E4DA] text-[#0B3A33]" },
  { id: "rui", name: "Rui Calado", short: "Rui", color: "bg-[#E2D4F7] text-[#2C1550]" },
  { id: "lena", name: "Lena Brandt", short: "Lena", color: "bg-[#F6E3A1] text-[#3D2E00]" },
  { id: "kofi", name: "Kofi Mensah", short: "Kofi", color: "bg-[#C9DDF6] text-[#0E2A4D]" },
];

type Tx = {
  id: string;
  who: string;
  note: string;
  amount: number;
  kind: "in" | "out" | "shop" | "ride";
};

const TXS: Tx[] = [
  { id: "t1", who: "Greenway Market", note: "Today, 09:14", amount: -46.15, kind: "shop" },
  { id: "t2", who: "Ama Owusu", note: "Today, 08:02 · dinner split", amount: 32, kind: "in" },
  { id: "t3", who: "Metro top-up", note: "Yesterday, 18:40", amount: -20, kind: "ride" },
  { id: "t4", who: "Studio Pell", note: "Yesterday · invoice 0412", amount: 1250, kind: "in" },
  { id: "t5", who: "Rui Calado", note: "Mon · concert tickets", amount: -58, kind: "out" },
];

const initials = (n: string) =>
  n
    .split(" ")
    .map((p) => p[0])
    .join("");

const money = (v: number) =>
  `€${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/* --------------------------------------------------------------- odometer */

/** One odometer wheel. It mounts at zero and rolls to its digit, so new places roll in too. */
function Digit({ d, delay }: { d: number; delay: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => setV(d), 40);
    return () => clearTimeout(t);
  }, [d]);
  return (
    <span aria-hidden className="relative inline-block h-[1.12em] overflow-hidden leading-[1.12em]">
      <span
        className="billfold-digit flex flex-col items-center"
        style={{ transform: `translateY(${-v * 1.12}em)`, transitionDelay: `${delay}ms` }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="block h-[1.12em]">
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}

function Roll({ value, className }: { value: number; className?: string }) {
  const text = money(value);
  const chars = text.split("");
  return (
    <span className={cn("inline-flex leading-none tabular-nums", className)}>
      <span className="sr-only">{text}</span>
      {chars.map((ch, i) => {
        const key = chars.length - i;
        if (!/\d/.test(ch)) {
          return (
            <span key={`c${key}`} aria-hidden>
              {ch}
            </span>
          );
        }
        return <Digit key={`d${key}`} d={Number(ch)} delay={(chars.length - i) * 35} />;
      })}
    </span>
  );
}

/* ------------------------------------------------------------------ cards */

function CardFace({ c, hidden }: { c: CardData; hidden: boolean }) {
  return (
    <div
      className="relative aspect-[1.586] w-full overflow-hidden rounded-[22px] p-4 @xl:p-5"
      style={{ background: c.face, color: c.ink }}
    >
      {/* fine guilloche lines, printed into the card */}
      <svg
        aria-hidden
        viewBox="0 0 320 202"
        className="absolute inset-0 size-full opacity-[0.18]"
        preserveAspectRatio="none"
      >
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path
            key={i}
            d={`M-20 ${150 - i * 14} C 80 ${90 - i * 18}, 180 ${210 - i * 10}, 340 ${120 - i * 16}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
          />
        ))}
      </svg>
      <div className="relative flex h-full flex-col">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[17px] leading-none font-extrabold tracking-[-0.02em]">{c.issuer}</p>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.12em] uppercase opacity-75">
              {c.kind}
            </p>
          </div>
          <Nfc className="size-5 opacity-80" />
        </div>
        <span
          aria-hidden
          className="mt-3 block h-[26px] w-[36px] rounded-[6px] @xl:h-[30px] @xl:w-[40px]"
          style={{
            boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.18)",
            backgroundImage: `linear-gradient(90deg, transparent 32%, rgba(0,0,0,0.18) 33%, transparent 34%, transparent 66%, rgba(0,0,0,0.18) 67%, transparent 68%), linear-gradient(0deg, transparent 45%, rgba(0,0,0,0.18) 46%, transparent 54%), linear-gradient(135deg, ${c.chip}, ${c.chip})`,
          }}
        />
        <div className="mt-auto flex items-end justify-between gap-2">
          <p
            className="billfold-mask font-mono text-[13px] tracking-[0.08em] @xl:text-[14px]"
            data-hidden={hidden}
          >
            •••• {c.last4}
          </p>
          <div className="text-right">
            <p className="font-mono text-[10px] opacity-70">{c.exp}</p>
            <p className="text-[12px] leading-none font-extrabold tracking-[0.18em]">VELA</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Fan({
  order,
  onFront,
  hidden,
}: {
  order: string[];
  onFront: (id: string) => void;
  hidden: boolean;
}) {
  const tilt = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = tilt.current;
    if (!el) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    setLive(true);
    el.style.transform = `rotateX(${(-y * 14).toFixed(2)}deg) rotateY(${(x * 16).toFixed(2)}deg) translateZ(0)`;
    el.style.setProperty("--billfold-x", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--billfold-y", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const leave = () => {
    setLive(false);
    if (tilt.current) tilt.current.style.transform = "";
  };

  return (
    <div className="billfold-float relative mx-auto w-full max-w-[300px] pt-[64px] [perspective:1000px] @xl:max-w-[320px]">
      {CARDS.map((c) => {
        const p = order.indexOf(c.id);
        const front = p === 0;
        return (
          <div
            key={c.id}
            className={cn("billfold-card", front ? "relative" : "absolute inset-x-0 top-[64px]")}
            style={{
              zIndex: 10 - p,
              transform: `translateY(${-p * 30}px) translateX(${p * 10}px) rotate(${p * -4}deg) scale(${1 - p * 0.06})`,
              filter: front ? "none" : `brightness(${1 - p * 0.12})`,
              transformOrigin: "50% 100%",
            }}
          >
            {front ? (
              <div onPointerMove={move} onPointerLeave={leave} className="[perspective:900px]">
                <div
                  ref={tilt}
                  data-live={live}
                  className="billfold-tilt relative rounded-[22px] shadow-[0_2px_4px_rgba(0,0,0,0.25),0_24px_40px_-16px_rgba(0,0,0,0.6)]"
                >
                  <CardFace c={c} hidden={hidden} />
                  <span
                    aria-hidden
                    className="billfold-sheen pointer-events-none absolute inset-0 rounded-[22px]"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-[22px] transition-opacity duration-300"
                    style={{
                      opacity: live ? 1 : 0,
                      background:
                        "radial-gradient(60% 70% at var(--billfold-x, 50%) var(--billfold-y, 50%), rgba(255,255,255,0.18), transparent 70%)",
                    }}
                  />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onFront(c.id)}
                aria-label={`Bring the ${c.issuer} ${c.kind.toLowerCase()} card to the front`}
                className="drape-press block w-full rounded-[22px] shadow-[0_12px_24px_-14px_rgba(0,0,0,0.6)] transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              >
                <CardFace c={c} hidden={hidden} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ sheet */

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del"];

function Sheet({
  contact,
  card,
  closing,
  onClose,
  onSent,
}: {
  contact: Contact;
  card: CardData;
  closing: boolean;
  onClose: () => void;
  onSent: (amount: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [amount, setAmount] = useState("");
  const [hit, setHit] = useState<{ k: string; n: number } | null>(null);
  const [shake, setShake] = useState(0);
  const [phase, setPhase] = useState<"idle" | "sending" | "sent">("idle");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    box.current?.focus();
  }, []);

  const value = Number(amount || "0");
  const over = value > card.balance;

  const press = (k: string) => {
    if (phase !== "idle") return;
    setHit((h) => ({ k, n: (h?.n ?? 0) + 1 }));
    setAmount((a) => {
      if (k === "del") return a.slice(0, -1);
      if (k === ".") return a.includes(".") ? a : `${a || "0"}.`;
      if (a.includes(".") && a.split(".")[1].length >= 2) return a;
      if (a === "0") return k;
      if (a.replace(".", "").length >= 6) return a;
      return a + k;
    });
  };

  const send = () => {
    if (phase !== "idle") return;
    if (!value || over) {
      setShake((n) => n + 1);
      return;
    }
    setPhase("sending");
    timers.current.push(
      window.setTimeout(() => setPhase("sent"), 950),
      window.setTimeout(() => onSent(value), 1550),
    );
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (/^\d$/.test(e.key) || e.key === ".") {
      e.preventDefault();
      press(e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      press("del");
    } else if (e.key === "Enter" && e.target === e.currentTarget) {
      e.preventDefault();
      send();
    }
  };

  const shown = amount ? amount : "0";

  return (
    <div className="absolute inset-0 z-30 flex items-end justify-center @3xl:justify-end @3xl:pr-10">
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        data-closing={closing}
        onClick={onClose}
        className="billfold-dim absolute inset-0 cursor-default bg-black/55 backdrop-blur-[2px]"
      />
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={`Send money to ${contact.name}`}
        tabIndex={-1}
        onKeyDown={onKey}
        data-closing={closing}
        className="billfold-sheet relative w-full max-w-[400px] rounded-t-[22px] border border-b-0 border-[#E7E1D8] bg-card px-5 pt-3 pb-5 outline-none dark:border-[#2A2A2F]"
      >
        <span aria-hidden className="mx-auto block h-1 w-10 rounded-full bg-foreground/20" />
        <div className="mt-3 flex items-center gap-3">
          <span
            className={cn(
              "grid size-10 place-items-center rounded-full text-[13px] font-extrabold",
              contact.color,
            )}
          >
            {initials(contact.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold">Send to {contact.name}</p>
            <p className="font-mono text-[11px] text-muted-foreground">
              from {card.issuer} •• {card.last4} · {money(card.balance)} available
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="drape-press grid size-9 place-items-center rounded-full bg-[#F1ECE4] transition-colors hover:bg-[#E7E1D8] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none dark:bg-[#222226] dark:hover:bg-[#2C2C31]"
          >
            <X className="size-4" />
          </button>
        </div>

        <div key={shake} className={cn("mt-4 text-center", shake > 0 && "billfold-shake")}>
          <p
            className={cn(
              "text-[44px] leading-none font-bold tracking-[-0.03em] tabular-nums transition-colors",
              over
                ? "text-[#C42B2B] dark:text-[#FF7B7B]"
                : amount
                  ? "text-foreground"
                  : "text-muted-foreground",
            )}
            aria-live="polite"
          >
            €{shown}
            {phase === "idle" ? (
              <span
                aria-hidden
                className="ml-0.5 inline-block h-[0.8em] w-[3px] translate-y-[0.06em] animate-pulse rounded-full bg-primary"
              />
            ) : null}
          </p>
          <p className="mt-1 h-4 text-[12px] text-muted-foreground">
            {over ? "More than this card holds" : "Type or tap an amount"}
          </p>
        </div>

        <div className="mt-3 flex justify-center gap-2">
          {[10, 25, 50].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => phase === "idle" && setAmount(String(v))}
              className="drape-press h-8 rounded-full bg-[#F1ECE4] px-3.5 text-[13px] font-bold transition-colors hover:bg-[#E7E1D8] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none dark:bg-[#222226] dark:hover:bg-[#2C2C31]"
            >
              €{v}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {KEYS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => press(k)}
              aria-label={k === "del" ? "Delete" : k === "." ? "Decimal point" : k}
              className="grid h-11 place-items-center rounded-full text-[20px] font-semibold transition-colors hover:bg-foreground/[0.06] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none active:bg-foreground/[0.1]"
            >
              <span
                key={hit?.k === k ? hit.n : 0}
                className={hit?.k === k ? "billfold-keyhit" : undefined}
              >
                {k === "del" ? <Delete className="size-5" /> : k}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={send}
          disabled={phase !== "idle"}
          className="drape-press relative mt-3 flex h-[52px] w-full items-center justify-center overflow-hidden rounded-full bg-primary text-[15px] font-bold text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
        >
          <span
            aria-hidden
            className="billfold-progress absolute inset-y-0 left-0 bg-black/15"
            style={{ width: phase === "idle" ? "0%" : "100%" }}
          />
          <span key={phase} className="drape-swap relative inline-flex items-center gap-2">
            {phase === "sent" ? (
              <>
                <span className="billfold-pop grid size-6 place-items-center rounded-full bg-primary-foreground text-primary">
                  <Check className="size-4" strokeWidth={3} />
                </span>
                Sent
              </>
            ) : phase === "sending" ? (
              "Sending…"
            ) : (
              `Send €${value ? value.toFixed(2) : "0.00"}`
            )}
          </span>
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ shell */

const TX_ICON = {
  in: ArrowDownLeft,
  out: ArrowUpRight,
  shop: ShoppingBasket,
  ride: TrainFront,
};

export function BillfoldShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [order, setOrder] = useState(CARDS.map((c) => c.id));
  const [balances, setBalances] = useState<Record<string, number>>(() =>
    Object.fromEntries(CARDS.map((c) => [c.id, c.balance])),
  );
  const [hidden, setHidden] = useState(false);
  const [txs, setTxs] = useState<Array<Tx & { fresh?: boolean }>>(TXS);
  const [picked, setPicked] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  const pickerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const timers = useRef<number[]>([]);
  const nextId = useRef(0);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const front = CARDS.find((c) => c.id === order[0]) ?? CARDS[0];
  const frontCard = { ...front, balance: balances[front.id] };
  const contact = CONTACTS.find((c) => c.id === picked) ?? null;

  const toFront = (id: string) => setOrder((o) => [id, ...o.filter((x) => x !== id)]);

  const close = () => {
    if (!picked || closing) return;
    const was = picked;
    setClosing(true);
    timers.current.push(
      window.setTimeout(() => {
        setPicked(null);
        setClosing(false);
        pickerRefs.current[was]?.focus();
      }, 320),
    );
  };

  const sent = (amount: number) => {
    if (!contact) return;
    const id = front.id;
    nextId.current += 1;
    setBalances((b) => ({ ...b, [id]: Math.round((b[id] - amount) * 100) / 100 }));
    setTxs((list) =>
      [
        {
          id: `n${nextId.current}`,
          who: contact.name,
          note: `Just now · from ${front.issuer} •• ${front.last4}`,
          amount: -amount,
          kind: "out" as const,
          fresh: true,
        },
        ...list,
      ].slice(0, 6),
    );
    notify(`Sent ${money(amount)} to ${contact.name.split(" ")[0]}`);
    close();
  };

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="billfold-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="absolute inset-0 overflow-x-hidden overflow-y-auto [scrollbar-width:thin]"
        inert={picked !== null}
      >
        <div className="mx-auto grid max-w-[1060px] gap-8 px-5 pt-7 pb-10 @xl:px-8 @3xl:min-h-full @3xl:grid-cols-[1fr_minmax(0,25rem)] @3xl:items-center @3xl:gap-12 @3xl:px-12 @3xl:py-8">
          {/* wallet */}
          <div className="min-w-0">
            <div className="drape-enter flex items-start justify-between gap-3" style={at(0)}>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-muted-foreground">
                  {front.issuer} · {front.kind}
                </p>
                <div className="billfold-mask mt-1.5" data-hidden={hidden}>
                  <Roll
                    value={balances[front.id]}
                    className="text-[40px] leading-[1.12] font-bold tracking-[-0.03em] @xl:text-[48px]"
                  />
                </div>
                <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#2E7D52] dark:text-[#7FD8A4]">
                  <ArrowUpRight className="size-3.5" />
                  <span className="billfold-mask" data-hidden={hidden}>
                    +€1,282.00
                  </span>{" "}
                  this month
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHidden((h) => !h)}
                aria-pressed={hidden}
                aria-label={hidden ? "Show amounts" : "Hide amounts"}
                className="drape-press grid size-11 shrink-0 place-items-center rounded-full bg-[#F1ECE4] transition-colors hover:bg-[#E7E1D8] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none dark:bg-[#222226] dark:hover:bg-[#2C2C31]"
              >
                <span key={String(hidden)} className="billfold-pop">
                  {hidden ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </span>
              </button>
            </div>

            <div className="drape-enter mt-4" style={at(1)}>
              <Fan order={order} onFront={toFront} hidden={hidden} />
            </div>

            <div className="drape-enter mt-6 flex justify-center gap-1.5" style={at(2)}>
              {CARDS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toFront(c.id)}
                  aria-pressed={order[0] === c.id}
                  className={cn(
                    "drape-press h-8 rounded-full px-3.5 text-[12px] font-bold transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
                    order[0] === c.id
                      ? "bg-foreground text-background"
                      : "bg-[#F1ECE4] text-foreground hover:bg-[#E7E1D8] dark:bg-[#222226] dark:hover:bg-[#2C2C31]",
                  )}
                >
                  {c.issuer}
                </button>
              ))}
            </div>
          </div>

          {/* send + activity */}
          <div className="min-w-0">
            <div className="drape-enter" style={at(2)}>
              <h3 className="text-[15px] font-bold">Quick send</h3>
              <ul className="mt-3 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] @xl:gap-4">
                {CONTACTS.map((c) => (
                  <li key={c.id} className="shrink-0">
                    <button
                      type="button"
                      ref={(el) => {
                        pickerRefs.current[c.id] = el;
                      }}
                      onClick={() => setPicked(c.id)}
                      aria-label={`Send money to ${c.name}`}
                      className="group flex w-14 flex-col items-center gap-1.5 rounded-[14px] py-1 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                    >
                      <span
                        className={cn(
                          "billfold-ring grid size-12 place-items-center rounded-full text-[14px] font-extrabold group-hover:-translate-y-0.5 group-hover:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--primary)]",
                          c.color,
                          picked === c.id &&
                            "shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--primary)]",
                        )}
                      >
                        {initials(c.name)}
                      </span>
                      <span className="text-[12px] font-semibold">{c.short}</span>
                    </button>
                  </li>
                ))}
                <li className="shrink-0">
                  <button
                    type="button"
                    onClick={() => notify("Invite link copied")}
                    aria-label="Add a contact"
                    className="flex w-14 flex-col items-center gap-1.5 rounded-[14px] py-1 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                  >
                    <span className="drape-press grid size-12 place-items-center rounded-full border border-dashed border-foreground/30 text-muted-foreground transition-colors hover:border-foreground/60 hover:text-foreground">
                      <Plus className="size-5" />
                    </span>
                    <span className="text-[12px] font-semibold text-muted-foreground">Add</span>
                  </button>
                </li>
              </ul>
            </div>

            <div className="drape-enter mt-6" style={at(3)}>
              <div className="flex items-baseline justify-between">
                <h3 className="text-[15px] font-bold">Recent activity</h3>
                <span className="font-mono text-[11px] text-muted-foreground">May</span>
              </div>
              <ul className="mt-2 flex flex-col">
                {txs.map((t) => {
                  const Icon = TX_ICON[t.kind];
                  const incoming = t.amount > 0;
                  return (
                    <li
                      key={t.id}
                      className={cn(
                        "flex items-center gap-3 overflow-hidden border-b border-[#E7E1D8] py-2.5 last:border-0 dark:border-[#2A2A2F]",
                        t.fresh && "billfold-row",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-full",
                          incoming
                            ? "bg-[#DDF3E6] text-[#1F6B43] dark:bg-[#173326] dark:text-[#7FD8A4]"
                            : "bg-[#F1ECE4] text-foreground dark:bg-[#222226]",
                        )}
                      >
                        <Icon className="size-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-bold">{t.who}</span>
                        <span className="block truncate text-[12px] text-muted-foreground">
                          {t.note}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "billfold-mask shrink-0 font-mono text-[13px] font-medium tabular-nums",
                          incoming && "text-[#1F6B43] dark:text-[#7FD8A4]",
                        )}
                        data-hidden={hidden}
                      >
                        {incoming ? "+" : "−"}
                        {money(t.amount)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {contact ? (
        <Sheet
          key={contact.id}
          contact={contact}
          card={frontCard}
          closing={closing}
          onClose={close}
          onSent={sent}
        />
      ) : null}
    </div>
  );
}
