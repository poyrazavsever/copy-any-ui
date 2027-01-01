import * as Haptics from "expo-haptics";
import { Platform, StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Path, Polygon } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { colors } from "./theme";

export type Point = { x: number; y: number };
/** x and y of the four corners in one row, as only a list of numbers can spring. */
export type Corners = number[];

/** One corner out of the row. */
export const pick = (corners: Corners, index: number): Point => {
  "worklet";
  return { x: corners[index * 2] ?? 0, y: corners[index * 2 + 1] ?? 0 };
};

export const SNAP = { stiffness: 210, damping: 19, mass: 0.9 };
/** Let go this near to the edge of the paper and the corner jumps onto it. */
const NEAR = 26;
const NAMES = ["Top left", "Top right", "Bottom right", "Bottom left"];

const AnimatedPolygon = Animated.createAnimatedComponent(Polygon);
const AnimatedPath = Animated.createAnimatedComponent(Path);

type Props = {
  at: SharedValue<Corners>;
  found: Corners;
  width: number;
  height: number;
  still: boolean;
};

/** Four corners to drag. Everything outside them is darkened. */
export function CornerFrame({ at, found, width, height, still }: Props) {
  const line = useAnimatedProps(() => ({ points: at.get().join(" ") }));
  const shade = useAnimatedProps(() => {
    const [a, b, c, d] = [0, 1, 2, 3].map((index) => pick(at.get(), index)) as [
      Point,
      Point,
      Point,
      Point,
    ];
    return {
      d: `M0 0H${width}V${height}H0ZM${a.x} ${a.y}L${d.x} ${d.y}L${c.x} ${c.y}L${b.x} ${b.y}Z`,
    };
  });
  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg aria-hidden width={width} height={height} style={StyleSheet.absoluteFill}>
        <AnimatedPath
          animatedProps={shade}
          fill={colors.tableDark}
          opacity={0.62}
          fillRule="evenodd"
        />
        <AnimatedPolygon
          animatedProps={line}
          fill="none"
          stroke={colors.bright}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      </Svg>
      {NAMES.map((name, index) => (
        <Corner
          key={name}
          index={index}
          at={at}
          home={pick(found, index)}
          width={width}
          height={height}
          still={still}
        />
      ))}
    </View>
  );
}

type CornerProps = {
  index: number;
  at: SharedValue<Corners>;
  home: Point;
  width: number;
  height: number;
  still: boolean;
};

function Corner({ index, at, home, width, height, still }: CornerProps) {
  const from = useSharedValue<Point>(home);
  const move = (x: number, y: number, spring = false) => {
    "worklet";
    const next = [...at.get()];
    next[index * 2] = Math.min(width - 4, Math.max(4, x));
    next[index * 2 + 1] = Math.min(height - 4, Math.max(4, y));
    at.set(spring && !still ? withSpring(next, SNAP) : next);
  };
  const tick = () => {
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };
  const pan = usePanGesture({
    minDistance: 0,
    onActivate: () => {
      "worklet";
      from.set(pick(at.get(), index));
    },
    onUpdate: (event) => {
      "worklet";
      const start = from.get();
      move(start.x + event.translationX, start.y + event.translationY);
    },
    onDeactivate: () => {
      "worklet";
      const now = pick(at.get(), index);
      if (Math.hypot(now.x - home.x, now.y - home.y) > NEAR) return;
      move(home.x, home.y, true);
      scheduleOnRN(tick);
    },
  });
  const place = useAnimatedStyle(() => {
    const now = pick(at.get(), index);
    return { transform: [{ translateX: now.x - 28 }, { translateY: now.y - 28 }] };
  });
  const nudge = (x: number, y: number) => {
    const now = pick(at.get(), index);
    move(now.x + x, now.y + y);
  };

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        accessible
        accessibilityRole="adjustable"
        aria-label={`${NAMES[index]} corner`}
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={1}
        aria-valuetext="On the paper"
        accessibilityActions={[
          { name: "increment", label: "Outwards" },
          { name: "decrement", label: "Inwards" },
        ]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 8 : -8;
          nudge(index === 0 || index === 3 ? -by : by, index < 2 ? -by : by);
        }}
        style={[styles.corner, place]}
      >
        <View style={styles.dot} />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  corner: {
    position: "absolute",
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 24,
    height: 24,
    backgroundColor: colors.tableDark,
    borderWidth: 4,
    borderColor: colors.bright,
    borderRadius: 12,
  },
});
