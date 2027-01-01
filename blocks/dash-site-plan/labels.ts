import { JOBS, WEEKS } from "./data";
import type { Spans } from "./plan";

export type Place = "inside" | "right" | "left";

/** How far a link steps out of a bar before it turns down, in weeks. */
export const STEP = 0.3;

const LETTER = 7.3;
const GAP = 14;

/**
 * Finds a place for every name where no link and no week line runs through it:
 * in the bar when it fits, else on the side with fewer lines.
 */
export function placeLabels(spans: Spans, line: number, width: number): Record<string, Place> {
  const week = width / WEEKS;
  const links = JOBS.flatMap((job, to) =>
    job.waitsFor.map((id) => ({
      from: JOBS.findIndex((j) => j.id === id),
      to,
      x: spans[id].end + STEP,
      until: spans[job.id].start,
    })),
  );
  const places: Record<string, Place> = {};
  JOBS.forEach((job, row) => {
    const { start, end } = spans[job.id];
    const size = job.name.length * LETTER;
    if ((end - start) * week > size + 20) {
      places[job.id] = "inside";
      return;
    }
    const lines = [line, ...links.filter((l) => l.from < row && l.to > row).map((l) => l.x)];
    const cost = (from: number, to: number) =>
      lines.filter((x) => x * week > from - 3 && x * week < to + 3).length +
      (from < 0 || to > width ? 9 : 0);
    const right = cost(end * week + GAP, end * week + GAP + size);
    const arrives = links.some((l) => l.to === row && l.until > l.x);
    const left = cost(start * week - GAP - size, start * week - GAP) + (arrives ? 1 : 0);
    places[job.id] = left < right ? "left" : "right";
  });
  return places;
}
