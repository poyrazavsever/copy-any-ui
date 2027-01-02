import Svg, { Circle, Ellipse, G, Line, Path, Rect } from "react-native-svg";
import type { Thing } from "./sizes";
import { colors } from "./theme";

const { plum, plumSoft, peach, white } = colors;

/** Drawn to scale: one unit is a millimetre, and the height is the real length of the thing. */
const BOX: Record<Thing, [number, number]> = {
  clip: [11, 50],
  peg: [17, 75],
  pencil: [9, 175],
  spoon: [60, 300],
  pin: [58, 400],
  ukulele: [168, 530],
};

/** How wide a thing is when it is this tall. */
export const widthOf = (thing: Thing, height: number) => (BOX[thing][0] / BOX[thing][1]) * height;

export function ThingArt({ thing, height }: { thing: Thing; height: number }) {
  const [w, h] = BOX[thing];
  return (
    <Svg width={(w / h) * height} height={height} viewBox={`0 0 ${w} ${h}`}>
      {ART[thing]}
    </Svg>
  );
}

/** Twelve frets, each where the string is really that much shorter. */
const FRETS = Array.from({ length: 12 }, (_, n) => 95 + 345 * (1 - 2 ** (-(n + 1) / 12)));
const HALF_BODY =
  "C40 296 24 314 24 342 C24 370 34 378 31 398 C27 418 4 430 4 466 C4 508 38 530 84 530";

const ART: Record<Thing, React.ReactNode> = {
  clip: (
    <Path
      d="M3.2 14 V41 A2.3 2.3 0 0 0 7.8 41 V4.6 A3.45 3.45 0 0 0 0.9 4.6 V44.6 A4.6 4.6 0 0 0 10.1 44.6 V12"
      fill="none"
      stroke={plum}
      strokeWidth={1.1}
      strokeLinecap="round"
    />
  ),
  peg: (
    <G>
      <Path d="M3 3 Q3 0 5.5 0 H8.2 V30 L5.4 74 Q5.3 75 4.3 75 H1.4 Q0 75 0.1 73 Z" fill={plum} />
      <Path
        d="M14 3 Q14 0 11.5 0 H8.8 V30 L11.6 74 Q11.7 75 12.7 75 H15.6 Q17 75 16.9 73 Z"
        fill={plumSoft}
      />
      <Circle cx={8.5} cy={28} r={4} fill={white} />
      <Circle cx={8.5} cy={28} r={1.9} fill={plum} />
    </G>
  ),
  pencil: (
    <G>
      <Path d="M0.5 20 L4.5 0 L8.5 20 Z" fill={white} />
      <Path d="M3.3 6 L4.5 0 L5.7 6 Z" fill={plum} />
      <Path d="M0.5 20 H8.5 V174 H0.5 Z" fill={plum} />
      <Path d="M3.2 20 H5.8 V174 H3.2 Z" fill={plumSoft} />
    </G>
  ),
  spoon: (
    <G>
      <Path d="M25 82 H35 L38 292 Q38 300 30 300 Q22 300 22 292 Z" fill={plum} />
      <Ellipse cx={30} cy={46} rx={30} ry={46} fill={plum} />
      <Ellipse cx={30} cy={45} rx={20} ry={34} fill={plumSoft} />
    </G>
  ),
  pin: (
    <G>
      <Rect x={18} y={0} width={22} height={74} rx={11} fill={plumSoft} />
      <Rect x={18} y={326} width={22} height={74} rx={11} fill={plumSoft} />
      <Rect x={0} y={66} width={58} height={268} rx={9} fill={plum} />
      <Rect x={12} y={84} width={5} height={232} rx={2.5} fill={plumSoft} />
    </G>
  ),
  ukulele: (
    <G>
      {[24, 62].map((y) => (
        <G key={y} fill={plumSoft}>
          <Rect x={42} y={y - 3} width={84} height={6} />
          <Circle cx={42} cy={y} r={9} />
          <Circle cx={126} cy={y} r={9} />
        </G>
      ))}
      <Path d="M58 6 Q84 -6 110 6 L104 95 H64 Z" fill={plum} />
      <Path d={`M84 296 ${HALF_BODY} V296 Z`} fill={plum} />
      <Path
        d={`M84 296 ${HALF_BODY} V296 Z`}
        fill={plum}
        transform="translate(168 0) scale(-1 1)"
      />
      <Circle cx={84} cy={382} r={30} fill={plumSoft} />
      <Circle cx={84} cy={382} r={24} fill={peach} />
      <Rect x={67} y={95} width={34} height={258} fill={plumSoft} />
      {FRETS.map((y) => (
        <Line key={y} x1={67} x2={101} y1={y} y2={y} stroke={peach} strokeWidth={2} />
      ))}
      <Rect x={50} y={440} width={68} height={12} rx={3} fill={plumSoft} />
      {[72, 80, 88, 96].map((x) => (
        <Line key={x} x1={x} x2={x} y1={95} y2={442} stroke={white} strokeWidth={1.4} />
      ))}
      <Rect x={65} y={91} width={38} height={6} fill={white} />
    </G>
  ),
};
