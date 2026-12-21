"use client";

import { ArrowRight, Gamepad2, Star, Trophy, Volume2, VolumeX } from "lucide-react";
import {
  type KeyboardEvent,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Podium: the weekly leaderboard of a kids' quiz game, drawn like a picture book. A flat vector
 * countryside fills the frame (sage sky, rounded hills, a bushy tree, clouds, a gliding bird,
 * daisies). In front, a pale sky-blue game window in a thick leaf-green bezel under a chunky
 * outlined wordmark. Cream pill rows; your row is the saturated blue one.
 */

const CSS = `
.podium { --pd-fast: 160ms; --pd-base: 340ms; --pd-slow: 560ms; --pd-out: cubic-bezier(0.2, 0.8, 0.2, 1); --pd-spring: cubic-bezier(0.34, 1.5, 0.64, 1); }
.podium-word {
  color: #ffffff;
  -webkit-text-stroke: 7px #1F5A36;
  paint-order: stroke fill;
  text-shadow: 0 4px 0 #1F5A36;
  animation: podium-drop var(--pd-slow) var(--pd-spring) both;
}
.dark .podium-word:not(.light *) { -webkit-text-stroke-color: #0B2418; text-shadow: 0 4px 0 #0B2418; color: #F4FBF6; }
@keyframes podium-drop {
  0% { opacity: 0; transform: translateY(-28px) scale(0.86); }
  60% { opacity: 1; transform: translateY(3px) scale(1.03, 0.96); }
}
.podium-row { transition: transform var(--pd-fast) var(--pd-out), box-shadow var(--pd-fast) var(--pd-out); }
.podium-row:hover { transform: translateY(-2px); }
.podium-thumb { transition: left var(--pd-base) var(--pd-spring); }
.podium-swap { animation: podium-swap var(--pd-base) var(--pd-spring) both; }
@keyframes podium-swap { from { opacity: 0; transform: translateY(45%); } }
.podium-pop { transform-origin: 100% 100%; animation: podium-pop var(--pd-base) var(--pd-spring) both; }
@keyframes podium-pop { from { opacity: 0; transform: translateY(8px) scale(0.9); } }
.podium-badge { animation: podium-badge var(--pd-base) var(--pd-spring) both; }
@keyframes podium-badge { from { transform: scale(0.3); } }
.podium-fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--pd-base) var(--pd-out); }
.podium-fold[data-open="true"] { grid-template-rows: 1fr; }
.podium-fill { transition: width 700ms linear; }
.podium-cloud { animation: podium-drift 38s ease-in-out infinite alternate; }
.podium-cloud-b { animation-duration: 52s; animation-delay: -12s; }
@keyframes podium-drift { from { transform: translateX(-36px); } to { transform: translateX(42px); } }
.podium-bird { animation: podium-glide 30s linear infinite; }
@keyframes podium-glide {
  0% { transform: translate(-260px, 30px); }
  50% { transform: translate(560px, -6px); }
  100% { transform: translate(1380px, 24px); }
}
.podium-wing { transform-box: fill-box; transform-origin: 50% 100%; animation: podium-flap 2.4s ease-in-out infinite; }
@keyframes podium-flap { 50% { transform: scaleY(0.82); } }
.podium-tree { transform-box: fill-box; transform-origin: 50% 100%; animation: podium-sway 6s ease-in-out infinite alternate; }
@keyframes podium-sway { from { transform: rotate(-1.4deg); } to { transform: rotate(1.6deg); } }
@media (prefers-reduced-motion: reduce) {
  .podium-word, .podium-swap, .podium-pop, .podium-badge, .podium-cloud, .podium-bird, .podium-wing, .podium-tree { animation: none; }
  .podium-row, .podium-thumb, .podium-fold, .podium-fill { transition: none; }
  .podium-row:hover { transform: none; }
}
`;

/* ------------------------------------------------------------------ data */

type Period = "today" | "week" | "all";
type Who = "marlow" | "juniper" | "tobias" | "wren" | "odile" | "hamish" | "you";
type Entry = { score: number; secs: number };

const PERIODS: Array<{ key: Period; label: string; max: number }> = [
  { key: "today", label: "Today", max: 10 },
  { key: "week", label: "Week", max: 50 },
  { key: "all", label: "All time", max: 400 },
];

const PLAYERS: Record<Who, { name: string; tint: string; hair: string }> = {
  marlow: { name: "Marlow K.", tint: "#FBD9A6", hair: "#8A5A3A" },
  juniper: { name: "Juniper A.", tint: "#CDE7FB", hair: "#3B3A4A" },
  tobias: { name: "Tobias R.", tint: "#F8D3D3", hair: "#C9782F" },
  wren: { name: "Wren L.", tint: "#D9F0C9", hair: "#5B3A26" },
  odile: { name: "Odile P.", tint: "#E6DBF8", hair: "#2E2B3A" },
  hamish: { name: "Hamish V.", tint: "#FFE9A8", hair: "#B55B2B" },
  you: { name: "You · Pip", tint: "#FFF4D6", hair: "#6B4A2E" },
};

const START: Record<Period, Record<Who, Entry>> = {
  today: {
    marlow: { score: 10, secs: 46 },
    juniper: { score: 10, secs: 52 },
    tobias: { score: 9, secs: 61 },
    wren: { score: 9, secs: 75 },
    you: { score: 8, secs: 58 },
    odile: { score: 7, secs: 49 },
    hamish: { score: 6, secs: 90 },
  },
  week: {
    juniper: { score: 47, secs: 412 },
    tobias: { score: 45, secs: 398 },
    marlow: { score: 44, secs: 371 },
    odile: { score: 41, secs: 455 },
    wren: { score: 39, secs: 390 },
    you: { score: 36, secs: 402 },
    hamish: { score: 33, secs: 420 },
  },
  all: {
    marlow: { score: 362, secs: 3940 },
    juniper: { score: 355, secs: 4102 },
    hamish: { score: 341, secs: 4415 },
    tobias: { score: 330, secs: 3876 },
    you: { score: 318, secs: 3611 },
    wren: { score: 301, secs: 3720 },
    odile: { score: 296, secs: 3988 },
  },
};

const REWARDS = [
  { name: "Golden acorn badge", goal: "Finish top 3 this week", have: 3, need: 6, unit: "places" },
  { name: "Streak scarf", goal: "Play 7 days in a row", have: 5, need: 7, unit: "days" },
  { name: "Map of Owl Hill", goal: "Answer 50 questions right", have: 36, need: 50, unit: "right" },
];

const ranked = (table: Record<Who, Entry>) =>
  (Object.keys(table) as Who[]).sort(
    (a, b) => table[b].score - table[a].score || table[a].secs - table[b].secs,
  );

const clock = (s: number) => {
  const m = Math.floor(s / 60);
  const ss = String(s % 60).padStart(2, "0");
  return { long: `${m} min ${ss} sec`, short: `${m}m ${ss}s` };
};

const quiet = (el: Element | null) =>
  !el ||
  el.closest("[data-still]") !== null ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ bits */

function Roll({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    if (quiet(ref.current)) {
      from.current = value;
      setShown(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 560);
      const v = Math.round(start + (value - start) * (1 - (1 - p) ** 3));
      from.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <span ref={ref} className="tabular-nums">
      {shown}
    </span>
  );
}

const MEDAL = ["#F2B632", "#AEBBC8", "#D98B4E"];

function RankMark({ rank, you }: { rank: number; you: boolean }) {
  if (rank <= 3) {
    return (
      <svg
        viewBox="0 0 24 20"
        className="h-[18px] w-[22px] shrink-0"
        role="img"
        aria-label={`Rank ${rank}`}
      >
        <path
          d="M3 7l4.5 4L12 3l4.5 8L21 7l-2 10H5z"
          fill={MEDAL[rank - 1]}
          stroke={you ? "#FFFFFF" : "#173248"}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="13" r="1.6" fill={you ? "#FFFFFF" : "#173248"} />
      </svg>
    );
  }
  return (
    <span
      className={cn(
        "grid size-[22px] shrink-0 place-items-center rounded-full text-[11px] font-black tabular-nums",
        you
          ? "bg-white text-[#1F6FC4]"
          : "bg-[#EDF3E4] text-[#3D5A47] dark:bg-[#24443A] dark:text-[#CFE6D6]",
      )}
    >
      {rank}
    </span>
  );
}

function Face({ who }: { who: Who }) {
  const p = PLAYERS[who];
  const i = Object.keys(PLAYERS).indexOf(who);
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0 rounded-[7px]" aria-hidden>
      <rect width="24" height="24" fill={p.tint} />
      <path
        d={
          i % 2
            ? "M3 10c1-6 17-6 18 0v-4c-2-5-16-5-18 0z"
            : "M4 9c2-5 14-5 16 0l-1-3c-3-4-11-4-14 0z"
        }
        fill={p.hair}
      />
      <circle cx="9" cy="13" r="1.3" fill="#2A2320" />
      <circle cx="15" cy="13" r="1.3" fill="#2A2320" />
      <path
        d="M9.5 16.5c1.4 1.2 3.6 1.2 5 0"
        stroke="#2A2320"
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="6.8" cy="15.4" r="1.2" fill="#F29C8A" opacity="0.6" />
      <circle cx="17.2" cy="15.4" r="1.2" fill="#F29C8A" opacity="0.6" />
    </svg>
  );
}

/* ------------------------------------------------------------- landscape */

function Cloud({ x, y, s, className }: { x: number; y: number; s: number; className?: string }) {
  return (
    <g className={className}>
      <g transform={`translate(${x} ${y}) scale(${s})`} className="fill-white dark:fill-[#2D5246]">
        <ellipse cx="0" cy="18" rx="46" ry="14" />
        <circle cx="-18" cy="8" r="16" />
        <circle cx="6" cy="0" r="20" />
        <circle cx="28" cy="10" r="14" />
      </g>
    </g>
  );
}

function Daisy({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
        <ellipse
          key={r}
          cx="0"
          cy="-9"
          rx="3.6"
          ry="8"
          transform={`rotate(${r})`}
          className="fill-white dark:fill-[#DDE8E0]"
        />
      ))}
      <circle r="5" fill="#F2B632" />
    </g>
  );
}

function Landscape() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 640"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 size-full"
    >
      <Cloud x={980} y={70} s={1} className="podium-cloud" />
      <Cloud x={1110} y={120} s={0.6} className="podium-cloud podium-cloud-b" />
      <Cloud x={250} y={250} s={0.7} className="podium-cloud podium-cloud-b" />
      <Cloud x={930} y={300} s={0.55} className="podium-cloud" />

      {/* far, mid and near hills */}
      <path
        d="M0 380 C140 300 260 320 380 360 S620 300 760 330 S1020 290 1200 340 V640 H0z"
        className="fill-[#AEDCB8] dark:fill-[#20443A]"
      />
      <path
        d="M0 430 C160 360 300 380 420 420 S700 390 820 410 S1060 360 1200 400 V640 H0z"
        className="fill-[#74BA8A] dark:fill-[#1A3A30]"
      />
      <path
        d="M760 640 C820 470 1000 400 1200 430 V640z"
        className="fill-[#3F8F5B] dark:fill-[#143127]"
      />
      <path
        d="M0 520 C200 470 420 490 600 520 S960 560 1200 530 V640 H0z"
        className="fill-[#5BAA72] dark:fill-[#17372C]"
      />
      {/* stepping-stone path */}
      {[
        [560, 600, 30],
        [610, 572, 24],
        [652, 552, 20],
        [690, 536, 16],
        [722, 524, 13],
      ].map(([cx, cy, rx]) => (
        <ellipse
          key={cx}
          cx={cx}
          cy={cy}
          rx={rx}
          ry={rx * 0.42}
          className="fill-[#9ED0AA] dark:fill-[#2A5143]"
        />
      ))}

      {/* tree */}
      <g className="podium-tree">
        <path
          d="M150 610 C152 540 146 500 132 470 L150 476 C160 440 168 430 176 420 L182 430 C176 470 178 530 186 610z"
          className="fill-[#8A5A3A] dark:fill-[#4E3524]"
        />
        <g className="fill-[#2F8A4E] dark:fill-[#1F5A38]">
          <circle cx="110" cy="390" r="56" />
          <circle cx="170" cy="360" r="66" />
          <circle cx="226" cy="402" r="50" />
          <circle cx="150" cy="430" r="52" />
          <circle cx="70" cy="440" r="38" />
        </g>
        <g className="fill-[#43A465] dark:fill-[#2A6E47]">
          <circle cx="150" cy="336" r="30" />
          <circle cx="98" cy="376" r="22" />
          <circle cx="206" cy="380" r="20" />
        </g>
      </g>

      {/* bushes and rocks */}
      <g className="fill-[#2C6E43] dark:fill-[#0F2A1E]">
        <circle cx="30" cy="620" r="46" />
        <circle cx="96" cy="630" r="36" />
        <circle cx="250" cy="636" r="30" />
        <circle cx="1060" cy="628" r="34" />
      </g>
      <g className="fill-[#B9C4BE] dark:fill-[#34463F]">
        <path d="M1090 640 C1094 588 1140 570 1176 590 C1196 600 1200 620 1200 640z" />
        <path d="M1020 640 C1024 610 1056 600 1078 616 C1088 624 1090 632 1090 640z" />
      </g>

      <Daisy x={262} y={590} s={1.4} />
      <Daisy x={316} y={612} s={0.9} />
      <Daisy x={880} y={606} s={1} />

      {/* the gliding bird */}
      <g className="podium-bird">
        <g transform="translate(150 70)" className="fill-[#6B5444] dark:fill-[#0C1D16]">
          <path d="M0 18 C20 10 44 12 62 20 C46 24 20 26 0 18z" />
          <path className="podium-wing" d="M20 16 C8 -2 -8 -10 -22 -8 C-6 2 8 12 26 19z" />
          <path className="podium-wing" d="M30 16 C40 -6 58 -14 76 -12 C62 0 48 10 36 19z" />
          <path d="M62 20 L72 16 L68 22z" />
        </g>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------ round buttons */

function RoundButtons({
  sound,
  onSound,
  rewards,
  onRewards,
  className,
}: {
  sound: boolean;
  onSound: () => void;
  rewards: boolean;
  onRewards: (open: boolean) => void;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!rewards) return;
    const down = (e: PointerEvent) => {
      const el = wrap.current;
      // the copy that is display:none (other breakpoint) must not close the visible one
      if (!el || el.offsetParent === null) return;
      if (!el.contains(e.target as Node)) onRewards(false);
    };
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onRewards(false);
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [rewards, onRewards]);

  const disc =
    "drape-press relative grid shrink-0 place-items-center rounded-full border-[5px] border-[#5DB572] bg-white shadow-[0_4px_0_#2E7A47] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F6FC4]/50 dark:border-[#3C8A55] dark:bg-[#E9F4EC] dark:shadow-[0_4px_0_#0D2419]";

  return (
    <div ref={wrap} className={cn("relative items-center gap-3", className)}>
      <button
        type="button"
        aria-pressed={sound}
        aria-label={sound ? "Sound on, tap to mute" : "Sound off, tap to unmute"}
        onClick={onSound}
        className={cn(disc, "size-12 @3xl:size-16")}
      >
        <Gamepad2 className="size-6 text-[#2F7A4A] @3xl:size-8" strokeWidth={2.2} />
        <span
          key={String(sound)}
          className={cn(
            "podium-badge absolute -right-1.5 -bottom-1 grid size-6 place-items-center rounded-full border-2 border-white text-white",
            sound ? "bg-[#1F6FC4]" : "bg-[#7A8A80]",
          )}
        >
          {sound ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
        </span>
      </button>
      <button
        type="button"
        aria-expanded={rewards}
        aria-label="Rewards"
        onClick={() => onRewards(!rewards)}
        className={cn(disc, "size-12 @3xl:size-16")}
      >
        <Trophy className="size-6 text-[#C98A12] @3xl:size-8" strokeWidth={2.2} fill="#F2B632" />
      </button>
      {rewards ? (
        <div
          role="dialog"
          aria-label="Rewards this week"
          className="podium-pop absolute right-0 bottom-[calc(100%+12px)] z-30 w-[16.5rem] rounded-[18px] border-[4px] border-[#BFE6B0] bg-[#FFFDF5] p-3 text-[#173248] dark:border-[#2E5A3E] dark:bg-[#18302A] dark:text-[#E8F4EC]"
        >
          <p className="font-heading text-[13px] font-black tracking-[0.06em] text-[#1F6FC4] uppercase dark:text-[#8EC3F7]">
            Rewards this week
          </p>
          <ul className="mt-2 space-y-2.5">
            {REWARDS.map((r) => (
              <li key={r.name}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12.5px] font-extrabold">{r.name}</span>
                  <span className="text-[11px] font-bold tabular-nums text-[#4B6072] dark:text-[#A6BEAF]">
                    {r.have}/{r.need}
                  </span>
                </div>
                <p className="text-[11.5px] text-[#4B6072] dark:text-[#A6BEAF]">{r.goal}</p>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#DCEEFA] dark:bg-[#24443A]">
                  <div
                    className="h-full rounded-full bg-[#5DB572]"
                    style={{ width: `${(r.have / r.need) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ shell */

export function PodiumShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [period, setPeriod] = useState<Period>("week");
  const [table, setTable] = useState(START);
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(true);
  const [rewards, setRewards] = useState(false);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const rows = useRef(new Map<Who, HTMLLIElement>());
  const tops = useRef(new Map<Who, number>());
  const list = useRef<HTMLOListElement>(null);

  const p = PERIODS.findIndex((x) => x.key === period);
  const max = PERIODS[p].max;
  const data = table[period];
  const order = ranked(data);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  // FLIP: every row slides from where it was to where it is now.
  useLayoutEffect(() => {
    const animate = !quiet(list.current);
    const next = new Map<Who, number>();
    rows.current.forEach((el, id) => {
      next.set(id, el.offsetTop);
      const before = tops.current.get(id);
      if (animate && before !== undefined && Math.abs(before - el.offsetTop) > 1) {
        el.animate(
          [{ transform: `translateY(${before - el.offsetTop}px)` }, { transform: "translateY(0)" }],
          { duration: 560, easing: "cubic-bezier(0.34, 1.3, 0.64, 1)" },
        );
      }
    });
    tops.current = next;
  });

  const pick = (i: number) => {
    setPeriod(PERIODS[i].key);
    tabRefs.current[i]?.focus();
  };
  const onTabKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") pick((p + 1) % PERIODS.length);
    if (e.key === "ArrowLeft") pick((p + PERIODS.length - 1) % PERIODS.length);
  };

  const play = () => {
    if (playing) return;
    setPlaying(true);
    timer.current = setTimeout(() => {
      setPlaying(false);
      const rank = order.indexOf("you");
      const above = rank > 0 ? order[rank - 1] : null;
      const mine = data.you;
      if (!above) {
        if (mine.score >= max) {
          notify("Perfect score. You're still on top!");
          return;
        }
        const score = Math.min(max, mine.score + 2);
        setTable((t) => ({ ...t, [period]: { ...t[period], you: { ...mine, score } } }));
        notify(`+${score - mine.score} points. Still number one!`);
        return;
      }
      const them = data[above];
      // land just above them: same score, a couple of seconds faster
      const score = Math.max(mine.score, them.score);
      const secs = score > them.score ? mine.secs : Math.max(20, them.secs - 2);
      setTable((t) => ({ ...t, [period]: { ...t[period], you: { score, secs } } }));
      const gain = score - mine.score;
      notify(
        `${gain ? `+${gain} points.` : "Faster round."} You passed ${PLAYERS[above].name} and are now #${rank}!`,
      );
    }, 750);
  };

  const youRank = order.indexOf("you") + 1;
  const buttons = {
    sound,
    onSound: () => {
      setSound((s) => !s);
      notify(sound ? "Sound off" : "Sound on");
    },
    rewards,
    onRewards: setRewards,
  };

  return (
    <div className="podium relative h-[38rem] overflow-hidden bg-[#8DCBA2] text-[#173248] dark:bg-[#16352A] dark:text-[#E8F4EC]">
      <style href="podium-css" precedence="medium">
        {CSS}
      </style>
      <Landscape />

      <div className="relative z-10 h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <div className="mx-auto flex min-h-full max-w-[600px] flex-col items-center px-3 pt-5 pb-6 @xl:px-6 @3xl:pt-6">
          <h2 className="podium-word font-heading text-[30px] leading-none font-black tracking-[0.04em] @xl:text-[40px] @3xl:text-[44px]">
            SCOREBOARD
          </h2>

          <section
            aria-label="Quiz league leaderboard"
            className="drape-enter relative mt-5 w-full rounded-[30px] border-[10px] border-[#BFE6B0] bg-[#E7F4FB] dark:border-[#2E5A3E] dark:bg-[#132A33]"
            style={at(1)}
          >
            {/* bezel buttons, like the top of a tablet */}
            <span aria-hidden className="absolute -top-[15px] right-[18%] flex gap-1.5">
              <span className="h-[5px] w-9 rounded-full bg-[#5DB572] dark:bg-[#3C8A55]" />
              <span className="h-[5px] w-9 rounded-full bg-[#5DB572] dark:bg-[#3C8A55]" />
              <span className="h-[5px] w-6 rounded-full bg-[#5DB572] dark:bg-[#3C8A55]" />
            </span>
            {/* a scrap of sky inside the screen */}
            <svg
              aria-hidden
              viewBox="0 0 400 60"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full rounded-b-[20px]"
            >
              <path
                d="M0 40 C80 10 150 20 220 34 S340 18 400 30 V60 H0z"
                className="fill-[#D3ECDA] dark:fill-[#183A35]"
              />
            </svg>

            <div className="relative px-3 pt-4 pb-3 @xl:px-6 @xl:pt-5">
              <div className="text-center">
                <h3 className="font-heading text-[19px] leading-none font-black tracking-[0.05em] text-[#1F6FC4] uppercase @xl:text-[22px] dark:text-[#8EC3F7]">
                  Owl Hill quiz league
                </h3>
                <p className="mt-1.5 text-[12px] font-bold text-[#3F5A70] [font-variant:small-caps] dark:text-[#A6BEAF]">
                  Answer fast, climb the board, keep your streak
                </p>
              </div>

              {/* period tabs */}
              <div
                role="tablist"
                aria-label="Period"
                tabIndex={-1}
                onKeyDown={onTabKey}
                className="relative mx-auto mt-3 grid h-[34px] max-w-[300px] grid-cols-3 rounded-[11px] bg-[#FFFDF5] p-[3px] shadow-[0_3px_0_#D9E5EC] dark:bg-[#1D3A33] dark:shadow-[0_3px_0_#0B1F1A]"
              >
                <span
                  aria-hidden
                  className="podium-thumb absolute top-[3px] bottom-[3px] rounded-[8px] bg-[#1F6FC4] dark:bg-[#3C86D6]"
                  style={{
                    left: `calc(3px + ${p} * (100% - 6px) / 3)`,
                    width: "calc((100% - 6px) / 3)",
                  }}
                />
                {PERIODS.map((x, i) => (
                  <button
                    key={x.key}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={period === x.key}
                    tabIndex={period === x.key ? 0 : -1}
                    onClick={() => setPeriod(x.key)}
                    className={cn(
                      "relative z-10 rounded-[8px] text-[12.5px] font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FC4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E7F4FB] dark:focus-visible:ring-offset-[#132A33]",
                      period === x.key
                        ? "text-white"
                        : "text-[#3F5A70] hover:text-[#173248] dark:text-[#A6BEAF] dark:hover:text-white",
                    )}
                  >
                    {x.label}
                  </button>
                ))}
              </div>

              {/* rows */}
              <ol ref={list} className="relative mt-3.5 flex flex-col gap-[6px]">
                {order.map((who, i) => {
                  const e = data[who];
                  const you = who === "you";
                  const t = clock(e.secs);
                  return (
                    <li
                      key={who}
                      ref={(el) => {
                        if (el) rows.current.set(who, el);
                        else rows.current.delete(who);
                      }}
                      className={cn("drape-enter relative", you ? "z-10 -mx-1.5 @xl:-mx-3" : "")}
                      style={at(2 + i)}
                    >
                      <div
                        className={cn(
                          "podium-row flex h-[38px] items-center gap-1.5 rounded-[12px] pr-1.5 pl-2 @xl:gap-2 @xl:pl-2.5",
                          you
                            ? "bg-[#1F6FC4] text-white shadow-[0_3px_0_#15528F] hover:shadow-[0_5px_0_#15528F] dark:bg-[#2A78CC] dark:shadow-[0_3px_0_#123E6E]"
                            : "bg-[#FFFDF5] shadow-[0_3px_0_#E3DCC4] hover:shadow-[0_5px_0_#E3DCC4] dark:bg-[#1D3A33] dark:shadow-[0_3px_0_#0B1F1A] dark:hover:shadow-[0_5px_0_#0B1F1A]",
                        )}
                      >
                        <RankMark rank={i + 1} you={you} />
                        <Face who={who} />
                        <span className="min-w-0 flex-1 truncate text-[13px] font-extrabold [font-variant:small-caps] @xl:text-[14px]">
                          {PLAYERS[who].name}
                        </span>
                        <span
                          className={cn(
                            "flex h-[26px] shrink-0 items-center rounded-[8px] px-1.5 text-[11.5px] font-bold tabular-nums @xl:px-2",
                            you
                              ? "bg-[#15528F] text-white dark:bg-[#1B5592]"
                              : "bg-[#DCEEFA] text-[#1A5FA8] dark:bg-[#183B52] dark:text-[#A9D2F7]",
                          )}
                        >
                          <span key={`${period}-t`} className="podium-swap">
                            <span className="@xl:hidden">{t.short}</span>
                            <span className="hidden @xl:inline">{t.long}</span>
                          </span>
                        </span>
                        <span
                          className={cn(
                            "flex h-[26px] shrink-0 items-center gap-0.5 rounded-[8px] px-1.5 text-[12px] font-black @xl:px-2",
                            you
                              ? "bg-[#15528F] text-white dark:bg-[#1B5592]"
                              : "bg-[#DCEEFA] text-[#1A5FA8] dark:bg-[#183B52] dark:text-[#A9D2F7]",
                          )}
                        >
                          <Roll value={e.score} />
                          <span className="text-[10px] font-bold opacity-80">/{max}</span>
                          <Star className="ml-0.5 size-3 fill-[#F2B632] text-[#C98A12]" />
                        </span>
                        {you ? (
                          <button
                            type="button"
                            aria-expanded={open}
                            aria-label="Your round result"
                            onClick={() => setOpen((o) => !o)}
                            className="drape-press flex h-[26px] shrink-0 items-center gap-1 rounded-[8px] bg-white px-1.5 text-[11.5px] font-black text-[#1F6FC4] [font-variant:small-caps] hover:bg-[#EAF4FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1F6FC4] @xl:px-2"
                          >
                            <span className="hidden @xl:inline">Result</span>
                            <ArrowRight
                              className={cn(
                                "size-3.5 transition-transform duration-300",
                                open && "rotate-90",
                              )}
                            />
                          </button>
                        ) : null}
                      </div>
                      {you ? (
                        <div className="podium-fold" data-open={open}>
                          <div className="overflow-hidden">
                            <dl className="mx-1 mt-1.5 grid grid-cols-4 rounded-[10px] bg-[#FFFDF5] px-2 py-1.5 text-center text-[#173248] dark:bg-[#1D3A33] dark:text-[#E8F4EC]">
                              {[
                                ["Right", "8"],
                                ["Skipped", "1"],
                                ["Best run", "6"],
                                ["Per answer", "2.4s"],
                              ].map(([k, v]) => (
                                <div key={k}>
                                  <dt className="text-[10px] font-bold text-[#4B6072] [font-variant:small-caps] dark:text-[#A6BEAF]">
                                    {k}
                                  </dt>
                                  <dd className="text-[14px] font-black tabular-nums">{v}</dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ol>

              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-[12px] font-bold text-[#3F5A70] dark:text-[#A6BEAF]">
                  You're{" "}
                  <span className="font-black text-[#1F6FC4] dark:text-[#8EC3F7]">#{youRank}</span>{" "}
                  <span className="hidden @xl:inline">
                    this {period === "all" ? "season" : period === "week" ? "week" : "day"}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={play}
                  aria-busy={playing}
                  className="drape-press relative flex h-10 items-center gap-1.5 overflow-hidden rounded-[12px] bg-[#2F8048] px-4 text-[13.5px] font-black text-white shadow-[0_3px_0_#1F5A32] hover:bg-[#2A7541] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2F8048]/40"
                >
                  <span
                    aria-hidden
                    className="podium-fill absolute inset-y-0 left-0 bg-white/20"
                    style={{ width: playing ? "100%" : "0%" }}
                  />
                  <Gamepad2 className="relative size-4" />
                  <span key={String(playing)} className="podium-swap relative">
                    {playing ? "Answering…" : "Play a round"}
                  </span>
                </button>
              </div>
            </div>
          </section>
          <RoundButtons {...buttons} className="mt-4 flex self-end pr-1 @3xl:hidden" />
        </div>
      </div>

      <RoundButtons {...buttons} className="absolute right-8 bottom-8 z-20 hidden @3xl:flex" />
    </div>
  );
}
