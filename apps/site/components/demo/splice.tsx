"use client";

import {
  Copy,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LockOpen,
  Magnet,
  Minus,
  Pause,
  Play,
  Plus,
  Redo2,
  Scissors,
  SkipBack,
  SquarePlus,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Splice: the timeline of a desktop video editor in charcoal greys. Tiny grey icon buttons, a
 * mono timecode, a fine ruler with a white playhead and green flag, track headers with lock, eye
 * and speaker, and clips in salmon, violet, teal and sage with drawn thumbnails and a waveform.
 * Play, scrub, move and trim with snapping, split at the playhead (S), lock, hide, mute, zoom.
 * The monitor above draws whatever sits under the playhead.
 */

const CSS = `
.splice-clip { transition: opacity 200ms cubic-bezier(0.2, 0, 0, 1), box-shadow 100ms ease; }
.splice-lanes[data-zoomed="true"] .splice-inner { transition: width 360ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.splice-hatch {
  background-image: repeating-linear-gradient(135deg, rgba(29, 30, 34, 0.16) 0 2px, transparent 2px 7px);
  transition: opacity 200ms cubic-bezier(0.2, 0, 0, 1);
}
.splice-wave { transform-origin: 50% 50%; transition: transform 200ms cubic-bezier(0.2, 0, 0, 1), opacity 200ms ease; }
.splice-split { animation: splice-split 360ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.dark .splice-hatch:not(.light *) {
  background-image: repeating-linear-gradient(135deg, rgba(230, 231, 234, 0.16) 0 2px, transparent 2px 7px);
}
@keyframes splice-split { from { transform: translateX(6px); opacity: 0.4; } }
.splice-snap { animation: splice-snap 360ms ease-out both; }
@keyframes splice-snap { from { opacity: 1; } to { opacity: 0.35; } }
.splice-born { animation: splice-born 360ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes splice-born { from { transform: translateY(-6px); opacity: 0; } }
.splice-scene { animation: splice-scene 200ms ease both; }
@keyframes splice-scene { from { opacity: 0.2; } }
.splice-meter { transform-origin: bottom; animation: splice-meter 0.9s ease-in-out infinite alternate; }
@keyframes splice-meter { 0% { transform: scaleY(0.35); } 100% { transform: scaleY(1); } }
.splice-zoom { -webkit-appearance: none; appearance: none; background: transparent; height: 16px; }
.splice-zoom::-webkit-slider-runnable-track { height: 2px; border-radius: 2px; background: currentColor; opacity: 1; }
.splice-zoom::-moz-range-track { height: 2px; border-radius: 2px; background: currentColor; }
.splice-zoom::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; margin-top: -5px; border-radius: 9999px; background: #FFFFFF; border: 1px solid #9A9DA5; }
.splice-zoom::-moz-range-thumb { width: 12px; height: 12px; border-radius: 9999px; background: #FFFFFF; border: 1px solid #9A9DA5; }
.splice-zoom:focus-visible { outline: 2px solid #46B3C1; outline-offset: 2px; border-radius: 4px; }
@media (prefers-reduced-motion: reduce) {
  .splice-split, .splice-snap, .splice-born, .splice-scene, .splice-meter { animation: none; }
  .splice-clip, .splice-hatch, .splice-wave, .splice-lanes .splice-inner { transition: none; }
}
`;

const DUR = 24;
const FPS = 25;
const MIN_LEN = 0.4;

type Color = "text" | "violet" | "teal" | "audio";
type Scene = "harbor" | "dunes" | "workshop" | "city" | "logo";
type TrackId = "text" | "overlay" | "main" | "audio";
type Clip = {
  id: string;
  track: TrackId;
  start: number;
  len: number;
  name: string;
  color: Color;
  scene?: Scene;
};
type TrackState = { locked: boolean; hidden: boolean; muted: boolean };

const TRACKS: Array<{ id: TrackId; name: string }> = [
  { id: "text", name: "Text" },
  { id: "overlay", name: "Overlay" },
  { id: "main", name: "Main video" },
  { id: "audio", name: "Audio track" },
];

const INITIAL: Clip[] = [
  { id: "t1", track: "text", start: 4.8, len: 5, name: "Title — Saltmarsh Dock", color: "text" },
  {
    id: "o1",
    track: "overlay",
    start: 0.6,
    len: 2.8,
    name: "sting_logo.mov",
    color: "violet",
    scene: "logo",
  },
  {
    id: "o2",
    track: "overlay",
    start: 13.2,
    len: 4.4,
    name: "drone_02.mp4",
    color: "teal",
    scene: "dunes",
  },
  {
    id: "m1",
    track: "main",
    start: 0,
    len: 6.4,
    name: "interview_a.mp4",
    color: "violet",
    scene: "workshop",
  },
  {
    id: "m2",
    track: "main",
    start: 6.4,
    len: 6,
    name: "harbor_wide.mp4",
    color: "teal",
    scene: "harbor",
  },
  {
    id: "m3",
    track: "main",
    start: 12.4,
    len: 6.8,
    name: "street_b.mp4",
    color: "violet",
    scene: "city",
  },
  { id: "a1", track: "audio", start: 0, len: 19.2, name: "room_tone.wav", color: "audio" },
];

const FILL: Record<Color, string> = {
  text: "#E07B5A",
  violet: "#8E4BD6",
  teal: "#3AA7B5",
  audio: "#4E8C6A",
};

/** Abstract thumbnail tiles for each scene, as layered CSS gradients. */
const THUMB: Record<Scene, string> = {
  harbor:
    "linear-gradient(90deg, rgba(0,0,0,0.4) 0 1px, transparent 1px), linear-gradient(180deg, #A9D3DC 0 42%, #2E6F86 42% 72%, #1E4A5C 72%)",
  dunes:
    "linear-gradient(90deg, rgba(0,0,0,0.4) 0 1px, transparent 1px), radial-gradient(circle at 70% 28%, #FFE2A8 0 11%, transparent 12%), linear-gradient(168deg, #F2C48D 0 46%, #D98E5A 46% 70%, #B4673F 70%)",
  workshop:
    "linear-gradient(90deg, rgba(0,0,0,0.4) 0 1px, transparent 1px), linear-gradient(90deg, transparent 0 58%, #F3D9A0 58% 82%, transparent 82%) 0 0 / 44px 55% no-repeat, linear-gradient(180deg, #5A463C 0 62%, #8A6A52 62%)",
  city: "linear-gradient(90deg, rgba(0,0,0,0.4) 0 1px, transparent 1px), linear-gradient(180deg, transparent 0 40%, #3A2F5E 40%), linear-gradient(180deg, #F49A7A, #B65C8F)",
  logo: "linear-gradient(90deg, rgba(0,0,0,0.4) 0 1px, transparent 1px), radial-gradient(circle, #E6E7EA 0 16%, #1B1C20 17%)",
};

const WAVE = Array.from({ length: 96 }, (_, i) => {
  const v =
    Math.abs(Math.sin(i * 0.9) * 0.5 + Math.sin(i * 0.23) * 0.35 + Math.sin(i * 2.7) * 0.15) * 0.9 +
    0.1;
  return Math.min(1, v);
});

const tc = (s: number) => {
  const f = Math.floor((s % 1) * FPS);
  const sec = Math.floor(s) % 60;
  const min = Math.floor(s / 60);
  const p = (n: number) => String(n).padStart(2, "0");
  return `00:${p(min)}:${p(sec)}:${p(f)}`;
};
const short = (s: number) => `0:${String(Math.floor(s)).padStart(2, "0")}`;

function SceneArt({ scene, t }: { scene: Scene; t: number }) {
  if (scene === "harbor")
    return (
      <svg viewBox="0 0 160 90" className="size-full" aria-hidden>
        <rect width="160" height="90" fill="#A9D3DC" />
        <circle cx="126" cy="22" r="9" fill="#F4E7C4" />
        <path d="M0 50 H160 V90 H0 Z" fill="#2E6F86" />
        <path d="M0 66 H160 V90 H0 Z" fill="#1E4A5C" />
        <path
          d="M18 50 V14 H22 V50 M22 16 L58 16 M50 16 V30"
          stroke="#24333B"
          strokeWidth="2"
          fill="none"
        />
        <g transform={`translate(${((t * 7) % 190) - 30} 0)`}>
          <path d="M20 58 H52 L46 66 H26 Z" fill="#E6E7EA" />
          <path d="M32 58 V44 L44 56 Z" fill="#E07B5A" />
        </g>
        <path
          d="M0 52 Q 20 50, 40 52 T 80 52 T 120 52 T 160 52"
          stroke="#A9D3DC"
          strokeOpacity="0.5"
          fill="none"
        />
        <path
          d="M96 30 l4 -2 l4 2 M108 26 l3 -2 l3 2"
          stroke="#24333B"
          strokeWidth="1"
          fill="none"
        />
      </svg>
    );
  if (scene === "dunes")
    return (
      <svg viewBox="0 0 160 90" className="size-full" aria-hidden>
        <rect width="160" height="90" fill="#F6D6A8" />
        <circle cx="112" cy="26" r="11" fill="#FFF1CF" />
        <path d={`M${-20 - ((t * 4) % 20)} 60 Q 30 36, 80 56 T 200 52 V90 H-20 Z`} fill="#D98E5A" />
        <path
          d={`M${-30 - ((t * 8) % 30)} 76 Q 40 58, 100 74 T 220 70 V90 H-30 Z`}
          fill="#B4673F"
        />
      </svg>
    );
  if (scene === "workshop")
    return (
      <svg viewBox="0 0 160 90" className="size-full" aria-hidden>
        <rect width="160" height="90" fill="#5A463C" />
        <rect x="92" y="10" width="44" height="36" fill="#F3D9A0" />
        <path d="M114 10 V46 M92 28 H136" stroke="#5A463C" strokeWidth="2" />
        <rect y="62" width="160" height="28" fill="#8A6A52" />
        <rect x="20" y="56" width="90" height="6" fill="#3B2F2A" />
        <g transform={`translate(0 ${Math.sin(t * 2) * 0.8})`}>
          <circle cx="58" cy="30" r="8" fill="#2A211D" />
          <path d="M44 56 Q 46 40, 58 40 Q 70 40, 72 56 Z" fill="#2A211D" />
        </g>
        <path d="M24 56 V40 L30 34" stroke="#2A211D" strokeWidth="2" fill="none" />
        <path d="M26 34 L36 34 L32 28 Z" fill="#E07B5A" />
      </svg>
    );
  if (scene === "city")
    return (
      <svg viewBox="0 0 160 90" className="size-full" aria-hidden>
        <defs>
          <linearGradient id="splice-dusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F49A7A" />
            <stop offset="1" stopColor="#B65C8F" />
          </linearGradient>
        </defs>
        <rect width="160" height="90" fill="url(#splice-dusk)" />
        {[
          [4, 40, 24],
          [30, 26, 22],
          [54, 46, 18],
          [74, 18, 26],
          [102, 36, 20],
          [124, 28, 32],
        ].map(([x, y, w], i) => (
          <g key={x}>
            <rect x={x} y={y} width={w} height={90 - y} fill={i % 2 ? "#3A2F5E" : "#2B2440"} />
            {[0, 1, 2].map((r) => (
              <rect
                key={r}
                x={x + 4}
                y={y + 6 + r * 10}
                width={w - 8}
                height="3"
                fill="#F4D58A"
                opacity={(Math.floor(t * 2) + i + r) % 3 === 0 ? 0.9 : 0.25}
              />
            ))}
          </g>
        ))}
      </svg>
    );
  const k = Math.min(1, t / 0.8);
  return (
    <svg viewBox="0 0 160 90" className="size-full" aria-hidden>
      <rect width="160" height="90" fill="#1B1C20" />
      <circle
        cx="80"
        cy="45"
        r={10 + k * 12}
        fill="none"
        stroke="#E6E7EA"
        strokeWidth="5"
        opacity={k}
      />
      <path d="M72 45 H88" stroke="#E07B5A" strokeWidth="4" opacity={k} />
    </svg>
  );
}

function IconButton({
  label,
  onClick,
  children,
  active,
  disabled,
  className,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  active?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={cn(
        "drape-press grid size-[26px] shrink-0 place-items-center rounded-[4px] text-muted-foreground transition-colors duration-100 outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-35 disabled:hover:bg-transparent [&_svg]:size-[14px]",
        active && "text-foreground",
        className,
      )}
    >
      {children}
    </button>
  );
}

type Drag = {
  mode: "move" | "l" | "r";
  id: string;
  x0: number;
  width: number;
  orig: Clip;
  before: Clip[];
  moved: boolean;
};

export function SpliceShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [clips, setClips] = useState<Clip[]>(INITIAL);
  const [past, setPast] = useState<Clip[][]>([]);
  const [future, setFuture] = useState<Clip[][]>([]);
  const [sel, setSel] = useState<string | null>("m2");
  const [ph, setPh] = useState(7.4);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [snapOn, setSnapOn] = useState(true);
  const [snapAt, setSnapAt] = useState<{ v: number; n: number } | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [tracks, setTracks] = useState<Record<TrackId, TrackState>>({
    text: { locked: false, hidden: false, muted: false },
    overlay: { locked: false, hidden: false, muted: false },
    main: { locked: false, hidden: false, muted: false },
    audio: { locked: true, hidden: false, muted: false },
  });
  const drag = useRef<Drag | null>(null);
  const scrub = useRef(false);

  const end = Math.max(1, ...clips.map((c) => c.start + c.len));
  const endRef = useRef(end);
  endRef.current = end;

  // autoplay where motion is welcome; the gallery thumbnail rests on a still frame
  useEffect(() => {
    const el = root.current;
    if (!el || el.closest("[data-still]")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setPh((p) => (p + dt >= endRef.current ? 0 : p + dt));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const commit = (next: Clip[]) => {
    setPast((p) => [...p.slice(-30), clips]);
    setFuture([]);
    setClips(next);
  };
  const undo = () => {
    const prev = past.at(-1);
    if (!prev) return;
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [clips, ...f]);
    setClips(prev);
  };
  const redo = () => {
    const next = future[0];
    if (!next) return;
    setFuture((f) => f.slice(1));
    setPast((p) => [...p, clips]);
    setClips(next);
  };

  const selected = clips.find((c) => c.id === sel) ?? null;
  const editable = (c: Clip | null) => !!c && !tracks[c.track].locked;

  const split = () => {
    const target =
      selected && ph > selected.start + 0.05 && ph < selected.start + selected.len - 0.05
        ? selected
        : clips.find(
            (c) =>
              c.track !== "audio" &&
              !tracks[c.track].locked &&
              ph > c.start + 0.05 &&
              ph < c.start + c.len - 0.05,
          );
    if (!target || !editable(target)) {
      notify(target ? "Track is locked" : "Nothing under the playhead to split");
      return;
    }
    const id = `${target.id}.${Math.round(ph * FPS)}`;
    const a = { ...target, len: ph - target.start };
    const b = { ...target, id, start: ph, len: target.start + target.len - ph };
    commit(clips.flatMap((c) => (c.id === target.id ? [a, b] : [c])));
    setSel(id);
    setFresh(id);
  };

  const remove = () => {
    if (!selected) return;
    if (!editable(selected)) return notify("Track is locked");
    commit(clips.filter((c) => c.id !== selected.id));
    setSel(null);
  };

  const duplicate = () => {
    if (!selected) return;
    if (!editable(selected)) return notify("Track is locked");
    const s = selected.start + selected.len;
    const clash = clips.some(
      (c) =>
        c.track === selected.track &&
        c.id !== selected.id &&
        c.start < s + selected.len &&
        c.start + c.len > s,
    );
    if (clash || s + selected.len > DUR) return notify("No room after this clip");
    const id = `${selected.id}+${Math.round(s * FPS)}`;
    commit([...clips, { ...selected, id, start: s }]);
    setSel(id);
    setFresh(id);
  };

  /** Neighbours on the same track bound how far a clip may move or grow. */
  const bounds = (c: Clip, list: Clip[]) => {
    const others = list.filter((o) => o.track === c.track && o.id !== c.id);
    const lo = Math.max(
      0,
      ...others.filter((o) => o.start + o.len <= c.start + 0.001).map((o) => o.start + o.len),
    );
    const hi = Math.min(
      DUR,
      ...others.filter((o) => o.start >= c.start + c.len - 0.001).map((o) => o.start),
    );
    return { lo, hi };
  };

  const snapTo = (v: number, exclude: string) => {
    if (!snapOn) return null;
    const thr = 0.3 / zoom;
    const marks = [0, ph];
    for (const c of clips) if (c.id !== exclude) marks.push(c.start, c.start + c.len);
    let best: number | null = null;
    for (const m of marks)
      if (Math.abs(m - v) < thr && (best === null || Math.abs(m - v) < Math.abs(best - v)))
        best = m;
    return best;
  };

  const startDrag = (e: ReactPointerEvent<HTMLElement>, c: Clip, mode: Drag["mode"]) => {
    e.stopPropagation();
    setSel(c.id);
    if (!editable(c)) {
      notify(`${TRACKS.find((t) => t.id === c.track)?.name} is locked`);
      return;
    }
    const box = inner.current?.getBoundingClientRect();
    if (!box) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      mode,
      id: c.id,
      x0: e.clientX,
      width: box.width,
      orig: c,
      before: clips,
      moved: false,
    };
  };

  const moveDrag = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const dt = ((e.clientX - d.x0) / d.width) * DUR;
    if (Math.abs(e.clientX - d.x0) > 2) d.moved = true;
    const { lo, hi } = bounds(d.orig, d.before);
    const o = d.orig;
    let next: Clip = o;
    let hit: number | null = null;
    if (d.mode === "move") {
      let s = o.start + dt;
      const a = snapTo(s, o.id);
      const b = snapTo(s + o.len, o.id);
      if (a !== null && (b === null || Math.abs(a - s) <= Math.abs(b - s - o.len))) {
        s = a;
        hit = a;
      } else if (b !== null) {
        s = b - o.len;
        hit = b;
      }
      s = Math.max(lo, Math.min(hi - o.len, s));
      next = { ...o, start: s };
    } else if (d.mode === "l") {
      let s = o.start + dt;
      const a = snapTo(s, o.id);
      if (a !== null) {
        s = a;
        hit = a;
      }
      s = Math.max(lo, Math.min(o.start + o.len - MIN_LEN, s));
      next = { ...o, start: s, len: o.start + o.len - s };
    } else {
      let e2 = o.start + o.len + dt;
      const a = snapTo(e2, o.id);
      if (a !== null) {
        e2 = a;
        hit = a;
      }
      e2 = Math.min(hi, Math.max(o.start + MIN_LEN, e2));
      next = { ...o, len: e2 - o.start };
    }
    setSnapAt((p) => (hit === null ? null : p?.v === hit ? p : { v: hit, n: (p?.n ?? 0) + 1 }));
    setClips(d.before.map((c) => (c.id === o.id ? next : c)));
  };

  const endDrag = () => {
    const d = drag.current;
    drag.current = null;
    setSnapAt(null);
    if (d?.moved) {
      setPast((p) => [...p.slice(-30), d.before]);
      setFuture([]);
    }
  };

  const nudge = (c: Clip, by: number, mode: Drag["mode"] = "move") => {
    if (!editable(c)) return notify("Track is locked");
    const { lo, hi } = bounds(c, clips);
    const next =
      mode === "move"
        ? { ...c, start: Math.max(lo, Math.min(hi - c.len, c.start + by)) }
        : mode === "l"
          ? (() => {
              const s = Math.max(lo, Math.min(c.start + c.len - MIN_LEN, c.start + by));
              return { ...c, start: s, len: c.start + c.len - s };
            })()
          : {
              ...c,
              len: Math.min(hi, Math.max(c.start + MIN_LEN, c.start + c.len + by)) - c.start,
            };
    commit(clips.map((x) => (x.id === c.id ? next : x)));
  };

  const scrubTo = (clientX: number) => {
    const box = inner.current?.getBoundingClientRect();
    if (!box) return;
    setPh(Math.max(0, Math.min(DUR, ((clientX - box.left) / box.width) * DUR)));
  };

  // keyboard: space plays, S splits, Delete removes, ctrl/cmd+Z undoes
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (t.tagName === "INPUT") return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    } else if (e.key === "s" || e.key === "S") split();
    else if (e.key === "Delete" || e.key === "Backspace") remove();
    else if (e.key === " " && t.tagName !== "BUTTON") {
      e.preventDefault();
      setPlaying((p) => !p);
    }
  };
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const on = (e: KeyboardEvent) => keys.current(e);
    el.addEventListener("keydown", on);
    return () => el.removeEventListener("keydown", on);
  }, []);

  const toggle = (id: TrackId, k: keyof TrackState) =>
    setTracks((s) => ({ ...s, [id]: { ...s[id], [k]: !s[id][k] } }));

  const under = (track: TrackId) =>
    tracks[track].hidden
      ? undefined
      : clips.find((c) => c.track === track && ph >= c.start && ph < c.start + c.len);
  const mainClip = under("main");
  const overClip = under("overlay");
  const textClip = under("text");
  const audioOn = !!under("audio") && !tracks.audio.muted;

  const doExport = () => {
    if (exporting) return;
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      notify(`Exported harbor_cut_v3.mp4 · 1080p · ${short(end)}`);
    }, 1300);
  };

  const pct = (s: number) => `${(s / DUR) * 100}%`;
  const ticks = Array.from({ length: DUR * 2 + 1 }, (_, i) => i / 2);
  const labelEvery = zoom >= 2 ? 1 : 2;

  return (
    <div
      ref={root}
      className="relative h-[38rem] overflow-hidden bg-background text-foreground select-none"
    >
      <style href="splice-css" precedence="medium">
        {CSS}
      </style>
      <div className="flex h-full flex-col overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        {/* monitor */}
        <div
          className="drape-enter flex shrink-0 gap-4 bg-card px-3 pt-3 pb-2 @3xl:px-4"
          style={at(0)}
        >
          <aside
            className="hidden w-52 shrink-0 flex-col gap-2 text-[11px] @3xl:flex"
            aria-label="Inspector"
          >
            <p className="font-heading text-[13px] font-semibold">harbor_cut_v3</p>
            <p className="text-muted-foreground">1920 × 1080 · 25 fps · {short(end)}</p>
            <div className="mt-2 border-t pt-2">
              {selected ? (
                <dl key={selected.id} className="splice-born grid grid-cols-[64px_1fr] gap-y-1.5">
                  <dt className="text-muted-foreground">Clip</dt>
                  <dd className="flex min-w-0 items-center gap-1.5">
                    <span
                      className="size-2 shrink-0 rounded-[2px]"
                      style={{ background: FILL[selected.color] }}
                    />
                    <span className="truncate">{selected.name}</span>
                  </dd>
                  <dt className="text-muted-foreground">Start</dt>
                  <dd className="font-mono tabular-nums">{tc(selected.start)}</dd>
                  <dt className="text-muted-foreground">Duration</dt>
                  <dd className="font-mono tabular-nums">{tc(selected.len)}</dd>
                  <dt className="text-muted-foreground">Track</dt>
                  <dd>
                    {TRACKS.find((t) => t.id === selected.track)?.name}
                    {tracks[selected.track].locked ? " · locked" : ""}
                  </dd>
                </dl>
              ) : (
                <p className="text-muted-foreground">Select a clip to see its in and out points.</p>
              )}
            </div>
            <p className="mt-auto text-muted-foreground">
              <kbd className="font-mono text-foreground">S</kbd> split ·{" "}
              <kbd className="font-mono text-foreground">Space</kbd> play ·{" "}
              <kbd className="font-mono text-foreground">Del</kbd> remove
            </p>
          </aside>
          <div className="flex min-w-0 flex-1 flex-col items-center">
            <div className="relative aspect-video w-full max-w-[300px] overflow-hidden rounded-[4px] bg-black @xl:max-w-[340px]">
              {mainClip?.scene ? (
                <div key={mainClip.id} className="splice-scene absolute inset-0">
                  <SceneArt scene={mainClip.scene} t={ph - mainClip.start} />
                </div>
              ) : (
                <p className="absolute inset-0 grid place-items-center font-mono text-[10px] text-[#9A9DA5]">
                  No video at {short(ph)}
                </p>
              )}
              {overClip?.scene ? (
                <div
                  key={overClip.id}
                  className="splice-scene absolute top-2 right-2 aspect-video w-[34%] overflow-hidden rounded-[2px] ring-1 ring-white/70"
                >
                  <SceneArt scene={overClip.scene} t={ph - overClip.start} />
                </div>
              ) : null}
              {textClip ? (
                <div
                  key={textClip.id}
                  className="splice-born absolute bottom-[10%] left-[6%] text-white"
                >
                  <p className="bg-[#E07B5A] px-1.5 py-0.5 text-[11px] font-semibold @xl:text-[12px]">
                    Saltmarsh Dock
                  </p>
                  <p className="mt-0.5 w-fit bg-black/70 px-1.5 py-0.5 text-[9px]">
                    Episode 3 · The night shift
                  </p>
                </div>
              ) : null}
            </div>
            <div className="mt-2 flex w-full max-w-[340px] items-center gap-1">
              <IconButton label="Back to start" onClick={() => setPh(0)}>
                <SkipBack />
              </IconButton>
              <IconButton
                label={playing ? "Pause" : "Play"}
                onClick={() => setPlaying((p) => !p)}
                active
              >
                {playing ? <Pause /> : <Play />}
              </IconButton>
              <span className="ml-1 font-mono text-[11px] tabular-nums">{tc(ph)}</span>
              <span aria-hidden className="ml-2 flex h-3.5 items-end gap-[2px]">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={cn(
                      "w-[3px] rounded-[1px] bg-[#4CC38A]",
                      playing && audioOn ? "splice-meter" : "h-[3px]",
                    )}
                    style={
                      playing && audioOn
                        ? { height: "100%", animationDelay: `${-i * 0.27}s` }
                        : undefined
                    }
                  />
                ))}
              </span>
              <button
                type="button"
                onClick={doExport}
                className="drape-press ml-auto inline-flex h-7 items-center gap-1.5 rounded-[4px] bg-primary px-3 text-[11px] font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-foreground"
              >
                {exporting ? <Loader2 className="size-3.5 animate-spin" /> : null}
                {exporting ? "Exporting" : "Export"}
              </button>
            </div>
          </div>
        </div>

        {/* toolbar */}
        <div
          className="drape-enter flex h-9 shrink-0 items-center gap-0.5 border-y bg-card px-2"
          style={at(1)}
        >
          <IconButton label="Undo" onClick={undo} disabled={!past.length}>
            <Undo2 />
          </IconButton>
          <IconButton label="Redo" onClick={redo} disabled={!future.length}>
            <Redo2 />
          </IconButton>
          <IconButton
            label="Duplicate clip"
            onClick={duplicate}
            disabled={!selected}
            className="hidden @xl:grid"
          >
            <Copy />
          </IconButton>
          <IconButton label="Split at playhead (S)" onClick={split}>
            <Scissors />
          </IconButton>
          <IconButton label="Delete clip" onClick={remove} disabled={!selected}>
            <Trash2 />
          </IconButton>
          <IconButton label="Snapping" onClick={() => setSnapOn((s) => !s)} active={snapOn}>
            <Magnet className={snapOn ? "text-[#4CC38A]" : undefined} />
          </IconButton>
          <span className="mx-auto hidden font-mono text-[11px] text-foreground/85 tabular-nums @2xl:inline">
            {tc(ph)} <span className="text-muted-foreground">—</span> {tc(end)}
          </span>
          <div className="ml-auto flex items-center gap-1 text-muted-foreground @2xl:ml-0">
            <IconButton
              label="Zoom out"
              onClick={() => {
                setZoomed(true);
                setZoom((z) => Math.max(1, z - 0.5));
              }}
            >
              <Minus />
            </IconButton>
            <input
              type="range"
              min={1}
              max={4}
              step={0.1}
              value={zoom}
              aria-label="Timeline zoom"
              onChange={(e) => {
                setZoomed(false);
                setZoom(Number(e.target.value));
              }}
              className="splice-zoom w-16 text-[#4A4D55] @xl:w-24 dark:text-[#4A4D55]"
            />
            <IconButton
              label="Zoom in"
              onClick={() => {
                setZoomed(true);
                setZoom((z) => Math.min(4, z + 0.5));
              }}
            >
              <Plus />
            </IconButton>
          </div>
        </div>

        {/* tracks */}
        <div className="drape-enter flex min-h-0 flex-1" style={at(2)}>
          <div className="w-[68px] shrink-0 border-r bg-card @xl:w-[150px]">
            <button
              type="button"
              onClick={() => notify("Tracks are capped at four in the free plan")}
              className="flex h-7 w-full items-center gap-1.5 border-b px-2 text-[11px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
            >
              <SquarePlus className="size-3.5" />
              <span className="hidden @xl:inline">Add track</span>
            </button>
            <div className="h-6 border-b" />
            {TRACKS.map((t) => {
              const s = tracks[t.id];
              return (
                <div
                  key={t.id}
                  className="flex h-11 flex-col justify-center border-b px-1.5 @xl:flex-row @xl:items-center @xl:justify-start @xl:px-2"
                >
                  <span className="truncate text-[9px] text-muted-foreground @xl:flex-1 @xl:text-[11px]">
                    {t.name}
                  </span>
                  <span className="flex">
                    <IconButton
                      label={`${s.locked ? "Unlock" : "Lock"} ${t.name}`}
                      active={s.locked}
                      onClick={() => toggle(t.id, "locked")}
                      className="size-5 @xl:size-[26px] [&_svg]:size-3 @xl:[&_svg]:size-[13px]"
                    >
                      {s.locked ? <Lock /> : <LockOpen />}
                    </IconButton>
                    <IconButton
                      label={`${s.hidden ? "Show" : "Hide"} ${t.name}`}
                      active={s.hidden}
                      onClick={() => toggle(t.id, "hidden")}
                      className="size-5 @xl:size-[26px] [&_svg]:size-3 @xl:[&_svg]:size-[13px]"
                    >
                      {s.hidden ? <EyeOff /> : <Eye />}
                    </IconButton>
                    <IconButton
                      label={`${s.muted ? "Unmute" : "Mute"} ${t.name}`}
                      active={s.muted}
                      onClick={() => toggle(t.id, "muted")}
                      className="size-5 @xl:size-[26px] [&_svg]:size-3 @xl:[&_svg]:size-[13px]"
                    >
                      {s.muted ? <VolumeX /> : <Volume2 />}
                    </IconButton>
                  </span>
                </div>
              );
            })}
          </div>

          <div
            className="splice-lanes min-w-0 flex-1 overflow-x-auto"
            data-zoomed={zoomed}
            style={{ scrollbarWidth: "thin" }}
          >
            <div ref={inner} className="splice-inner relative" style={{ width: `${zoom * 100}%` }}>
              <div className="h-7 border-b" />
              {/* ruler */}
              <div
                className="relative h-6 cursor-ew-resize border-b bg-card has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-primary has-[input:focus-visible]:ring-inset"
                onPointerDown={(e) => {
                  scrub.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  scrubTo(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (scrub.current) scrubTo(e.clientX);
                }}
                onPointerUp={() => {
                  scrub.current = false;
                }}
              >
                {ticks.map((s) => (
                  <span
                    key={s}
                    className={cn(
                      "absolute bottom-0 w-px bg-muted-foreground/45",
                      s % 1 ? "h-1.5" : "h-2.5",
                    )}
                    style={{ left: pct(s) }}
                  />
                ))}
                {ticks
                  .filter((s) => s % labelEvery === 0 && s < DUR)
                  .map((s) => (
                    <span
                      key={`l${s}`}
                      className="absolute top-0.5 pl-1 font-mono text-[9px] text-muted-foreground"
                      style={{ left: pct(s) }}
                    >
                      {short(s)}
                    </span>
                  ))}
                <input
                  type="range"
                  min={0}
                  max={DUR}
                  step={1 / FPS}
                  value={ph}
                  aria-label="Playhead"
                  aria-valuetext={tc(ph)}
                  onChange={(e) => setPh(Number(e.target.value))}
                  className="pointer-events-none absolute inset-0 opacity-0"
                />
              </div>

              {/* lanes */}
              {TRACKS.map((t) => {
                const s = tracks[t.id];
                return (
                  <div
                    key={t.id}
                    className="relative h-11 border-b"
                    onPointerDown={() => setSel(null)}
                  >
                    {clips
                      .filter((c) => c.track === t.id)
                      .map((c) => {
                        const on = c.id === sel;
                        return (
                          <div
                            key={c.id}
                            className={cn(
                              "splice-clip absolute top-1 bottom-1 overflow-hidden rounded-[4px]",
                              c.id === fresh && "splice-split",
                              s.hidden && "opacity-35",
                              on && "z-10 ring-2 ring-white",
                            )}
                            style={{
                              left: pct(c.start),
                              width: pct(c.len),
                              background: FILL[c.color],
                            }}
                          >
                            {c.scene ? (
                              <span
                                aria-hidden
                                className="absolute inset-x-0 top-[13px] bottom-0"
                                style={{ background: THUMB[c.scene], backgroundSize: "44px 100%" }}
                              />
                            ) : null}
                            {c.color === "audio" ? (
                              <svg
                                viewBox="0 0 96 20"
                                preserveAspectRatio="none"
                                className="splice-wave absolute inset-x-0 top-[13px] bottom-0.5 h-[calc(100%-15px)] w-full"
                                style={{
                                  transform: s.muted ? "scaleY(0.12)" : undefined,
                                  opacity: s.muted ? 0.6 : 1,
                                }}
                                aria-hidden
                              >
                                {WAVE.map((v, i) => (
                                  <rect
                                    // biome-ignore lint/suspicious/noArrayIndexKey: fixed waveform samples
                                    key={i}
                                    x={i + 0.15}
                                    width={0.7}
                                    y={10 - v * 9.5}
                                    height={v * 19}
                                    fill="#2C5A41"
                                  />
                                ))}
                              </svg>
                            ) : null}
                            <button
                              type="button"
                              aria-label={`${c.name}, ${tc(c.start)} to ${tc(c.start + c.len)}`}
                              aria-pressed={on}
                              onPointerDown={(e) => startDrag(e, c, "move")}
                              onPointerMove={moveDrag}
                              onPointerUp={endDrag}
                              onPointerCancel={endDrag}
                              onFocus={() => setSel(c.id)}
                              onKeyDown={(e) => {
                                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                                  e.preventDefault();
                                  nudge(
                                    c,
                                    (e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 1 : 0.1),
                                  );
                                }
                              }}
                              className={cn(
                                "absolute inset-0 cursor-grab text-left outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset active:cursor-grabbing",
                                s.locked && "cursor-not-allowed",
                              )}
                            >
                              <span className="absolute top-0 left-0 max-w-full truncate px-1.5 text-[10px] leading-[13px] font-medium text-white">
                                {c.name}
                              </span>
                            </button>
                            {on && !s.locked
                              ? (["l", "r"] as const).map((side) => (
                                  <button
                                    key={side}
                                    type="button"
                                    aria-label={`Trim ${side === "l" ? "start" : "end"} of ${c.name}`}
                                    onPointerDown={(e) => startDrag(e, c, side)}
                                    onPointerMove={moveDrag}
                                    onPointerUp={endDrag}
                                    onPointerCancel={endDrag}
                                    onKeyDown={(e) => {
                                      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                                        e.preventDefault();
                                        nudge(c, (e.key === "ArrowLeft" ? -1 : 1) * 0.1, side);
                                      }
                                    }}
                                    className={cn(
                                      "absolute top-0 bottom-0 z-10 w-2 cursor-ew-resize bg-white outline-none focus-visible:bg-[#46B3C1]",
                                      side === "l" ? "left-0" : "right-0",
                                    )}
                                  >
                                    <span className="absolute top-1/2 left-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-[#232428]" />
                                  </button>
                                ))
                              : null}
                          </div>
                        );
                      })}
                    <span
                      aria-hidden
                      className={cn(
                        "splice-hatch pointer-events-none absolute inset-0 z-20",
                        s.locked ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </div>
                );
              })}

              {/* snap line and playhead */}
              {snapAt ? (
                <span
                  key={snapAt.n}
                  aria-hidden
                  className="splice-snap pointer-events-none absolute top-[52px] bottom-0 z-30 w-px bg-[#E5C04A]"
                  style={{ left: pct(snapAt.v) }}
                />
              ) : null}
              <span
                aria-hidden
                className="pointer-events-none absolute top-7 bottom-0 z-30 w-px -translate-x-1/2 bg-foreground"
                style={{ left: pct(ph) }}
              >
                <span className="absolute -top-px left-0 h-2.5 w-2 bg-[#4CC38A] [clip-path:polygon(0_0,100%_0,100%_60%,0_100%)]" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
