import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  withSpring,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "./theme";

const KNOB = 46;
const TRACK = 14;
const SETTLE = { stiffness: 240, damping: 24 };
const MARKS = Array.from({ length: 10 }, (_, index) => index + 1);
const AnimatedPath = Animated.createAnimatedComponent(Path);

type Props = {
  /** 1 to 10, with everything in between while the finger moves. */
  at: SharedValue<number>;
  /** The whole level the knob is heading for. */
  aim: SharedValue<number>;
  level: number;
  says: string;
  size: number;
  onStep: (by: number) => void;
};

/** Half a circle from 1 on the left to 10 on the right. Drag the knob or tap a mark. */
export function Dial({ at, aim, level, says, size, onStep }: Props) {
  const still = useReducedMotion();
  const middle = size / 2;
  const radius = middle - KNOB / 2 - 14;
  const height = middle + KNOB / 2 + 4;
  const length = Math.PI * radius;

  const reach = (x: number, y: number) => {
    "worklet";
    // Below the ends of the dial the finger still belongs to the nearer end.
    const angle = Math.atan2(Math.max(0, middle - y), x - middle);
    return 10 - (angle / Math.PI) * 9;
  };
  const settle = (to: number) => {
    "worklet";
    aim.set(to);
    at.set(still ? to : withSpring(to, SETTLE));
  };
  const pan = usePanGesture({
    minDistance: 3,
    onUpdate: (event) => {
      "worklet";
      const to = reach(event.x, event.y);
      // Catches up with the finger first, then follows it exactly.
      if (still || Math.abs(at.get() - to) < 0.6) at.set(to);
      else at.set(withSpring(to, SETTLE));
    },
    onDeactivate: (event) => {
      "worklet";
      settle(Math.round(reach(event.x, event.y)));
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      settle(Math.round(reach(event.x, event.y)));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const filled = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - (at.get() - 1) / 9),
  }));
  const knob = useAnimatedStyle(() => {
    const angle = Math.PI * (1 + (at.get() - 1) / 9);
    return {
      transform: [
        { translateX: middle + Math.cos(angle) * radius - KNOB / 2 },
        { translateY: middle + Math.sin(angle) * radius - KNOB / 2 },
      ],
    };
  });

  const arc = `M ${middle - radius} ${middle} A ${radius} ${radius} 0 0 1 ${middle + radius} ${middle}`;
  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label="Stress level"
        aria-valuemin={1}
        aria-valuemax={10}
        aria-valuenow={level}
        aria-valuetext={says}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          onStep(event.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        style={{ width: size, height }}
      >
        <Svg width={size} height={height} style={styles.still}>
          <Path
            d={arc}
            fill="none"
            stroke={colors.deepLine}
            strokeWidth={TRACK}
            strokeLinecap="round"
          />
          <AnimatedPath
            d={arc}
            fill="none"
            stroke={colors.coral}
            strokeWidth={TRACK}
            strokeLinecap="round"
            strokeDasharray={[length, length + TRACK]}
            animatedProps={filled}
          />
          {MARKS.map((mark) => {
            const angle = Math.PI * (1 + (mark - 1) / 9);
            return (
              <Circle
                key={mark}
                cx={middle + Math.cos(angle) * radius}
                cy={middle + Math.sin(angle) * radius}
                r={2}
                fill={colors.onDeep}
              />
            );
          })}
        </Svg>
        <Animated.View style={[styles.knob, knob]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  still: { position: "absolute", pointerEvents: "none" },
  knob: {
    position: "absolute",
    top: 0,
    left: 0,
    width: KNOB,
    height: KNOB,
    pointerEvents: "none",
    backgroundColor: colors.onDeep,
    borderWidth: 9,
    borderColor: colors.coral,
    borderRadius: KNOB / 2,
  },
});
