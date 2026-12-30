import { StyleSheet } from "react-native";
import Animated, { type SharedValue, useAnimatedProps } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { openAt } from "./breath";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const PETALS = 8;
const STEP = (2 * Math.PI) / PETALS;

/** One curve for each petal. Closed they make a round bud, open they push out between the folds. */
function flower(x: number, y: number, radius: number, open: number, turn: number) {
  "worklet";
  // Handles that lie along the edge draw a circle; standing up and leaning apart they draw petals.
  const fold = radius * (1 - open * 0.3);
  const out = radius * open * 0.68;
  const side = radius * (0.265 - open * 0.29);
  let path = "";
  for (let i = 0; i < PETALS; i++) {
    const a = turn + i * STEP;
    const b = a + STEP;
    const from = [Math.cos(a), Math.sin(a)] as const;
    const to = [Math.cos(b), Math.sin(b)] as const;
    if (i === 0) path = `M${x + from[0] * fold} ${y + from[1] * fold}`;
    path += `C${x + from[0] * (fold + out) - from[1] * side} ${y + from[1] * (fold + out) + from[0] * side} ${x + to[0] * (fold + out) + to[1] * side} ${y + to[1] * (fold + out) - to[0] * side} ${x + to[0] * fold} ${y + to[1] * fold}`;
  }
  return `${path}Z`;
}

type Props = {
  width: number;
  height: number;
  /** Seconds into the pause, below zero while getting ready. */
  time: SharedValue<number>;
  /** 0 is the resting place beside the title, 1 the middle of the screen. */
  stage: SharedValue<number>;
  still: boolean;
};

export function Flower({ width, height, time, stage, still }: Props) {
  // Closed it still holds the longest word; open it runs past both sides of the phone.
  const bud = Math.min(width * 0.32, height * 0.22);
  const full = Math.min(width * 0.56, height * 0.33);
  const rest = Math.min(width * 0.74, height * 0.33);

  const shape = useAnimatedProps(() => {
    const there = stage.get();
    const breath = openAt(time.get(), still);
    const mix = (from: number, to: number) => from + (to - from) * there;
    return {
      d: flower(
        mix(width * 0.7, width / 2),
        mix(height * 0.22, height * 0.45),
        mix(rest, bud + (full - bud) * breath),
        mix(1, breath),
        mix(0.5, breath * 0.4),
      ),
    };
  });

  return (
    <Svg aria-hidden width={width} height={height} style={StyleSheet.absoluteFill}>
      <AnimatedPath fill={colors.petal} animatedProps={shape} />
    </Svg>
  );
}
