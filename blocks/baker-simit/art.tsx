import type { Kind } from "./data";
import { ABOVE, type Drawn, draw, R, TUBE, type View } from "./ring";

type Look = { edge: string; mid: string; light: string; crease: string; seed: string };

const CRUST: Look = {
  edge: "#8f3208",
  mid: "#d27a1e",
  light: "#efa53c",
  crease: "#9c3f0c",
  seed: "#fff0c9",
};
const LOOKS: Record<Kind, Look> = {
  plain: CRUST,
  cheese: CRUST,
  olive: { ...CRUST, mid: "#c06d1c", light: "#dc9232" },
  chocolate: { ...CRUST, edge: "#6a2408", mid: "#a4541a", light: "#bf6d26" },
};
const DOUGH: Look = {
  edge: "#d9a65c",
  mid: "#f3d59c",
  light: "#fdebc4",
  crease: "#cf9a4e",
  seed: "#fff",
};
const DIPPED: Look = {
  edge: "#7d2a0c",
  mid: "#b9561b",
  light: "#e08a35",
  crease: "#7d2a0c",
  seed: "#fff",
};
const SEEDED: Look = { ...DIPPED, seed: "#fff3d4" };

const TOPPING: Partial<Record<Kind, string>> = { cheese: "#ffe07a", chocolate: "#43160c" };

/** Half a ring. The back half goes behind the pole and the front half before it. */
export function RingHalf({
  half,
  kind,
  drawn,
  view,
  look = LOOKS[kind],
}: {
  half: keyof Drawn;
  kind: Kind;
  drawn: Drawn;
  view: View;
  look?: Look;
}) {
  const arc = `M${-R} 0A${R} ${R * view.sin} 0 0 ${half === "back" ? 1 : 0} ${R} 0`;
  const marks = drawn[half];
  return (
    <>
      <g fill="none">
        <path d={arc} stroke={look.edge} strokeWidth={TUBE * 2} />
        <path d={arc} stroke={look.mid} strokeWidth={TUBE * 1.66} transform="translate(-2 -4)" />
        <path d={arc} stroke={look.light} strokeWidth={TUBE * 0.8} transform="translate(-5 -13)" />
        <path
          data-mark="twist"
          d={marks.twist}
          stroke={look.crease}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      {TOPPING[kind] && <path data-mark="cap" d={marks.cap} fill={TOPPING[kind]} />}
      <path
        data-mark="seeds"
        d={marks.seeds}
        fill="none"
        stroke={look.seed}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {kind === "olive" && (
        <path
          data-mark="bits"
          d={marks.bits}
          fill="none"
          stroke="#2b1a1c"
          strokeWidth="17"
          strokeLinecap="round"
        />
      )}
    </>
  );
}

/** One ring in four slices: twisted, dipped, seeded, baked. */
export function SlicedRing({ className }: { className?: string }) {
  const bare = draw("plain", 0.2, ABOVE, false);
  const seeded = draw("plain", 0.2, ABOVE, true, true);
  const slices = [
    { id: "twist", look: DOUGH, drawn: bare },
    { id: "dip", look: DIPPED, drawn: bare },
    { id: "sesame", look: SEEDED, drawn: seeded },
    { id: "oven", look: CRUST, drawn: seeded },
  ];
  return (
    <svg className={className} viewBox="-204 -204 408 408" aria-hidden="true">
      {slices.map((slice, i) => (
        <g key={slice.id}>
          <clipPath id={`simit-${slice.id}`}>
            <rect x="-204" y={-204 + i * 102} width="408" height="102" />
          </clipPath>
          <g clipPath={`url(#simit-${slice.id})`}>
            <RingHalf half="back" kind="plain" view={ABOVE} drawn={slice.drawn} look={slice.look} />
            <RingHalf
              half="front"
              kind="plain"
              view={ABOVE}
              drawn={slice.drawn}
              look={slice.look}
            />
          </g>
        </g>
      ))}
    </svg>
  );
}

/** Small flat ring for lists. */
export function MiniRing({ kind, className }: { kind: Kind; className?: string }) {
  const look = LOOKS[kind];
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <g fill="none">
        <circle cx="20" cy="20" r="13.5" stroke={look.edge} strokeWidth="11" />
        <circle
          cx="20"
          cy="20"
          r="13.5"
          stroke={TOPPING[kind] ?? look.light}
          strokeWidth={TOPPING[kind] ? 7 : 6}
        />
        <circle
          cx="20"
          cy="20"
          r="13.5"
          stroke={kind === "olive" ? "#2b1a1c" : look.seed}
          strokeWidth={kind === "olive" ? 4.6 : 2.4}
          strokeLinecap="round"
          strokeDasharray={kind === "olive" ? "0.1 14.03" : "0.1 7.02"}
        />
      </g>
    </svg>
  );
}

const GLASS =
  "M-52 0C-47 30-34 48-34 76C-34 102-48 114-48 142C-48 164-40 180-30 186H30C40 180 48 164 48 142C48 114 34 102 34 76C34 48 47 30 52 0Z";

/** A thin-waisted tea glass on its saucer; the origin is the middle of the rim. */
export function Glass() {
  return (
    <>
      <ellipse cy="188" rx="80" ry="22" fill="#ffc24a" />
      <ellipse cy="184" rx="80" ry="22" fill="#fff" />
      <ellipse cy="185" rx="50" ry="12" fill="#f3d3c4" />
      <path d={GLASS} fill="#ffd9cc" />
      <path
        d="M-45 32C-39 46-34 58-34 76C-34 102-48 114-48 142C-48 162-41 172-32 177H32C41 172 48 162 48 142C48 114 34 102 34 76C34 58 39 46 45 32Z"
        fill="#a80f12"
      />
      <ellipse cy="32" rx="45" ry="9" fill="#d23a1c" />
      <path
        d="M-30 62C-26 92-37 116-36 146"
        fill="none"
        stroke="#ff8a5c"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <ellipse rx="52" ry="10" fill="none" stroke="#fff" strokeWidth="4" />
    </>
  );
}
