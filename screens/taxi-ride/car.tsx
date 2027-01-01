import Svg, { Path, Rect } from "react-native-svg";
import type { CarKind } from "./data";
import { colors } from "./theme";

type Shape = { long: number; body: string; front: string; back: string; roof: [number, number] };

/** Three cars from above, looking up. All are 100 wide, mirrors included. */
const SHAPES: Record<CarKind, Shape> = {
  small: {
    long: 172,
    body: "M50 4C74 4 86 12 88 34L90 128C90 156 82 168 50 168C18 168 10 156 10 128L12 34C14 12 26 4 50 4Z",
    front: "M19 66C36 54 64 54 81 66L75 86C60 79 40 79 25 86Z",
    back: "M25 138C40 143 60 143 75 138L79 152C62 159 38 159 21 152Z",
    roof: [84, 56],
  },
  saloon: {
    long: 216,
    body: "M50 4C74 4 86 12 88 36L90 176C90 202 82 212 50 212C18 212 10 202 10 176L12 36C14 12 26 4 50 4Z",
    front: "M19 76C36 64 64 64 81 76L75 98C60 91 40 91 25 98Z",
    back: "M25 158C40 163 60 163 75 158L79 176C62 183 38 183 21 176Z",
    roof: [96, 64],
  },
  van: {
    long: 232,
    body: "M50 4C76 4 88 10 90 28L92 206C92 222 86 228 50 228C14 228 8 222 8 206L10 28C12 10 24 4 50 4Z",
    front: "M17 44C36 33 64 33 83 44L77 68C60 61 40 61 23 68Z",
    back: "M20 206C40 210 60 210 80 206L82 217C62 222 38 222 18 217Z",
    roof: [66, 140],
  },
};

type Props = { kind: CarKind; width: number; paint?: string; roof?: string; glass?: string };

export const carLong = (kind: CarKind, width: number) => (SHAPES[kind].long / 100) * width;

export function Car({
  kind,
  width,
  paint = colors.night,
  roof = colors.street,
  glass = colors.onNightMuted,
}: Props) {
  const shape = SHAPES[kind];
  const [top, tall] = shape.roof;
  const mirror = top - 8;
  return (
    <Svg width={width} height={carLong(kind, width)} viewBox={`0 0 100 ${shape.long}`}>
      <Path
        d={`M14 ${mirror}L3 ${mirror + 3}Q0 ${mirror + 12} 6 ${mirror + 12}L14 ${mirror + 10}Z M86 ${mirror}L97 ${mirror + 3}Q100 ${mirror + 12} 94 ${mirror + 12}L86 ${mirror + 10}Z`}
        fill={paint}
      />
      <Path d={shape.body} fill={paint} />
      <Path
        d="M18 20C21 13 27 10 34 9L31 17C27 18 23 21 19 27Z M82 20C79 13 73 10 66 9L69 17C73 18 77 21 81 27Z"
        fill={colors.white}
      />
      <Path d={`${shape.front}${shape.back}`} fill={glass} />
      {/* Side windows, then the roof between them. */}
      <Path
        d={`M16 ${top + 2}L22 ${top + 8}V${top + tall - 8}L16 ${top + tall - 2}Z M84 ${top + 2}L78 ${top + 8}V${top + tall - 8}L84 ${top + tall - 2}Z`}
        fill={glass}
      />
      <Rect x={26} y={top} width={48} height={tall - 4} rx={9} fill={roof} />
      <Rect x={34} y={top + tall * 0.36} width={32} height={12} rx={4} fill={colors.lime} />
    </Svg>
  );
}
