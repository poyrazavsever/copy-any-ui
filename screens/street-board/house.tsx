import { useEffect } from "react";
import Animated, {
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import type { HouseLook } from "./data";
import { colors } from "./theme";

const Lamp = Animated.createAnimatedComponent(Rect);
const ROOF = 42;
const ROOFS = {
  gable: `M0 ${ROOF}L50 0L100 ${ROOF}Z`,
  slope: `M0 ${ROOF}L14 6H86L100 ${ROOF}Z`,
  flat: `M0 ${ROOF}V24H100V${ROOF}Z`,
};
const WINDOW = { width: 24, height: 32 };

type Props = {
  look: HouseLook;
  width: number;
  /** A light in the window: there is something new from this house. */
  lit: boolean;
  /** Waits a little, so a row lights up one after the other. */
  wait?: number;
};

export function House({ look, width, lit, wait = 0 }: Props) {
  const still = useReducedMotion();
  const light = useSharedValue(still && lit ? 1 : 0);

  useEffect(() => {
    light.set(
      still ? Number(lit) : withDelay(lit ? wait : 0, withTiming(Number(lit), { duration: 260 })),
    );
  }, [lit, wait, still, light]);
  const lamp = useAnimatedProps(() => ({ opacity: light.get() }));

  const { high, roof, wall, top, door } = look;
  const second = high - 58;
  return (
    <Svg aria-hidden width={width} height={(width * high) / 100} viewBox={`0 0 100 ${high}`}>
      <Rect y={ROOF - 1} width={100} height={high - ROOF + 1} fill={wall} />
      <Path d={ROOFS[roof]} fill={top} />
      <Pane x={18} y={ROOF + 18} />
      <Pane x={58} y={ROOF + 18} />
      <Lamp
        x={18}
        y={ROOF + 18}
        width={WINDOW.width}
        height={WINDOW.height}
        fill={colors.light}
        animatedProps={lamp}
      />
      <Pane x={18} y={second} />
      <Rect x={57} y={second - 2} width={27} height={60} fill={door} />
    </Svg>
  );
}

function Pane({ x, y }: { x: number; y: number }) {
  return <Rect x={x} y={y} width={WINDOW.width} height={WINDOW.height} fill={colors.glass} />;
}
