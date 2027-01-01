import { useEffect } from "react";
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from "react-native-svg";
import { BAG, type Counts, PIECES } from "./data";
import { colors } from "./theme";

const Band = Animated.createAnimatedComponent(Path);
const BODY =
  "M114 64C66 92 32 142 29 202C27 258 52 288 98 290H202C248 288 273 258 271 202C268 142 234 92 186 64Z";
const FLOOR = 290;
const DEEP = 186;
const SPRING = { stiffness: 130, damping: 11 };

/** The laundry bag. Every kind of piece is one layer, as thick as it weighs. */
export function Sack({ counts, size }: { counts: Counts; size: number }) {
  // How high each layer reaches, with everything below it.
  const tops = PIECES.map(
    (_, index) =>
      PIECES.slice(index).reduce((all, piece) => all + piece.weight * counts[piece.id], 0) / BAG,
  );
  const shirts = useLevel(tops[0] ?? 0);
  const sheets = useLevel(tops[1] ?? 0);
  const trousers = useLevel(tops[2] ?? 0);

  return (
    <Svg width={size} height={size} viewBox="0 0 300 300">
      <Defs>
        <ClipPath id="sack">
          <Path d={BODY} />
        </ClipPath>
      </Defs>
      <Path
        d="M116 58C110 40 99 27 88 17C104 21 117 12 131 18C142 8 158 8 169 18C183 12 196 21 212 17C201 27 190 40 184 58Z"
        fill={colors.denim}
      />
      <Path d={BODY} fill={colors.cloud} />
      <G clipPath="url(#sack)">
        <Layer level={shirts} color={PIECES[0]?.color} lean={1} />
        <Layer level={sheets} color={PIECES[1]?.color} lean={-1} />
        <Layer level={trousers} color={PIECES[2]?.color} lean={1} />
      </G>
      <Path
        d="M184 62C206 70 214 88 211 112 M180 64C194 78 196 98 188 122"
        stroke={colors.denim}
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx={211} cy={114} r={7} fill={colors.denim} />
      <Circle cx={188} cy={124} r={7} fill={colors.denim} />
      <Rect x={108} y={52} width={84} height={18} rx={9} fill={colors.denim} />
    </Svg>
  );
}

function useLevel(to: number) {
  const still = useReducedMotion();
  const level = useSharedValue(to);
  useEffect(() => {
    level.set(still ? to : withSpring(to, SPRING));
  }, [to, still, level]);
  return level;
}

type LayerProps = { level: SharedValue<number>; color?: string; lean: 1 | -1 };

function Layer({ level, color, lean }: LayerProps) {
  const props = useAnimatedProps(() => {
    const part = Math.max(0, level.get());
    const y = FLOOR + 8 - part * (DEEP + 8);
    // An empty layer lies flat, a thick one is lumpy.
    const lump = lean * Math.min(20, part * 60);
    return {
      d: `M0 ${y}Q40 ${y - lump} 80 ${y}T160 ${y}T240 ${y}T320 ${y}V310H0Z`,
    };
  });
  return <Band animatedProps={props} fill={color} />;
}
