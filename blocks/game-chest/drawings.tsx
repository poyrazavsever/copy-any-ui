import type { PanelId } from "./state";

const faces: Record<PanelId, string> = {
  lid: "M20 6L38 14.5L20 23L2 14.5Z",
  front: "M2 14.5L20 23V34.5L2 26Z",
  sill: "M2 28.5L20 37V42.5L2 34Z",
  right: "M38 14.5V34L20 42.5V23Z",
  left: "M2 14.5L20 23V42.5L2 34Z",
};

/** The box in small, with one of its panels filled in. */
export function BoxSign({ part }: { part: PanelId }) {
  return (
    <svg viewBox="0 0 40 46" aria-hidden="true">
      <path d="M20 6L38 14.5V34L20 42.5L2 34V14.5ZM2 14.5L20 23L38 14.5M20 23V42.5" data-lines />
      <path d={faces[part]} data-part />
    </svg>
  );
}

/* Seven small inlays, one a day, on a grid of three by three. */
const tiles = [
  ["M0 0H15L0 15Z", "M45 45H30L45 30Z", "M15 15H30V30H15Z"],
  ["M0 0L22.5 22.5L0 45Z", "M45 0L22.5 22.5L45 45Z", ""],
  ["M0 0H45L22.5 15Z", "M0 45H45L22.5 30Z", "M22.5 15L30 22.5L22.5 30L15 22.5Z"],
  ["M22.5 0L45 22.5H22.5Z", "M22.5 45L0 22.5H22.5Z", "M0 22.5L22.5 0V22.5Z"],
  ["M0 0H15V45H0Z", "M30 0H45V45H30Z", "M15 15H30V30H15Z"],
  ["M0 0H22.5V22.5H0Z", "M22.5 22.5H45V45H22.5Z", "M22.5 0H45L22.5 22.5Z"],
  ["M22.5 4L41 22.5L22.5 41L4 22.5Z", "M22.5 13L32 22.5L22.5 32L13 22.5Z", ""],
];

export function DayTile({ day }: { day: number }) {
  return (
    <svg viewBox="0 0 45 45" aria-hidden="true">
      <rect width="45" height="45" data-wood />
      {tiles[day].map((d, i) => d && <path key={d} d={d} data-tone={i} />)}
    </svg>
  );
}
