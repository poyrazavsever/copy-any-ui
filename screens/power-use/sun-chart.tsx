import * as Haptics from "expo-haptics";
import { useEffect } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  interpolateColor,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Line, Path, Rect } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { DAY, HOURS } from "./data";
import { colors, fonts, tight } from "./theme";

const SETTLE = { stiffness: 220, damping: 28 };
const SUN = 34;
const LABELS = 28;
const { sunrise, sunset, now, solar } = DAY;

/** How high the sun stands at an hour: 0 on the horizon, 1 at its highest. */
function heightAt(hour: number) {
  "worklet";
  const part = (hour - sunrise) / (sunset - sunrise);
  return part <= 0 || part >= 1 ? 0 : Math.sin(part * Math.PI);
}

type Props = {
  width: number;
  height: number;
  used: number[];
  hour: number;
  says: string;
  onHour: (hour: number) => void;
};

/** Above the horizon what the roof made, below it what the house used, both on one scale. */
export function SunChart({ width, height, used, hour, says, onHour }: Props) {
  const still = useReducedMotion();
  const at = useSharedValue(hour);
  const held = useSharedValue(false);
  const slot = width / HOURS;
  const most = Math.max(...solar) * 1.18;
  const deepest = Math.max(...DAY.used) * 1.04;
  const scale = (height - LABELS - SUN / 2) / (most + deepest);
  const horizon = SUN / 2 + most * scale;
  const middle = (one: number) => (one + 0.5) * slot;

  useEffect(() => {
    if (held.get()) return;
    at.set(still ? hour : withSpring(hour, SETTLE));
  }, [hour, still, at, held]);

  const tell = (next: number) => {
    onHour(next);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };
  useAnimatedReaction(
    () => (held.get() ? Math.round(at.get()) : -1),
    (next, before) => {
      if (next >= 0 && next !== before) scheduleOnRN(tell, next);
    },
  );

  const reach = (x: number) => {
    "worklet";
    return Math.min(HOURS - 1, Math.max(0, x / slot - 0.5));
  };
  const pan = usePanGesture({
    // Sideways only, so the page still scrolls with a thumb on the chart.
    activeOffsetX: [-5, 5],
    failOffsetY: [-14, 14],
    onActivate: (event) => {
      "worklet";
      held.set(true);
      at.set(reach(event.x));
    },
    onUpdate: (event) => {
      "worklet";
      at.set(reach(event.x));
    },
    onFinalize: () => {
      "worklet";
      if (!held.get()) return;
      held.set(false);
      const rest = Math.round(at.get());
      at.set(still ? rest : withSpring(rest, SETTLE));
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      scheduleOnRN(onHour, Math.round(reach(event.x)));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const sun = useAnimatedStyle(() => {
    const up = heightAt(at.get());
    return {
      // At night it rests on the horizon without its light.
      backgroundColor: interpolateColor(up, [0, 0.08], [colors.usePast, colors.sun]),
      transform: [
        { translateX: (at.get() + 0.5) * slot - SUN / 2 },
        { translateY: horizon - up * most * scale - SUN / 2 },
      ],
    };
  });

  const steps = Array.from({ length: 49 }, (_, i) => sunrise + ((sunset - sunrise) * i) / 48);
  const arc = `M${steps
    .map((one) => `${middle(one)} ${horizon - heightAt(one) * most * scale}`)
    .join("L")}`;
  const bar = Math.max(6, slot * 0.64);

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label="Hour of the day"
        aria-valuemin={0}
        aria-valuemax={HOURS - 1}
        aria-valuenow={hour}
        aria-valuetext={says}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 1 : -1;
          onHour(Math.min(HOURS - 1, Math.max(0, hour + by)));
        }}
        style={{ width, height }}
      >
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <Path d={arc} stroke={colors.line} strokeWidth={2} fill="none" />
          {used.map((watts, one) => {
            const up = (solar[one] ?? 0) * scale;
            const x = middle(one) - bar / 2;
            const chosen = one === hour;
            const later = one > now;
            return [
              <Rect
                key={`up${middle(one)}`}
                x={x}
                y={horizon - 2 - up}
                width={bar}
                height={up}
                rx={2}
                fill={chosen ? colors.sun : later ? colors.sunNext : colors.sunPast}
              />,
              <Rect
                key={`down${middle(one)}`}
                x={x}
                y={horizon + 2}
                width={bar}
                height={watts * scale}
                rx={2}
                fill={chosen ? colors.use : later ? colors.useNext : colors.usePast}
              />,
            ];
          })}
          <Line x1={0} x2={width} y1={horizon} y2={horizon} stroke={colors.muted} strokeWidth={1} />
        </Svg>
        {[0, 6, 12, 18].map((one) => (
          <Text
            key={one}
            maxFontSizeMultiplier={1.1}
            style={[
              styles.hour,
              { left: Math.max(0, middle(one) - 25), textAlign: one === 0 ? "left" : "center" },
            ]}
          >
            {one}:00
          </Text>
        ))}
        <Animated.View style={[styles.sun, sun]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  hour: {
    ...tight,
    position: "absolute",
    bottom: 0,
    width: 50,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.muted,
  },
  sun: {
    position: "absolute",
    top: 0,
    left: 0,
    width: SUN,
    height: SUN,
    borderWidth: 4,
    borderColor: colors.night,
    borderRadius: SUN / 2,
  },
});
