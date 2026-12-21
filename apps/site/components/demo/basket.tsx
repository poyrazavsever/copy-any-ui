"use client";

import {
  Apple,
  ArrowRight,
  Bell,
  Carrot,
  ChevronDown,
  ClipboardList,
  Croissant,
  CupSoda,
  House,
  LayoutGrid,
  Loader2,
  MapPin,
  Milk,
  Minus,
  Plus,
  Search,
  ShoppingBasket,
  Star,
  Truck,
  User,
  X,
} from "lucide-react";
import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Basket: a grocery shop front in the fresh mint-cream look. Header with delivery address and
 * search, promo card, category tiles, a flash-deals countdown, produce tiles with round "+"
 * buttons, and a cart (side panel on wide frames, bottom sheet on phones). Adding throws the
 * produce into the cart.
 */

const CSS = `
.basket-wash {
  background: linear-gradient(135deg, #E3F1EA 0%, #EEF4EA 40%, #FBF3E6 100%);
}
.dark .basket-wash:not(.light *) {
  background: linear-gradient(135deg, #0F1A15 0%, #121813 45%, #1A1610 100%);
}
.basket-tile {
  transition: transform 300ms cubic-bezier(0.34, 1.4, 0.64, 1), box-shadow 160ms ease;
}
.basket-tile:hover { transform: translateY(-3px); }
.basket-art { transition: transform 300ms cubic-bezier(0.34, 1.4, 0.64, 1); }
.basket-tile:hover .basket-art { transform: scale(1.06) rotate(-4deg); }
.basket-cat {
  transition: border-color 160ms ease, background-color 160ms ease, transform 300ms cubic-bezier(0.34, 1.4, 0.64, 1);
}
.basket-cat:hover { transform: translateY(-2px); }
.basket-fly {
  position: absolute;
  z-index: 60;
  pointer-events: none;
  width: 56px;
  height: 56px;
  animation: basket-fly 560ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes basket-fly {
  0% { transform: translate(0, 0) scale(1) rotate(0deg); opacity: 1; }
  45% { transform: translate(calc(var(--dx) * 0.42), calc(var(--dy) * 0.42 - 70px)) scale(0.85) rotate(-18deg); opacity: 1; }
  100% { transform: translate(var(--dx), var(--dy)) scale(0.28) rotate(-30deg); opacity: 0.4; }
}
.basket-bump { animation: basket-bump 300ms cubic-bezier(0.34, 1.4, 0.64, 1); }
@keyframes basket-bump {
  0% { transform: scale(1); }
  40% { transform: scale(1.35); }
  100% { transform: scale(1); }
}
.basket-roll { display: inline-block; animation: basket-roll 300ms cubic-bezier(0.34, 1.4, 0.64, 1) both; }
@keyframes basket-roll {
  from { transform: translateY(55%); opacity: 0; }
}
.basket-digit { display: inline-block; animation: basket-digit 300ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes basket-digit {
  from { transform: translateY(-60%); opacity: 0; }
}
.basket-line {
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease;
}
.basket-line[data-leaving] { grid-template-rows: 0fr; opacity: 0; }
.basket-line-in { animation: basket-line-in 300ms cubic-bezier(0.34, 1.4, 0.64, 1) both; }
@keyframes basket-line-in {
  from { transform: translateX(14px); opacity: 0; }
}
.basket-bar { transition: width 560ms cubic-bezier(0.22, 1, 0.36, 1), background-color 300ms ease; }
.basket-sheet {
  transition: transform 560ms cubic-bezier(0.22, 1, 0.36, 1);
}
.basket-scrim { transition: opacity 300ms ease; }
.basket-check path {
  stroke-dasharray: 40;
  stroke-dashoffset: 40;
  animation: basket-check 560ms 120ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes basket-check { to { stroke-dashoffset: 0; } }
.basket-pop { animation: basket-pop 560ms cubic-bezier(0.34, 1.4, 0.64, 1) both; }
@keyframes basket-pop {
  from { transform: scale(0.6); opacity: 0; }
}
.basket-grid-in { animation: basket-grid-in 300ms cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(var(--drape-index, 0) * 40ms); }
@keyframes basket-grid-in {
  from { transform: translateY(10px) scale(0.97); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .basket-fly { display: none; }
  .basket-bump, .basket-roll, .basket-digit, .basket-line-in, .basket-check path, .basket-pop, .basket-grid-in { animation: none; }
  .basket-check path { stroke-dashoffset: 0; }
  .basket-tile, .basket-art, .basket-cat, .basket-line, .basket-bar, .basket-sheet, .basket-scrim { transition: none; }
  .basket-tile:hover, .basket-cat:hover, .basket-tile:hover .basket-art { transform: none; }
}
`;

/* ------------------------------------------------------------- produce art */

type ArtKey =
  | "banana"
  | "apple"
  | "orange"
  | "avocado"
  | "strawberry"
  | "blueberry"
  | "broccoli"
  | "carrot"
  | "tomato"
  | "milk"
  | "juice"
  | "bread";

function Leaf({ x, y, r = 0 }: { x: number; y: number; r?: number }) {
  return (
    <path
      d="M0 0 C 6 -8 16 -8 20 -2 C 14 4 6 4 0 0 Z"
      fill="#4E9A3C"
      transform={`translate(${x} ${y}) rotate(${r})`}
    />
  );
}

const ART: Record<ArtKey, ReactNode> = {
  banana: (
    <>
      <path d="M14 22 C 16 42 32 52 52 46 C 44 44 30 38 24 20 Z" fill="#F2C12E" />
      <path d="M18 18 C 18 40 34 50 54 40 C 44 40 30 32 26 16 Z" fill="#F8D74A" />
      <path d="M22 14 C 24 34 38 44 56 34 C 46 34 34 26 30 12 Z" fill="#FBE36B" />
      <path d="M22 14 L 30 12 L 29 8 L 23 9 Z" fill="#7C6A2A" />
      <circle cx="54" cy="37" r="2" fill="#5A4A1E" />
    </>
  ),
  apple: (
    <>
      <path
        d="M32 20 C 22 12 8 18 10 34 C 12 50 24 58 32 54 C 40 58 52 50 54 34 C 56 18 42 12 32 20 Z"
        fill="#D63A2E"
      />
      <path
        d="M20 24 C 15 28 14 36 17 42"
        stroke="#F28A73"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M32 20 C 32 14 34 10 37 8" stroke="#6B4A2A" strokeWidth="3" strokeLinecap="round" />
      <Leaf x={35} y={13} r={-20} />
    </>
  ),
  orange: (
    <>
      <circle cx="32" cy="35" r="21" fill="#F28C1E" />
      <circle cx="24" cy="28" r="1.4" fill="#D9740F" />
      <circle cx="40" cy="30" r="1.4" fill="#D9740F" />
      <circle cx="30" cy="42" r="1.4" fill="#D9740F" />
      <circle cx="42" cy="44" r="1.4" fill="#D9740F" />
      <circle cx="22" cy="40" r="1.4" fill="#D9740F" />
      <path
        d="M20 26 C 22 22 26 20 29 19"
        stroke="#FBC57E"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <Leaf x={32} y={15} r={-10} />
    </>
  ),
  avocado: (
    <>
      <path
        d="M24 10 C 12 14 8 36 12 46 C 16 56 30 58 36 50 C 40 44 38 34 34 24 C 32 16 30 8 24 10 Z"
        fill="#2F5D2A"
      />
      <path
        d="M40 14 C 30 16 26 34 30 46 C 34 56 50 58 54 46 C 58 36 52 14 40 14 Z"
        fill="#3C6E2C"
      />
      <path
        d="M41 18 C 33 20 30 34 33 45 C 36 53 48 54 51 45 C 54 36 49 18 41 18 Z"
        fill="#C9DD6A"
      />
      <circle cx="42" cy="40" r="7.5" fill="#8A5A2B" />
      <circle cx="40" cy="38" r="2.4" fill="#B07A44" />
    </>
  ),
  strawberry: (
    <>
      <path
        d="M32 54 C 18 46 10 32 14 24 C 18 16 28 18 32 20 C 36 18 46 16 50 24 C 54 32 46 46 32 54 Z"
        fill="#E0352B"
      />
      <path
        d="M20 26 C 18 30 19 36 22 40"
        stroke="#F27A6A"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      {[
        [24, 30],
        [32, 28],
        [40, 30],
        [28, 38],
        [36, 38],
        [32, 46],
        [42, 38],
        [22, 36],
      ].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1" ry="1.5" fill="#F9D26A" />
      ))}
      <path d="M32 21 L 22 16 L 30 18 L 28 10 L 33 17 L 38 10 L 36 18 L 44 15 Z" fill="#4E9A3C" />
    </>
  ),
  blueberry: (
    <>
      {[
        [22, 40, 11],
        [42, 40, 11],
        [32, 26, 11],
        [32, 48, 9],
      ].map(([x, y, r]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={r} fill="#3D4F8F" />
          <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.3} fill="#7385C2" />
          <path
            d={`M${x - 2.5} ${y - r + 3} l2.5 2 l2.5 -2`}
            stroke="#233063"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
    </>
  ),
  broccoli: (
    <>
      <path d="M28 36 L 26 56 L 38 56 L 36 36 Z" fill="#B9D27A" />
      <circle cx="20" cy="30" r="10" fill="#3F8A3A" />
      <circle cx="44" cy="30" r="10" fill="#3F8A3A" />
      <circle cx="32" cy="20" r="12" fill="#4E9A3C" />
      <circle cx="32" cy="34" r="10" fill="#3B7F35" />
      <circle cx="28" cy="16" r="3" fill="#6DB44F" />
      <circle cx="16" cy="27" r="2.5" fill="#6DB44F" />
    </>
  ),
  carrot: (
    <>
      <path d="M22 22 L 42 26 L 18 58 Z" fill="#EE7A1E" transform="rotate(-8 30 40)" />
      <path
        d="M26 32 L 33 33 M 24 40 L 30 41 M 22 48 L 26 49"
        stroke="#C85F10"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M30 22 C 26 12 22 8 18 8 M 32 22 C 32 12 34 6 38 4 M 34 23 C 40 16 46 14 50 16"
        stroke="#4E9A3C"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  tomato: (
    <>
      <circle cx="32" cy="36" r="19" fill="#E2412F" />
      <path
        d="M20 30 C 19 34 20 38 22 41"
        stroke="#F58B78"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M32 19 L 24 16 L 30 22 L 22 26 L 32 23 L 42 26 L 34 22 L 40 16 Z" fill="#3F8A3A" />
      <path d="M32 20 L 32 10" stroke="#3F8A3A" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  milk: (
    <>
      <path
        d="M20 22 L 44 22 L 44 56 L 20 56 Z"
        fill="#FFFFFF"
        stroke="#D4DCD6"
        strokeWidth="1.5"
      />
      <path
        d="M20 22 L 26 12 L 38 12 L 44 22 Z"
        fill="#E9EEF0"
        stroke="#D4DCD6"
        strokeWidth="1.5"
      />
      <rect x="26" y="8" width="12" height="5" rx="1.5" fill="#3D74B8" />
      <rect x="20" y="34" width="24" height="12" fill="#3D74B8" />
      <path d="M24 40 h16" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  juice: (
    <>
      <path
        d="M26 8 h12 v6 l4 6 v34 a4 4 0 0 1 -4 4 h-12 a4 4 0 0 1 -4 -4 v-34 l4 -6 Z"
        fill="#F5A13C"
      />
      <rect x="25" y="5" width="14" height="5" rx="1.5" fill="#2F6F52" />
      <rect x="22" y="30" width="20" height="14" fill="#FFF6E6" />
      <circle cx="32" cy="37" r="4.5" fill="#F28C1E" />
      <path d="M26 18 v28" stroke="#FBC57E" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  bread: (
    <>
      <path
        d="M8 40 C 8 24 22 18 32 18 C 42 18 56 24 56 40 C 56 48 50 52 32 52 C 14 52 8 48 8 40 Z"
        fill="#C98A44"
      />
      <path d="M12 38 C 12 26 24 22 32 22 C 40 22 52 26 52 38" fill="#DDA45C" />
      <path
        d="M22 26 l6 8 M 32 24 l6 9 M 42 27 l5 7"
        stroke="#F4D7A4"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
};

function Produce({ art, className }: { art: ArtKey; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <ellipse cx="32" cy="59" rx="18" ry="3" fill="#16201B" opacity="0.08" />
      {ART[art]}
    </svg>
  );
}

/* -------------------------------------------------------------------- data */

type Cat = "all" | "fruits" | "veg" | "dairy" | "drinks" | "bakery";

type Product = {
  id: ArtKey;
  name: string;
  unit: string;
  price: number;
  old?: number;
  cat: Exclude<Cat, "all">;
  rating: number;
};

const PRODUCTS: Product[] = [
  { id: "banana", name: "Bananas", unit: "6 pcs · 1 kg", price: 149, cat: "fruits", rating: 4.7 },
  {
    id: "avocado",
    name: "Hass avocado",
    unit: "2 pcs",
    price: 345,
    old: 405,
    cat: "fruits",
    rating: 4.8,
  },
  { id: "apple", name: "Red apples", unit: "1 kg", price: 245, cat: "fruits", rating: 4.6 },
  {
    id: "strawberry",
    name: "Strawberries",
    unit: "400 g",
    price: 315,
    old: 370,
    cat: "fruits",
    rating: 4.9,
  },
  { id: "orange", name: "Navel oranges", unit: "1 kg", price: 189, cat: "fruits", rating: 4.5 },
  { id: "blueberry", name: "Blueberries", unit: "250 g", price: 289, cat: "fruits", rating: 4.7 },
  { id: "broccoli", name: "Broccoli", unit: "500 g", price: 165, cat: "veg", rating: 4.4 },
  {
    id: "tomato",
    name: "Vine tomatoes",
    unit: "500 g",
    price: 229,
    old: 269,
    cat: "veg",
    rating: 4.6,
  },
  { id: "carrot", name: "Bunched carrots", unit: "1 kg", price: 119, cat: "veg", rating: 4.5 },
  { id: "milk", name: "Whole milk", unit: "1 L", price: 135, cat: "dairy", rating: 4.8 },
  { id: "juice", name: "Pressed orange", unit: "750 ml", price: 399, cat: "drinks", rating: 4.7 },
  { id: "bread", name: "Sourdough loaf", unit: "800 g", price: 449, cat: "bakery", rating: 4.9 },
];

const BY_ID = Object.fromEntries(PRODUCTS.map((p) => [p.id, p])) as Record<ArtKey, Product>;

const CATS: Array<{ key: Cat; label: string; icon: typeof Apple; tint: string }> = [
  { key: "all", label: "All", icon: LayoutGrid, tint: "text-[#1F6F55] dark:text-[#62C99C]" },
  { key: "fruits", label: "Fruits", icon: Apple, tint: "text-[#D63A2E] dark:text-[#FF7F6E]" },
  { key: "veg", label: "Vegetables", icon: Carrot, tint: "text-[#E0700F] dark:text-[#FFA54F]" },
  { key: "dairy", label: "Dairy", icon: Milk, tint: "text-[#3D74B8] dark:text-[#86B3EA]" },
  { key: "drinks", label: "Drinks", icon: CupSoda, tint: "text-[#C47A12] dark:text-[#F2B451]" },
  { key: "bakery", label: "Bakery", icon: Croissant, tint: "text-[#A0662B] dark:text-[#DDA45C]" },
];

const FREE_AT = 3000;
const DELIVERY = 299;
const money = (c: number) => `$${(c / 100).toFixed(2)}`;

type Line = { id: ArtKey; qty: number; leaving?: boolean };
type Flyer = { key: number; art: ArtKey; x: number; y: number; dx: number; dy: number };

const START: Line[] = [
  { id: "banana", qty: 2 },
  { id: "avocado", qty: 1 },
  { id: "strawberry", qty: 1 },
];

/* --------------------------------------------------------------- countdown */

function Countdown() {
  const ref = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState(2 * 3600 + 45 * 60 + 30);
  useEffect(() => {
    if (ref.current?.closest("[data-still]")) return;
    const t = setInterval(() => setLeft((s) => (s <= 0 ? 3 * 3600 : s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const parts = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60].map((n) =>
    String(n).padStart(2, "0"),
  );
  return (
    <div
      ref={ref}
      role="timer"
      aria-label={`Deals end in ${parts[0]} hours ${parts[1]} minutes`}
      className="flex items-center gap-1 text-[13px] font-semibold tabular-nums"
    >
      {parts.map((p, i) => (
        <span key={["h", "m", "s"][i]} className="flex items-center gap-1">
          {i > 0 ? (
            <span aria-hidden className="text-muted-foreground">
              :
            </span>
          ) : null}
          <span className="grid h-7 w-8 place-items-center overflow-hidden rounded-[8px] bg-primary text-primary-foreground">
            <span key={p} className={cn(i === 2 && "basket-digit")}>
              {p}
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------- cart */

function Roll({ value }: { value: string }) {
  return (
    <span className="inline-flex overflow-hidden align-bottom">
      <span key={value} className="basket-roll tabular-nums">
        {value}
      </span>
    </span>
  );
}

function Cart({
  lines,
  onQty,
  onRemove,
  status,
  onCheckout,
  onReset,
  onClose,
  badgeKey,
}: {
  lines: Line[];
  onQty: (id: ArtKey, d: number) => void;
  onRemove: (id: ArtKey) => void;
  status: "idle" | "busy" | "done";
  onCheckout: () => void;
  onReset: () => void;
  onClose?: () => void;
  badgeKey: number;
}) {
  const live = lines.filter((l) => !l.leaving);
  const count = live.reduce((n, l) => n + l.qty, 0);
  const sub = live.reduce((n, l) => n + l.qty * BY_ID[l.id].price, 0);
  const free = sub >= FREE_AT;
  const fee = sub === 0 || free ? 0 : DELIVERY;
  const pct = Math.min(100, Math.round((sub / FREE_AT) * 100));

  if (status === "done") {
    return (
      <div className="basket-pop flex h-full flex-col items-center justify-center px-6 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground">
          <svg viewBox="0 0 24 24" className="basket-check size-8" aria-hidden>
            <path
              d="M5 12.5 L10 17 L19 7.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <p className="mt-4 text-[17px] font-semibold">Order on its way</p>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Arriving 5:10 to 5:30 pm at 14 Alder Row
        </p>
        <p className="mt-3 font-mono text-[12px] text-muted-foreground">GR-40218</p>
        <button
          type="button"
          onClick={onReset}
          className="drape-press mt-5 h-10 rounded-full border border-border bg-card px-5 text-[13px] font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Start a new basket
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <h3 className="text-[17px] font-semibold">My cart</h3>
        <span
          key={badgeKey}
          className="basket-bump grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-semibold text-[#1A5C46] tabular-nums dark:bg-[#1D3A2D] dark:text-[#8FDDB8]"
        >
          {count}
        </span>
        {onClose ? (
          <button
            type="button"
            aria-label="Close cart"
            onClick={onClose}
            className="drape-press ml-auto grid size-9 place-items-center rounded-full bg-muted transition-colors hover:bg-border focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      <div className="mx-4 rounded-[14px] bg-accent px-3 py-2.5 dark:bg-[#183126]">
        <p className="flex items-center gap-2 text-[12px] font-medium text-[#1A5C46] dark:text-[#8FDDB8]">
          <Truck className="size-4 shrink-0" />
          {free ? (
            <span key="free" className="basket-roll">
              Free delivery unlocked
            </span>
          ) : (
            <span>
              Add <Roll value={money(FREE_AT - sub)} /> for free delivery
            </span>
          )}
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/70 dark:bg-white/10">
          <div className="basket-bar h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <ul className="mt-2 min-h-0 flex-1 overflow-y-auto px-4" style={{ scrollbarWidth: "thin" }}>
        {lines.length === 0 ? (
          <li className="py-10 text-center text-[13px] text-muted-foreground">
            Your basket is empty. Tap + on anything fresh.
          </li>
        ) : null}
        {lines.map((l) => {
          const p = BY_ID[l.id];
          return (
            <li key={l.id} className="basket-line" data-leaving={l.leaving || undefined}>
              <div className="min-h-0 overflow-hidden">
                <div className="basket-line-in flex items-center gap-3 border-b border-border py-2.5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-[#F6F5EF] dark:bg-[#1C2420]">
                    <Produce art={l.id} className="size-9" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">{p.name}</p>
                    <p className="text-[11px] text-muted-foreground">{p.unit}</p>
                    <p className="mt-0.5 text-[13px] font-bold">
                      <Roll value={money(p.price * l.qty)} />
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <button
                      type="button"
                      aria-label={`Remove ${p.name}`}
                      onClick={() => onRemove(l.id)}
                      className="drape-press grid size-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <X className="size-3.5" />
                    </button>
                    <div className="flex h-8 items-center rounded-full border border-border">
                      <button
                        type="button"
                        aria-label={`One less ${p.name}`}
                        onClick={() => onQty(l.id, -1)}
                        className="drape-press grid size-8 place-items-center rounded-full transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-5 text-center text-[13px] font-semibold">
                        <Roll value={String(l.qty)} />
                      </span>
                      <button
                        type="button"
                        aria-label={`One more ${p.name}`}
                        onClick={() => onQty(l.id, 1)}
                        className="drape-press grid size-8 place-items-center rounded-full transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="px-4 pt-3 pb-4">
        <dl className="grid gap-1 text-[13px]">
          <div className="flex justify-between text-muted-foreground">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">
              <Roll value={money(sub)} />
            </dd>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <dt>Delivery</dt>
            <dd className="tabular-nums">{fee === 0 && sub > 0 ? "Free" : money(fee)}</dd>
          </div>
          <div className="mt-1 flex justify-between text-[15px] font-bold">
            <dt>Total</dt>
            <dd className="tabular-nums">
              <Roll value={money(sub + fee)} />
            </dd>
          </div>
        </dl>
        <button
          type="button"
          disabled={count === 0 || status === "busy"}
          onClick={onCheckout}
          className="drape-press mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-[14px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
        >
          {status === "busy" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <>
              Checkout <ArrowRight className="size-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- shell */

export function BasketShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const deskCart = useRef<HTMLSpanElement>(null);
  const phoneCart = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  const flyId = useRef(0);
  const [lines, setLines] = useState<Line[]>(START);
  const [cat, setCat] = useState<Cat>("all");
  const [query, setQuery] = useState("");
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const [badgeKey, setBadgeKey] = useState(0);
  const [sheet, setSheet] = useState(false);
  const [status, setStatus] = useState<"idle" | "busy" | "done">("idle");

  useEffect(() => {
    const list = timers.current;
    return () => {
      for (const t of list) clearTimeout(t);
    };
  }, []);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheet(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  const count = lines.filter((l) => !l.leaving).reduce((n, l) => n + l.qty, 0);

  const add = (id: ArtKey, from: HTMLElement | null) => {
    if (status === "done") setStatus("idle");
    const box = root.current?.getBoundingClientRect();
    const target = [deskCart.current, phoneCart.current]
      .map((el) => el?.getBoundingClientRect())
      .find((r) => r && r.width > 0);
    const src = from?.getBoundingClientRect();
    if (box && target && src) {
      const key = ++flyId.current;
      const x = src.left - box.left + src.width / 2 - 28;
      const y = src.top - box.top + src.height / 2 - 28;
      const dx = target.left - box.left + target.width / 2 - 28 - x;
      const dy = target.top - box.top + target.height / 2 - 28 - y;
      setFlyers((f) => [...f, { key, art: id, x, y, dx, dy }]);
      later(() => setFlyers((f) => f.filter((v) => v.key !== key)), 600);
    }
    later(
      () => {
        setLines((ls) => {
          const hit = ls.find((l) => l.id === id);
          if (hit)
            return ls.map((l) => (l.id === id ? { ...l, qty: l.qty + 1, leaving: false } : l));
          return [...ls, { id, qty: 1 }];
        });
        setBadgeKey((k) => k + 1);
      },
      status === "done" ? 0 : 480,
    );
  };

  const remove = (id: ArtKey) => {
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, leaving: true } : l)));
    later(() => setLines((ls) => ls.filter((l) => !(l.id === id && l.leaving))), 320);
    setBadgeKey((k) => k + 1);
  };

  const qty = (id: ArtKey, d: number) => {
    const line = lines.find((l) => l.id === id);
    if (!line) return;
    if (line.qty + d <= 0) return remove(id);
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, qty: l.qty + d } : l)));
    setBadgeKey((k) => k + 1);
  };

  const checkout = () => {
    setStatus("busy");
    later(() => {
      setStatus("done");
      setLines([]);
      notify("Order placed · arriving 5:10 to 5:30 pm");
    }, 900);
  };

  const reset = () => {
    setStatus("idle");
    setSheet(false);
  };

  const q = query.trim().toLowerCase();
  const shown = PRODUCTS.filter(
    (p) => (cat === "all" || p.cat === cat) && (!q || p.name.toLowerCase().includes(q)),
  );

  const cartProps = {
    lines,
    onQty: qty,
    onRemove: remove,
    status,
    onCheckout: checkout,
    onReset: reset,
    badgeKey,
  };

  const focus =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="basket-css" precedence="medium">
        {CSS}
      </style>
      <div className="basket-wash absolute inset-0" aria-hidden />

      <div className="relative flex h-full flex-col">
        {/* header */}
        <header className="drape-enter flex flex-wrap items-center gap-x-4 gap-y-3 px-4 pt-4 pb-3 @3xl:flex-nowrap @3xl:px-6">
          <button
            type="button"
            onClick={() => notify("Delivering to Home · 14 Alder Row")}
            className={cn(
              "drape-press flex min-w-0 items-center gap-2.5 rounded-full text-left",
              focus,
            )}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-primary">
              <MapPin className="size-[18px]" />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] text-muted-foreground">Deliver to</span>
              <span className="flex items-center gap-1 text-[14px] font-semibold">
                Home · 14 Alder Row <ChevronDown className="size-3.5" />
              </span>
            </span>
          </button>
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => notify("No new offers since this morning")}
            className={cn(
              "drape-press relative ml-auto grid size-10 place-items-center rounded-full bg-card transition-colors hover:bg-muted @3xl:order-3",
              focus,
            )}
          >
            <Bell className="size-[18px]" />
            <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-[#E2572E] ring-2 ring-card" />
          </button>
          <label className="relative order-last w-full @3xl:order-2 @3xl:ml-auto @3xl:w-80">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for products..."
              className="h-[42px] w-full rounded-[14px] border border-border bg-card pr-3 pl-10 text-[14px] outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/40"
            />
          </label>
        </header>

        <div className="flex min-h-0 flex-1 gap-4 @3xl:pl-2">
          {/* shop */}
          <div
            className="min-h-0 flex-1 overflow-y-auto px-4 pb-24 @3xl:px-4 @4xl:pb-6"
            style={{ scrollbarWidth: "thin" }}
          >
            {/* promo */}
            <section
              className="drape-enter relative flex items-center overflow-hidden rounded-[20px] bg-accent px-5 py-5 dark:bg-[#173327] @xl:px-7"
              style={at(1)}
            >
              <div className="relative z-10 max-w-[15rem] @xl:max-w-[20rem]">
                <p className="text-[12px] font-medium text-[#1A5C46] dark:text-[#8FDDB8]">
                  This week only
                </p>
                <h2 className="mt-1 font-heading text-[24px] leading-[1.1] font-bold tracking-[-0.02em] @xl:text-[30px]">
                  <span className="text-primary">Fresh greens</span>
                  <br />
                  up to 30% off
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setCat("veg");
                    notify("Showing vegetables on offer");
                  }}
                  className={cn(
                    "drape-press mt-3.5 inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90",
                    focus,
                  )}
                >
                  Shop now <ArrowRight className="size-3.5" />
                </button>
              </div>
              <svg
                viewBox="0 0 160 120"
                className="absolute -right-6 bottom-0 h-[118px] @xl:right-4 @xl:h-[140px]"
                aria-hidden
              >
                <path
                  d="M40 54 C 40 14 120 14 120 54"
                  stroke="#9A6A36"
                  strokeWidth="6"
                  fill="none"
                />
                <g transform="translate(36 20) scale(0.9)">{ART.broccoli}</g>
                <g transform="translate(70 16) scale(0.85)">{ART.carrot}</g>
                <g transform="translate(92 30) scale(0.7)">{ART.tomato}</g>
                <path d="M22 56 L 138 56 L 126 112 L 34 112 Z" fill="#C98A44" />
                <path
                  d="M28 70 H 132 M 30 84 H 130 M 32 98 H 128"
                  stroke="#A86E31"
                  strokeWidth="3"
                />
                <path
                  d="M50 56 L 54 112 M 80 56 V 112 M 110 56 L 106 112"
                  stroke="#A86E31"
                  strokeWidth="3"
                />
                <rect x="18" y="50" width="124" height="10" rx="5" fill="#B07A3C" />
              </svg>
            </section>

            {/* categories */}
            <div
              role="radiogroup"
              aria-label="Categories"
              className="drape-enter mt-4 grid grid-cols-6 gap-2 @xl:gap-3"
              style={at(2)}
            >
              {CATS.map((c) => {
                const on = cat === c.key;
                return (
                  // biome-ignore lint/a11y/useSemanticElements: a tile button that behaves like a radio
                  <button
                    key={c.key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setCat(c.key)}
                    className={cn(
                      "basket-cat drape-press flex flex-col items-center gap-1.5",
                      focus,
                      "rounded-[14px]",
                    )}
                  >
                    <span
                      className={cn(
                        "grid aspect-square w-full max-w-14 place-items-center rounded-[14px] border-2",
                        on
                          ? "border-primary bg-card"
                          : "border-transparent bg-[#F6F5EF] dark:bg-[#1C2420]",
                      )}
                    >
                      <c.icon className={cn("size-5 @xl:size-6", c.tint)} strokeWidth={1.8} />
                    </span>
                    <span
                      className={cn(
                        "max-w-full truncate text-[11px] @xl:text-[12px]",
                        on ? "font-semibold" : "text-muted-foreground",
                      )}
                    >
                      {c.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* flash deals */}
            <div className="drape-enter mt-5 flex items-center justify-between gap-3" style={at(3)}>
              <div className="flex items-center gap-3">
                <h3 className="text-[17px] font-semibold">Flash deals</h3>
                <Countdown />
              </div>
              <button
                type="button"
                onClick={() => {
                  setCat("all");
                  setQuery("");
                }}
                className={cn(
                  "drape-press rounded-full text-[13px] font-semibold text-primary hover:underline",
                  focus,
                )}
              >
                See all
              </button>
            </div>

            {/* products */}
            <ul
              key={`${cat}-${q}`}
              className="mt-3 grid grid-cols-2 gap-3 @xl:grid-cols-3 @3xl:grid-cols-4"
            >
              {shown.length === 0 ? (
                <li className="col-span-full py-10 text-center text-[13px] text-muted-foreground">
                  Nothing matches “{query}”. Try “berries”.
                </li>
              ) : null}
              {shown.map((p, i) => {
                const inCart = lines.find((l) => l.id === p.id && !l.leaving)?.qty ?? 0;
                return (
                  <li
                    key={p.id}
                    className="basket-tile basket-grid-in relative flex flex-col rounded-[14px] bg-[#F6F5EF] p-3 dark:bg-[#1A221E]"
                    style={at(i) as CSSProperties}
                  >
                    {p.old ? (
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-[#FBE3D8] px-2 py-0.5 text-[10px] font-semibold text-[#A8381A] dark:bg-[#3A2118] dark:text-[#FF9C7E]">
                        -{Math.round((1 - p.price / p.old) * 100)}%
                      </span>
                    ) : null}
                    <span className="mt-1 grid h-24 place-items-center @xl:h-[104px]">
                      <span className="basket-art block size-20 @xl:size-[88px]" data-art={p.id}>
                        <Produce art={p.id} className="size-full" />
                      </span>
                    </span>
                    <p className="mt-2 truncate text-[14px] font-semibold">{p.name}</p>
                    <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                      {p.unit}
                      <span aria-hidden>·</span>
                      <Star className="size-3 fill-[#E9A52B] text-[#E9A52B]" />
                      {p.rating}
                    </p>
                    <div className="mt-2 flex items-end justify-between">
                      <p className="text-[15px] leading-none font-bold">
                        {money(p.price)}
                        {p.old ? (
                          <span className="ml-1.5 text-[11px] font-normal text-muted-foreground line-through">
                            {money(p.old)}
                          </span>
                        ) : null}
                      </p>
                      <button
                        type="button"
                        aria-label={`Add ${p.name} to cart${inCart ? `, ${inCart} in cart` : ""}`}
                        onClick={(e) =>
                          add(
                            p.id,
                            e.currentTarget
                              .closest("li")
                              ?.querySelector<HTMLElement>("[data-art]") ?? null,
                          )
                        }
                        className={cn(
                          "drape-press relative grid size-8 place-items-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-110",
                          focus,
                        )}
                      >
                        <Plus className="size-4" strokeWidth={2.5} />
                        {inCart ? (
                          <span
                            key={inCart}
                            className="basket-bump absolute -top-1.5 -right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-card px-1 text-[10px] font-bold text-primary ring-1 ring-border"
                          >
                            {inCart}
                          </span>
                        ) : null}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* desktop cart */}
          <aside
            aria-label="Cart"
            className="drape-enter mr-4 mb-4 hidden w-[300px] shrink-0 flex-col overflow-hidden rounded-[20px] bg-card @4xl:flex"
            style={at(4)}
          >
            <div className="relative flex min-h-0 flex-1 flex-col">
              <span
                ref={deskCart}
                aria-hidden
                className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-accent text-[#1A5C46] dark:bg-[#183126] dark:text-[#8FDDB8]"
              >
                <ShoppingBasket className="size-[18px]" />
              </span>
              <Cart {...cartProps} />
            </div>
          </aside>
        </div>

        {/* phone tab bar */}
        <nav
          aria-label="Shop"
          className="drape-enter absolute inset-x-0 bottom-0 z-20 flex h-16 items-end justify-around border-t border-border bg-card px-2 pb-2 @4xl:hidden"
          style={at(5)}
        >
          {[
            { label: "Home", icon: House, on: true },
            { label: "Categories", icon: LayoutGrid },
          ].map((t) => (
            <button
              key={t.label}
              type="button"
              aria-current={t.on ? "page" : undefined}
              className={cn(
                "drape-press flex w-14 flex-col items-center gap-0.5 rounded-lg text-[10px]",
                t.on ? "font-semibold text-primary" : "text-muted-foreground",
                focus,
              )}
            >
              <t.icon className="size-5" />
              {t.label}
            </button>
          ))}
          <button
            ref={phoneCart}
            type="button"
            aria-label={`Open cart, ${count} items`}
            aria-expanded={sheet}
            onClick={() => setSheet(true)}
            className={cn(
              "drape-press relative -mt-8 mb-1 grid size-14 place-items-center self-start rounded-full bg-primary text-primary-foreground ring-4 ring-background",
              focus,
            )}
          >
            <ShoppingBasket className="size-6" />
            <span
              key={badgeKey}
              className="basket-bump absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#E2572E] px-1 text-[11px] font-bold text-white tabular-nums"
            >
              {count}
            </span>
          </button>
          {[
            { label: "Orders", icon: ClipboardList },
            { label: "Profile", icon: User },
          ].map((t) => (
            <button
              key={t.label}
              type="button"
              className={cn(
                "drape-press flex w-14 flex-col items-center gap-0.5 rounded-lg text-[10px] text-muted-foreground",
                focus,
              )}
            >
              <t.icon className="size-5" />
              {t.label}
            </button>
          ))}
        </nav>

        {/* phone sheet */}
        <div
          aria-hidden
          onClick={() => setSheet(false)}
          className={cn(
            "basket-scrim absolute inset-0 z-30 bg-black/30 @4xl:hidden",
            sheet ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        />
        <section
          aria-label="Cart"
          inert={!sheet}
          className="basket-sheet absolute inset-x-0 bottom-0 z-40 h-[82%] rounded-t-[24px] bg-card @4xl:hidden"
          style={{ transform: sheet ? "translateY(0)" : "translateY(104%)" }}
        >
          <span aria-hidden className="mx-auto mt-2 block h-1 w-10 rounded-full bg-border" />
          <div className="h-[calc(100%-12px)]">
            <Cart {...cartProps} onClose={() => setSheet(false)} />
          </div>
        </section>
      </div>

      {flyers.map((f) => (
        <span
          key={f.key}
          aria-hidden
          className="basket-fly"
          style={
            {
              left: f.x,
              top: f.y,
              "--dx": `${f.dx}px`,
              "--dy": `${f.dy}px`,
            } as CSSProperties
          }
        >
          <Produce art={f.art} className="size-full" />
        </span>
      ))}
    </div>
  );
}
