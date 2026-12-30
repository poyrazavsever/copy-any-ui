import Animated, { type SharedValue, useAnimatedProps } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { MEALS } from "./data";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
/** Empty space between two meals, in turns of the ring. */
const GAP = 0.008;

type Props = {
  size: number;
  thick: number;
  /** Part of the day each meal takes; together at most 1. */
  shares: number[];
  /** The meal in front, with everything in between while the plates move. */
  at: SharedValue<number>;
};

/** The day as a circle: every meal is a piece of it, the one in front is tomato red. */
export function Ring({ size, thick, shares, at }: Props) {
  const middle = size / 2;
  const radius = middle - thick / 2;
  const point = (turn: number) => {
    const angle = (turn - 0.25) * 2 * Math.PI;
    return `${middle + Math.cos(angle) * radius} ${middle + Math.sin(angle) * radius}`;
  };
  return (
    <Svg width={size} height={size}>
      <Circle
        cx={middle}
        cy={middle}
        r={radius}
        stroke={colors.creamDeep}
        strokeWidth={thick}
        fill="none"
      />
      {shares.map((share, index) => {
        const from = shares.slice(0, index).reduce((sum, one) => sum + one, 0) + GAP / 2;
        const to = from + share - GAP;
        const far = to - from > 0.5 ? 1 : 0;
        const d = `M${point(from)}A${radius} ${radius} 0 ${far} 1 ${point(to)}`;
        return <Piece key={MEALS[index].id} d={d} index={index} thick={thick} at={at} />;
      })}
    </Svg>
  );
}

type PieceProps = { d: string; index: number; thick: number; at: SharedValue<number> };

function Piece({ d, index, thick, at }: PieceProps) {
  const lit = useAnimatedProps(() => ({
    strokeOpacity: Math.max(0, 1 - Math.abs(at.get() - index)),
  }));
  return (
    <>
      <Path d={d} stroke={colors.oliveSoft} strokeWidth={thick} fill="none" />
      <AnimatedPath
        d={d}
        stroke={colors.tomato}
        strokeWidth={thick}
        fill="none"
        animatedProps={lit}
      />
    </>
  );
}
