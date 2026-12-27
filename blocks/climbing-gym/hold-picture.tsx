import type { CSSProperties } from "react";
import s from "./climbing-gym.module.css";
import { type Colour, ROW, SHAPES, type Shape } from "./routes";

/** One hold as a picture. White is the same hold without its colour. */
export function HoldPicture({
  shape,
  colour,
  turn = 0,
}: {
  shape: Shape;
  colour: Colour | "white";
  turn?: number;
}) {
  return (
    <span
      className={s.picture}
      aria-hidden="true"
      style={
        {
          "--cx": SHAPES[shape].column,
          "--cy": colour === "white" ? 4 : ROW[colour],
          "--r": `${turn}deg`,
        } as CSSProperties
      }
    >
      <i />
      <b />
    </span>
  );
}
