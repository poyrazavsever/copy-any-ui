"use client";

import { Check, ChevronLeft, ChevronRight, Globe, Minus, Plus } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Fieldbook: a botanical expedition's site explorer, typed up on parchment. Pick a site from the
 * tabs or the arrows and a rust route draws itself across the faded map, the marker glides after
 * it and the survey record swaps, its plate drawing line by line. Zoom eases the map in and out.
 */

const CSS = `
@keyframes fieldbook-draw {
  from { stroke-dasharray: 1; stroke-dashoffset: 1; }
  to { stroke-dasharray: 1; stroke-dashoffset: 0; }
}
@keyframes fieldbook-ring {
  0% { transform: scale(0.6); opacity: 0.9; }
  100% { transform: scale(2.4); opacity: 0; }
}
@keyframes fieldbook-fade {
  from { opacity: 0; transform: translateY(4px); }
}
.fieldbook-draw { animation: fieldbook-draw 1400ms cubic-bezier(0.45, 0, 0.25, 1) both; }
.fieldbook-plate * { animation: fieldbook-draw 1800ms cubic-bezier(0.45, 0, 0.25, 1) both; }
.fieldbook-ring { transform-box: fill-box; transform-origin: center; animation: fieldbook-ring 2.4s ease-out infinite; }
.fieldbook-fade { animation: fieldbook-fade 500ms cubic-bezier(0.45, 0, 0.25, 1) both; }
.fieldbook-pan { transition: transform 1000ms cubic-bezier(0.45, 0, 0.25, 1); }
.fieldbook-glide { transition: transform 1100ms cubic-bezier(0.45, 0, 0.25, 1) 250ms; }
@media (prefers-reduced-motion: reduce) {
  .fieldbook-draw, .fieldbook-plate *, .fieldbook-ring, .fieldbook-fade { animation: none; }
  .fieldbook-pan, .fieldbook-glide { transition: none; }
}
`;

/* ------------------------------------------------------------------ map */

// Equirectangular, cropped to 82°N–68°S: x = lon + 180, y = 82 - lat.
const LAND: number[][][] = [
  // North America
  [
    [-168, 66],
    [-160, 71],
    [-140, 70],
    [-125, 70],
    [-95, 72],
    [-80, 73],
    [-65, 62],
    [-55, 52],
    [-66, 45],
    [-75, 38],
    [-81, 31],
    [-80, 25],
    [-82, 29],
    [-90, 30],
    [-97, 26],
    [-97, 21],
    [-92, 18],
    [-87, 21],
    [-83, 15],
    [-78, 8],
    [-80, 8],
    [-85, 11],
    [-92, 15],
    [-105, 20],
    [-110, 24],
    [-115, 30],
    [-117, 33],
    [-124, 40],
    [-124, 48],
    [-131, 55],
    [-140, 60],
    [-152, 59],
    [-165, 60],
  ],
  // Greenland
  [
    [-55, 60],
    [-45, 60],
    [-20, 70],
    [-20, 80],
    [-40, 83],
    [-65, 80],
    [-72, 77],
    [-55, 70],
  ],
  // South America
  [
    [-78, 8],
    [-72, 12],
    [-62, 10],
    [-50, 0],
    [-35, -5],
    [-38, -13],
    [-40, -22],
    [-48, -27],
    [-58, -38],
    [-65, -42],
    [-68, -55],
    [-73, -50],
    [-75, -40],
    [-71, -30],
    [-70, -18],
    [-76, -14],
    [-81, -5],
    [-80, 0],
  ],
  // Eurasia
  [
    [-10, 36],
    [-9, 43],
    [-2, 44],
    [-5, 48],
    [0, 50],
    [8, 54],
    [10, 58],
    [5, 62],
    [14, 68],
    [25, 71],
    [40, 68],
    [60, 70],
    [70, 73],
    [90, 76],
    [110, 77],
    [140, 72],
    [160, 70],
    [180, 68],
    [178, 62],
    [162, 58],
    [156, 51],
    [142, 47],
    [135, 43],
    [129, 35],
    [122, 31],
    [121, 25],
    [110, 20],
    [106, 10],
    [100, 13],
    [100, 3],
    [104, 1],
    [98, 8],
    [93, 18],
    [88, 22],
    [80, 15],
    [77, 8],
    [73, 18],
    [67, 25],
    [57, 25],
    [56, 27],
    [48, 30],
    [50, 26],
    [59, 22],
    [52, 13],
    [43, 13],
    [35, 28],
    [34, 31],
    [36, 36],
    [28, 37],
    [26, 40],
    [20, 40],
    [15, 38],
    [18, 40],
    [12, 44],
    [8, 44],
    [3, 43],
    [-1, 37],
    [-6, 36],
  ],
  // Africa
  [
    [-17, 21],
    [-16, 12],
    [-8, 4],
    [5, 5],
    [9, 4],
    [9, -1],
    [13, -12],
    [12, -18],
    [15, -27],
    [18, -34],
    [25, -34],
    [32, -28],
    [35, -22],
    [40, -15],
    [40, -5],
    [51, 11],
    [43, 12],
    [37, 20],
    [32, 31],
    [20, 32],
    [10, 37],
    [-5, 36],
    [-10, 30],
  ],
  // Australia, Tasmania
  [
    [114, -22],
    [122, -18],
    [130, -12],
    [136, -12],
    [142, -11],
    [146, -19],
    [153, -26],
    [150, -37],
    [141, -38],
    [135, -34],
    [129, -32],
    [115, -34],
  ],
  [
    [145, -41],
    [148, -41],
    [147, -43.5],
    [145, -42.5],
  ],
  // Islands
  [
    [95, 5],
    [98, 4],
    [106, -6],
    [102, -5],
  ],
  [
    [109, 1],
    [117, 7],
    [119, 0],
    [116, -4],
    [110, -3],
  ],
  [
    [131, -1],
    [141, -3],
    [150, -10],
    [141, -9],
    [132, -4],
  ],
  [
    [130, 31],
    [141, 36],
    [142, 44],
    [140, 40],
    [132, 34],
  ],
  [
    [-5, 50],
    [1, 51],
    [-2, 56],
    [-6, 58],
    [-5, 55],
    [-3, 54],
  ],
  [
    [44, -25],
    [47, -25],
    [50, -15],
    [49, -12],
    [44, -17],
  ],
  [
    [172, -34],
    [178, -38],
    [174, -41],
    [167, -46],
    [172, -41],
  ],
  [
    [11, 78],
    [18, 80],
    [27, 80],
    [22, 77],
    [15, 77],
  ],
];

const px = (lon: number) => lon + 180;
const py = (lat: number) => 82 - lat;

const LAND_D = LAND.map(
  (poly) => `M${poly.map(([lon, lat]) => `${px(lon)} ${py(lat)}`).join(" L")} Z`,
).join(" ");

/* ---------------------------------------------------------------- sites */

type Plate = "tumbo" | "bloom" | "fern" | "cone" | "lily" | "cushion";
type Site = {
  common: string;
  name: string;
  author: string;
  family: string;
  habit: string;
  confidence: string;
  place: string;
  lat: number;
  lon: number;
  plate: Plate;
  overview: string;
  habitat: string;
  notes: string;
  checks: [boolean, boolean, boolean];
};

const SITES: Site[] = [
  {
    common: "Tree tumbo",
    name: "Welwitschia mirabilis",
    author: "Hook.f.",
    family: "Welwitschiaceae",
    habit: "Two-leaved shrub",
    confidence: "0.96 · high",
    place: "Gravel plains, Namib Desert, Namibia",
    lat: -22.6,
    lon: 15.0,
    plate: "tumbo",
    overview:
      "A desert cone-bearer that grows just two leaves in its whole life. They lengthen from the base for centuries, splitting into ribbons as the tips wear away. The oldest plants on this plot are thought to be well over a thousand years old.",
    habitat:
      "Fog-fed gravel plain 40 km inland, 420 m. Plot of 50 × 50 m; 112 plants tagged. Almost no rain: moisture arrives as coastal fog most mornings.",
    notes:
      "Voucher 2231. Female cones ripe on 31 plants; seed taken under permit. Two plants show beetle damage on the leaf bases.",
    checks: [true, true, true],
  },
  {
    common: "Corpse lily",
    name: "Rafflesia arnoldii",
    author: "R.Br.",
    family: "Rafflesiaceae",
    habit: "Holoparasite",
    confidence: "0.88 · high",
    place: "Lowland rainforest, Bengkulu, Sumatra",
    lat: -3.8,
    lon: 102.3,
    plate: "bloom",
    overview:
      "A parasite with no leaves, stem or roots of its own, living as threads inside a forest vine. When it flowers it makes the largest single bloom known, close to a metre across, smelling of carrion to draw in flies. Each flower lasts about a week.",
    habitat:
      "Secondary forest edge, 300 m, on Tetrastigma vines. Seven buds recorded along a 1.2 km transect, two open during the visit.",
    notes:
      "Photographed only; no tissue taken. Buds mapped to the metre for the next team. Bloom 2 measured 81 cm across.",
    checks: [true, false, false],
  },
  {
    common: "Soft tree fern",
    name: "Dicksonia antarctica",
    author: "Labill.",
    family: "Dicksoniaceae",
    habit: "Tree fern",
    confidence: "0.99 · certain",
    place: "Wet gully forest, Mount Field, Tasmania",
    lat: -42.7,
    lon: 146.6,
    plate: "fern",
    overview:
      "A slow tree fern whose trunk is a dense mat of its own roots, adding only a few centimetres a year. Fronds unroll from a crown at the top, and the fibrous trunk carries mosses and smaller ferns of its own.",
    habitat:
      "Cool temperate gully under mountain ash, 260 m. 46 trunks measured; the tallest at 5.4 m, which puts it at several centuries old.",
    notes:
      "Voucher 2236 (frond). Epiphytes listed separately on sheet 14. Track to the plot washed out below the second bridge.",
    checks: [true, true, true],
  },
  {
    common: "Giant sequoia",
    name: "Sequoiadendron giganteum",
    author: "(Lindl.) J.Buchholz",
    family: "Cupressaceae",
    habit: "Conifer, emergent",
    confidence: "0.99 · certain",
    place: "Western slope, Sierra Nevada, California",
    lat: 36.5,
    lon: -118.8,
    plate: "cone",
    overview:
      "By volume, the largest single-stemmed tree alive. Its spongy bark, up to 60 cm thick, shrugs off ground fires, and many of its small cones stay shut for years until heat opens them and lets the seed fall onto clear ground.",
    habitat:
      "Mixed conifer grove, 2,050 m, granite soils. 212 stems mapped one by one; the tallest at 84 m. Burned in part four summers ago.",
    notes:
      "Voucher 2240 (cone and shoot). Seedling count after the fire: 38 per 100 m². Bark sample for the dating lab.",
    checks: [true, true, true],
  },
  {
    common: "Giant water lily",
    name: "Victoria amazonica",
    author: "(Poepp.) Sowerby",
    family: "Nymphaeaceae",
    habit: "Aquatic herb",
    confidence: "0.93 · high",
    place: "Floodplain lake, near Manaus, Brazil",
    lat: -3.1,
    lon: -60.0,
    plate: "lily",
    overview:
      "A water lily with round, rimmed leaves up to three metres across, braced by a lattice of spiny ribs underneath. Its flower opens white on its first night, closes, and opens again on the second evening a deep pink.",
    habitat:
      "Still backwater of a seasonal floodplain lake, 30 m. Water depth 1.8 m at survey. 27 leaves counted, the widest 2.4 m.",
    notes:
      "Second-night flower seen at 18:40. Leaf rib cross-section drawn on sheet 19. Caimans present, so no wading.",
    checks: [true, true, false],
  },
  {
    common: "Purple saxifrage",
    name: "Saxifraga oppositifolia",
    author: "L.",
    family: "Saxifragaceae",
    habit: "Cushion plant",
    confidence: "0.97 · high",
    place: "Coastal tundra, Adventdalen, Svalbard",
    lat: 78.2,
    lon: 15.6,
    plate: "cushion",
    overview:
      "One of the first plants to flower after the Arctic thaw: a low cushion of tiny paired leaves that covers itself in magenta stars within days of the snow going. It roots in cracks and gravel with hardly any soil.",
    habitat:
      "Frost-sorted gravel on a river terrace, 40 m. 1 × 1 m frames at 20 points; cover between 2% and 31%.",
    notes:
      "Flowering 11 days earlier than the 1990s record for this valley. Frames left in place for the autumn visit.",
    checks: [false, false, false],
  },
];

const CHECK_LABELS = ["Plot staked & tagged", "Voucher pressed", "Soil core sealed"];
const ZOOMS = [1, 1.5, 2.25, 3.4];

const r2 = (v: number) => Math.round(v * 100) / 100;
const pad = (n: number) => String(n).padStart(2, "0");
const coord = (v: number) => (v >= 0 ? `+${v.toFixed(2)}` : v.toFixed(2));

/* --------------------------------------------------------------- plates */

function polar(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return [r2(cx + r * Math.cos(a)), r2(cy + r * Math.sin(a))] as const;
}

function fronds() {
  const out: string[] = [];
  const ends = [
    [150, 46, 112, 14],
    [140, 70, 116, 40],
    [10, 46, 48, 14],
    [20, 70, 46, 40],
    [92, 4, 90, 18],
  ];
  for (const [ex, ey, cx, cy] of ends) {
    out.push(`M80 46 Q${cx} ${cy} ${ex} ${ey}`);
    for (let k = 1; k <= 7; k++) {
      const t = k / 8.5;
      const x = (1 - t) ** 2 * 80 + 2 * (1 - t) * t * cx + t * t * ex;
      const y = (1 - t) ** 2 * 46 + 2 * (1 - t) * t * cy + t * t * ey;
      const len = 9 * (1 - t * 0.6);
      out.push(`M${r2(x)} ${r2(y)} l${r2(len * 0.5)} ${r2(len)}`);
      out.push(`M${r2(x)} ${r2(y)} l${r2(-len * 0.5)} ${r2(len * 0.6)}`);
    }
  }
  return out;
}

function PlateArt({ plate }: { plate: Plate }) {
  let paths: string[] = [];
  let dots: Array<[number, number, number]> = [];
  if (plate === "tumbo") {
    paths = [
      "M70 78 Q80 70 90 78 Q88 86 80 86 Q72 86 70 78 Z",
      "M72 80 C55 82 35 88 12 96",
      "M72 82 C56 88 40 96 22 104",
      "M73 84 C60 92 48 100 38 108",
      "M88 80 C105 82 125 88 148 96",
      "M88 82 C104 88 120 96 138 104",
      "M87 84 C100 92 112 100 122 108",
      "M78 72 L74 56",
      "M82 72 L86 54",
      "M80 72 L80 50",
      "M6 108 H154",
    ];
    dots = [
      [74, 52, 4],
      [86, 50, 4],
      [80, 46, 4],
    ];
  } else if (plate === "bloom") {
    for (let i = 0; i < 5; i++) {
      const [x, y] = polar(80, 58, 27, i * 72 - 90);
      dots.push([x, y, 19]);
      const [sx, sy] = polar(80, 58, 33, i * 72 - 80);
      dots.push([sx, sy, 2]);
      const [tx, ty] = polar(80, 58, 30, i * 72 - 104);
      dots.push([tx, ty, 1.6]);
    }
    dots.push([80, 58, 13], [80, 58, 7]);
    paths = ["M80 58 m-4 0 h8 M80 58 m0 -4 v8"];
  } else if (plate === "fern") {
    paths = [
      "M77 108 L78 48 M83 108 L82 48",
      "M78 60 h5 M78 72 h5 M78 84 h5 M78 96 h5",
      ...fronds(),
    ];
  } else if (plate === "cone") {
    paths = [
      "M40 92 C52 80 62 64 70 40",
      "M70 40 C82 28 100 20 128 18",
      ...Array.from({ length: 8 }, (_, i) => {
        const x = 76 + i * 7;
        const y = r2(34 - i * 2);
        return `M${x} ${y} l4 -6 M${x} ${y} l5 5`;
      }),
      "M40 92 C28 92 24 70 30 58 C36 46 50 46 56 58 C62 70 56 92 40 92 Z",
      "M31 62 Q43 56 55 62 M30 72 Q43 66 56 72 M31 82 Q43 76 54 82",
      "M36 54 Q38 74 36 90 M44 52 Q46 72 44 91",
    ];
  } else if (plate === "lily") {
    paths = [
      "M16 82 C16 62 144 62 144 82",
      "M16 82 C16 100 144 100 144 82",
      "M16 82 C16 76 144 76 144 82",
      ...Array.from({ length: 9 }, (_, i) => {
        const [x, y] = polar(80, 84, 58, 200 + i * 17.5);
        return `M80 84 L${x} ${r2(84 + (y - 84) * 0.22)}`;
      }),
      "M80 74 C70 60 70 44 80 34 C90 44 90 60 80 74 Z",
      "M80 74 C64 66 58 52 62 40 C72 48 78 60 80 74",
      "M80 74 C96 66 102 52 98 40 C88 48 82 60 80 74",
    ];
  } else {
    paths = ["M14 104 C30 70 130 70 146 104", "M10 104 H150"];
    const spots = [
      [42, 84],
      [64, 76],
      [88, 75],
      [112, 82],
      [130, 94],
      [28, 96],
      [76, 90],
      [100, 92],
    ];
    for (const [cx, cy] of spots) {
      for (let p = 0; p < 5; p++) {
        const [x, y] = polar(cx, cy, 4, p * 72 - 90);
        dots.push([x, y, 3]);
      }
      dots.push([cx, cy, 1.2]);
    }
  }
  return (
    <svg viewBox="0 0 160 112" className="h-full w-full" aria-hidden>
      <g
        className="fieldbook-plate"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths.map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
        {dots.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}-${r}`} cx={cx} cy={cy} r={r} pathLength={1} />
        ))}
      </g>
    </svg>
  );
}

/* ---------------------------------------------------------------- shell */

const LABEL = "text-[11px] font-bold tracking-[0.12em] uppercase";
const BOX = "rounded-[var(--radius-sm)] border";

export function FieldbookShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const uid = useId().replace(/:/g, "");
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [zoom, setZoom] = useState(0);
  const [tab, setTab] = useState<"overview" | "habitat" | "notes">("overview");

  const site = SITES[i];
  const go = (n: number) => {
    const next = (n + SITES.length) % SITES.length;
    if (next === i) return;
    setPrev(i);
    setI(next);
  };

  const z = ZOOMS[zoom];
  const mx = px(site.lon);
  const my = py(site.lat);
  const fy = z === 1 ? 75 : Math.min(150 - 75 / z, Math.max(75 / z, my));
  const pan = `translate(180px, 75px) scale(${z}) translate(${-mx}px, ${-fy}px)`;

  let route: string | null = null;
  if (prev !== null) {
    const ax = px(SITES[prev].lon);
    const ay = py(SITES[prev].lat);
    const cx = r2((ax + mx) / 2);
    const cy = r2(Math.min(ay, my) - Math.abs(mx - ax) * 0.22 - 6);
    route = `M${ax} ${ay} Q${cx} ${cy} ${mx} ${my}`;
  }

  const done = SITES.filter((s) => s.checks.every(Boolean)).length;
  const text = tab === "overview" ? site.overview : tab === "habitat" ? site.habitat : site.notes;

  return (
    <div className="relative flex h-[38rem] flex-col overflow-hidden bg-background text-foreground">
      <style href="fieldbook-css" precedence="medium">
        {CSS}
      </style>

      {/* Specimen tabs */}
      <div className="drape-enter flex shrink-0 items-center border-b" style={at(0)}>
        <div
          role="tablist"
          aria-label="Specimens"
          className="flex min-w-0 flex-1 overflow-x-auto px-2"
          style={{ scrollbarWidth: "none" }}
        >
          {SITES.map((s, k) => (
            <button
              key={s.name}
              type="button"
              role="tab"
              aria-selected={k === i}
              onClick={() => go(k)}
              className={cn(
                LABEL,
                "relative shrink-0 px-3 py-3 whitespace-nowrap transition-colors",
                k === i ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {s.common}
              {k === i ? (
                <span className="drape-grow absolute inset-x-3 bottom-0 h-[2px] origin-left bg-primary" />
              ) : null}
            </button>
          ))}
        </div>
        <span className={cn(LABEL, "hidden shrink-0 px-3 text-muted-foreground @3xl:block")}>
          Herbarium · 2026
        </span>
        <button
          type="button"
          aria-label="Change projection"
          className="drape-press mr-2 grid size-8 shrink-0 place-items-center rounded-full border text-muted-foreground hover:text-foreground"
        >
          <Globe className="size-4" />
        </button>
      </div>

      <div
        className="min-h-0 flex-1 overflow-y-auto @3xl:grid @3xl:grid-cols-[minmax(0,1fr)_330px] @3xl:overflow-hidden"
        style={{ scrollbarWidth: "thin" }}
      >
        {/* Left: tallies and map */}
        <div className="flex flex-col @3xl:min-h-0">
          <div className="drape-enter grid shrink-0 border-b @2xl:grid-cols-3" style={at(1)}>
            <div className="p-4">
              <p className={cn(LABEL, "text-muted-foreground")}>Survey sites · season 3</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-[34px] leading-none">{pad(SITES.length)}</span>
                <span className="text-[12px] text-muted-foreground">
                  {done} of {SITES.length} plots complete
                </span>
              </div>
              <div className="mt-3 h-[3px] bg-foreground/10">
                <div
                  className="h-full bg-primary"
                  style={{ width: `${Math.round((done / SITES.length) * 100)}%` }}
                />
              </div>
            </div>
            <div className="hidden border-l border-dashed p-4 @2xl:block">
              <p className={cn(LABEL, "text-muted-foreground")}>Selected specimen</p>
              <dl key={i} className="fieldbook-fade mt-2 grid gap-1 text-[12px]">
                {[
                  ["Family", site.family],
                  ["Habit", site.habit],
                  ["Confidence", site.confidence],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2">
                    <dt className="text-muted-foreground uppercase">{k}</dt>
                    <dd className="truncate text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="hidden border-l border-dashed p-4 @2xl:block">
              <p className={cn(LABEL, "text-muted-foreground")}>Survey status</p>
              <ul key={i} className="fieldbook-fade mt-2 grid gap-1">
                {CHECK_LABELS.map((label, k) => (
                  <li
                    key={label}
                    className={cn(
                      "flex items-center gap-2 px-1.5 py-0.5 text-[12px]",
                      site.checks[k] ? "bg-foreground/[0.06]" : "text-muted-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-3 shrink-0 place-items-center border",
                        site.checks[k] && "border-foreground bg-foreground text-background",
                      )}
                    >
                      {site.checks[k] ? <Check className="size-2.5" strokeWidth={3} /> : null}
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className="drape-enter relative h-72 shrink-0 overflow-hidden @3xl:h-auto @3xl:min-h-0 @3xl:flex-1"
            style={at(2)}
          >
            <svg
              viewBox="0 0 360 150"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
              role="img"
              aria-label={`Map with ${site.place} marked`}
            >
              <defs>
                <mask
                  id={`${uid}-route`}
                  maskUnits="userSpaceOnUse"
                  x="-400"
                  y="-100"
                  width="1200"
                  height="400"
                >
                  {route ? (
                    <path
                      key={`${prev}-${i}`}
                      className="fieldbook-draw"
                      d={route}
                      pathLength={1}
                      fill="none"
                      stroke="#fff"
                      strokeWidth={6 / z}
                    />
                  ) : null}
                </mask>
              </defs>
              <g className="fieldbook-pan" style={{ transform: pan }}>
                <g stroke="currentColor" strokeOpacity="0.12" strokeDasharray="1 2" fill="none">
                  {[-120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map((v) => (
                    <path
                      key={`lon${v}`}
                      d={`M${px(v)} -200 V350 M${px(v) - 360} -200 V350 M${px(v) + 360} -200 V350`}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  {[60, 30, 0, -30, -60].map((v) => (
                    <path
                      key={`lat${v}`}
                      d={`M-400 ${py(v)} H800`}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </g>
                {[-360, 0, 360].map((dx) => (
                  <path
                    key={dx}
                    d={LAND_D}
                    transform={`translate(${dx} 0)`}
                    fill="currentColor"
                    fillOpacity="0.07"
                    stroke="currentColor"
                    strokeOpacity="0.28"
                    strokeWidth="0.7"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                {SITES.map((s, k) =>
                  k === i ? null : (
                    <circle
                      key={s.name}
                      cx={px(s.lon)}
                      cy={py(s.lat)}
                      r={1.4 / z}
                      fill="currentColor"
                      fillOpacity="0.45"
                    />
                  ),
                )}
                {route ? (
                  <path
                    d={route}
                    fill="none"
                    stroke="#A8402A"
                    strokeWidth="1.4"
                    strokeDasharray="4 4"
                    vectorEffect="non-scaling-stroke"
                    mask={`url(#${uid}-route)`}
                    className="dark:stroke-[#E08A6A]"
                  />
                ) : null}
                <g className="fieldbook-glide" style={{ transform: `translate(${mx}px, ${my}px)` }}>
                  <circle
                    className="fieldbook-ring"
                    r={5 / z}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle r={6 / z} fill="currentColor" fillOpacity="0.1" />
                  <circle r={2.8 / z} fill="currentColor" />
                </g>
              </g>
            </svg>

            <div
              key={i}
              className={cn(
                BOX,
                "fieldbook-fade absolute top-3 left-3 max-w-[15rem] bg-background/90 px-3 py-2 @xl:top-4 @xl:left-4",
              )}
            >
              <p className={cn(LABEL, "text-muted-foreground")}>Local survey station</p>
              <p className="mt-1 text-[12px] leading-snug font-bold uppercase">{site.place}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                LAT {coord(site.lat)} · LNG {coord(site.lon)}
              </p>
            </div>

            <button
              type="button"
              aria-label="Previous site"
              onClick={() => go(i - 1)}
              className="drape-press absolute top-1/2 left-3 grid size-8 -translate-y-1/2 place-items-center rounded-full border bg-background/90 hover:bg-background"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next site"
              onClick={() => go(i + 1)}
              className="drape-press absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-full border bg-background/90 hover:bg-background"
            >
              <ChevronRight className="size-4" />
            </button>

            <div className="absolute bottom-3 left-3 grid gap-1">
              <button
                type="button"
                aria-label="Zoom in"
                disabled={zoom === ZOOMS.length - 1}
                onClick={() => setZoom((v) => Math.min(ZOOMS.length - 1, v + 1))}
                className="drape-press grid size-7 place-items-center rounded-[var(--radius-sm)] border bg-background/90 disabled:opacity-40"
              >
                <Plus className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="Zoom out"
                disabled={zoom === 0}
                onClick={() => setZoom((v) => Math.max(0, v - 1))}
                className="drape-press grid size-7 place-items-center rounded-[var(--radius-sm)] border bg-background/90 disabled:opacity-40"
              >
                <Minus className="size-3.5" />
              </button>
            </div>
            <span
              className={cn(
                LABEL,
                BOX,
                "absolute bottom-3 left-1/2 -translate-x-1/2 bg-background/90 px-2 py-1",
              )}
            >
              Site {i + 1} of {SITES.length}
            </span>
            <span
              className={cn(
                LABEL,
                "absolute right-3 bottom-3 hidden text-muted-foreground @2xl:block",
              )}
            >
              ×{z.toFixed(1)} · equirect.
            </span>
          </div>
        </div>

        {/* Right: survey record */}
        <aside
          aria-label="Survey record"
          className="drape-enter flex flex-col border-t p-4 @3xl:min-h-0 @3xl:overflow-y-auto @3xl:border-t-0 @3xl:border-l"
          style={{ ...at(3), scrollbarWidth: "thin" }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[13px] text-muted-foreground">No.{pad(i + 1)}</span>
            <h2 className="font-mono text-[15px] tracking-[0.06em] uppercase">
              Field survey record
            </h2>
            <span className="font-mono text-[13px] text-muted-foreground">{coord(site.lat)}</span>
          </div>

          <div key={i} className="fieldbook-fade">
            <div className={cn(BOX, "mt-3 bg-card px-3 pt-2 pb-1")}>
              <p className={cn(LABEL, "text-muted-foreground")}>
                Specimen name / plate {pad(i + 1)}
              </p>
              <p className="mt-1 font-heading text-[32px] leading-[1.15] @xl:text-[36px]">
                {site.name}
              </p>
              <p className="pb-1 text-right text-[11px] text-muted-foreground">{site.author}</p>
            </div>

            <div role="tablist" aria-label="Record" className="mt-3 flex gap-4 border-b">
              {(["overview", "habitat", "notes"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={cn(
                    LABEL,
                    "-mb-px border-b-2 py-1.5 transition-colors",
                    tab === t
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className={cn(BOX, "mt-3 h-32 bg-card p-2 text-foreground/80")}>
              <PlateArt plate={site.plate} />
            </div>

            <h3 className={cn(LABEL, "mt-3 underline underline-offset-4")}>{site.name}</h3>
            <p key={tab} className="fieldbook-fade mt-2 text-[13px] leading-relaxed">
              {text}
            </p>
          </div>

          <ActionButton
            toast={`Loan request filed for plate ${pad(i + 1)}, ${site.common.toLowerCase()}`}
            done="Filed"
            className="mt-4 h-8 shrink-0 rounded-[var(--radius-sm)] text-[11px] font-bold tracking-[0.12em] uppercase"
          >
            Request specimen loan
          </ActionButton>
        </aside>
      </div>
    </div>
  );
}
