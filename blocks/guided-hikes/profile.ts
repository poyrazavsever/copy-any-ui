import { heightAt, type Point } from "./data";

/** A height line inside a box of 1000 by 1000, read from left to right. */
export function trace(
  line: readonly Point[],
  scale: { km: number; low: number; high: number },
  parts = 120,
) {
  const end = line[line.length - 1][0];
  return Array.from({ length: parts + 1 }, (_, i) => {
    const km = (i / parts) * end;
    const y = 1000 - ((heightAt(line, km) - scale.low) / (scale.high - scale.low)) * 1000;
    return [Math.round((km / scale.km) * 1000 * 10) / 10, Math.round(y * 10) / 10] as const;
  });
}

export const toPath = (points: (readonly [number, number])[]) =>
  `M${points.map((p) => p.join(" ")).join("L")}`;
