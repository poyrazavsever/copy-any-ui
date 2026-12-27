import type { Animal, Ink } from "./rig";
import { shapes } from "./rig";

const PAINT: Record<Ink, string> = {
  body: "var(--hero-coral)",
  far: "var(--hero-coral-deep)",
  dark: "var(--hero-ink)",
  water: "var(--hero-ink)",
};

/** One drawing of the strip. */
export function Figure({ animal, pose }: { animal: Animal; pose: number }) {
  return shapes(animal, pose).map(({ ink, d }, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: the shapes of a pose always come in the same order
    <path key={`${ink}${i}`} d={d} fill={PAINT[ink]} />
  ));
}
