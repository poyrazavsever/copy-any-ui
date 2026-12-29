import type { CSSProperties } from "react";
import s from "./curtain-maker.module.css";

const INK = "var(--page-fg)";
const GLASS = "var(--page-glass)";
const CLOTH = "var(--page-wall)";

/** A steel tape with a mark every ten units, drawn along x and turned where needed. */
function Tape({ x, y, long, down }: { x: number; y: number; long: number; down?: boolean }) {
  const marks = Array.from({ length: Math.floor(long / 10) - 1 }, (_, i) => (i + 1) * 10);
  return (
    <g transform={`translate(${x} ${y})${down ? " rotate(90)" : ""}`}>
      <rect width={long} height="12" fill="var(--page-accent)" />
      <path
        stroke={INK}
        strokeWidth="1.5"
        d={`M0-4V16M${long}-4V16${marks.map((m) => `M${m} 0V${m % 50 ? 5 : 8}`).join("")}`}
      />
    </g>
  );
}

function Window({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g fill={GLASS} stroke={INK} strokeWidth="2">
      <rect x={x} y={y} width={w} height={h} />
      <path d={`M${x + w / 2} ${y}V${y + h}M${x - 8} ${y + h}H${x + w + 8}`} />
    </g>
  );
}

const FIGURES = [
  {
    wide: 330,
    title: "Width",
    text: "Measure the pole or track from end to end. Leave out the knobs, and never measure only the glass.",
    label: "A tape held along a curtain pole, from one end to the other",
    art: (
      <>
        <Window x={75} y={70} w={180} h={130} />
        <path stroke={INK} strokeWidth="5" d="M30 44H300" />
        <circle cx="24" cy="44" r="7" fill={INK} />
        <circle cx="306" cy="44" r="7" fill={INK} />
        <Tape x={30} y={14} long={270} />
      </>
    ),
  },
  {
    wide: 230,
    title: "Drop",
    text: "From the eye of the ring down to the hem. Stop 1 cm above the floor, or 15 cm below the sill. Try three places and use the shortest.",
    label: "A tape hanging from the curtain ring down to just above the floor",
    art: (
      <>
        <Window x={84} y={70} w={120} h={110} />
        <path stroke={INK} strokeWidth="5" d="M20 44H230" />
        <circle cx="14" cy="44" r="7" fill={INK} />
        <circle cx="46" cy="47" r="9" fill="none" stroke={INK} strokeWidth="2" />
        <Tape x={52} y={57} long={199} down />
      </>
    ),
  },
  {
    wide: 270,
    title: "Room to open",
    text: "Let the pole run 20 cm past the window on each side. Then open curtains rest on the wall, not on the view.",
    label: "An open curtain resting on the wall beside the window, with a tape showing the space",
    art: (
      <>
        <Window x={110} y={70} w={170} h={130} />
        <path stroke={INK} strokeWidth="5" d="M30 44H280" />
        <circle cx="24" cy="44" r="7" fill={INK} />
        <path
          fill={CLOTH}
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
          d="M32 54H92L96 252Q85 258 74 252Q63 258 52 252Q41 258 30 252Z"
        />
        <path stroke={INK} strokeWidth="2" d="M52 252L51 66M74 252L72 66" />
        <Tape x={30} y={14} long={80} />
        <path stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" d="M110 30V68" />
      </>
    ),
  },
];

export function Measure() {
  return (
    <section className={s.measure} id="measure" aria-labelledby="cm-measure">
      <h2 id="cm-measure">Three things to measure, with a steel tape</h2>
      <ol>
        {FIGURES.map((f) => (
          <li key={f.title} style={{ "--wide": f.wide } as CSSProperties}>
            <svg viewBox={`0 0 ${f.wide} 262`} role="img" aria-label={f.label}>
              {f.art}
              <path stroke={INK} strokeWidth="2" d={`M0 260H${f.wide}`} />
            </svg>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
