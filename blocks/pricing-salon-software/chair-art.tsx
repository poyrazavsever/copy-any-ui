import { drawChair, type Tone } from "./chair";
import s from "./pricing-salon-software.module.css";

export const toneClass: Record<Tone, string> = {
  seat: s.toneSeat,
  light: s.toneLight,
  dark: s.toneDark,
  frame: s.toneFrame,
  frameLight: s.toneFrameLight,
};

/** One chair as a drawing. The row redraws the same paths while a chair turns. */
export function ChairArt({ turn }: { turn: number }) {
  const { legs, wheels, faces } = drawChair(turn);
  return (
    <svg viewBox="-40 -108 80 120" aria-hidden="true">
      <ellipse className={s.shadow} cy="-1" rx="36" ry="9.5" />
      <path className={s.legs} d={legs} />
      <path className={s.wheels} d={wheels} />
      {faces.map((face, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: ten fixed slots, painted back to front
        <path key={i} className={toneClass[face.tone]} d={face.d} />
      ))}
    </svg>
  );
}
