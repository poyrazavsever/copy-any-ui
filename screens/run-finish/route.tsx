import { useMemo, useState } from "react";
import { type LayoutChangeEvent, StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { smooth } from "./run";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const POINTS = 260;

type Props = {
  route: [number, number][];
  distance: number;
  /** Where the dot is, from 0 at the start to 1 at the finish. */
  spot: SharedValue<number>;
  /** How much of the line is drawn. */
  drawn: SharedValue<number>;
  km: number;
  says: string;
  onStep: (by: number) => void;
};

/** Fills what is left of its parent. A finger anywhere near the line pulls the dot along it. */
export function Route({ route, distance, spot, drawn, km, says, onStep }: Props) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  const still = useReducedMotion();
  const held = useSharedValue(0);
  const shape = useMemo(() => smooth(route, POINTS), [route]);

  // The line is as thick as the phone allows and stays inside the box with its round ends.
  const thick = Math.min(22, Math.max(14, box.width * 0.056));
  const { points, length } = useMemo(() => {
    const xs = shape.map((p) => p.x);
    const ys = shape.map((p) => p.y);
    const [left, top] = [Math.min(...xs), Math.min(...ys)];
    const [wide, high] = [Math.max(...xs) - left, Math.max(...ys) - top];
    const edge = thick * 0.9;
    const scale = Math.max(
      0,
      Math.min((box.width - edge * 2) / wide, (box.height - edge * 2) / high),
    );
    const [offX, offY] = [(box.width - wide * scale) / 2, (box.height - high * scale) / 2];
    const placed = shape.map((p) => ({
      x: offX + (p.x - left) * scale,
      y: offY + (p.y - top) * scale,
    }));
    let sum = 0;
    for (let i = 1; i < placed.length; i++) {
      const [a, b] = [placed[i - 1], placed[i]];
      if (a && b) sum += Math.hypot(b.x - a.x, b.y - a.y);
    }
    return { points: placed, length: sum };
  }, [shape, box, thick]);
  const path = useMemo(
    () => `M${points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}`,
    [points],
  );

  const follow = (x: number, y: number, everywhere: boolean) => {
    "worklet";
    const now = spot.get() * (POINTS - 1);
    let best = now;
    let least = Number.POSITIVE_INFINITY;
    for (let i = 0; i < POINTS; i++) {
      const away = Math.abs(i - now);
      // While dragging the dot stays on its own stretch, also where the way comes close to itself.
      if (!everywhere && away > POINTS * 0.12) continue;
      const point = points[i];
      if (!point) continue;
      const far = Math.hypot(point.x - x, point.y - y);
      if (far < least) {
        least = far;
        best = i;
      }
    }
    return best / (POINTS - 1);
  };

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      drawn.set(1);
      const to = follow(event.x, event.y, true);
      spot.set(still ? to : withSpring(to, { stiffness: 260, damping: 32 }));
      if (!still) held.set(withSpring(1));
    },
    onUpdate: (event) => {
      "worklet";
      if (Math.hypot(event.translationX, event.translationY) > 4) {
        spot.set(follow(event.x, event.y, false));
      }
    },
    onFinalize: () => {
      "worklet";
      if (!still) held.set(withSpring(0));
    },
  });

  const line = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - drawn.get()) }));
  const dot = useAnimatedStyle(() => {
    const on = Math.min(Math.max(spot.get(), 0), 1) * (POINTS - 1);
    const from = points[Math.floor(on)] ?? { x: 0, y: 0 };
    const to = points[Math.ceil(on)] ?? from;
    const part = on % 1;
    return {
      transform: [
        { translateX: from.x + (to.x - from.x) * part - thick },
        { translateY: from.y + (to.y - from.y) * part - thick },
        { scale: 1 + held.get() * 0.35 },
      ],
    };
  });

  const stroke = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <GestureDetector gesture={pan}>
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label="Place on the route"
        aria-valuemin={0}
        aria-valuemax={distance}
        aria-valuenow={km}
        aria-valuetext={says}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          onStep(event.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        onLayout={(event: LayoutChangeEvent) => setBox(event.nativeEvent.layout)}
        style={styles.box}
      >
        {length > 0 && (
          <>
            <Svg aria-hidden width={box.width} height={box.height} style={StyleSheet.absoluteFill}>
              <Path d={path} {...stroke} stroke={colors.deep} strokeWidth={thick} />
              <AnimatedPath
                d={path}
                {...stroke}
                stroke={colors.line}
                strokeWidth={thick}
                strokeDasharray={[length, length + thick * 2]}
                animatedProps={line}
              />
              {Array.from({ length: Math.floor(distance) }, (_, i) => {
                const mark = points[Math.round(((i + 1) / distance) * (POINTS - 1))];
                const key = `km ${i + 1}`;
                return (
                  mark && (
                    <Circle
                      key={key}
                      cx={mark.x}
                      cy={mark.y}
                      r={thick * 0.15}
                      fill={colors.ground}
                    />
                  )
                );
              })}
            </Svg>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.dot,
                { width: thick * 2, height: thick * 2, borderRadius: thick },
                { borderWidth: thick * 0.42 },
                dot,
              ]}
            />
          </>
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, minHeight: 200 },
  dot: {
    position: "absolute",
    top: 0,
    left: 0,
    backgroundColor: colors.line,
    borderColor: colors.ink,
  },
});
