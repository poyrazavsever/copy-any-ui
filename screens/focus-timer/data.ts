export type Task = { id: string; name: string; minutes: number; done: boolean };

/** Thursday 4 March 2027. */
export const TODAY = "Thursday 4 March";

export const TASKS: Task[] = [
  { id: "brief", name: "Read the brief", minutes: 25, done: true },
  { id: "intro", name: "Write the intro", minutes: 25, done: false },
  { id: "notes", name: "Sort the interview notes", minutes: 40, done: false },
  { id: "mail", name: "Answer the mail", minutes: 15, done: false },
  { id: "cover", name: "Sketch the cover", minutes: 50, done: false },
];
/** The task that is up next when the app opens. */
export const NEXT = "intro";
/** Minutes of focus so far today, with "Read the brief". */
export const FOCUSED = 25;

export const LONGEST = 60;
export const STEP = 5;

/** 1500 seconds become "25:00" */
export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** 75 becomes "1 h 15 min", 25 becomes "25 min" */
export function length(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/** A slice of a disc from twelve o'clock, clockwise. `part` runs from 0 to 1. */
export function slice(centre: number, radius: number, part: number) {
  "worklet";
  // A full turn would start where it ends and draw nothing.
  const angle = Math.min(Math.max(part, 0), 0.9999) * Math.PI * 2;
  const x = centre + Math.sin(angle) * radius;
  const y = centre - Math.cos(angle) * radius;
  const far = angle > Math.PI ? 1 : 0;
  return `M${centre} ${centre}V${centre - radius}A${radius} ${radius} 0 ${far} 1 ${x} ${y}Z`;
}
