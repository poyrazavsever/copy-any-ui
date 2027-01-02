/** Simple people made of a few round lines. x and y are the point on the floor between their feet. */

export const SKIN = { a: "#f6c6a4", b: "#8d5638", c: "#c98a5e", d: "#5b3626" };

interface PersonProps {
  x: number;
  y: number;
  skin: string;
  top: string;
  legs?: string;
  hair?: string;
  /** Long hair, a bun or short hair. */
  cut?: "short" | "long" | "bun";
  /** Arms, drawn from the shoulders at (-8,-58) and (8,-58). */
  arms?: string;
  /** Sits with the knees to this side, on a seat 26 high. */
  sit?: 1 | -1;
  bag?: string;
}

export function Person({
  x,
  y,
  skin,
  top,
  legs = "#2a1b4f",
  hair = "#2a1b4f",
  cut = "short",
  arms = "M-9-57L-13-36M9-57L13-36",
  sit,
  bag,
}: PersonProps) {
  const drop = sit ? 8 : 0;
  return (
    <g transform={`translate(${x} ${y})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path
        d={sit ? `M${-2 * sit}-26H${17 * sit}V-4` : "M-5-32V-4M5-32V-4"}
        stroke={legs}
        strokeWidth={sit ? 11 : 8.5}
      />
      <g transform={`translate(0 ${drop})`}>
        {bag ? <rect x="-23" y="-64" width="18" height="33" rx="7" fill={bag} /> : null}
        {cut === "long" ? <rect x="-10" y="-84" width="20" height="28" rx="9" fill={hair} /> : null}
        <rect x="-11.5" y="-65" width="23" height="37" rx="9" fill={top} />
        <path d={arms} stroke={skin} strokeWidth="6.5" />
        <path d="M0-70V-64" stroke={skin} strokeWidth="7" />
        <circle cy="-77" r="9" fill={skin} />
        {cut === "bun" ? <circle cx="0" cy="-90" r="5" fill={hair} /> : null}
        <path d="M-9.5-76a9.5 9.5 0 0 1 19 0c-5 0-8-2-10-5c-2 3-5 5-9 5z" fill={hair} />
      </g>
    </g>
  );
}
