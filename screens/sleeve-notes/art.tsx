import { StyleSheet } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colors } from "./theme";

const { ink, inkSoft, paper, pistachio, moss, lilac } = colors;

export type ArtName = "moon" | "arches" | "corner" | "tent" | "halves" | "leaf";

/** Behind each picture; the card has the same colour, so no edge shows while it grows. */
export const GROUND: Record<ArtName, string> = {
  moon: pistachio,
  arches: lilac,
  corner: paper,
  tent: moss,
  halves: paper,
  leaf: inkSoft,
};

/** A sleeve of two or three flat shapes. Give it any box; it is cropped, never squeezed. */
export function Art({ name }: { name: ArtName }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 200 200"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      {name === "moon" && (
        <>
          <Path d="M100.5 42A58 58 0 0 0 100.5 158Z" fill={ink} />
          <Path d="M100 42A58 58 0 0 1 100 158Z" fill={paper} />
        </>
      )}
      {name === "arches" && (
        <>
          <Path d="M46 210V104A27 27 0 0 1 100 104V210Z" fill={ink} />
          <Path d="M100 210V72A27 27 0 0 1 154 72V210Z" fill={paper} />
        </>
      )}
      {name === "corner" && (
        <>
          <Path d="M24 210A186 160 0 0 1 210 50V210Z" fill={moss} />
          <Circle cx={62} cy={66} r={24} fill={lilac} />
        </>
      )}
      {name === "tent" && (
        <>
          <Path d="M100 58L154 146H46Z" fill={paper} />
          <Path d="M100 92L122 146H78Z" fill={ink} />
        </>
      )}
      {name === "halves" && (
        <>
          <Path d="M46 98A54 54 0 0 1 154 98Z" fill={lilac} />
          <Path d="M46 104A54 54 0 0 0 154 104Z" fill={ink} />
        </>
      )}
      {name === "leaf" && (
        <>
          <Path d="M56 152C48 88 84 46 148 44C154 110 118 150 56 152Z" fill={pistachio} />
          <Rect x={52} y={98} width={98} height={3} transform="rotate(-46 100 99)" fill={inkSoft} />
        </>
      )}
    </Svg>
  );
}
